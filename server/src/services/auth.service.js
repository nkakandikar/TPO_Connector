const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const { AppError } = require('../middleware/errorHandler');

const SALT_ROUNDS = 12;

async function hashPassword(plaintext) {
  return bcrypt.hash(plaintext, SALT_ROUNDS);
}

async function verifyPassword(plaintext, hash) {
  return bcrypt.compare(plaintext, hash);
}

function generateToken(user) {
  return jwt.sign(
    { userId: user._id, email: user.email, role: user.role, name: user.name },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

async function login(email, password) {
  const user = await User.findOne({ email: email.toLowerCase(), isActive: true });
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password', 401);
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = generateToken(user);
  return { token, user: user.toJSON() };
}

async function createUser({ email, password, name, role, college, department }) {
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('User with this email already exists', 409);
  }

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    email: email.toLowerCase(),
    passwordHash,
    name,
    role: role || 'tpo',
    college: college || '',
    department: department || '',
  });

  return user.toJSON();
}

module.exports = { login, createUser, hashPassword, verifyPassword, generateToken };
