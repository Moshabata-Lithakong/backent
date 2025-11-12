const express = require('express');
const { 
  getAllQuestions, 
  verifyAnswers 
} = require('../controllers/questionController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authMiddleware, getAllQuestions);
router.post('/verify', authMiddleware, verifyAnswers);

module.exports = router;