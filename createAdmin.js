const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');  // Fixed path - from root to models folder
require('dotenv').config();

const createAdminUser = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cybersecurity_quiz');
    console.log('Connected to MongoDB');

    const adminEmail = 'lithakongjoseph@gmail.com';
    const adminPassword = 'admin123';
    const adminUsername = 'lithakongjoseph';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (existingAdmin) {
      console.log('📋 Admin user found, updating...');
      
      // Update existing user to admin AND verified
      existingAdmin.role = 'admin';
      existingAdmin.isVerified = true;
      
      // Hash the password before saving
      const salt = await bcrypt.genSalt(10);
      existingAdmin.password = await bcrypt.hash(adminPassword, salt);
      
      await existingAdmin.save();
      console.log('✅ Existing user updated to admin:', existingAdmin.email);
      console.log('🔐 Password has been updated');
    } else {
      console.log('🆕 Creating new admin user...');
      
      // Hash the password before creating user
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);

      // Create new admin user as verified
      const adminUser = new User({
        username: adminUsername,
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        isVerified: true,
        isActive: true
      });
      
      await adminUser.save();
      console.log('✅ Admin user created:', adminUser.email);
    }

    console.log('🎉 Admin setup completed!');
    console.log('📧 Admin email: lithakongjoseph@gmail.com');
    console.log('🔑 Admin password: admin123');
    console.log('⚠️  Remember to change the password after first login!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  }
};

createAdminUser();