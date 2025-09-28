const express = require('express');
const { body } = require('express-validator');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const {
  createConversation,
  getConversations,
  getConversationById,
  sendMessage,
  updateConversation,
  deleteConversation,
  getChatbotAnalytics,
  getMcpStatus,
  getMcpTools,
} = require('../controllers/chatbotController');

const router = express.Router();

// Apply authentication and admin requirement to all routes
router.use(authenticateToken);
router.use(requireAdmin);

// Conversation management routes
router.post('/conversations', [
  body('title').optional().isLength({ min: 1, max: 255 }).withMessage('Title must be between 1 and 255 characters'),
], createConversation);

router.get('/conversations', getConversations);

router.get('/conversations/:id', getConversationById);

router.put('/conversations/:id', [
  body('title').optional().isLength({ min: 1, max: 255 }).withMessage('Title must be between 1 and 255 characters'),
  body('status').optional().isIn(['ACTIVE', 'ARCHIVED', 'DELETED']).withMessage('Invalid status'),
], updateConversation);

router.delete('/conversations/:id', deleteConversation);

// Message handling routes
router.post('/conversations/:id/messages', [
  body('content').notEmpty().withMessage('Message content is required'),
  body('content').isLength({ min: 1, max: 5000 }).withMessage('Message content must be between 1 and 5000 characters'),
], sendMessage);

// Analytics routes
router.get('/analytics', getChatbotAnalytics);

// MCP server management routes
router.get('/mcp/status', getMcpStatus);
router.get('/mcp/tools', getMcpTools);

module.exports = router;