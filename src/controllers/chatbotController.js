const { validationResult } = require('express-validator');
const { prisma } = require('../config/database');
const mcpService = require('../services/mcpService');

/**
 * Create a new conversation
 * POST /api/admin/chatbot/conversations
 */
const createConversation = async (req, res) => {
  try {
    const { title } = req.body;
    const adminId = req.user.id;

    const conversation = await prisma.chatbotConversation.create({
      data: {
        adminId,
        title: title || 'New Conversation',
        status: 'ACTIVE',
      },
      include: {
        admin: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Conversation created successfully',
      data: { conversation },
    });

  } catch (error) {
    console.error('Create conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create conversation',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Get all conversations for admin
 * GET /api/admin/chatbot/conversations
 */
const getConversations = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const adminId = req.user.id;

    const where = {
      adminId,
      ...(status && { status: status.toUpperCase() }),
    };

    const conversations = await prisma.chatbotConversation.findMany({
      where,
      include: {
        _count: {
          select: {
            messages: true,
          },
        },
      },
      orderBy: {
        lastActive: 'desc',
      },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit),
    });

    const total = await prisma.chatbotConversation.count({ where });

    res.status(200).json({
      success: true,
      data: {
        conversations,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit),
        },
      },
    });

  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch conversations',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Get conversation by ID with messages
 * GET /api/admin/chatbot/conversations/:id
 */
const getConversationById = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.id;

    const conversation = await prisma.chatbotConversation.findFirst({
      where: {
        id,
        adminId,
      },
      include: {
        messages: {
          orderBy: {
            timestamp: 'asc',
          },
        },
        admin: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    res.status(200).json({
      success: true,
      data: { conversation },
    });

  } catch (error) {
    console.error('Get conversation by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch conversation',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Send message to chatbot
 * POST /api/admin/chatbot/conversations/:id/messages
 */
const sendMessage = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { id } = req.params;
    const { content } = req.body;
    const adminId = req.user.id;

    // Verify conversation exists and belongs to admin
    const conversation = await prisma.chatbotConversation.findFirst({
      where: {
        id,
        adminId,
        status: 'ACTIVE',
      },
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found or inactive',
      });
    }

    // Save user message
    const userMessage = await prisma.chatbotMessage.create({
      data: {
        conversationId: id,
        messageType: 'USER',
        content,
      },
    });

    // Process message with MCP services
    const startTime = Date.now();
    let assistantResponse;
    let mcpMetadata = {};

    try {
      // Route message to appropriate MCP service
      assistantResponse = await mcpService.processMessage(content, {
        adminId,
        conversationId: id,
      });
      
      mcpMetadata = {
        toolsUsed: assistantResponse.toolsUsed || [],
        executionTime: Date.now() - startTime,
        success: true,
      };

    } catch (mcpError) {
      console.error('MCP processing error:', mcpError);
      assistantResponse = {
        content: 'I apologize, but I encountered an error processing your request. Please try again or rephrase your question.',
        toolsUsed: [],
      };
      
      mcpMetadata = {
        executionTime: Date.now() - startTime,
        success: false,
        error: mcpError.message,
      };
    }

    // Save assistant response
    const assistantMessage = await prisma.chatbotMessage.create({
      data: {
        conversationId: id,
        messageType: 'ASSISTANT',
        content: assistantResponse.content,
        metadata: mcpMetadata,
        executionTime: mcpMetadata.executionTime,
      },
    });

    // Update conversation last activity
    await prisma.chatbotConversation.update({
      where: { id },
      data: {
        lastActive: new Date(),
      },
    });

    // Log query for analytics
    if (mcpMetadata.toolsUsed && mcpMetadata.toolsUsed.length > 0) {
      await prisma.chatbotQuery.create({
        data: {
          adminId,
          query: content,
          parsedQuery: { tools: mcpMetadata.toolsUsed },
          results: assistantResponse.results || null,
          executionTime: mcpMetadata.executionTime,
          status: mcpMetadata.success ? 'SUCCESS' : 'ERROR',
          errorMessage: mcpMetadata.error || null,
        },
      });
    }

    res.status(200).json({
      success: true,
      data: {
        userMessage,
        assistantMessage,
      },
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Update conversation (archive, change title, etc.)
 * PUT /api/admin/chatbot/conversations/:id
 */
const updateConversation = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, status } = req.body;
    const adminId = req.user.id;

    const conversation = await prisma.chatbotConversation.findFirst({
      where: {
        id,
        adminId,
      },
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    const updatedConversation = await prisma.chatbotConversation.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(status && { status: status.toUpperCase() }),
      },
    });

    res.status(200).json({
      success: true,
      message: 'Conversation updated successfully',
      data: { conversation: updatedConversation },
    });

  } catch (error) {
    console.error('Update conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update conversation',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Delete conversation
 * DELETE /api/admin/chatbot/conversations/:id
 */
const deleteConversation = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.id;

    const conversation = await prisma.chatbotConversation.findFirst({
      where: {
        id,
        adminId,
      },
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }

    await prisma.chatbotConversation.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: 'Conversation deleted successfully',
    });

  } catch (error) {
    console.error('Delete conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete conversation',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Get chatbot analytics
 * GET /api/admin/chatbot/analytics
 */
const getChatbotAnalytics = async (req, res) => {
  try {
    const adminId = req.user.id;

    // Basic statistics
    const totalConversations = await prisma.chatbotConversation.count({
      where: { adminId },
    });

    const totalMessages = await prisma.chatbotMessage.count({
      where: {
        conversation: {
          adminId,
        },
      },
    });

    const totalQueries = await prisma.chatbotQuery.count({
      where: { adminId },
    });

    const successfulQueries = await prisma.chatbotQuery.count({
      where: {
        adminId,
        status: 'SUCCESS',
      },
    });

    // Recent activity
    const recentConversations = await prisma.chatbotConversation.findMany({
      where: { adminId },
      orderBy: { lastActive: 'desc' },
      take: 5,
      include: {
        _count: {
          select: { messages: true },
        },
      },
    });

    // Query performance
    const avgExecutionTime = await prisma.chatbotQuery.aggregate({
      where: { adminId },
      _avg: {
        executionTime: true,
      },
    });

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalConversations,
          totalMessages,
          totalQueries,
          successfulQueries,
          successRate: totalQueries > 0 ? ((successfulQueries / totalQueries) * 100).toFixed(1) : 0,
          avgExecutionTime: avgExecutionTime._avg.executionTime || 0,
        },
        recentActivity: recentConversations,
      },
    });

  } catch (error) {
    console.error('Get chatbot analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Get MCP server status
 * GET /api/admin/chatbot/mcp/status
 */
const getMcpStatus = async (req, res) => {
  try {
    const status = await mcpService.getServerStatus();
    
    res.status(200).json({
      success: true,
      data: { status },
    });

  } catch (error) {
    console.error('Get MCP status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch MCP status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

/**
 * Get available MCP tools
 * GET /api/admin/chatbot/mcp/tools
 */
const getMcpTools = async (req, res) => {
  try {
    const tools = await mcpService.getAvailableTools();
    
    res.status(200).json({
      success: true,
      data: { tools },
    });

  } catch (error) {
    console.error('Get MCP tools error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch MCP tools',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
    });
  }
};

module.exports = {
  createConversation,
  getConversations,
  getConversationById,
  sendMessage,
  updateConversation,
  deleteConversation,
  getChatbotAnalytics,
  getMcpStatus,
  getMcpTools,
};