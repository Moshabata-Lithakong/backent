const User = require('../models/User');
const Topic = require('../models/Topic');
const Question = require('../models/Question');
const QuizResult = require('../models/QuizResult');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    console.log('🔐 Admin user making request:', req.user.email, req.user.role);
    
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    console.log(`📊 Retrieved ${users.length} users from database`);

    res.json({
      success: true,
      data: users,
      count: users.length
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
};

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
  try {
    const { username, email, isActive, role } = req.body;
    const userId = req.params.id;

    console.log('🔄 Updating user:', userId, 'with data:', { username, email, isActive, role });

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // ✅ Prevent admin from deactivating themselves
    if (isActive === false && user.email === req.user.email) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account'
      });
    }

    // ✅ Prevent admin from changing their own role
    if (role && user.email === req.user.email && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own role'
      });
    }

    // Check if email is taken by another user
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ 
        email, 
        _id: { $ne: userId } 
      });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email already taken'
        });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        ...(username && { username }),
        ...(email && { email }),
        ...(isActive !== undefined && { isActive }),
        ...(role && { role })
      },
      { new: true, runValidators: true }
    ).select('-password');

    console.log('✅ User updated successfully:', updatedUser.email);

    res.json({
      success: true,
      data: updatedUser,
      message: 'User updated successfully'
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating user'
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    console.log('🗑️ Attempting to delete user:', userId);

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // ✅ Prevent admin from deleting themselves
    if (user.email === req.user.email) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account'
      });
    }

    // Also delete user's quiz results
    await QuizResult.deleteMany({ user: userId });

    await User.findByIdAndDelete(userId);

    console.log('✅ User deleted successfully:', user.email);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting user'
    });
  }
};

// @desc    Create topic
// @route   POST /api/admin/topics
// @access  Private/Admin
const createTopic = async (req, res) => {
  try {
    const { 
      name, 
      description, 
      icon, 
      difficulty, 
      estimatedTime, 
      learningObjectives 
    } = req.body;

    console.log('🔄 Creating topic:', name);

    // Check if topic already exists
    const existingTopic = await Topic.findOne({ name });
    if (existingTopic) {
      return res.status(400).json({
        success: false,
        message: 'Topic with this name already exists'
      });
    }

    const topic = await Topic.create({
      name,
      description,
      icon: icon || '📚',
      difficulty: difficulty || 'beginner',
      estimatedTime: estimatedTime || 10,
      learningObjectives: learningObjectives || [],
      isActive: true
    });

    console.log('✅ Topic created successfully:', topic.name);

    res.status(201).json({
      success: true,
      data: topic,
      message: 'Topic created successfully'
    });
  } catch (error) {
    console.error('Create topic error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating topic'
    });
  }
};

// @desc    Update topic
// @route   PUT /api/admin/topics/:id
// @access  Private/Admin
const updateTopic = async (req, res) => {
  try {
    const topicId = req.params.id;
    const updates = req.body;

    console.log('🔄 Updating topic:', topicId, 'with:', updates);

    const topic = await Topic.findById(topicId);
    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    // Check if name is taken by another topic
    if (updates.name && updates.name !== topic.name) {
      const existingTopic = await Topic.findOne({ 
        name: updates.name, 
        _id: { $ne: topicId } 
      });
      if (existingTopic) {
        return res.status(400).json({
          success: false,
          message: 'Topic with this name already exists'
        });
      }
    }

    const updatedTopic = await Topic.findByIdAndUpdate(
      topicId,
      updates,
      { new: true, runValidators: true }
    );

    console.log('✅ Topic updated successfully:', updatedTopic.name);

    res.json({
      success: true,
      data: updatedTopic,
      message: 'Topic updated successfully'
    });
  } catch (error) {
    console.error('Update topic error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating topic'
    });
  }
};

// @desc    Delete topic
// @route   DELETE /api/admin/topics/:id
// @access  Private/Admin
const deleteTopic = async (req, res) => {
  try {
    const topicId = req.params.id;

    console.log('🗑️ Deleting topic:', topicId);

    const topic = await Topic.findById(topicId);
    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    // Also delete associated questions and quiz results
    await Question.deleteMany({ topic: topicId });
    await QuizResult.deleteMany({ topic: topicId });

    await Topic.findByIdAndDelete(topicId);

    console.log('✅ Topic deleted successfully:', topic.name);

    res.json({
      success: true,
      message: 'Topic and associated data deleted successfully'
    });
  } catch (error) {
    console.error('Delete topic error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting topic'
    });
  }
};

// @desc    Add questions to topic
// @route   POST /api/admin/topics/:id/questions
// @access  Private/Admin
const addQuestionsToTopic = async (req, res) => {
  try {
    const topicId = req.params.id;
    const { questions } = req.body;

    console.log('🔄 Adding questions to topic:', topicId, 'questions count:', questions?.length);

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Questions array is required and cannot be empty'
      });
    }

    const topic = await Topic.findById(topicId);
    if (!topic) {
      return res.status(404).json({
        success: false,
        message: 'Topic not found'
      });
    }

    // Create questions with topic reference
    const questionPromises = questions.map(questionData => 
      Question.create({
        ...questionData,
        topic: topicId
      })
    );

    const createdQuestions = await Promise.all(questionPromises);

    // Update topic questions count
    await Topic.findByIdAndUpdate(topicId, {
      $inc: { questionsCount: createdQuestions.length }
    });

    console.log('✅ Questions added successfully:', createdQuestions.length);

    res.status(201).json({
      success: true,
      data: {
        topicId,
        addedQuestions: createdQuestions.length,
        totalQuestions: topic.questionsCount + createdQuestions.length
      },
      message: `${createdQuestions.length} questions added successfully`
    });
  } catch (error) {
    console.error('Add questions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding questions'
    });
  }
};

// @desc    Get admin analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getAdminAnalytics = async (req, res) => {
  try {
    console.log('📊 Fetching admin analytics');

    const [
      totalUsers,
      activeUsers,
      totalTopics,
      totalQuestions,
      totalQuizAttempts,
      recentQuizResults
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      Topic.countDocuments(),
      Question.countDocuments(),
      QuizResult.countDocuments(),
      QuizResult.find()
        .populate('user', 'username email')
        .populate('topic', 'name')
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    // Calculate average score
    const averageScoreResult = await QuizResult.aggregate([
      {
        $group: {
          _id: null,
          averageScore: { $avg: '$percentage' }
        }
      }
    ]);

    const averageScore = averageScoreResult.length > 0 
      ? Math.round(averageScoreResult[0].averageScore) 
      : 0;

    console.log('✅ Analytics fetched successfully');

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        totalTopics,
        totalQuestions,
        totalQuizAttempts,
        averageScore,
        recentActivity: recentQuizResults,
        userGrowth: [],
        popularTopics: []
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching analytics'
    });
  }
};

// @desc    Get user statistics
// @route   GET /api/admin/statistics
// @access  Private/Admin
const getUserStatistics = async (req, res) => {
  try {
    console.log('📈 Fetching user statistics');

    const userStats = await User.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } },
          averageQuizzesTaken: { $avg: '$progress.totalQuizzesTaken' },
          averageScore: { $avg: '$progress.averageScore' },
          totalQuizTime: { $sum: '$progress.stats.totalTimeSpent' }
        }
      }
    ]);

    const stats = userStats.length > 0 ? userStats[0] : {
      totalUsers: 0,
      activeUsers: 0,
      averageQuizzesTaken: 0,
      averageScore: 0,
      totalQuizTime: 0
    };

    console.log('✅ User statistics fetched successfully');

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get user statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user statistics'
    });
  }
};

module.exports = {
  getAllUsers,
  updateUser,
  deleteUser,
  createTopic,
  updateTopic,
  deleteTopic,
  addQuestionsToTopic,
  getAdminAnalytics,
  getUserStatistics
};