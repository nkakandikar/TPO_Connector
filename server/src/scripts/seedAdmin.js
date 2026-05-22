require('dotenv').config({ path: require('path').resolve(__dirname, '../../../.env') });
const mongoose = require('mongoose');
const config = require('../config');
const User = require('../models/User');
const { hashPassword } = require('../services/auth.service');

async function seedAdmin() {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log('Connected to MongoDB');

    const existing = await User.findOne({ email: config.adminEmail.toLowerCase() });
    if (existing) {
      console.log(`Admin user already exists: ${config.adminEmail}`);
      process.exit(0);
    }

    const passwordHash = await hashPassword(config.adminPassword);
    await User.create({
      email: config.adminEmail.toLowerCase(),
      passwordHash,
      name: 'Admin',
      role: 'admin',
      isActive: true,
    });

    console.log(`Admin user created: ${config.adminEmail}`);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seedAdmin();
