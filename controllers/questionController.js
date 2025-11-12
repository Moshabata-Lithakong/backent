const Question = require('../models/Question');
const Topic = require('../models/Topic');

// @desc    Get all questions (for admin)
// @route   GET /api/questions
// @access  Private
const getAllQuestions = async (req, res) => {
  try {
    const questions = await Question.find({ isActive: true })
      .populate('topic', 'name icon')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: questions.length,
      data: questions
    });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching questions',
      error: error.message
    });
  }
};

// @desc    Verify quiz answers
// @route   POST /api/questions/verify
// @access  Private
const verifyAnswers = async (req, res) => {
  try {
    const { answers } = req.body; // Array of { questionId, selectedAnswer }
    
    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: 'Answers array is required'
      });
    }

    const questionIds = answers.map(a => a.questionId);
    const questions = await Question.find({ 
      _id: { $in: questionIds },
      isActive: true 
    });

    const results = answers.map(answer => {
      const question = questions.find(q => q._id.toString() === answer.questionId);
      if (!question) {
        return {
          questionId: answer.questionId,
          error: 'Question not found'
        };
      }

      const isCorrect = question.correctAnswer === answer.selectedAnswer;
      
      return {
        questionId: answer.questionId,
        selectedAnswer: answer.selectedAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        explanation: question.explanation,
        points: isCorrect ? question.points : 0
      };
    });

    const score = results.filter(r => r.isCorrect).length;
    const totalQuestions = results.length;
    const percentage = Math.round((score / totalQuestions) * 100);

    res.json({
      success: true,
      data: {
        results,
        summary: {
          score,
          totalQuestions,
          percentage,
          correctAnswers: score,
          wrongAnswers: totalQuestions - score
        }
      }
    });
  } catch (error) {
    console.error('Verify answers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying answers',
      error: error.message
    });
  }
};

module.exports = {
  getAllQuestions,
  verifyAnswers
};