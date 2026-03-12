// Direct test with hardcoded API key
import { Resend } from 'resend';

const API_KEY = 're_PeeWsMvQ_EDLGcX9MZDAe98aPDfvGTJE6';

const resend = new Resend(API_KEY);

console.log('Testing Resend API Key...');
console.log('Key starts with:', API_KEY.substring(0, 10) + '...');
console.log('Key length:', API_KEY.length);

// First, test if API key is valid by checking domains
console.log('\n📋 Step 1: Checking API key validity...');
try {
  const domainsResponse = await resend.domains.list();
  console.log('✅ API Key is VALID!');
  console.log('Domains response:', JSON.stringify(domainsResponse, null, 2));
  
  if (domainsResponse.data && domainsResponse.data.data) {
    console.log('\n📧 Your verified domains:');
    domainsResponse.data.data.forEach(domain => {
      console.log(`  - ${domain.name} (Status: ${domain.status})`);
    });
  }
} catch (error) {
  console.log('❌ API Key validation FAILED:', error.message);
  console.log('\nPossible issues:');
  console.log('1. API key is invalid or revoked');
  console.log('2. API key was just created (wait 1-2 minutes)');
  console.log('3. Network/firewall blocking Resend API');
  process.exit(1);
}

// Now try to send email
console.log('\n📧 Step 2: Attempting to send test email...');
console.log('Sending to: ravirajamannar2@gmail.com (your Resend account email)');
try {
  const result = await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: 'ravirajamannar2@gmail.com',
    subject: 'Test from AURIX AI - API Key Working!',
    html: '<p>✅ Your Resend API key is working correctly!</p><p>This email was sent successfully from your AURIX AI platform.</p>',
  });

  console.log('\n✅ Result:', JSON.stringify(result, null, 2));
  
  if (result.data && result.data.id) {
    console.log('\n🎉 SUCCESS! Email sent!');
    console.log('Message ID:', result.data.id);
    console.log('\n✅ Your Resend API key is working correctly!');
    console.log('Check your email at: ravirajamannar2@gmail.com');
    console.log('(Check spam folder if not in inbox)');
    console.log('\n⚠️  IMPORTANT: To send to other emails (like pawansrikumar.in@gmail.com),');
    console.log('you need to verify a domain at: https://resend.com/domains');
  } else if (result.error) {
    console.log('\n❌ ERROR:', result.error.message);
    console.log('Error details:', JSON.stringify(result.error, null, 2));
  }
} catch (error) {
  console.log('\n❌ FAILED:', error.message);
  console.log('Full error:', error);
}
