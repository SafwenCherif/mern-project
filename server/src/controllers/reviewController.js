const Review = require('../models/reviewModel');
const Event = require('../models/eventModel');

// GET /api/reviews?event=<eventId>
const getReviews = async (req, res) => {
  try {
    const filter = {};
    if (req.query.event) {
      filter.event = req.query.event;
    }

    const reviews = await Review.find(filter).populate('user', 'name');
    return res.status(200).json(reviews);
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

// POST /api/reviews
const createReview = async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.event) {
      return res.status(400).json({ message: 'Event is required' });
    }

    const event = await Event.findById(body.event);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Only a participant can review this event.
    const isParticipant = event.participants.some(
      (participant) => participant.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      return res.status(403).json({ message: 'You must join the event before reviewing it' });
    }

    const existingReview = await Review.findOne({ event: event._id, user: req.user._id });
    if (existingReview) {
      return res.status(409).json({ message: 'You have already reviewed this event' });
    }

    const review = await Review.create({
      rating: body.rating,
      comment: body.comment,
      user: req.user._id,
      event: event._id
    });
    return res.status(201).json(review);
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

// PUT /api/reviews/:id
const updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden: you are not the author of this review' });
    }

    const body = req.body || {};
    if (body.rating !== undefined) {
      review.rating = body.rating;
    }
    if (body.comment !== undefined) {
      review.comment = body.comment;
    }

    await review.save();
    return res.status(200).json(review);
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

// DELETE /api/reviews/:id
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const isOwner = review.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: you cannot delete this review' });
    }

    await review.deleteOne();
    return res.status(200).json({ message: 'Review deleted successfully' });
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

module.exports = { getReviews, createReview, updateReview, deleteReview };
