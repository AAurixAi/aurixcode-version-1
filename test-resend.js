// Quick test script to verify Resend API key
import { Resend } from 'resend';
import dotenv from 'dotenv';

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

console.log('Testing Resend API key...');
console.log('API Key:', process.env.RESEND_API_KEY);

try {
  const result = await resend.emails.send({
    from: 'AURIX AI <onboarding@resend.dev>',
    to: 'pawansrikumar.in@gmail.com',
    subject: 'Test from AURIX AI',
    html: '<p>This is a test email!</p>',
  });

  console.log('✅ SUCCESS!');
  console.log('Result:', JSON.stringify(result, null, 2));
  
  if (result.data) {
    console.log('✅ Email sent! Message ID:', result.data.id);
    console.log('Check your inbox (and spam folder) at pawansrikumar.in@gmail.com');
  }
  
  if (result.error) {
    console.log('❌ ERROR:', result.error);
  }
} catch (error) {
  console.log('❌ FAILED!');
  console.log('Error:', error.message);
  console.log('\nPossible issues:');
  console.log('1. API key is invalid - check https://resend.com/api-keys');
  console.log('2. API key was deleted or revoked');
  console.log('3. Copy the key again (make sure no extra spaces)');
}
