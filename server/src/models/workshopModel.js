const mongoose = require('mongoose');

const workshopSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    speaker: { type: String, required: [true, 'Speaker is required'], trim: true },
    startTime: { type: Date, required: [true, 'Start time is required'] },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event is required']
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Workshop', workshopSchema);
