const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/userModel');
const MemberCard = require('./models/memberCardModel');

async function seedAdmin() {
  try {
    const adminEmail = process.env.ADMIN_EMAIL
      ? process.env.ADMIN_EMAIL.trim().toLowerCase()
      : '';
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in server/.env');
      process.exitCode = 1;
      return;
    }

    await connectDB(process.env.MONGODB_URI);

    const existingUser = await User.findOne({ email: adminEmail });
    if (existingUser) {
      console.log('Admin already exists');
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    const admin = await User.create({
      name: 'Admin',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin'
    });

    await MemberCard.create({
      user: admin._id,
      cardNumber: 'CH-' + Date.now()
    });

    console.log('Admin created successfully');
  } catch (err) {
    console.error('Admin seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    try {
      await mongoose.connection.close();
    } catch (err) {
      console.error('Failed to close MongoDB connection:', err.message);
      process.exitCode = 1;
    }
  }
}

seedAdmin();
