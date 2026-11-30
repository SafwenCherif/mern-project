const express = require('express');
const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  joinEvent,
  leaveEvent,
  getParticipants
} = require('../controllers/eventController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', protect, getEvents);
router.post('/', protect, authorize('admin'), createEvent);
router.get('/:id', protect, getEventById);
router.put('/:id', protect, authorize('admin'), updateEvent);
router.delete('/:id', protect, authorize('admin'), deleteEvent);
router.post('/:id/join', protect, joinEvent);
router.post('/:id/leave', protect, leaveEvent);
router.get('/:id/participants', protect, authorize('admin'), getParticipants);

module.exports = router;
