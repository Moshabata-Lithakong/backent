const Topic = require('../models/Topic');
const Question = require('../models/Question');

// @desc    Get all topics
// @route   GET /api/topics
// @access  Public
const getAllTopics = async (req, res) => {
  try {
    const topics = await Topic.find({ isActive: true })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: topics,
      count: topics.length
    });
  } catch (error) {
    console.error('Get topics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching topics'
    });
  }
};

// @desc    Get single topic
// @route   GET /api/topics/:id
// @access  Public
const getTopic = async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);

    if (!topic || !topic.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    res.json({
      success: true,
      data: topic
    });
  } catch (error) {
    console.error('Get topic error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching topic'
    });
  }
};

// @desc    Get topic questions
// @route   GET /api/topics/:id/questions
// @access  Private
const getTopicQuestions = async (req, res) => {
  try {
    const topicId = req.params.id;
    const limit = parseInt(req.query.limit) || 10;

    const topic = await Topic.findById(topicId);
    if (!topic || !topic.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    const questions = await Question.find({ 
      topic: topicId, 
      isActive: true 
    })
    .select('-correctAnswer') // Don't send correct answers to client
    .limit(limit);

    res.json({
      success: true,
      data: {
        topic,
        questions,
        totalQuestions: questions.length
      }
    });
  } catch (error) {
    console.error('Get topic questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching questions'
    });
  }
};

module.exports = {
  getAllTopics,
  getTopic,
  getTopicQuestions
};