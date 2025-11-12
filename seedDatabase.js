const mongoose = require('mongoose');
const Topic = require('./models/Topic');
const Question = require('./models/Question');
const User = require('./models/User');
require('dotenv').config();

const sampleTopics = [
  {
    name: 'Phishing Awareness',
    description: 'Learn to identify and avoid phishing attempts that target students',
    icon: '🎣',
    difficulty: 'beginner',
    estimatedTime: 15,
    learningObjectives: [
      'Identify phishing email characteristics',
      'Recognize suspicious links and attachments',
      'Understand social engineering tactics'
    ]
  },
  {
    name: 'Password Security',
    description: 'Master the art of creating and managing strong, unique passwords',
    icon: '🔐',
    difficulty: 'beginner',
    estimatedTime: 12,
    learningObjectives: [
      'Create strong passwords',
      'Understand password manager benefits',
      'Implement two-factor authentication'
    ]
  },
  {
    name: 'Social Media Safety',
    description: 'Protect your privacy and reputation on social platforms',
    icon: '📱',
    difficulty: 'intermediate',
    estimatedTime: 18,
    learningObjectives: [
      'Configure privacy settings',
      'Recognize social engineering',
      'Manage digital footprint'
    ]
  },
  {
    name: 'Public Wi-Fi Risks',
    description: 'Stay safe while using university and public wireless networks',
    icon: '📶',
    difficulty: 'intermediate',
    estimatedTime: 10,
    learningObjectives: [
      'Understand public Wi-Fi risks',
      'Use VPNs effectively',
      'Secure online transactions'
    ]
  }
];

const sampleQuestions = [
  // Phishing Questions
  {
    questionText: "You receive an email from 'University IT Support' asking you to click a link to verify your student account due to 'suspicious activity'. What should you do first?",
    options: [
      "Click the link immediately to secure your account",
      "Forward the email to your friends to warn them",
      "Contact the university IT department through their official website",
      "Reply to the email asking for more information"
    ],
    correctAnswer: 2,
    explanation: "Always contact organizations through their official channels, not through links in unsolicited emails. This is a common phishing tactic.",
    difficulty: "easy",
    points: 10
  },
  {
    questionText: "Which of these is NOT a common characteristic of phishing emails?",
    options: [
      "Urgent language requiring immediate action",
      "Generic greetings like 'Dear Student'",
      "Links to legitimate-looking but fake websites",
      "Official university logos and branding"
    ],
    correctAnswer: 3,
    explanation: "While phishing emails often use fake logos, legitimate emails from your university will also use official branding. Focus on other red flags like urgency and generic greetings.",
    difficulty: "medium",
    points: 15
  },
  // Password Security Questions
  {
    questionText: "What makes a password truly strong?",
    options: [
      "Using your pet's name with numbers",
      "A long phrase that's easy to remember",
      "Complex characters but short length",
      "Writing it down and keeping it safe"
    ],
    correctAnswer: 1,
    explanation: "Long passphrases (like 'BlueDragonEatsPizza!2023') are both secure and memorable. Length is more important than complexity alone.",
    difficulty: "easy",
    points: 10
  },
  {
    questionText: "Why should you use a password manager?",
    options: [
      "It remembers all your passwords so you don't have to",
      "It generates and stores unique, strong passwords for each account",
      "It makes logging into websites faster",
      "All of the above"
    ],
    correctAnswer: 3,
    explanation: "Password managers provide all these benefits, significantly improving your online security by eliminating password reuse.",
    difficulty: "medium",
    points: 15
  }
];

const createSingleAdmin = async () => {
  try {
    // Check if admin already exists by email OR username
    const existingAdmin = await User.findOne({ 
      $or: [
        { email: 'lithakongjoseph@gmail.com' },
        { username: 'cyberadmin' }
      ] 
    });
    
    if (existingAdmin) {
      console.log('✅ Admin user already exists');
      
      // Update existing admin to ensure correct role and email
      existingAdmin.email = 'lithakongjoseph@gmail.com';
      existingAdmin.role = 'admin';
      existingAdmin.isActive = true;
      await existingAdmin.save();
      
      console.log('✅ Updated existing admin user');
      return existingAdmin;
    }

    // Create the one and only admin user
    const adminUser = await User.create({
      username: 'cyberadmin',
      email: 'lithakongjoseph@gmail.com',
      password: 'Admin123!', // Change this password immediately after first login
      role: 'admin',
      profile: {
        firstName: 'System',
        lastName: 'Administrator'
      },
      isActive: true
    });

    console.log('✅ Admin user created successfully!');
    return adminUser;
  } catch (error) {
    if (error.code === 11000) {
      // Handle duplicate key error
      console.log('⚠️  Admin user already exists with different credentials');
      const existingAdmin = await User.findOne({ 
        $or: [
          { email: 'lithakongjoseph@gmail.com' },
          { username: 'cyberadmin' }
        ] 
      });
      if (existingAdmin) {
        console.log('✅ Using existing admin user');
        return existingAdmin;
      }
    }
    throw error;
  }
};

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cybersecurity_quiz');
    console.log('✅ Connected to database');

    // Create/update the single admin user first
    await createSingleAdmin();

    // Clear existing data (except users)
    await Topic.deleteMany({});
    await Question.deleteMany({});
    console.log('🗑️  Cleared existing topics and questions');

    // Insert topics
    const createdTopics = await Topic.insertMany(sampleTopics);
    console.log(`📚 Added ${createdTopics.length} topics`);

    // Add topic references to questions
    const questionsWithTopics = sampleQuestions.map((question, index) => {
      const topicIndex = index < 2 ? 0 : 1; // First 2 questions for phishing, next 2 for passwords
      return {
        ...question,
        topic: createdTopics[topicIndex]._id
      };
    });

    // Insert questions
    const createdQuestions = await Question.insertMany(questionsWithTopics);
    console.log(`❓ Added ${createdQuestions.length} questions`);

    // Update topic question counts
    for (const topic of createdTopics) {
      await topic.updateQuestionsCount();
    }
    console.log('📊 Updated topic question counts');

    console.log('🌱 Database seeded successfully!');
    console.log('\n📋 Sample Data Created:');
    console.log(`   - Single Admin: lithakongjoseph@gmail.com`);
    console.log(`   - Topics: ${createdTopics.length}`);
    console.log(`   - Questions: ${createdQuestions.length}`);
    console.log('\n⚠️  IMPORTANT:');
    console.log('   - Only lithakongjoseph@gmail.com can access admin dashboard');
    console.log('   - Change the admin password after first login');
    console.log('   - All new registrations are automatically "student" role');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    process.exit(1);
  }
};

seedDatabase();