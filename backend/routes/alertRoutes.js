const express = require('express');
const {
  getAlerts,
  markAsRead,
  checkAndCreateDemandAlerts,
  markAllAsRead,
} = require('../controllers/alertController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getAlerts);
router.put('/:id/read', protect, markAsRead);
router.put('/read-all', protect, markAllAsRead);

// System/Admin only
router.post('/check-demand', protect, authorize('admin'), checkAndCreateDemandAlerts);

module.exports = router;
