const Workshop = require('../models/workshopModel');
const Event = require('../models/eventModel');

// GET /api/workshops?event=<eventId>
const getWorkshops = async (req, res) => {
  try {
    const filter = {};
    if (req.query.event) {
      filter.event = req.query.event;
    }

    const workshops = await Workshop.find(filter).populate('event', 'title date');
    return res.status(200).json(workshops);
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

// GET /api/workshops/:id
const getWorkshopById = async (req, res) => {
  try {
    const workshop = await Workshop.findById(req.params.id).populate('event', 'title date');
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }
    return res.status(200).json(workshop);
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

// POST /api/workshops
const createWorkshop = async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.event) {
      return res.status(400).json({ message: 'Event is required' });
    }

    const event = await Event.findById(body.event);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const workshop = await Workshop.create({
      title: body.title,
      speaker: body.speaker,
      startTime: body.startTime,
      event: event._id
    });
    return res.status(201).json(workshop);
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

// PUT /api/workshops/:id
const updateWorkshop = async (req, res) => {
  try {
    const workshop = await Workshop.findById(req.params.id);
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }

    const body = req.body || {};
    if (body.title !== undefined) {
      workshop.title = body.title;
    }
    if (body.speaker !== undefined) {
      workshop.speaker = body.speaker;
    }
    if (body.startTime !== undefined) {
      workshop.startTime = body.startTime;
    }
    if (body.event !== undefined) {
      if (!body.event) {
        return res.status(400).json({ message: 'Event is required' });
      }
      const event = await Event.findById(body.event);
      if (!event) {
        return res.status(404).json({ message: 'Event not found' });
      }
      workshop.event = event._id;
    }

    await workshop.save();
    await workshop.populate('event', 'title date');
    return res.status(200).json(workshop);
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

// DELETE /api/workshops/:id
const deleteWorkshop = async (req, res) => {
  try {
    const workshop = await Workshop.findByIdAndDelete(req.params.id);
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }
    return res.status(200).json({ message: 'Workshop deleted successfully' });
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
  getWorkshops,
  getWorkshopById,
  createWorkshop,
  updateWorkshop,
  deleteWorkshop
};
