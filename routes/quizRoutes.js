const express = require('express');
const { 
  submitQuiz, 
  getQuizHistory, 
  getUserProgress 
} = require('../controllers/quizController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/submit', authMiddleware, submitQuiz);
router.get('/history', authMiddleware, getQuizHistory);
router.get('/progress', authMiddleware, getUserProgress);

module.exports = router;