const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// Security Middleware
app.use(helmet());

// Your computer's IP address
const LOCAL_IP = '10.74.229.50';

// Enhanced CORS for Flutter Web development + Vercel deployment
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps, Postman, curl)
    if (!origin) return callback(null, true);
    
    const allowedOrigins = [
      // Local development
      /http:\/\/localhost(:\d+)?$/,
      /http:\/\/127\.0\.0\.1(:\d+)?$/,
      /http:\/\/10\.74\.229\.50(:\d+)?$/,
      
      // Vercel deployments (all subdomains)
      /https:\/\/(.*\.)?vercel\.app$/,
      /https:\/\/cybersecurity-quiz(-[a-z0-9]+)?\.vercel\.app$/,
      
      // Your specific Vercel domains
      'https://cybersecurity-quiz-j2dr6jn0c.vercel.app',
      'https://cybersecurity-quiz.vercel.app'
    ];
    
    const isAllowedOrigin = allowedOrigins.some(allowed => {
      if (typeof allowed === 'string') {
        return origin === allowed;
      } else if (allowed instanceof RegExp) {
        return allowed.test(origin);
      }
      return false;
    });
    
    if (isAllowedOrigin) {
      console.log('✅ Allowed CORS origin:', origin);
      callback(null, true);
    } else {
      console.log('❌ Blocked CORS origin:', origin);
      callback(new Error(`Not allowed by CORS: ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With', 'Origin']
}));

// Handle preflight requests
app.options('*', cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cybersecurity_quiz', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => console.log('❌ MongoDB connection error:', err));

// Import routes with error handling
console.log('🔍 Loading routes...');

let authRoutes, topicRoutes, questionRoutes, quizRoutes, adminRoutes;

try {
  authRoutes = require('./routes/authRoutes');
  console.log('✅ Auth routes loaded successfully');
} catch (error) {
  console.error('❌ Failed to load auth routes:', error);
  authRoutes = express.Router();
  authRoutes.get('*', (req, res) => res.status(500).json({ error: 'Auth routes not loaded' }));
}

try {
  topicRoutes = require('./routes/topicRoutes');
  console.log('✅ Topic routes loaded successfully');
} catch (error) {
  console.error('❌ Failed to load topic routes:', error);
  topicRoutes = express.Router();
}

try {
  questionRoutes = require('./routes/questionRoutes');
  console.log('✅ Question routes loaded successfully');
} catch (error) {
  console.error('❌ Failed to load question routes:', error);
  questionRoutes = express.Router();
}

try {
  quizRoutes = require('./routes/quizRoutes');
  console.log('✅ Quiz routes loaded successfully');
} catch (error) {
  console.error('❌ Failed to load quiz routes:', error);
  quizRoutes = express.Router();
}

try {
  adminRoutes = require('./routes/adminRoutes');
  console.log('✅ Admin routes loaded successfully');
} catch (error) {
  console.error('❌ Failed to load admin routes:', error);
  adminRoutes = express.Router();
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/admin', adminRoutes);

// AI Assistant Routes - Creative Fallback Only
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ 
        success: false, 
        error: 'Message is required' 
      });
    }

    console.log('🤖 AI Chat Request:', message);
    
    // Use creative fallback responses
    const creativeResponse = generateCreativeResponse(message);
    
    res.json({
      success: true,
      response: creativeResponse,
      source: 'creative_fallback',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ AI Chat Error:', error);
    
    res.status(500).json({
      success: false,
      error: 'Failed to generate response',
      timestamp: new Date().toISOString()
    });
  }
});

// Creative fallback responses
function generateCreativeResponse(message) {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('password')) {
    return `**🔐 Creative Password Magic!** 

Imagine your password as a secret spell! Here's how to make it both strong and memorable:

✨ **The Story Method**: Create a password from a favorite story! 
   Example: "Harry$Flew$Over$Hogwarts@2024!"

🎵 **Song Lyric Mix**: Pick a line from your favorite song and add symbols!
   Example: "Dancing$in$the$Moonlight💫"

🌍 **Personal Journey**: Think of a special place + year + symbols!
   Example: "Paris@Sunset✨2023!"

🔮 **Pro Tips**:
• Password managers are like magical spellbooks for all your secrets
• Two-factor authentication is like having a magical guardian
• Changing passwords regularly is like updating your magical defenses

What kind of magical password would you create? 🪄`;

  } else if (lowerMessage.includes('phishing')) {
    return `**🎣 Become a Phishing Detective!** 

Think of phishing emails like mystery novels - let's learn to spot the clues!

🕵️ **The Suspicious Sender**: Like a character with a fake name!
   Real: "security@yourbank.com"
   Fake: "security-bank-alert@gmail.com"

🔍 **The Urgent Plot**: "ACT NOW OR YOUR ACCOUNT WILL BE CLOSED!"
   Real organizations don't panic - they're calm and professional!

📖 **The Grammar Mystery**: Poor spelling = big red flag!
   "Dear Costumer" instead of "Dear Customer"

💼 **The Strange Request**: "Please send your password immediately"
   Real companies NEVER ask for passwords!

**Your Detective Toolkit**:
• Hover over links like examining clues
• Verify sender addresses like checking IDs  
• When unsure, call directly like a good detective!

What phishing mystery shall we solve next? 🔍`;

  } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
    return `**🛡️ Welcome to Your Creative Cybersecurity Adventure!** 

Hello! I'm CyberGuard, your guide to making online safety fun and creative! 🎨

I believe cybersecurity should be:
✨ **Creative** like art
🔍 **Engaging** like a mystery novel  
🛡️ **Empowering** like a superpower

**Let's explore together**:
• Password creation as digital poetry
• Phishing detection as online detective work
• Malware protection as building digital armor
• Privacy as controlling your digital story

What cybersecurity adventure shall we begin today? 🚀

*P.S. I'm powered by creative cybersecurity knowledge!* ✨`;

  } else {
    return `**🎨 Let's Get Creative with Cybersecurity!** 

I see you're curious about "${message}" - what a fascinating topic! 

Here's how we can think about cybersecurity creatively:

**🔐 Passwords**: Not just random characters, but digital poetry that tells your story!

**🎣 Phishing**: Not just scary emails, but puzzles to solve as an online detective!

**🦠 Malware**: Not just viruses, but digital germs that need immune systems!

**📡 Wi-Fi**: Not just networks, but digital highways that need safe travel rules!

**📱 Social Media**: Not just platforms, but digital galleries where you curate your story!

What aspect of this digital adventure would you like to explore? I'm here to make cybersecurity creative, engaging, and even fun! ✨

*Ready for a creative cybersecurity journey?* 🚀`;
  }
}

// Health check for AI service
app.get('/api/ai/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Creative cybersecurity assistant is ready!',
    service: 'Creative Cybersecurity Knowledge',
    status: 'active',
    timestamp: new Date().toISOString()
  });
});

// Basic route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Cybersecurity Quiz API is running!',
    version: '1.0.0',
    admin_email: 'lithakongjoseph@gmail.com',
    server_ip: LOCAL_IP,
    cors: 'Enabled for Vercel deployment + local development',
    allowed_origins: [
      'All Vercel domains (*.vercel.app)',
      'https://cybersecurity-quiz-j2dr6jn0c.vercel.app',
      'Localhost and local IP addresses'
    ],
    endpoints: {
      auth: '/api/auth',
      topics: '/api/topics',
      questions: '/api/questions',
      quiz: '/api/quiz',
      admin: '/api/admin',
      ai: '/api/ai'
    }
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Local: http://localhost:${PORT}`);
  console.log(`🌐 Network: http://${LOCAL_IP}:${PORT}`);
  console.log(`🔐 Admin Email: lithakongjoseph@gmail.com`);
  console.log(`🌍 CORS: Enabled for Vercel domains`);
  console.log(`✅ Allowed: *.vercel.app`);
  console.log(`✅ Allowed: cybersecurity-quiz-j2dr6jn0c.vercel.app`);
  console.log(`🤖 AI Assistant: Creative Mode Activated`);
  console.log(`✨ Creative responses guaranteed!`);
  console.log(`✅ FREE from Lesotho`);
});