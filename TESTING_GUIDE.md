# Chatbot Testing Guide

## Prerequisites

### 1. Environment Setup
Ensure your `.env` file contains:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/ielts_db
JWT_SECRET=your_jwt_secret_here
OPENAI_API_KEY=your_openai_api_key_here
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### 2. Database Setup
```bash
# Generate Prisma client with new schema
npm run db:generate

# Push schema changes to database
npm run db:push

# Seed database with test data
npm run db:seed
```

### 3. Install Dependencies
```bash
# Install OpenAI package
npm install openai@^4.24.0

# Install all dependencies
npm install
```

## Step-by-Step Testing Guide

### Step 1: Start the Server
```bash
npm run dev
```

Server should start on `http://localhost:4000`

### Step 2: Get Admin Authentication Token

**Request:**
```http
POST http://localhost:4000/api/auth/login
Content-Type: application/json

{
  "email": "admin@ielts.com",
  "password": "Admin123!"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "admin_id_here",
      "email": "admin@ielts.com",
      "firstName": "Admin",
      "lastName": "User",
      "role": "ADMIN"
    }
  }
}
```

**Copy the token for subsequent requests.**

### Step 3: Test Chatbot Endpoints

#### 3.1 Create a New Conversation

**Request:**
```http
POST http://localhost:4000/api/admin/chatbot/conversations
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "title": "Test Conversation"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Conversation created successfully",
  "data": {
    "conversation": {
      "id": "conversation_id_here",
      "adminId": "admin_id",
      "title": "Test Conversation",
      "status": "ACTIVE",
      "startedAt": "2024-01-01T00:00:00.000Z",
      "lastActive": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

#### 3.2 Send a Message to Chatbot

**Request:**
```http
POST http://localhost:4000/api/admin/chatbot/conversations/{conversation_id}/messages
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json

{
  "content": "Show me the total number of users in the system"
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "userMessage": {
      "id": "message_id",
      "conversationId": "conversation_id",
      "messageType": "USER",
      "content": "Show me the total number of users in the system",
      "timestamp": "2024-01-01T00:00:00.000Z"
    },
    "assistantMessage": {
      "id": "assistant_message_id",
      "conversationId": "conversation_id", 
      "messageType": "ASSISTANT",
      "content": "## System User Analytics\n\n**Total Users**: 150\n- **Students**: 145\n- **Admins**: 5\n\n## 🔍 Additional Insights\n- User registration increased by 12% this month\n- Most active users are in intermediate level\n\n## 💡 Recommendations\n- Continue current user acquisition strategies\n- Focus on beginner user onboarding",
      "metadata": {
        "toolsUsed": ["query_users", "query_analytics"],
        "executionTime": 1500,
        "success": true
      },
      "timestamp": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

#### 3.3 Test Different Query Types

**User Analytics Query:**
```json
{
  "content": "Show me the top 10 users by test completion rate this month"
}
```

**Test Analysis Query:**
```json
{
  "content": "Which Reading test questions have the lowest success rate?"
}
```

**System Health Query:**
```json
{
  "content": "Are there any performance issues with the platform today?"
}
```

**Content Research Query:**
```json
{
  "content": "Find the latest IELTS scoring guidelines and best practices"
}
```

#### 3.4 Get Conversation History

**Request:**
```http
GET http://localhost:4000/api/admin/chatbot/conversations/{conversation_id}
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "conversation": {
      "id": "conversation_id",
      "title": "Test Conversation",
      "status": "ACTIVE",
      "messages": [
        {
          "id": "message_1",
          "messageType": "USER",
          "content": "Show me the total number of users",
          "timestamp": "2024-01-01T00:00:00.000Z"
        },
        {
          "id": "message_2", 
          "messageType": "ASSISTANT",
          "content": "## System User Analytics...",
          "timestamp": "2024-01-01T00:00:01.000Z"
        }
      ]
    }
  }
}
```

#### 3.5 Test MCP Server Status

**Request:**
```http
GET http://localhost:4000/api/admin/chatbot/mcp/status
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "status": {
      "database": {
        "name": "ielts-database-mcp",
        "status": "active",
        "toolCount": 6
      },
      "web-research": {
        "name": "ielts-web-research-mcp", 
        "status": "active",
        "toolCount": 5
      },
      "analytics": {
        "name": "ielts-analytics-mcp",
        "status": "active", 
        "toolCount": 5
      },
      "filesystem": {
        "name": "ielts-filesystem-mcp",
        "status": "active",
        "toolCount": 5
      },
      "openai": {
        "name": "OpenAI Service",
        "status": "healthy",
        "model": "gpt-4-turbo-preview",
        "fallback_available": true
      }
    }
  }
}
```

#### 3.6 Get Available Tools

**Request:**
```http
GET http://localhost:4000/api/admin/chatbot/mcp/tools
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "tools": {
      "query_users": {
        "server": "database",
        "description": "Advanced user analytics and filtering"
      },
      "ai_intent_analysis": {
        "server": "openai",
        "description": "Intelligent intent detection and parameter extraction"
      },
      "ai_response_generation": {
        "server": "openai", 
        "description": "Natural language response generation with context awareness"
      }
    }
  }
}
```

#### 3.7 Get Chatbot Analytics

**Request:**
```http
GET http://localhost:4000/api/admin/chatbot/analytics
Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalConversations": 5,
      "totalMessages": 20,
      "totalQueries": 10,
      "successfulQueries": 9,
      "successRate": "90.0",
      "avgExecutionTime": 1200
    },
    "recentActivity": [
      {
        "id": "conv_1",
        "title": "Test Conversation",
        "lastActive": "2024-01-01T00:00:00.000Z",
        "_count": {
          "messages": 4
        }
      }
    ]
  }
}
```

## Testing with cURL Commands

### Create Conversation
```bash
curl -X POST http://localhost:4000/api/admin/chatbot/conversations \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Chat"}'
```

### Send Message
```bash
curl -X POST http://localhost:4000/api/admin/chatbot/conversations/CONV_ID/messages \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"content": "Show me user statistics"}'
```

### Get MCP Status
```bash
curl -X GET http://localhost:4000/api/admin/chatbot/mcp/status \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Common Issues & Troubleshooting

### 1. OpenAI API Errors
**Error:** `OpenAI API key not configured`
**Solution:** Ensure `OPENAI_API_KEY` is set in `.env` file

### 2. Database Connection Issues
**Error:** `Prisma connection failed`
**Solution:** 
- Check `DATABASE_URL` in `.env`
- Run `npm run db:push` to sync schema
- Ensure PostgreSQL is running

### 3. Authentication Errors
**Error:** `Admin access required`
**Solution:** 
- Ensure you're using an admin account token
- Check token expiration (24 hours)
- Verify user role is 'ADMIN'

### 4. Conversation Not Found
**Error:** `Conversation not found`
**Solution:**
- Verify conversation ID in request
- Ensure conversation belongs to authenticated admin
- Check conversation status is 'ACTIVE'

## Test Data Verification

### Check Database Records
```sql
-- Check conversations
SELECT * FROM chatbot_conversations;

-- Check messages  
SELECT * FROM chatbot_messages;

-- Check queries
SELECT * FROM chatbot_queries;

-- Check users
SELECT id, email, role FROM users WHERE role = 'ADMIN';
```

### Verify OpenAI Integration
The chatbot should:
- Provide intelligent, contextual responses
- Include insights and recommendations
- Format responses with proper markdown
- Handle fallback gracefully if OpenAI fails

## Performance Testing

### Load Testing
Test multiple concurrent conversations:
1. Create 5-10 conversations simultaneously
2. Send messages to each conversation
3. Monitor response times and system performance

### Token Usage Monitoring
Monitor OpenAI token usage in console logs and consider:
- Response length optimization
- Request frequency limits
- Cost monitoring

This testing guide ensures your chatbot is fully functional with proper OpenAI integration and MCP server capabilities!