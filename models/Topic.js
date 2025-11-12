const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Topic name is required'],
    trim: true,
    unique: true
  },
  description: {
    type: String,
    required: [true, 'Topic description is required'],
    trim: true
  },
  icon: {
    type: String,
    default: '📱'
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  estimatedTime: {
    type: Number, // in minutes
    default: 10
  },
  questionsCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  learningObjectives: [String]
}, {
  timestamps: true
});

// Update questions count when questions are added/removed
topicSchema.methods.updateQuestionsCount = async function() {
  const Question = mongoose.model('Question');
  const count = await Question.countDocuments({ topic: this._id, isActive: true });
  this.questionsCount = count;
  await this.save();
};

module.exports = mongoose.model('Topic', topicSchema);