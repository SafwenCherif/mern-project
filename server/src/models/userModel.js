const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters long']
    },
    role: {
      type: String,
      enum: { values: ['admin', 'student'], message: '{VALUE} is not a valid role' },
      default: 'student'
    },
    // N<->N (user side): store references to the events this user joined.
    registeredEvents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }]
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
