const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

function signToken(user) {
  return jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// POST /api/auth/register
async function register(req, res) {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const user = await User.create({ name, email, password });
  res.status(201).json({ success: true, data: { token: signToken(user), user } });
}

// POST /api/auth/login
async function login(req, res) {
  const { email, password } = req.body;

  // The password hash is hidden by default (select: false), so ask for it explicitly.
  const user = await User.findOne({ email }).select('+password');

  // Same message for "no such user" and "wrong password", so the API
  // does not reveal which emails are registered.
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  res.json({ success: true, data: { token: signToken(user), user } });
}

// GET /api/auth/me  (protected)
async function getMe(req, res) {
  res.json({ success: true, data: { user: req.user } });
}

module.exports = { register, login, getMe };
