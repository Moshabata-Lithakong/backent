const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const checkAdminUser = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cybersecurity_quiz');
    console.log('✅ Connected to MongoDB');

    const adminEmail = 'lithakongjoseph@gmail.com';

    // Find the admin user
    const adminUser = await User.findOne({ email: adminEmail }).select('+password');
    
    if (!adminUser) {
      console.log('❌ Admin user not found in database');
      return;
    }

    console.log('📋 Admin user details:');
    console.log('Email:', adminUser.email);
    console.log('Username:', adminUser.username);
    console.log('Role:', adminUser.role);
    console.log('Is Verified:', adminUser.isVerified);
    console.log('Is Active:', adminUser.isActive);
    console.log('Password Hash:', adminUser.password);
    console.log('Password Length:', adminUser.password?.length);
    console.log('Created At:', adminUser.createdAt);

    // Test password match
    const testPassword = 'admin123';
    const isMatch = await adminUser.comparePassword(testPassword);
    console.log('🔑 Password "admin123" matches:', isMatch);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error checking admin user:', error);
    process.exit(1);
  }
};

checkAdminUser();