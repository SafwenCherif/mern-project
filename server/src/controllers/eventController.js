const Event = require('../models/eventModel');
const User = require('../models/userModel');
const Workshop = require('../models/workshopModel');
const Review = require('../models/reviewModel');

// GET /api/events
const getEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    return res.status(200).json(events);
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

// GET /api/events/:id
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Load related workshops and reviews at the same time.
    const [workshops, reviews] = await Promise.all([
      Workshop.find({ event: event._id }),
      Review.find({ event: event._id }).populate('user', 'name')
    ]);
    return res.status(200).json({ event, workshops, reviews });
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

// POST /api/events
const createEvent = async (req, res) => {
  try {
    const body = req.body || {};
    const event = await Event.create({
      title: body.title,
      description: body.description,
      date: body.date,
      location: body.location,
      capacity: body.capacity,
      createdBy: req.user._id
    });
    return res.status(201).json(event);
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

// PUT /api/events/:id
const updateEvent = async (req, res) => {
  try {
    const body = req.body || {};
    const updates = {};

    // Only copy editable event fields from the request body.
    if (body.title !== undefined) {
      updates.title = body.title;
    }
    if (body.description !== undefined) {
      updates.description = body.description;
    }
    if (body.date !== undefined) {
      updates.date = body.date;
    }
    if (body.location !== undefined) {
      updates.location = body.location;
    }
    if (body.capacity !== undefined) {
      updates.capacity = body.capacity;
    }

    const event = await Event.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    return res.status(200).json(event);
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

// DELETE /api/events/:id
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Remove records that belong to this event before clearing user references.
    await Workshop.deleteMany({ event: event._id });
    await Review.deleteMany({ event: event._id });

    // Remove this event reference from users' registeredEvents arrays.
    await User.updateMany(
      { registeredEvents: event._id },
      { $pull: { registeredEvents: event._id } }
    );

    return res.status(200).json({ message: 'Event deleted successfully' });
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

// POST /api/events/:id/join
const joinEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const alreadyJoined = event.participants.some(
      (participant) => participant.toString() === req.user._id.toString()
    );
    if (alreadyJoined) {
      return res.status(409).json({ message: 'You already joined this event' });
    }
    if (event.participants.length >= event.capacity) {
      return res.status(400).json({ message: 'This event is full' });
    }

    event.participants.push(req.user._id);
    await event.save();

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const eventAlreadyRegistered = user.registeredEvents.some(
      (registeredEvent) => registeredEvent.toString() === event._id.toString()
    );
    if (!eventAlreadyRegistered) {
      user.registeredEvents.push(event._id);
      await user.save();
    }

    return res.status(200).json(event);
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

// POST /api/events/:id/leave
const leaveEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const alreadyJoined = event.participants.some(
      (participant) => participant.toString() === req.user._id.toString()
    );
    if (!alreadyJoined) {
      return res.status(400).json({ message: 'You have not joined this event' });
    }

    event.participants = event.participants.filter(
      (participant) => participant.toString() !== req.user._id.toString()
    );
    await event.save();

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.registeredEvents = user.registeredEvents.filter(
      (registeredEvent) => registeredEvent.toString() !== event._id.toString()
    );
    await user.save();

    return res.status(200).json(event);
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

// GET /api/events/:id/participants
const getParticipants = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('participants', 'name email');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    return res.status(200).json(event.participants);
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
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  joinEvent,
  leaveEvent,
  getParticipants
};
