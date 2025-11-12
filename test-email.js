require('dotenv').config();
const nodemailer = require('nodemailer');

console.log('🧪 Testing Email Configuration...\n');

// Check environment variables
console.log('📋 Environment Variables Check:');
console.log(`   SMTP_USER: ${process.env.SMTP_USER ? '✅ Set' : '❌ Missing'}`);
console.log(`   SMTP_PASS: ${process.env.SMTP_PASS ? '✅ Set' : '❌ Missing'}`);
console.log(`   SMTP_HOST: ${process.env.SMTP_HOST || 'smtp.gmail.com'}`);
console.log(`   SMTP_PORT: ${process.env.SMTP_PORT || 587}`);
console.log(`   NODE_ENV: ${process.env.NODE_ENV}\n`);

// Create transporter with SSL bypass
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
    tls: {
        rejectUnauthorized: false
    }
});

async function testEmail() {
    try {
        console.log('🔧 Testing connection to email server...');
        await transporter.verify();
        console.log('✅ Email server connection successful!\n');

        console.log('📧 Attempting to send test email...');
        const testEmail = {
            from: process.env.SMTP_FROM || `"Test" <${process.env.SMTP_USER}>`,
            to: 'lithakongjoseph@gmail.com',
            subject: 'Test Email from CyberGuard LK',
            text: 'This is a test email from your CyberGuard LK application. If you receive this, email configuration is working!',
            html: '<h1>Test Email Successful! 🎉</h1><p>Your CyberGuard LK email configuration is working correctly.</p>'
        };

        const info = await transporter.sendMail(testEmail);
        console.log('✅ Test email sent successfully!');
        console.log(`   Message ID: ${info.messageId}`);
        console.log(`   To: lithakongjoseph@gmail.com`);
        
    } catch (error) {
        console.log('❌ Email test failed:');
        console.log(`   Error: ${error.message}`);
        
        if (error.code === 'EAUTH') {
            console.log('\n🔐 Authentication Issues:');
            console.log('   1. Make sure 2FA is enabled on your Gmail');
            console.log('   2. Use App Password (not your regular password)');
            console.log('   3. App Password should be 16 characters, no spaces');
            console.log(`   Current SMTP_PASS length: ${process.env.SMTP_PASS?.length} characters`);
        } else if (error.code === 'ECONNECTION') {
            console.log('\n🌐 Connection Issues:');
            console.log('   1. Check your internet connection');
            console.log('   2. Try different SMTP port (465 with secure: true)');
        }
    }
}

testEmail();