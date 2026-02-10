const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getPriceSuggestion,
  getAvailableCrops,
  getStates,
  getDistricts,
  getMarketPrices,
  getPriceTrends
} = require('../controllers/pricingController');

// Import old functions for backward compatibility
const { getPriceSuggestion: oldGetPriceSuggestion, getDemandScore, getMarketTrends, getPriceComparison } = require('../utils/aiPricing');

const router = express.Router();

// ===== NEW AI PRICING ROUTES =====

// @desc    Get AI price suggestion (NEW - Real Market Data)
// @route   POST /api/pricing/suggest
// @access  Public
router.post('/suggest', getPriceSuggestion);

// @desc    Get available crops
// @route   GET /api/pricing/crops
// @access  Public
router.get('/crops', getAvailableCrops);

// @desc    Get available states
// @route   GET /api/pricing/states
// @access  Public
router.get('/states', getStates);

// @desc    Get districts by state
// @route   GET /api/pricing/districts/:state
// @access  Public
router.get('/districts/:state', getDistricts);

// @desc    Get market prices
// @route   GET /api/pricing/market-prices
// @access  Public
router.get('/market-prices', getMarketPrices);

// @desc    Get price trends for a crop
// @route   GET /api/pricing/trends/:cropId
// @access  Public
router.get('/trends/:cropId', getPriceTrends);


// ===== LEGACY ROUTES (Backward Compatibility) =====

// @desc    Get price suggestion (OLD)
// @route   POST /api/pricing/suggest-old
// @access  Private (Farmer)
router.post('/suggest-old', protect, async (req, res) => {
  try {
    const suggestedPrice = await oldGetPriceSuggestion(req.body);
    const demandScore = await getDemandScore(req.body);
    
    res.status(200).json({
      success: true,
      suggestedPrice,
      demandScore,
      insights: {
        message: demandScore > 70 ? 'High demand - good time to sell!' : 'Moderate demand',
        recommendation: suggestedPrice > req.body.price ? 'Consider increasing price' : 'Competitive price',
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @desc    Get market trends (OLD)
// @route   GET /api/pricing/market-trends/:category
// @access  Private
router.get('/market-trends/:category', protect, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const trends = await getMarketTrends(req.params.category, parseInt(days));
    
    res.status(200).json({
      success: true,
      category: req.params.category,
      trends,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @desc    Get price comparison
// @route   POST /api/pricing/compare
// @access  Private
router.post('/compare', protect, async (req, res) => {
  try {
    const { category, price } = req.body;
    const comparison = await getPriceComparison(category, price);
    
    res.status(200).json({
      success: true,
      comparison,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
