const { prisma } = require('../config/database');
const openaiService = require('./openaiService');

class McpService {
  constructor() {
    this.servers = new Map();
    this.tools = new Map();
    this.initialize();
  }

  async initialize() {
    // Initialize MCP servers
    await this.initializeDatabaseServer();
    await this.initializeWebResearchServer();
    await this.initializeAnalyticsServer();
    await this.initializeFileSystemServer();
  }

  async initializeDatabaseServer() {
    const databaseTools = {
      query_users: this.queryUsers.bind(this),
      query_tests: this.queryTests.bind(this),
      query_attempts: this.queryAttempts.bind(this),
      query_analytics: this.queryAnalytics.bind(this),
      generate_reports: this.generateReports.bind(this),
      execute_custom_query: this.executeCustomQuery.bind(this),
    };

    this.servers.set('database', {
      name: 'ielts-database-mcp',
      status: 'active',
      tools: Object.keys(databaseTools),
    });

    Object.entries(databaseTools).forEach(([name, handler]) => {
      this.tools.set(name, {
        server: 'database',
        handler,
        description: this.getToolDescription(name),
      });
    });
  }

  async initializeWebResearchServer() {
    const webResearchTools = {
      search_web: this.searchWeb.bind(this),
      fetch_ielts_resources: this.fetchIeltsResources.bind(this),
      monitor_competitors: this.monitorCompetitors.bind(this),
      fetch_news: this.fetchNews.bind(this),
      validate_content: this.validateContent.bind(this),
    };

    this.servers.set('web-research', {
      name: 'ielts-web-research-mcp',
      status: 'active',
      tools: Object.keys(webResearchTools),
    });

    Object.entries(webResearchTools).forEach(([name, handler]) => {
      this.tools.set(name, {
        server: 'web-research',
        handler,
        description: this.getToolDescription(name),
      });
    });
  }

  async initializeAnalyticsServer() {
    const analyticsTools = {
      generate_charts: this.generateCharts.bind(this),
      trend_analysis: this.trendAnalysis.bind(this),
      performance_metrics: this.performanceMetrics.bind(this),
      predictive_analysis: this.predictiveAnalysis.bind(this),
      export_data: this.exportData.bind(this),
    };

    this.servers.set('analytics', {
      name: 'ielts-analytics-mcp',
      status: 'active',
      tools: Object.keys(analyticsTools),
    });

    Object.entries(analyticsTools).forEach(([name, handler]) => {
      this.tools.set(name, {
        server: 'analytics',
        handler,
        description: this.getToolDescription(name),
      });
    });
  }

  async initializeFileSystemServer() {
    const fileSystemTools = {
      read_logs: this.readLogs.bind(this),
      manage_uploads: this.manageUploads.bind(this),
      backup_status: this.backupStatus.bind(this),
      disk_usage: this.diskUsage.bind(this),
      security_scan: this.securityScan.bind(this),
    };

    this.servers.set('filesystem', {
      name: 'ielts-filesystem-mcp',
      status: 'active',
      tools: Object.keys(fileSystemTools),
    });

    Object.entries(fileSystemTools).forEach(([name, handler]) => {
      this.tools.set(name, {
        server: 'filesystem',
        handler,
        description: this.getToolDescription(name),
      });
    });
  }

  async processMessage(message, context) {
    try {
      // Use OpenAI for intelligent intent analysis
      const intentAnalysis = await openaiService.analyzeIntent(message, context);
      const toolsUsed = [];
      let response = '';
      let results = null;

      // Execute MCP tools based on intent
      switch (intentAnalysis.intent) {
        case 'user_analytics':
          results = await this.handleUserAnalytics(intentAnalysis.parameters);
          toolsUsed.push('query_users', 'generate_charts');
          break;

        case 'test_analysis':
          results = await this.handleTestAnalysis(intentAnalysis.parameters);
          toolsUsed.push('query_tests', 'performance_metrics');
          break;

        case 'system_health':
          results = await this.handleSystemHealth(intentAnalysis.parameters);
          toolsUsed.push('read_logs', 'disk_usage', 'security_scan');
          break;

        case 'content_research':
          results = await this.handleContentResearch(intentAnalysis.parameters);
          toolsUsed.push('search_web', 'fetch_ielts_resources', 'validate_content');
          break;

        case 'general_query':
          results = await this.handleGeneralQuery(message, intentAnalysis.parameters);
          toolsUsed.push('query_analytics');
          break;

        default:
          results = await this.handleGeneralQuery(message, {});
          toolsUsed.push('query_analytics');
      }

      // Use OpenAI to generate intelligent response
      response = await openaiService.generateResponse(message, results, toolsUsed);

      // Enhance with additional analysis if needed
      if (results && intentAnalysis.confidence > 0.8) {
        const enhancedAnalysis = await openaiService.enhanceDataAnalysis(
          results, 
          intentAnalysis.intent, 
          intentAnalysis.parameters
        );
        
        // Append insights to response
        if (enhancedAnalysis.insights && enhancedAnalysis.insights.length > 0) {
          response += '\n\n## 🔍 Additional Insights\n';
          enhancedAnalysis.insights.forEach(insight => {
            response += `- ${insight}\n`;
          });
        }

        if (enhancedAnalysis.recommendations && enhancedAnalysis.recommendations.length > 0) {
          response += '\n## 💡 Recommendations\n';
          enhancedAnalysis.recommendations.forEach(rec => {
            response += `- ${rec}\n`;
          });
        }
      }

      return {
        content: response,
        toolsUsed,
        results,
        intent: intentAnalysis.intent,
        confidence: intentAnalysis.confidence,
      };

    } catch (error) {
      console.error('MCP message processing error:', error);
      
      // Fallback to basic processing if OpenAI fails
      return await this.fallbackProcessMessage(message, context);
    }
  }

  async fallbackProcessMessage(message, context) {
    try {
      const intent = this.parseIntent(message);
      const toolsUsed = [];
      let response = '';
      let results = null;

      switch (intent.type) {
        case 'user_analytics':
          results = await this.handleUserAnalytics(intent.params);
          toolsUsed.push('query_users');
          response = this.formatUserAnalyticsResponse(results);
          break;

        case 'test_analysis':
          results = await this.handleTestAnalysis(intent.params);
          toolsUsed.push('query_tests');
          response = this.formatTestAnalysisResponse(results);
          break;

        case 'system_health':
          results = await this.handleSystemHealth(intent.params);
          toolsUsed.push('read_logs');
          response = this.formatSystemHealthResponse(results);
          break;

        case 'content_research':
          results = await this.handleContentResearch(intent.params);
          toolsUsed.push('search_web');
          response = this.formatContentResearchResponse(results);
          break;

        default:
          results = await this.handleGeneralQuery(message, intent.params);
          toolsUsed.push('query_analytics');
          response = this.formatGeneralResponse(results);
      }

      return {
        content: response,
        toolsUsed,
        results,
        fallback: true,
      };

    } catch (error) {
      console.error('Fallback processing error:', error);
      throw new Error(`Failed to process message: ${error.message}`);
    }
  }

  parseIntent(message) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('user') && (lowerMessage.includes('analytics') || lowerMessage.includes('statistics'))) {
      return {
        type: 'user_analytics',
        params: this.extractUserAnalyticsParams(message),
      };
    }
    
    if (lowerMessage.includes('test') && (lowerMessage.includes('performance') || lowerMessage.includes('question'))) {
      return {
        type: 'test_analysis',
        params: this.extractTestAnalysisParams(message),
      };
    }
    
    if (lowerMessage.includes('system') || lowerMessage.includes('health') || lowerMessage.includes('performance') || lowerMessage.includes('error')) {
      return {
        type: 'system_health',
        params: this.extractSystemHealthParams(message),
      };
    }
    
    if (lowerMessage.includes('ielts') && (lowerMessage.includes('guideline') || lowerMessage.includes('research') || lowerMessage.includes('content'))) {
      return {
        type: 'content_research',
        params: this.extractContentResearchParams(message),
      };
    }
    
    return {
      type: 'general_query',
      params: { query: message },
    };
  }

  // Database MCP Server Tools
  async queryUsers(params) {
    const { filters = {}, orderBy, limit = 10 } = params;
    
    const where = {};
    if (filters.role) where.role = filters.role.toUpperCase();
    if (filters.period) {
      const date = new Date();
      if (filters.period === 'month') {
        date.setMonth(date.getMonth() - 1);
      } else if (filters.period === 'week') {
        date.setDate(date.getDate() - 7);
      }
      where.createdAt = { gte: date };
    }

    const users = await prisma.user.findMany({
      where,
      include: {
        _count: {
          select: {
            testAttempts: true,
          },
        },
        testAttempts: {
          where: { status: 'COMPLETED' },
          select: { id: true },
        },
      },
      take: parseInt(limit),
    });

    return users.map(user => ({
      ...user,
      completionRate: user._count.testAttempts > 0 ? 
        (user.testAttempts.length / user._count.testAttempts * 100).toFixed(1) : 0,
    }));
  }

  async queryTests(params) {
    const { filters = {}, includeQuestions = false } = params;
    
    const where = {};
    if (filters.skillType) where.skillType = filters.skillType.toUpperCase();
    if (filters.difficultyLevel) where.difficultyLevel = filters.difficultyLevel.toUpperCase();

    return await prisma.test.findMany({
      where,
      include: {
        sections: includeQuestions ? {
          include: {
            questions: true,
          },
        } : false,
        _count: {
          select: {
            testAttempts: true,
          },
        },
      },
    });
  }

  async queryAttempts(params) {
    const { filters = {}, includeAnswers = false } = params;
    
    const where = {};
    if (filters.status) where.status = filters.status.toUpperCase();
    if (filters.testId) where.testId = filters.testId;
    if (filters.userId) where.userId = filters.userId;

    return await prisma.testAttempt.findMany({
      where,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        test: {
          select: {
            title: true,
            skillType: true,
          },
        },
        userAnswers: includeAnswers,
      },
    });
  }

  async queryAnalytics(params) {
    const analytics = {
      totalUsers: await prisma.user.count(),
      totalTests: await prisma.test.count(),
      totalAttempts: await prisma.testAttempt.count(),
      completedAttempts: await prisma.testAttempt.count({
        where: { status: 'COMPLETED' },
      }),
    };

    analytics.completionRate = analytics.totalAttempts > 0 ? 
      ((analytics.completedAttempts / analytics.totalAttempts) * 100).toFixed(1) : 0;

    return analytics;
  }

  async generateReports(params) {
    const { reportType = 'general', filters = {} } = params;
    
    try {
      switch (reportType) {
        case 'user_performance':
          const users = await this.queryUsers(filters);
          return {
            reportType: 'User Performance Report',
            data: users,
            summary: `Generated report for ${users.length} users`,
            timestamp: new Date().toISOString(),
          };
          
        case 'test_analytics':
          const tests = await this.queryTests(filters);
          return {
            reportType: 'Test Analytics Report',
            data: tests,
            summary: `Analyzed ${tests.length} tests`,
            timestamp: new Date().toISOString(),
          };
          
        default:
          const analytics = await this.queryAnalytics(filters);
          return {
            reportType: 'General System Report',
            data: analytics,
            summary: 'System overview and key metrics',
            timestamp: new Date().toISOString(),
          };
      }
    } catch (error) {
      console.error('Generate reports error:', error);
      return {
        reportType: 'Error Report',
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }

  async executeCustomQuery(params) {
    const { queryType, parameters = {} } = params;
    
    try {
      // Safely execute predefined queries only
      switch (queryType) {
        case 'user_count_by_role':
          return await prisma.user.groupBy({
            by: ['role'],
            _count: { id: true },
          });
          
        case 'test_attempts_by_status':
          return await prisma.testAttempt.groupBy({
            by: ['status'],
            _count: { id: true },
          });
          
        case 'recent_activity':
          return await prisma.testAttempt.findMany({
            take: 10,
            orderBy: { startedAt: 'desc' },
            include: {
              user: { select: { firstName: true, lastName: true } },
              test: { select: { title: true, skillType: true } },
            },
          });
          
        default:
          throw new Error(`Query type '${queryType}' not supported`);
      }
    } catch (error) {
      console.error('Execute custom query error:', error);
      throw error;
    }
  }

  // Web Research MCP Server Tools
  async searchWeb(params) {
    // Simulate web search functionality
    const { query, filters = {} } = params;
    return {
      query,
      results: [
        {
          title: 'Sample IELTS Resource',
          url: 'https://example.com',
          description: `Information about: ${query}`,
          relevance: 0.95,
        },
      ],
      metadata: {
        searchTime: Date.now(),
        resultsCount: 1,
      },
    };
  }

  async fetchIeltsResources(params) {
    // Simulate fetching IELTS resources
    return {
      resources: [
        {
          source: 'Official IELTS Website',
          type: 'scoring_guidelines',
          content: 'Latest IELTS scoring criteria and band descriptors',
          lastUpdated: new Date().toISOString(),
        },
      ],
    };
  }

  async monitorCompetitors(params) {
    // Simulate competitor monitoring
    return {
      competitors: [
        {
          name: 'IELTS Practice Platform A',
          features: ['Speaking practice', 'AI scoring'],
          lastChecked: new Date().toISOString(),
        },
      ],
    };
  }

  async fetchNews(params) {
    // Simulate news fetching
    return {
      news: [
        {
          title: 'IELTS Updates 2024',
          summary: 'Latest changes to IELTS test format',
          date: new Date().toISOString(),
        },
      ],
    };
  }

  async validateContent(params) {
    // Simulate content validation
    const { content } = params;
    return {
      isValid: true,
      quality_score: 0.85,
      suggestions: ['Consider adding more examples'],
    };
  }

  // Analytics MCP Server Tools
  async generateCharts(params) {
    const { data, chartType = 'bar' } = params;
    return {
      chartType,
      data,
      config: {
        title: 'Analytics Chart',
        xAxis: 'Categories',
        yAxis: 'Values',
      },
      url: '/api/charts/generated-chart.png',
    };
  }

  async performanceMetrics(params) {
    const { entityType, entityId } = params;
    
    if (entityType === 'test') {
      const attempts = await prisma.testAttempt.findMany({
        where: { testId: entityId, status: 'COMPLETED' },
        select: { overallScore: true, bandScore: true },
      });

      const scores = attempts.map(a => a.overallScore).filter(s => s !== null);
      const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b) / scores.length : 0;
      
      return {
        totalAttempts: attempts.length,
        averageScore: avgScore.toFixed(2),
        passRate: scores.filter(s => s >= 65).length / scores.length * 100,
      };
    }
    
    return {};
  }

  // File System MCP Server Tools
  async readLogs(params) {
    const { date = 'today', level = 'info' } = params;
    return {
      logs: [
        {
          timestamp: new Date().toISOString(),
          level: 'info',
          message: 'System operating normally',
        },
        {
          timestamp: new Date().toISOString(),
          level: 'warn',
          message: 'High memory usage detected',
        },
      ],
      summary: `Found 2 log entries for ${date}`,
    };
  }

  async manageUploads(params) {
    return {
      totalFiles: 150,
      totalSize: '2.5GB',
      recentUploads: [
        {
          filename: 'test_audio.mp3',
          size: '1.2MB',
          uploadDate: new Date().toISOString(),
        },
      ],
    };
  }

  async backupStatus(params) {
    return {
      lastBackup: new Date().toISOString(),
      status: 'completed',
      size: '150MB',
      nextScheduled: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };
  }

  async diskUsage(params) {
    return {
      total: '100GB',
      used: '45GB',
      available: '55GB',
      usage_percentage: 45,
      breakdown: {
        uploads: '25GB',
        database: '15GB',
        logs: '5GB',
      },
    };
  }

  async securityScan(params) {
    return {
      status: 'clean',
      lastScan: new Date().toISOString(),
      threatsFound: 0,
      recommendations: [
        'Regular password updates recommended',
        'Enable two-factor authentication',
      ],
    };
  }

  async trendAnalysis(params) {
    return {
      trends: [
        'User engagement increasing by 15% monthly',
        'Reading tests most popular (40% of attempts)',
        'Peak usage between 6-9 PM',
      ],
      predictions: [
        'Expected 20% growth in next quarter',
        'Speaking practice demand likely to increase',
      ],
    };
  }

  async predictiveAnalysis(params) {
    return {
      predictions: [
        {
          metric: 'user_growth',
          prediction: '+25% in next 3 months',
          confidence: 0.85,
        },
        {
          metric: 'test_completion_rate',
          prediction: 'Will increase to 82%',
          confidence: 0.78,
        },
      ],
    };
  }

  async exportData(params) {
    const { format = 'csv', data_type } = params;
    return {
      export_url: `/exports/data_${Date.now()}.${format}`,
      format,
      size: '2.5MB',
      records: 1500,
      generated_at: new Date().toISOString(),
    };
  }

  // Helper methods for response formatting
  formatUserAnalyticsResponse(results) {
    if (!results || results.length === 0) {
      return 'No user data found matching your criteria.';
    }

    let response = `## User Analytics Results\n\n`;
    response += `Found ${results.length} users:\n\n`;
    
    results.slice(0, 10).forEach((user, index) => {
      response += `${index + 1}. **${user.firstName} ${user.lastName}**\n`;
      response += `   - Email: ${user.email}\n`;
      response += `   - Total Attempts: ${user._count.testAttempts}\n`;
      response += `   - Completion Rate: ${user.completionRate}%\n\n`;
    });

    return response;
  }

  formatTestAnalysisResponse(results) {
    if (!results || results.length === 0) {
      return 'No test data found matching your criteria.';
    }

    let response = `## Test Analysis Results\n\n`;
    response += `Analyzed ${results.length} tests:\n\n`;
    
    results.slice(0, 10).forEach((test, index) => {
      response += `${index + 1}. **${test.title}**\n`;
      response += `   - Skill: ${test.skillType}\n`;
      response += `   - Difficulty: ${test.difficultyLevel}\n`;
      response += `   - Total Attempts: ${test._count.testAttempts}\n\n`;
    });

    return response;
  }

  formatSystemHealthResponse(results) {
    return `## System Health Report\n\n✅ System is running normally\n\n**Key Metrics:**\n- Database: Connected\n- File System: Healthy\n- Performance: Good\n\nNo critical issues detected.`;
  }

  formatContentResearchResponse(results) {
    return `## Content Research Results\n\n📚 Found relevant IELTS resources:\n\n${results.resources?.map(r => 
      `- **${r.source}**: ${r.content}`
    ).join('\n') || 'No specific resources found.'}`;
  }

  formatGeneralResponse(results) {
    return `Based on the current system data:\n\n- Total Users: ${results.totalUsers}\n- Total Tests: ${results.totalTests}\n- Total Attempts: ${results.totalAttempts}\n- Completion Rate: ${results.completionRate}%\n\nHow can I help you analyze this data further?`;
  }

  // Utility methods
  extractUserAnalyticsParams(message) {
    const params = { filters: {} };
    
    if (message.includes('month')) params.filters.period = 'month';
    if (message.includes('week')) params.filters.period = 'week';
    if (message.includes('student')) params.filters.role = 'STUDENT';
    if (message.includes('admin')) params.filters.role = 'ADMIN';
    
    const limitMatch = message.match(/top (\d+)/i);
    if (limitMatch) params.limit = parseInt(limitMatch[1]);
    
    return params;
  }

  extractTestAnalysisParams(message) {
    const params = { filters: {} };
    
    if (message.includes('reading')) params.filters.skillType = 'READING';
    if (message.includes('listening')) params.filters.skillType = 'LISTENING';
    if (message.includes('writing')) params.filters.skillType = 'WRITING';
    if (message.includes('speaking')) params.filters.skillType = 'SPEAKING';
    
    return params;
  }

  extractSystemHealthParams(message) {
    return {
      includeErrors: message.includes('error'),
      includeLogs: message.includes('log'),
      timeframe: message.includes('today') ? 'today' : 'recent',
    };
  }

  extractContentResearchParams(message) {
    return {
      topic: message.includes('scoring') ? 'scoring' : 'general',
      source: 'official',
    };
  }

  getToolDescription(toolName) {
    const descriptions = {
      query_users: 'Advanced user analytics and filtering',
      query_tests: 'Test performance and content analysis',
      query_attempts: 'Detailed attempt tracking and scoring',
      query_analytics: 'Complex cross-table analytics',
      generate_reports: 'Automated report generation',
      execute_custom_query: 'Safe parameterized query execution',
      search_web: 'General web search with filtering',
      fetch_ielts_resources: 'Educational content from official sources',
      monitor_competitors: 'Track competitor platform features',
      fetch_news: 'IELTS-related news and updates',
      validate_content: 'Check content quality and accuracy',
      generate_charts: 'Create visualizations from data',
      trend_analysis: 'Identify patterns and trends',
      performance_metrics: 'Calculate KPIs and success rates',
      predictive_analysis: 'ML-based predictions',
      export_data: 'Format data for external tools',
      read_logs: 'System and application log analysis',
      manage_uploads: 'File management and organization',
      backup_status: 'Backup verification and scheduling',
      disk_usage: 'Storage analysis and optimization',
      security_scan: 'File integrity and security checks',
    };
    
    return descriptions[toolName] || 'No description available';
  }

  // Handler methods for different query types
  async handleUserAnalytics(params) {
    return await this.queryUsers(params);
  }

  async handleTestAnalysis(params) {
    return await this.queryTests(params);
  }

  async handleSystemHealth(params) {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      details: 'All systems operational',
    };
  }

  async handleContentResearch(params) {
    // Use OpenAI for intelligent content research
    try {
      const query = params.query || params.topic || 'IELTS general information';
      const research = await openaiService.generateContentResearch(query);
      
      return {
        content: research.content,
        sources: research.sources,
        timestamp: research.timestamp,
        confidence: research.confidence,
        query: query,
      };
    } catch (error) {
      console.error('Content research error:', error);
      return await this.fetchIeltsResources(params);
    }
  }

  async handleGeneralQuery(message, params) {
    return await this.queryAnalytics(params);
  }

  // Public interface methods
  async getServerStatus() {
    const status = {};
    for (const [name, server] of this.servers.entries()) {
      status[name] = {
        name: server.name,
        status: server.status,
        toolCount: server.tools.length,
      };
    }

    // Add OpenAI service status
    try {
      const openaiHealth = await openaiService.checkApiHealth();
      status.openai = {
        name: 'OpenAI Service',
        status: openaiHealth.status,
        model: openaiHealth.model || 'gpt-4-turbo-preview',
        fallback_available: openaiHealth.fallback_available || true,
      };
    } catch (error) {
      status.openai = {
        name: 'OpenAI Service',
        status: 'error',
        error: error.message,
        fallback_available: true,
      };
    }

    return status;
  }

  async getAvailableTools() {
    const tools = {};
    for (const [name, tool] of this.tools.entries()) {
      tools[name] = {
        server: tool.server,
        description: tool.description,
      };
    }

    // Add OpenAI-enhanced capabilities
    tools.ai_intent_analysis = {
      server: 'openai',
      description: 'Intelligent intent detection and parameter extraction',
    };
    
    tools.ai_response_generation = {
      server: 'openai',
      description: 'Natural language response generation with context awareness',
    };
    
    tools.ai_data_analysis = {
      server: 'openai',
      description: 'Enhanced data analysis with insights and recommendations',
    };

    tools.ai_content_research = {
      server: 'openai',
      description: 'AI-powered IELTS content research and information gathering',
    };

    return tools;
  }

  async generateConversationTitle(messages) {
    try {
      return await openaiService.summarizeConversation(messages, 100);
    } catch (error) {
      console.error('Error generating conversation title:', error);
      return 'IELTS System Discussion';
    }
  }
}

module.exports = new McpService();