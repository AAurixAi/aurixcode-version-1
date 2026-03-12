// Test Gmail SMTP configuration
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

console.log('Testing Gmail SMTP...');
console.log('SMTP Host:', process.env.SMTP_HOST);
console.log('SMTP User:', process.env.SMTP_USER);
console.log('SMTP Port:', process.env.SMTP_PORT);

async function testGmail() {
  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    console.log('\n📧 Sending test email...');
    
    // Send email
    const info = await transporter.sendMail({
      from: `"${process.env.SMTP_FROM_NAME || 'AURIX AI'}" <${process.env.SMTP_FROM_EMAIL}>`,
      to: 'pawansrikumar.in@gmail.com',
      subject: 'Test from AURIX AI - Gmail SMTP Working!',
      text: 'Your Gmail SMTP is configured correctly!',
      html: `<div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #f97316;">✅ Gmail SMTP Working!</h2>
        <p>Your AURIX AI platform can now send emails to any address.</p>
        <p>This email was sent via Gmail SMTP.</p>
        <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #666; font-size: 12px;">This is an automated message from AURIX AI</p>
      </div>`,
    });

    console.log('\n🎉 SUCCESS! Email sent via Gmail SMTP!');
    console.log('Message ID:', info.messageId);
    console.log('Response:', info.response);
    console.log('\n✅ Check your email at: pawansrikumar.in@gmail.com');
    console.log('(Check spam folder if not in inbox)');
    
  } catch (error) {
    console.log('\n❌ FAILED:', error.message);
    console.log('\nPossible issues:');
    console.log('1. Gmail App Password is incorrect');
    console.log('2. Less secure app access is disabled');
    console.log('3. Network/firewall blocking SMTP');
    console.log('\nFull error:', error);
  }
}

testGmail();
