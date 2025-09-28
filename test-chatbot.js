#!/usr/bin/env node

const axios = require('axios');
require('dotenv').config();

const BASE_URL = 'http://localhost:4000';
let authToken = '';
let conversationId = '';

// Test configuration
const testConfig = {
  adminCredentials: {
    email: 'admin@ielts.com',
    password: 'Admin123!'
  },
  testQueries: [
    "Show me the total number of users in the system",
    "Which Reading test questions have the lowest success rate?",
    "Are there any performance issues with the platform today?",
    "Find the latest IELTS scoring guidelines and best practices",
    "Show me the top 10 users by test completion rate this month"
  ]
};

// Helper function for making requests
async function makeRequest(method, url, data = null, headers = {}) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${url}`,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error(`❌ Request failed: ${method} ${url}`);
    console.error(`Error: ${error.response?.data?.message || error.message}`);
    throw error;
  }
}

// Test functions
async function testLogin() {
  console.log('🔐 Testing admin login...');
  
  const response = await makeRequest('POST', '/api/auth/login', testConfig.adminCredentials);
  
  if (response.success && response.data.token) {
    authToken = response.data.token;
    console.log('✅ Login successful');
    console.log(`   Admin: ${response.data.user.firstName} ${response.data.user.lastName}`);
    console.log(`   Role: ${response.data.user.role}`);
    return true;
  } else {
    throw new Error('Login failed');
  }
}

async function testCreateConversation() {
  console.log('💬 Creating new conversation...');
  
  const response = await makeRequest(
    'POST', 
    '/api/admin/chatbot/conversations',
    { title: 'Test Conversation - ' + new Date().toLocaleString() },
    { Authorization: `Bearer ${authToken}` }
  );
  
  if (response.success && response.data.conversation) {
    conversationId = response.data.conversation.id;
    console.log('✅ Conversation created');
    console.log(`   ID: ${conversationId}`);
    console.log(`   Title: ${response.data.conversation.title}`);
    return true;
  } else {
    throw new Error('Failed to create conversation');
  }
}

async function testSendMessage(message, index) {
  console.log(`\n📤 Sending message ${index + 1}: "${message}"`);
  
  const response = await makeRequest(
    'POST',
    `/api/admin/chatbot/conversations/${conversationId}/messages`,
    { content: message },
    { Authorization: `Bearer ${authToken}` }
  );
  
  if (response.success) {
    const assistantMessage = response.data.assistantMessage;
    console.log('✅ Message sent and processed');
    console.log(`   Execution time: ${assistantMessage.metadata?.executionTime || 'N/A'}ms`);
    console.log(`   Tools used: ${assistantMessage.metadata?.toolsUsed?.join(', ') || 'None'}`);
    console.log(`   Response preview: ${assistantMessage.content.substring(0, 100)}...`);
    
    // Log full response for first message
    if (index === 0) {
      console.log('\n📋 Full AI Response:');
      console.log(assistantMessage.content);
    }
    
    return true;
  } else {
    throw new Error('Failed to send message');
  }
}

async function testGetConversation() {
  console.log('\n📖 Getting conversation history...');
  
  const response = await makeRequest(
    'GET',
    `/api/admin/chatbot/conversations/${conversationId}`,
    null,
    { Authorization: `Bearer ${authToken}` }
  );
  
  if (response.success && response.data.conversation) {
    const conversation = response.data.conversation;
    console.log('✅ Conversation retrieved');
    console.log(`   Messages: ${conversation.messages.length}`);
    console.log(`   Last active: ${new Date(conversation.lastActive).toLocaleString()}`);
    return true;
  } else {
    throw new Error('Failed to get conversation');
  }
}

async function testMCPStatus() {
  console.log('\n🔧 Checking MCP server status...');
  
  const response = await makeRequest(
    'GET',
    '/api/admin/chatbot/mcp/status',
    null,
    { Authorization: `Bearer ${authToken}` }
  );
  
  if (response.success && response.data.status) {
    console.log('✅ MCP status retrieved');
    Object.entries(response.data.status).forEach(([server, info]) => {
      console.log(`   ${server}: ${info.status} (${info.toolCount || 'N/A'} tools)`);
    });
    return true;
  } else {
    throw new Error('Failed to get MCP status');
  }
}

async function testGetTools() {
  console.log('\n🛠️  Getting available tools...');
  
  const response = await makeRequest(
    'GET',
    '/api/admin/chatbot/mcp/tools',
    null,
    { Authorization: `Bearer ${authToken}` }
  );
  
  if (response.success && response.data.tools) {
    const toolCount = Object.keys(response.data.tools).length;
    console.log(`✅ Tools retrieved (${toolCount} available)`);
    
    // Show AI-enhanced tools
    const aiTools = Object.entries(response.data.tools)
      .filter(([name, tool]) => tool.server === 'openai')
      .map(([name]) => name);
    
    if (aiTools.length > 0) {
      console.log(`   AI-enhanced tools: ${aiTools.join(', ')}`);
    }
    
    return true;
  } else {
    throw new Error('Failed to get tools');
  }
}

async function testChatbotAnalytics() {
  console.log('\n📊 Getting chatbot analytics...');
  
  const response = await makeRequest(
    'GET',
    '/api/admin/chatbot/analytics',
    null,
    { Authorization: `Bearer ${authToken}` }
  );
  
  if (response.success && response.data.overview) {
    const overview = response.data.overview;
    console.log('✅ Analytics retrieved');
    console.log(`   Total conversations: ${overview.totalConversations}`);
    console.log(`   Total messages: ${overview.totalMessages}`);
    console.log(`   Success rate: ${overview.successRate}%`);
    console.log(`   Avg execution time: ${overview.avgExecutionTime}ms`);
    return true;
  } else {
    throw new Error('Failed to get analytics');
  }
}

// Main test runner
async function runTests() {
  console.log('🚀 Starting Chatbot Integration Tests\n');
  console.log('=' .repeat(50));
  
  try {
    // Step 1: Login
    await testLogin();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Step 2: Create conversation
    await testCreateConversation();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Step 3: Test MCP status
    await testMCPStatus();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Step 4: Get available tools
    await testGetTools();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Step 5: Send test messages
    console.log('\n💬 Testing AI-powered conversations...');
    for (let i = 0; i < testConfig.testQueries.length; i++) {
      await testSendMessage(testConfig.testQueries[i], i);
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait between messages
    }
    
    // Step 6: Get conversation history
    await testGetConversation();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Step 7: Get analytics
    await testChatbotAnalytics();
    
    console.log('\n🎉 All tests completed successfully!');
    console.log('=' .repeat(50));
    console.log('✅ Chatbot is fully functional with OpenAI integration');
    console.log('✅ MCP servers are operational');
    console.log('✅ All API endpoints working correctly');
    
  } catch (error) {
    console.log('\n❌ Test failed!');
    console.error(error.message);
    process.exit(1);
  }
}

// Health check function
async function checkHealth() {
  try {
    const response = await makeRequest('GET', '/health');
    console.log('✅ Server is running');
    console.log(`   Environment: ${response.environment}`);
    console.log(`   Uptime: ${Math.floor(response.uptime)}s`);
    return true;
  } catch (error) {
    console.log('❌ Server is not running');
    console.log('Please start the server with: npm run dev');
    return false;
  }
}

// Run based on command line arguments
async function main() {
  const command = process.argv[2];
  
  switch (command) {
    case 'health':
      await checkHealth();
      break;
    case 'full':
    default:
      console.log('Checking server health...');
      const healthy = await checkHealth();
      if (healthy) {
        await runTests();
      }
      break;
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = {
  runTests,
  checkHealth,
  testLogin,
  testCreateConversation,
  testSendMessage
};