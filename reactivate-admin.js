const mongoose = require('mongoose');
require('dotenv').config();

const reactivateAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const User = require('./models/User');
    
    // Reactivate the admin account and ensure it's verified
    const result = await User.findOneAndUpdate(
      { email: 'lithakongjoseph@gmail.com' },
      { 
        isActive: true,
        isVerified: true,
        role: 'admin'
      },
      { new: true }
    );

    if (result) {
      console.log('✅ Admin account reactivated:');
      console.log(`   Email: ${result.email}`);
      console.log(`   Role: ${result.role}`);
      console.log(`   Active: ${result.isActive}`);
      console.log(`   Verified: ${result.isVerified}`);
    } else {
      console.log('❌ Admin account not found');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

reactivateAdmin();