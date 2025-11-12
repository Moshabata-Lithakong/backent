const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required']
  },
  topic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic',
    required: [true, 'Topic reference is required']
  },
  score: {
    type: Number,
    required: [true, 'Score is required'],
    min: 0
  },
  totalQuestions: {
    type: Number,
    required: [true, 'Total questions count is required']
  },
  percentage: {
    type: Number,
    required: [true, 'Percentage is required'],
    min: 0,
    max: 100
  },
  answers: [{
    question: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true
    },
    selectedAnswer: {
      type: Number,
      required: true,
      min: 0,
      max: 3
    },
    isCorrect: {
      type: Boolean,
      required: true
    },
    timeTaken: { // in seconds
      type: Number,
      default: 0
    }
  }],
  timeSpent: { // in seconds
    type: Number,
    default: 0
  },
  completedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Calculate percentage before saving
quizResultSchema.pre('save', function(next) {
  if (this.score !== undefined && this.totalQuestions) {
    this.percentage = Math.round((this.score / this.totalQuestions) * 100);
  }
  next();
});

module.exports = mongoose.model('QuizResult', quizResultSchema);