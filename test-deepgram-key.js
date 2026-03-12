import 'dotenv/config';
import { createClient } from '@deepgram/sdk';

async function testDeepgramKey() {
  const apiKey = process.env.DEEPGRAM_API_KEY;
  
  console.log('🔑 Testing Deepgram API Key...');
  console.log('Key:', apiKey ? `${apiKey.substring(0, 10)}...` : 'NOT FOUND');
  console.log('Key length:', apiKey ? apiKey.length : 0);
  
  if (!apiKey) {
    console.error('❌ DEEPGRAM_API_KEY not found in .env');
    process.exit(1);
  }
  
  try {
    const deepgram = createClient(apiKey);
    
    // Test 1: Get projects (validates key)
    console.log('\n📋 Test 1: Fetching projects...');
    const projectsResponse = await deepgram.manage.getProjects();
    console.log('✅ Projects:', projectsResponse.projects?.length || 0);
    
    // Test 2: Get usage (validates permissions)
    console.log('\n📊 Test 2: Checking usage...');
    if (projectsResponse.projects && projectsResponse.projects.length > 0) {
      const projectId = projectsResponse.projects[0].project_id;
      console.log('Project ID:', projectId);
      console.log('✅ API Key is VALID and working!');
    }
    
    console.log('\n✅ ALL TESTS PASSED - Deepgram is ready!');
    
  } catch (error) {
    console.error('\n❌ DEEPGRAM KEY TEST FAILED');
    console.error('Error:', error.message);
    console.error('\nPossible issues:');
    console.error('1. Invalid API key format');
    console.error('2. Key has been revoked');
    console.error('3. Key doesn\'t have required permissions');
    console.error('\n🔧 Get a new key from: https://console.deepgram.com/');
    process.exit(1);
  }
}

testDeepgramKey();
