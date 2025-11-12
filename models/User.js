const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long'],
    maxlength: [30, 'Username cannot exceed 30 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long']
  },
  role: {
    type: String,
    enum: ['student', 'admin'],
    default: 'student'
  },
  
  // EMAIL VERIFICATION FIELDS
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationCode: {
    type: String,
    default: null
  },
  verificationCodeExpires: {
    type: Date,
    default: null
  },

  profile: {
    firstName: String,
    lastName: String,
    avatar: String,
    bio: String,
    securitySettings: {
      twoFactorEnabled: { type: Boolean, default: false },
      loginNotifications: { type: Boolean, default: true },
      privacyMode: { type: Boolean, default: false }
    }
  },
  progress: {
    totalQuizzesTaken: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    totalQuestionsAnswered: { type: Number, default: 0 },
    correctAnswers: { type: Number, default: 0 },
    learningStreak: { type: Number, default: 0 },
    lastActivityDate: { type: Date, default: Date.now },
    stats: {
      totalTimeSpent: { type: Number, default: 0 },
      bestScore: { type: Number, default: 0 },
      topicsMastered: { type: Number, default: 0 }
    }
  },
  completedTopics: [{
    topic: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic' },
    bestScore: { type: Number, default: 0 },
    timesCompleted: { type: Number, default: 1 },
    lastCompleted: { type: Date, default: Date.now },
    completedAt: { type: Date, default: Date.now }
  }],
  preferences: {
    theme: { type: String, enum: ['light', 'dark', 'auto'], default: 'light' },
    notifications: { type: Boolean, default: true },
    dataSaving: { type: Boolean, default: false }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true
});

// FIXED: Hash password before saving - with better detection
userSchema.pre('save', async function(next) {
  // Only hash the password if it's modified AND not already hashed
  if (!this.isModified('password')) return next();
  
  try {
    // Check if password is already hashed (bcrypt hashes start with $2a$ or $2b$)
    if (this.password.startsWith('$2a$') || this.password.startsWith('$2b$')) {
      console.log('🔐 Password appears to be already hashed, skipping re-hash');
      return next();
    }
    
    // Only hash if it's a plain text password
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Generate verification code
userSchema.methods.generateVerificationCode = function() {
  // Generate 6-digit code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  this.verificationCode = code;
  this.verificationCodeExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
  return code;
};

// Verify code
userSchema.methods.verifyCode = function(code) {
  if (!this.verificationCode || !this.verificationCodeExpires) {
    return false;
  }
  return this.verificationCode === code && this.verificationCodeExpires > Date.now();
};

// Clear verification code after successful verification
userSchema.methods.clearVerificationCode = function() {
  this.verificationCode = null;
  this.verificationCodeExpires = null;
  this.isVerified = true;
};

// Update learning streak
userSchema.methods.updateLearningStreak = function() {
  const today = new Date();
  const lastActivity = new Date(this.progress.lastActivityDate);
  const diffTime = Math.abs(today - lastActivity);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    // Consecutive day
    this.progress.learningStreak += 1;
  } else if (diffDays > 1) {
    // Streak broken
    this.progress.learningStreak = 1;
  }
  // If same day, streak remains unchanged

  this.progress.lastActivityDate = today;
};

// Update progress after quiz
userSchema.methods.updateQuizProgress = function(score, totalQuestions, timeSpent) {
  this.progress.totalQuizzesTaken += 1;
  this.progress.totalQuestionsAnswered += totalQuestions;
  this.progress.correctAnswers += score;
  
  // Update average score
  const totalScore = this.progress.averageScore * (this.progress.totalQuizzesTaken - 1) + score;
  this.progress.averageScore = totalScore / this.progress.totalQuizzesTaken;
  
  // Update best score
  if (score > this.progress.stats.bestScore) {
    this.progress.stats.bestScore = score;
  }
  
  // Update total time
  this.progress.stats.totalTimeSpent += timeSpent;
  
  // Update learning streak
  this.updateLearningStreak();
};

// Remove password and verification code from JSON output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.verificationCode;
  delete user.verificationCodeExpires;
  return user;
};

// Admin statistics
userSchema.statics.getAdminStats = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } },
        adminUsers: { $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] } },
        studentUsers: { $sum: { $cond: [{ $eq: ['$role', 'student'] }, 1, 0] } },
        verifiedUsers: { $sum: { $cond: ['$isVerified', 1, 0] } },
        unverifiedUsers: { $sum: { $cond: ['$isVerified', 0, 1] } }
      }
    }
  ]);
  
  return stats.length > 0 ? stats[0] : {
    totalUsers: 0,
    activeUsers: 0,
    adminUsers: 0,
    studentUsers: 0,
    verifiedUsers: 0,
    unverifiedUsers: 0
  };
};

module.exports = mongoose.model('User', userSchema);