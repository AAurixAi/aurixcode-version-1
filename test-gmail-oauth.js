// Test Gmail OAuth endpoint
import fetch from 'node-fetch';

const API_URL = 'http://localhost:3001';

async function testGmailOAuth() {
  console.log('Testing Gmail OAuth endpoint...\n');

  // Test 1: Check if server is running
  try {
    const response = await fetch(`${API_URL}/api/gmail/auth-url`, {
      headers: {
        'Authorization': 'Bearer fake-token-for-testing'
      }
    });
    
    console.log('✅ Server is responding');
    console.log('Status:', response.status);
    
    const data = await response.json();
    console.log('Response:', JSON.stringify(data, null, 2));
    
    if (response.status === 401) {
      console.log('\n⚠️  Got 401 - This is expected (need valid auth token)');
      console.log('This means the endpoint exists and auth is working');
    }
    
  } catch (error) {
    console.log('❌ Server connection failed:', error.message);
    console.log('\nPossible issues:');
    console.log('1. Backend server not running (run: node api/server.js)');
    console.log('2. Server running on different port');
    console.log('3. CORS issue');
  }

  // Test 2: Check environment variables
  console.log('\n📋 Checking environment variables...');
  console.log('GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID ? '✅ Set' : '❌ Missing');
  console.log('GOOGLE_CLIENT_SECRET:', process.env.GOOGLE_CLIENT_SECRET ? '✅ Set' : '❌ Missing');
  console.log('GOOGLE_REDIRECT_URI:', process.env.GOOGLE_REDIRECT_URI || '❌ Missing');
}

testGmailOAuth();
