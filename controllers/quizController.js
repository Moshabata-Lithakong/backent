const QuizResult = require('../models/QuizResult');
const User = require('../models/User');
const Topic = require('../models/Topic');

// @desc    Submit quiz results
// @route   POST /api/quiz/submit
// @access  Private
const submitQuiz = async (req, res) => {
  try {
    const { topicId, answers, timeSpent } = req.body;
    const userId = req.user._id;

    // Verify topic exists
    const topic = await Topic.findById(topicId);
    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    // Calculate score
    const questionIds = answers.map(a => a.questionId);
    const Question = require('../models/Question');
    const questions = await Question.find({ 
      _id: { $in: questionIds },
      isActive: true 
    });

    let score = 0;
    const detailedAnswers = answers.map(answer => {
      const question = questions.find(q => q._id.toString() === answer.questionId);
      const isCorrect = question && question.correctAnswer === answer.selectedAnswer;
      
      if (isCorrect) score++;

      return {
        question: answer.questionId,
        selectedAnswer: answer.selectedAnswer,
        isCorrect,
        timeTaken: answer.timeTaken || 0
      };
    });

    const totalQuestions = answers.length;
    const percentage = Math.round((score / totalQuestions) * 100);

    // Create quiz result
    const quizResult = await QuizResult.create({
      user: userId,
      topic: topicId,
      score,
      totalQuestions,
      percentage,
      answers: detailedAnswers,
      timeSpent: timeSpent || 0
    });

    // Update user progress
    await User.findByIdAndUpdate(userId, {
      $inc: {
        'progress.totalQuizzesTaken': 1,
        'progress.totalQuestionsAnswered': totalQuestions,
        'progress.correctAnswers': score
      },
      $addToSet: {
        completedTopics: {
          topic: topicId,
          bestScore: percentage,
          completedAt: new Date()
        }
      }
    });

    // Update user's average score
    await updateUserAverageScore(userId);

    // Populate the result for response
    const populatedResult = await QuizResult.findById(quizResult._id)
      .populate('topic', 'name icon');

    res.status(201).json({
      success: true,
      message: 'Quiz submitted successfully',
      data: {
        quizResult: populatedResult,
        performance: {
          score,
          totalQuestions,
          percentage,
          timeSpent: timeSpent || 0
        }
      }
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting quiz',
      error: error.message
    });
  }
};

// @desc    Get user's quiz history
// @route   GET /api/quiz/history
// @access  Private
const getQuizHistory = async (req, res) => {
  try {
    const { limit = 10, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const quizHistory = await QuizResult.find({ user: req.user._id })
      .populate('topic', 'name icon')
      .sort({ completedAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await QuizResult.countDocuments({ user: req.user._id });

    res.json({
      success: true,
      data: {
        quizHistory,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get quiz history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching quiz history',
      error: error.message
    });
  }
};

// @desc    Get user progress
// @route   GET /api/quiz/progress
// @access  Private
const getUserProgress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('completedTopics.topic', 'name icon')
      .select('progress completedTopics');

    const quizStats = await QuizResult.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: null,
          totalQuizzes: { $sum: 1 },
          averageScore: { $avg: '$percentage' },
          totalTimeSpent: { $sum: '$timeSpent' },
          bestScore: { $max: '$percentage' }
        }
      }
    ]);

    const progress = {
      ...user.progress.toObject(),
      stats: quizStats[0] || {
        totalQuizzes: 0,
        averageScore: 0,
        totalTimeSpent: 0,
        bestScore: 0
      },
      completedTopics: user.completedTopics
    };

    res.json({
      success: true,
      data: progress
    });
  } catch (error) {
    console.error('Get user progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user progress',
      error: error.message
    });
  }
};

// Helper function to update user average score
const updateUserAverageScore = async (userId) => {
  const stats = await QuizResult.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: null,
        averageScore: { $avg: '$percentage' }
      }
    }
  ]);

  if (stats.length > 0) {
    await User.findByIdAndUpdate(userId, {
      'progress.averageScore': Math.round(stats[0].averageScore)
    });
  }
};

module.exports = {
  submitQuiz,
  getQuizHistory,
  getUserProgress
};