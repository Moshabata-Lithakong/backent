const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
require('dotenv').config();

const resetAdminUser = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cybersecurity_quiz');
    console.log('✅ Connected to MongoDB');

    const adminEmail = 'lithakongjoseph@gmail.com';
    const adminPassword = 'admin123';
    const adminUsername = 'lithakongjoseph';

    console.log('🔄 Resetting admin user...');

    // Delete existing admin user if exists
    await User.deleteOne({ email: adminEmail });
    console.log('✅ Removed existing admin user');

    // Create new admin user with proper password hashing
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    const adminUser = new User({
      username: adminUsername,
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      isVerified: true,
      isActive: true
    });

    await adminUser.save();
    console.log('✅ Admin user created successfully');

    // Verify the creation
    const verifiedAdmin = await User.findOne({ email: adminEmail }).select('+password');
    console.log('\n🎉 Admin setup completed!');
    console.log('📧 Admin email:', verifiedAdmin.email);
    console.log('👤 Admin username:', verifiedAdmin.username);
    console.log('🔑 Admin password: admin123');
    console.log('👑 Admin role:', verifiedAdmin.role);
    console.log('✅ Verified status:', verifiedAdmin.isVerified);
    console.log('🟢 Active status:', verifiedAdmin.isActive);
    console.log('🔐 Password hash length:', verifiedAdmin.password.length);

    // Test password
    const isMatch = await bcrypt.compare('admin123', verifiedAdmin.password);
    console.log('🔑 Password verification test:', isMatch);

    if (!isMatch) {
      console.log('❌ PASSWORD MISMATCH - There is an issue with the hashing!');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error resetting admin user:', error);
    process.exit(1);
  }
};

resetAdminUser();