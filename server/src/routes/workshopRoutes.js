const express = require('express');
const {
  getWorkshops,
  getWorkshopById,
  createWorkshop,
  updateWorkshop,
  deleteWorkshop
} = require('../controllers/workshopController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', protect, getWorkshops);
router.get('/:id', protect, getWorkshopById);
router.post('/', protect, authorize('admin'), createWorkshop);
router.put('/:id', protect, authorize('admin'), updateWorkshop);
router.delete('/:id', protect, authorize('admin'), deleteWorkshop);

module.exports = router;
