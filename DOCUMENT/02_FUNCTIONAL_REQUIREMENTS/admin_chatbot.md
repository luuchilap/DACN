# Admin Chatbot Feature Documentation

## Overview

The Admin Chatbot is an AI-powered assistant designed exclusively for administrators of the IELTS Practice System. This intelligent agent provides comprehensive support for system management, data analysis, and operational tasks through natural language interaction.

## Key Capabilities

### 1. AI Agent Functionality
- **Natural Language Processing**: Understands complex queries in conversational English
- **Context Awareness**: Maintains conversation context for multi-turn interactions
- **Intent Recognition**: Automatically detects admin intentions and routes to appropriate functions
- **Intelligent Responses**: Provides detailed, contextual answers with actionable insights

### 2. Database Query Engine
- **Advanced Data Analytics**: Complex queries across all system tables
- **Real-time Statistics**: Live system metrics and performance data
- **Historical Analysis**: Trend analysis and comparative reports
- **Data Visualization**: Generates charts and graphs for key metrics
- **Custom Reports**: On-demand report generation with filtering and aggregation

### 3. MCP Server Integration
- **Database MCP Server**: Direct Prisma/PostgreSQL access with secure query execution
- **Web Research MCP Server**: Internet browsing and content fetching capabilities
- **Analytics MCP Server**: Advanced data processing and visualization tools
- **File System MCP Server**: Access to uploads, logs, and system files
- **External API MCP Server**: Integration with educational and IELTS resources

## Core Features

### 1. System Management Assistant
```
Examples of queries:
- "Show me all tests created in the last month"
- "Which users have attempted tests but never completed them?"
- "Generate a report of the most challenging questions"
- "What's the average band score for Reading tests this week?"
```

### 2. User Analytics & Insights
```
Capabilities:
- User behavior analysis
- Performance trend identification
- Learning path optimization suggestions
- Risk assessment (users likely to abandon platform)
- Engagement metrics and recommendations
```

### 3. Content Management Support
```
Features:
- Test performance analysis
- Question difficulty assessment
- Content gap identification
- Automated content suggestions
- Quality assurance recommendations
```

### 4. Operational Intelligence
```
Functions:
- System health monitoring
- Error pattern detection
- Performance optimization suggestions
- Resource utilization analysis
- Maintenance scheduling recommendations
```

## Technical Architecture

### 1. MCP Server Architecture

#### Database MCP Server (`ielts-database-mcp`)
```typescript
Tools provided:
- query_users: Advanced user analytics and filtering
- query_tests: Test performance and content analysis  
- query_attempts: Detailed attempt tracking and scoring
- query_analytics: Complex cross-table analytics
- generate_reports: Automated report generation
- execute_custom_query: Safe parameterized query execution
```

#### Web Research MCP Server (`ielts-web-research-mcp`)
```typescript
Tools provided:
- search_web: General web search with filtering
- fetch_ielts_resources: Educational content from official sources
- monitor_competitors: Track competitor platform features
- fetch_news: IELTS-related news and updates
- validate_content: Check content quality and accuracy
```

#### Analytics MCP Server (`ielts-analytics-mcp`)
```typescript
Tools provided:
- generate_charts: Create visualizations from data
- trend_analysis: Identify patterns and trends
- performance_metrics: Calculate KPIs and success rates
- predictive_analysis: ML-based predictions
- export_data: Format data for external tools
```

#### File System MCP Server (`ielts-filesystem-mcp`)
```typescript
Tools provided:
- read_logs: System and application log analysis
- manage_uploads: File management and organization
- backup_status: Backup verification and scheduling
- disk_usage: Storage analysis and optimization
- security_scan: File integrity and security checks
```

### 2. Core Components

#### Chatbot Engine
- **NLP Processor**: Advanced language understanding with context awareness
- **MCP Tool Router**: Intelligently routes queries to appropriate MCP servers
- **Response Generator**: Formats MCP server results into human-readable responses
- **Context Manager**: Maintains conversation state and cross-tool context

#### MCP Integration Layer
- **MCP Client Manager**: Handles connections to multiple MCP servers
- **Tool Discovery**: Dynamic discovery of available MCP tools
- **Result Aggregator**: Combines results from multiple MCP servers
- **Error Handler**: Manages MCP server failures and fallbacks

#### Security & Access Control
- **MCP Permission Manager**: Controls access to MCP server tools
- **Query Validator**: Validates and sanitizes MCP tool parameters
- **Audit Logger**: Tracks all MCP tool usage and results
- **Rate Limiter**: Prevents abuse of expensive MCP operations

### 3. Security Framework

#### Access Control
- **Admin-Only Access**: Restricted to users with ADMIN role
- **MCP Tool Permissions**: Fine-grained control over MCP server access
- **Session Management**: Secure session handling with JWT
- **Audit Logging**: Complete interaction and MCP usage history

#### Data Protection
- **MCP Parameter Validation**: Secure parameter passing to MCP servers
- **Result Filtering**: Sensitive data masking in MCP responses
- **Connection Security**: Encrypted communication with MCP servers
- **Tool Isolation**: MCP servers run in isolated environments

## Database Schema Extensions

### New Tables Required

#### ChatbotConversation
```sql
model ChatbotConversation {
  id          String   @id @default(cuid())
  adminId     String   @map("admin_id")
  title       String?  // Auto-generated conversation title
  startedAt   DateTime @default(now()) @map("started_at")
  lastActive  DateTime @updatedAt @map("last_active")
  status      ConversationStatus @default(ACTIVE)
  metadata    Json?    // Additional conversation context
  
  // Relations
  admin       User @relation(fields: [adminId], references: [id], onDelete: Cascade)
  messages    ChatbotMessage[]
  
  @@map("chatbot_conversations")
}
```

#### ChatbotMessage
```sql
model ChatbotMessage {
  id             String   @id @default(cuid())
  conversationId String   @map("conversation_id")
  messageType    MessageType // USER or ASSISTANT
  content        String
  metadata       Json?    // Query details, execution time, etc.
  timestamp      DateTime @default(now())
  tokensUsed     Int?     @map("tokens_used")
  executionTime  Int?     @map("execution_time") // in milliseconds
  
  // Relations
  conversation ChatbotConversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  
  @@map("chatbot_messages")
}
```

#### ChatbotQuery
```sql
model ChatbotQuery {
  id             String   @id @default(cuid())
  adminId        String   @map("admin_id")
  query          String   // Original natural language query
  parsedQuery    Json     @map("parsed_query") // Structured query representation
  sqlQuery       String?  @map("sql_query") // Generated SQL (if applicable)
  results        Json?    // Query results
  executionTime  Int      @map("execution_time") // in milliseconds
  status         QueryStatus @default(SUCCESS)
  errorMessage   String?  @map("error_message")
  timestamp      DateTime @default(now())
  
  // Relations
  admin User @relation(fields: [adminId], references: [id], onDelete: Cascade)
  
  @@map("chatbot_queries")
}
```

### Enums
```sql
enum ConversationStatus {
  ACTIVE
  ARCHIVED
  DELETED
}

enum MessageType {
  USER
  ASSISTANT
}

enum QueryStatus {
  SUCCESS
  ERROR
  TIMEOUT
  CANCELLED
}
```

## API Endpoints

### Chatbot Management
```
POST   /api/admin/chatbot/conversations          # Start new conversation
GET    /api/admin/chatbot/conversations          # List conversations
GET    /api/admin/chatbot/conversations/:id      # Get conversation details
DELETE /api/admin/chatbot/conversations/:id      # Delete conversation
PUT    /api/admin/chatbot/conversations/:id      # Update conversation (archive, etc.)
```

### Message Handling
```
POST   /api/admin/chatbot/conversations/:id/messages  # Send message to chatbot
GET    /api/admin/chatbot/conversations/:id/messages  # Get conversation history
```

### MCP Tool Integration
```
POST   /api/admin/chatbot/tools/database              # Execute database MCP tools
POST   /api/admin/chatbot/tools/web-research          # Execute web research MCP tools  
POST   /api/admin/chatbot/tools/analytics             # Execute analytics MCP tools
POST   /api/admin/chatbot/tools/filesystem            # Execute filesystem MCP tools
GET    /api/admin/chatbot/tools/available             # List available MCP tools
GET    /api/admin/chatbot/tools/status                # Check MCP server status
```

### Query Analytics
```
GET    /api/admin/chatbot/analytics              # Chatbot usage analytics
GET    /api/admin/chatbot/queries                # Query history and performance
GET    /api/admin/chatbot/popular-queries        # Most common queries
```

### System Integration
```
GET    /api/admin/chatbot/mcp/servers                 # List connected MCP servers
POST   /api/admin/chatbot/mcp/servers/:id/restart     # Restart MCP server
GET    /api/admin/chatbot/mcp/tools                   # Get all available MCP tools
POST   /api/admin/chatbot/mcp/test-connection         # Test MCP server connectivity
```

## Query Examples & Use Cases

### 1. User Analytics (via Database MCP Server)
```
Query: "Show me the top 10 users by test completion rate this month"

MCP Tool Usage: 
- query_users with filters: {period: "month", orderBy: "completion_rate", limit: 10}
- generate_charts for visualization

Response: Generates analysis with:
- User names and completion rates
- Comparison to previous month  
- Visual chart of performance
- Recommendations for user engagement
```

### 2. Test Performance Analysis (via Analytics MCP Server)
```
Query: "Which Reading test questions have the lowest success rate?"

MCP Tool Usage:
- query_tests with filters: {skillType: "READING"}
- performance_metrics for success rate calculation
- generate_charts for difficulty visualization

Response: Provides:
- Question details with success percentages
- Difficulty analysis charts
- Common wrong answers
- Suggestions for question improvement
```

### 3. System Health Monitoring (via File System MCP Server)
```
Query: "Are there any performance issues with the platform today?"

MCP Tool Usage:
- read_logs with filters: {date: "today", level: "error"}
- disk_usage for storage analysis
- security_scan for integrity check

Response: Analyzes:
- Server response times
- Database query performance
- Error rates and patterns
- User experience metrics
```

### 4. Content Research (via Web Research MCP Server)
```
Query: "Find the latest IELTS scoring guidelines and best practices"

MCP Tool Usage:
- fetch_ielts_resources from official sources
- search_web with filters: {domain: "ielts.org", year: "2024"}
- validate_content for accuracy verification

Response: Provides:
- Latest official scoring criteria
- Updated test format changes
- Best practice recommendations
- Implementation suggestions for platform
```

## Implementation Phases

### Phase 1: MCP Server Setup (Weeks 1-2)
- Database MCP server development and testing
- Basic API endpoints for chatbot
- Authentication and security framework
- Initial MCP client integration

### Phase 2: Core Chatbot Engine (Weeks 3-4)
- NLP processor and MCP tool router
- Conversation management system
- Database schema implementation
- Web Research MCP server integration

### Phase 3: Advanced MCP Integration (Weeks 5-6)
- Analytics and File System MCP servers
- Complex multi-tool query processing
- Advanced conversation features
- Performance optimization

### Phase 4: Enhancement & Testing (Weeks 7-8)
- Comprehensive MCP server testing
- Security audit and hardening
- Documentation completion
- Admin training materials

## Success Metrics

### Performance Indicators
- **Query Accuracy**: >95% successful MCP tool routing and execution
- **Response Time**: <3 seconds for complex multi-tool queries
- **User Satisfaction**: >4.5/5 admin rating
- **System Adoption**: >80% of admins using weekly

### Technical Metrics
- **MCP Server Uptime**: 99.9% availability across all servers
- **Tool Success Rate**: <1% failed MCP tool executions
- **Token Efficiency**: Optimized AI model usage with MCP integration
- **Database Performance**: No query degradation with MCP layer

## Security Considerations

### Data Access Controls
- Role-based permissions for MCP tool access
- Tool-specific authorization rules
- Sensitive data masking in MCP responses
- Complete MCP interaction audit trails

### MCP Security
- Isolated MCP server environments
- Encrypted communication channels
- Parameter validation and sanitization
- MCP server health monitoring and alerts

## Maintenance & Monitoring

### Automated Monitoring
- MCP server performance and availability tracking
- Tool execution success rate monitoring
- Cross-server query pattern analysis
- Automated MCP server restart on failures

### Regular Maintenance
- MCP server update and patch management
- Tool performance optimization reviews
- Security audit of MCP interactions
- MCP server capacity planning

## Future Enhancements

### Advanced MCP Features
- Custom MCP server development for specific needs
- Multi-server query orchestration and workflows
- MCP server auto-scaling based on demand
- Advanced tool chaining and conditional execution

### Integration Expansions
- Third-party education platform MCP servers
- Advanced visualization and BI tool integration
- Real-time notification and alert MCP servers
- Mobile application MCP server support

## MCP Server Development Guide

### Required MCP Servers

1. **Database MCP Server** (`ielts-database-mcp`)
   - Prisma client integration
   - Secure query execution
   - Result formatting and aggregation

2. **Web Research MCP Server** (`ielts-web-research-mcp`)
   - Web scraping and content fetching
   - API integration for educational resources
   - Content validation and quality checking

3. **Analytics MCP Server** (`ielts-analytics-mcp`)
   - Data visualization generation
   - Statistical analysis and reporting
   - Trend detection and predictions

4. **File System MCP Server** (`ielts-filesystem-mcp`)
   - Log file analysis
   - Upload management
   - System health monitoring

This MCP-based architecture ensures the chatbot has robust, secure, and scalable access to all necessary system capabilities while maintaining proper separation of concerns and security boundaries.