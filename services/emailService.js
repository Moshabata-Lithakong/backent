const sgMail = require('@sendgrid/mail');

// Set SendGrid API key from environment variable
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Send verification email
const sendVerificationEmail = async (email, code, username) => {
  try {
    if (!process.env.SENDGRID_API_KEY) {
      console.error('❌ SendGrid API key is missing.');
      console.log('📧 Verification code:', code);
      console.log('📧 Would send to:', email);
      console.log('📧 For user:', username);
      throw new Error('SendGrid API key missing.');
    }

    const msg = {
      to: email,
      from: process.env.SENDGRID_FROM || 'noreply@cyberguardlk.com', // Must be verified in SendGrid
      subject: 'Verify Your Email - CyberGuard LK',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Email Verification - CyberGuard LK</title>
            <style>
                body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; margin:0; padding:0; background:#f4f4f4; }
                .container { max-width:600px; margin:0 auto; background:#fff; border-radius:10px; overflow:hidden; box-shadow:0 4px 6px rgba(0,0,0,0.1); }
                .header { background:linear-gradient(135deg,#000,#333); padding:40px 30px; text-align:center; color:white; }
                .header h1 { color:#ff9800; margin:0; font-size:28px; font-weight:bold; }
                .header p { color:#fff; margin:10px 0 0 0; font-size:16px; opacity:0.9; }
                .content { padding:40px 30px; }
                .content h2 { color:#333; margin-bottom:20px; font-size:24px; }
                .code-container { background:#fff; border:3px solid #ff9800; border-radius:8px; padding:25px; text-align:center; margin:30px 0; font-family:'Courier New', monospace; }
                .verification-code { color:#ff9800; font-size:36px; font-weight:bold; letter-spacing:8px; margin:0; }
                .footer { background:#333; padding:25px; text-align:center; color:#fff; font-size:14px; }
                .note { background:#fff3e0; border-left:4px solid #ff9800; padding:15px; margin:20px 0; border-radius:4px; }
                @media only screen and (max-width:600px) {
                    .container { width:100% !important; }
                    .content { padding:20px !important; }
                    .verification-code { font-size:28px !important; letter-spacing:4px !important; }
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🛡️ CyberGuard LK</h1>
                    <p>Limkokwing University Cybersecurity Platform</p>
                </div>
                <div class="content">
                    <h2>Email Verification Required</h2>
                    <p>Hello <strong>${username}</strong>,</p>
                    <p>Thank you for registering with CyberGuard LK! To complete your registration, please verify your email using the code below:</p>
                    <div class="code-container">
                        <h3 class="verification-code">${code}</h3>
                    </div>
                    <div class="note">
                        <strong>Important:</strong> This verification code will expire in <strong>10 minutes</strong>. 
                        If you didn't request this code, please ignore this email.
                    </div>
                    <p>Enter this code in the verification screen to activate your account and access all features of CyberGuard LK.</p>
                    <p>Stay secure,<br><strong>The CyberGuard LK Team</strong></p>
                </div>
                <div class="footer">
                    <p>© 2025 CyberGuard LK - Limkokwing University of Creative Technology</p>
                    <p>This is an automated message. Please do not reply to this email.</p>
                </div>
            </div>
        </body>
        </html>
      `,
    };

    console.log(`📧 Sending verification email to: ${email}`);
    const info = await sgMail.send(msg);
    console.log(`✅ Verification email sent to ${email}`);
    return info;

  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    throw new Error(`Failed to send verification email: ${error.message}`);
  }
};

// Test SendGrid email configuration
const testEmailConfig = async () => {
  try {
    if (!process.env.SENDGRID_API_KEY) {
      console.log('❌ SendGrid API key missing. Please set SENDGRID_API_KEY in environment variables.');
      return false;
    }
    console.log('✅ SendGrid API key is set. Ready to send emails.');
    return true;
  } catch (error) {
    console.error('❌ SendGrid test failed:', error.message);
    return false;
  }
};

module.exports = {
  sendVerificationEmail,
  testEmailConfig
};
