const User = require('../models/userModel');
const Event = require('../models/eventModel');
const Workshop = require('../models/workshopModel');
const Review = require('../models/reviewModel');
const MemberCard = require('../models/memberCardModel');

// GET /api/users (admin only)
const getUsers = async (req, res) => {
  try {
    // select('-password') keeps the password hash out of the response.
    const users = await User.find().select('-password');
    return res.status(200).json(users);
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

// GET /api/users/stats (admin only)
const getStats = async (req, res) => {
  try {
    // countDocuments() runs one COUNT query per collection; Promise.all runs them in parallel.
    const [users, events, workshops, reviews] = await Promise.all([
      User.countDocuments(),
      Event.countDocuments(),
      Workshop.countDocuments(),
      Review.countDocuments()
    ]);
    return res.status(200).json({ users, events, workshops, reviews });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// PUT /api/users/:id/role (admin only)
const updateUserRole = async (req, res) => {
  try {
    const role = req.body ? req.body.role : undefined;

    // Only these two roles exist; anything else is rejected before touching the database.
    if (role !== 'admin' && role !== 'student') {
      return res.status(400).json({ message: "Role must be 'admin' or 'student'" });
    }

    // { new: true } returns the updated document; null means no user has this ID.
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: role },
      { returnDocument: 'after', runValidators: true }
    ).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.status(200).json(user);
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

// DELETE /api/users/:id (admin only)
const deleteUser = async (req, res) => {
  try {
    // An admin cannot delete their own account (the admin would lock themselves out).
    if (req.params.id === req.user._id.toString()) {
      return res.status(403).json({ message: 'You cannot delete your own account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 1. Remove the user from every event's participants array.
    await Event.updateMany(
      { participants: user._id },
      { $pull: { participants: user._id } }
    );

    // 2. Delete the user's member card (one card per user).
    await MemberCard.deleteOne({ user: user._id });

    // 3. Delete the user's reviews.
    await Review.deleteMany({ user: user._id });

    // 4. Finally delete the user itself.
    await User.deleteOne({ _id: user._id });

    return res.status(200).json({ message: 'User deleted successfully' });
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

module.exports = {
  getUsers,
  getStats,
  updateUserRole,
  deleteUser
};
