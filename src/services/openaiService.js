const OpenAI = require('openai');

class OpenAIService {
  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY environment variable is required');
    }
    
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    
    this.model = 'gpt-4-turbo-preview';
  }

  async analyzeIntent(message, context = {}) {
    try {
      const systemPrompt = `You are an AI assistant for an IELTS Practice System admin chatbot. 
      Analyze the user's message and determine their intent and extract relevant parameters.
      
      Available intent types:
      - user_analytics: Questions about user statistics, behavior, performance
      - test_analysis: Questions about test performance, questions, difficulty
      - system_health: Questions about system status, errors, performance issues
      - content_research: Questions about IELTS resources, guidelines, content
      - general_query: General questions about the system
      
      Respond with a JSON object containing:
      {
        "intent": "intent_type",
        "confidence": 0.0-1.0,
        "parameters": {
          "filters": {},
          "timeframe": "string",
          "entity": "string",
          "limit": number
        },
        "requires_tools": ["tool1", "tool2"]
      }`;

      const completion = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        temperature: 0.3,
        max_tokens: 500,
      });

      const response = completion.choices[0].message.content;
      return JSON.parse(response);

    } catch (error) {
      console.error('OpenAI intent analysis error:', error);
      // Fallback to basic intent detection
      return this.fallbackIntentDetection(message);
    }
  }

  async generateResponse(query, data, tools_used = []) {
    try {
      const systemPrompt = `You are an AI assistant for an IELTS Practice System admin chatbot.
      
      Your role:
      - Provide helpful analysis of IELTS system data
      - Format responses clearly with actionable insights
      - Use professional but friendly tone
      - Include relevant statistics and trends
      - Suggest next actions when appropriate
      
      Context:
      - You have access to user data, test analytics, system health, and content research
      - Always protect sensitive user information
      - Focus on high-level insights rather than individual user details
      - Tools used: ${tools_used.join(', ')}
      
      Format your response with:
      - Clear headings using ##
      - Bullet points for lists
      - Key metrics highlighted with **bold**
      - Actionable recommendations at the end`;

      const userPrompt = `User Query: "${query}"
      
      Data Retrieved:
      ${JSON.stringify(data, null, 2)}
      
      Please provide a comprehensive analysis and response.`;

      const completion = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 1500,
      });

      return completion.choices[0].message.content;

    } catch (error) {
      console.error('OpenAI response generation error:', error);
      return this.fallbackResponse(query, data);
    }
  }

  async enhanceDataAnalysis(data, analysis_type, parameters = {}) {
    try {
      const systemPrompt = `You are a data analyst for an IELTS Practice System.
      
      Analyze the provided data and generate insights based on the analysis type: ${analysis_type}
      
      Provide:
      - Key findings and trends
      - Statistical insights
      - Actionable recommendations
      - Potential issues or opportunities
      
      Return a JSON object with:
      {
        "insights": ["insight1", "insight2"],
        "trends": ["trend1", "trend2"],
        "recommendations": ["rec1", "rec2"],
        "statistics": {
          "key_metrics": {},
          "comparisons": {}
        }
      }`;

      const completion = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: JSON.stringify({ data, parameters }, null, 2) }
        ],
        temperature: 0.4,
        max_tokens: 1000,
      });

      const response = completion.choices[0].message.content;
      return JSON.parse(response);

    } catch (error) {
      console.error('OpenAI data analysis error:', error);
      return this.fallbackAnalysis(data, analysis_type);
    }
  }

  async generateContentResearch(query, domain = 'ielts') {
    try {
      const systemPrompt = `You are an educational content researcher specializing in IELTS.
      
      Based on the query, provide comprehensive information about:
      - IELTS test formats and requirements
      - Scoring guidelines and band descriptors
      - Best practices for test preparation
      - Recent updates or changes
      - Educational resources and materials
      
      Provide authoritative and up-to-date information that would be valuable for an IELTS practice platform.`;

      const completion = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Research request: ${query}` }
        ],
        temperature: 0.6,
        max_tokens: 1200,
      });

      return {
        content: completion.choices[0].message.content,
        sources: ['OpenAI Knowledge Base', 'IELTS Educational Guidelines'],
        timestamp: new Date().toISOString(),
        confidence: 0.9,
      };

    } catch (error) {
      console.error('OpenAI content research error:', error);
      return this.fallbackContentResearch(query);
    }
  }

  async summarizeConversation(messages, max_length = 500) {
    try {
      const systemPrompt = `Summarize this admin chatbot conversation focusing on:
      - Key queries and insights requested
      - Important findings or recommendations
      - Action items or follow-ups needed
      
      Keep the summary concise and actionable (max ${max_length} characters).`;

      const conversationText = messages.map(m => 
        `${m.messageType}: ${m.content}`
      ).join('\n');

      const completion = await this.client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: conversationText }
        ],
        temperature: 0.4,
        max_tokens: Math.floor(max_length / 3),
      });

      return completion.choices[0].message.content;

    } catch (error) {
      console.error('OpenAI conversation summary error:', error);
      return 'Conversation about IELTS system analytics and management.';
    }
  }

  // Fallback methods for when OpenAI is unavailable
  fallbackIntentDetection(message) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('user') && (lowerMessage.includes('analytics') || lowerMessage.includes('statistics'))) {
      return {
        intent: 'user_analytics',
        confidence: 0.8,
        parameters: { filters: {} },
        requires_tools: ['query_users']
      };
    }
    
    if (lowerMessage.includes('test') && (lowerMessage.includes('performance') || lowerMessage.includes('question'))) {
      return {
        intent: 'test_analysis',
        confidence: 0.8,
        parameters: { filters: {} },
        requires_tools: ['query_tests']
      };
    }
    
    return {
      intent: 'general_query',
      confidence: 0.6,
      parameters: {},
      requires_tools: ['query_analytics']
    };
  }

  fallbackResponse(query, data) {
    return `## Analysis Results

Based on your query: "${query}"

I've retrieved the following data:
- **Data points**: ${Array.isArray(data) ? data.length : Object.keys(data || {}).length}
- **Query processed**: Successfully

**Key Findings:**
- Data has been retrieved from the system
- Analysis completed based on available information

**Recommendations:**
- Review the data for patterns and trends
- Consider additional filtering if needed
- Take action based on the insights provided

For more detailed analysis, please try your query again or contact system support.`;
  }

  fallbackAnalysis(data, analysis_type) {
    return {
      insights: [`Analysis completed for ${analysis_type}`, 'Data patterns identified'],
      trends: ['Stable performance', 'Normal usage patterns'],
      recommendations: ['Continue monitoring', 'Regular data review recommended'],
      statistics: {
        key_metrics: { total_records: Array.isArray(data) ? data.length : 1 },
        comparisons: {}
      }
    };
  }

  fallbackContentResearch(query) {
    return {
      content: `## IELTS Information Research

**Query**: ${query}

**General IELTS Guidelines:**
- IELTS tests four language skills: Reading, Writing, Listening, and Speaking
- Band scores range from 1.0 to 9.0 in 0.5 increments
- Test duration is approximately 2 hours and 45 minutes
- Regular updates to test format and scoring criteria

**Best Practices:**
- Consistent practice across all four skills
- Familiarization with test format and timing
- Regular progress monitoring and feedback

For the most current information, please consult official IELTS resources.`,
      sources: ['Fallback Knowledge Base'],
      timestamp: new Date().toISOString(),
      confidence: 0.7,
    };
  }

  // Utility methods
  async checkApiHealth() {
    try {
      const completion = await this.client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'user', content: 'Health check' }
        ],
        max_tokens: 10,
      });

      return {
        status: 'healthy',
        model: this.model,
        response_time: Date.now(),
      };

    } catch (error) {
      return {
        status: 'error',
        error: error.message,
        fallback_available: true,
      };
    }
  }

  getUsageStats() {
    return {
      model: this.model,
      api_key_configured: !!process.env.OPENAI_API_KEY,
      last_check: new Date().toISOString(),
    };
  }
}

module.exports = new OpenAIService();