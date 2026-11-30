const mongoose = require('mongoose');

const memberCardSchema = new mongoose.Schema(
  {
    cardNumber: {
      type: String,
      required: [true, 'Card number is required'],
      unique: true,
      trim: true
    },
    joinDate: { type: Date, default: Date.now },
    // WHEN: unique user reference enforces one card per user (1:1).
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      unique: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('MemberCard', memberCardSchema);
