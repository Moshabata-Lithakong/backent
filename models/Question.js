const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true
  },
  options: [{
    type: String,
    required: [true, 'Options are required'],
    trim: true
  }],
  correctAnswer: {
    type: Number, // Index of correct option (0-3)
    required: [true, 'Correct answer index is required'],
    min: 0,
    max: 3
  },
  explanation: {
    type: String,
    required: [true, 'Explanation is required'],
    trim: true
  },
  topic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic',
    required: [true, 'Topic reference is required']
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  },
  points: {
    type: Number,
    default: 10
  },
  isActive: {
    type: Boolean,
    default: true
  },
  tags: [String]
}, {
  timestamps: true
});

// Validate that options array has exactly 4 items
questionSchema.pre('save', function(next) {
  if (this.options.length !== 4) {
    return next(new Error('Question must have exactly 4 options'));
  }
  next();
});

module.exports = mongoose.model('Question', questionSchema);