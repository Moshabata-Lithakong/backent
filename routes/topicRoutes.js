const express = require('express');
const { 
  getAllTopics, 
  getTopic, 
  getTopicQuestions 
} = require('../controllers/topicController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getAllTopics);
router.get('/:id', getTopic);
router.get('/:id/questions', authMiddleware, getTopicQuestions);

module.exports = router;