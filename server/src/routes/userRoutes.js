const express = require('express');
const { getUsers, getStats, updateUserRole, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// Fixed route first: '/stats' must be declared before any '/:id' route.
router.get('/', protect, authorize('admin'), getUsers);
router.get('/stats', protect, authorize('admin'), getStats);
router.put('/:id/role', protect, authorize('admin'), updateUserRole);
router.delete('/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
