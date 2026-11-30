const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
// Register Event before getMe populates registeredEvents.
require('../models/eventModel');
const User = require('../models/userModel');
const MemberCard = require('../models/memberCardModel');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '1d' });
};

// POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    const body = req.body || {};
    const { name, email, password } = body; // role is not read from the body

    if (!name || !email || typeof email !== 'string' || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // The schema stores emails in lowercase, so look them up the same way.
    const normalizedEmail = email.trim().toLowerCase();
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashedPassword, role: 'student' });
    // 1:1 relation: create one member card for the new user.
    await MemberCard.create({ user: user._id, cardNumber: 'CH-' + Date.now() });

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, user.role)
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid resource identifier (ObjectId expected)' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    if (err.code === 11000) {
      return res.status(409).json({ message: 'A resource with this value already exists' });
    }
    return res.status(500).json({ message: err.message });
  }
};

// POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const body = req.body || {};
    const { email, password } = body;

    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Same normalisation as registration, so "Abc@x.com" finds the stored "abc@x.com".
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const passwordIsCorrect = await bcrypt.compare(password, user.password);
    if (!passwordIsCorrect) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    return res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id, user.role)
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid resource identifier (ObjectId expected)' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    if (err.code === 11000) {
      return res.status(409).json({ message: 'A resource with this value already exists' });
    }
    return res.status(500).json({ message: err.message });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('registeredEvents', 'title date location');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const memberCard = await MemberCard.findOne({ user: req.user._id });
    return res.status(200).json({ user, memberCard });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid resource identifier (ObjectId expected)' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    if (err.code === 11000) {
      return res.status(409).json({ message: 'A resource with this value already exists' });
    }
    return res.status(500).json({ message: err.message });
  }
};

module.exports = { generateToken, registerUser, loginUser, getMe };
