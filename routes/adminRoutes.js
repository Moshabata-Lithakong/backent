const express = require('express');
const { 
  getAllUsers,
  updateUser,
  deleteUser,
  getAdminAnalytics,
  getUserStatistics,
  createTopic,
  updateTopic,
  deleteTopic,
  addQuestionsToTopic
} = require('../controllers/adminController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(adminMiddleware);

// User Management
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Topic Management
router.post('/topics', createTopic);
router.put('/topics/:id', updateTopic);
router.delete('/topics/:id', deleteTopic);
router.post('/topics/:id/questions', addQuestionsToTopic);

// Analytics
router.get('/analytics', getAdminAnalytics);
router.get('/statistics', getUserStatistics);

module.exports = router;