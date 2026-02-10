const express = require('express');
const {
  getDistrictDemand,
  getDemandHeatmap,
  getHighDemandCrops,
  getPriceTrends,
  updateDemandData,
} = require('../controllers/demandController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/district', getDistrictDemand);
router.get('/heatmap', getDemandHeatmap);
router.get('/high-demand', getHighDemandCrops);
router.get('/price-trends/:crop', getPriceTrends);

// Admin only
router.post('/update', protect, authorize('admin'), updateDemandData);

module.exports = router;
