const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
require('dotenv').config();

const resetAdminFinal = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cybersecurity_quiz');
    console.log('✅ Connected to MongoDB');

    const adminEmail = 'lithakongjoseph@gmail.com';
    const adminPassword = 'admin123';
    const adminUsername = 'lithakongjoseph';

    console.log('🔄 Final admin reset with fixed User model...');

    // Delete existing admin user
    await User.deleteOne({ email: adminEmail });
    console.log('✅ Removed existing admin user');

    // Create admin user - the pre-save hook will now detect it's plain text and hash it once
    const adminUser = new User({
      username: adminUsername,
      email: adminEmail,
      password: adminPassword, // Plain text - will be hashed by pre-save hook
      role: 'admin',
      isVerified: true,
      isActive: true
    });

    await adminUser.save();
    console.log('✅ Admin user created with single hash');

    // Verify
    const verifiedAdmin = await User.findOne({ email: adminEmail }).select('+password');
    const isMatch = await bcrypt.compare(adminPassword, verifiedAdmin.password);
    
    console.log('\n🎉 FINAL RESULT:');
    console.log('🔑 Password verification:', isMatch);
    console.log('🔐 Hash stored:', verifiedAdmin.password.substring(0, 20) + '...');
    
    if (isMatch) {
      console.log('✅ SUCCESS! Admin can now login with:');
      console.log('📧 Email: lithakongjoseph@gmail.com');
      console.log('🔑 Password: admin123');
    } else {
      console.log('❌ FAILED! Please check the User model pre-save hook.');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

resetAdminFinal();