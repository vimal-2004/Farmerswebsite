const pricingService = require('../services/pricingService');
const liveMarketService = require('../services/liveMarketService');
const MandiPrice = require('../models/MandiPrice');
const CropDictionary = require('../models/CropDictionary');
const Location = require('../models/Location');

// @desc    Get price suggestion (LIVE DATA from data.gov.in)
// @route   POST /api/pricing/suggest
// @access  Public
exports.getPriceSuggestion = async (req, res) => {
  try {
    const { crop, state, district, quantity, month, buyerType } = req.body;

    if (!crop || !state || !district) {
      return res.status(400).json({
        success: false,
        message: 'Please provide crop, state, and district'
      });
    }

    // Try to get LIVE data first
    console.log(`Fetching LIVE price for: ${crop} in ${district}, ${state}`);
    const liveSuggestion = await liveMarketService.getLivePriceSuggestion({
      crop,
      state,
      district,
      quantity: quantity || 10,
      buyerType: buyerType || 'retail'
    });

    if (liveSuggestion) {
      console.log('Returning LIVE market data');
      return res.json(liveSuggestion);
    }

    // Fallback to database-based suggestion
    console.log('Falling back to database prices');
    const suggestion = await pricingService.getPriceSuggestion({
      crop,
      state,
      district,
      quantity: quantity || 10,
      month: month ?? new Date().getMonth(),
      buyerType: buyerType || 'retail'
    });

    res.json(suggestion);
  } catch (error) {
    console.error('Price suggestion error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting price suggestion'
    });
  }
};

// @desc    Get available crops (LIVE from data.gov.in)
// @route   GET /api/pricing/crops
// @access  Public
exports.getAvailableCrops = async (req, res) => {
  try {
    // Try to get live commodities
    const liveCommodities = await liveMarketService.getAvailableCommodities();
    
    if (liveCommodities.length > 0) {
      return res.json({
        success: true,
        count: liveCommodities.length,
        source: 'LIVE (data.gov.in)',
        data: liveCommodities.map(name => ({
          cropId: name.toLowerCase().replace(/\s+/g, '_'),
          nameEn: name,
          category: 'Market Commodity'
        }))
      });
    }

    // Fallback to database
    const crops = await CropDictionary.find({})
      .select('cropId nameEn nameHi nameTa nameTe nameKn nameMr category')
      .sort({ nameEn: 1 });

    res.json({
      success: true,
      count: crops.length,
      source: 'Database',
      data: crops
    });
  } catch (error) {
    console.error('Error fetching crops:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching crops'
    });
  }
};

// @desc    Get available states (LIVE from data.gov.in)
// @route   GET /api/pricing/states
// @access  Public
exports.getStates = async (req, res) => {
  try {
    // Try to get live states
    const liveStates = await liveMarketService.getAvailableStates();
    
    if (liveStates.length > 0) {
      return res.json({
        success: true,
        count: liveStates.length,
        source: 'LIVE (data.gov.in)',
        data: liveStates
      });
    }

    // Fallback to database
    const states = await Location.distinct('state');
    
    res.json({
      success: true,
      count: states.length,
      source: 'Database',
      data: states.sort()
    });
  } catch (error) {
    console.error('Error fetching states:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching states'
    });
  }
};

// @desc    Get districts by state (LIVE from data.gov.in)
// @route   GET /api/pricing/districts/:state
// @access  Public
exports.getDistricts = async (req, res) => {
  try {
    const { state } = req.params;
    
    // Try to get live districts
    const liveDistricts = await liveMarketService.getDistrictsForState(state);
    
    if (liveDistricts.length > 0) {
      return res.json({
        success: true,
        count: liveDistricts.length,
        source: 'LIVE (data.gov.in)',
        data: liveDistricts.map(d => ({ district: d, markets: [] }))
      });
    }

    // Fallback to database
    const locations = await Location.find({ 
      state: { $regex: new RegExp(`^${state}$`, 'i') } 
    }).select('district markets');

    const districts = locations.map(loc => ({
      district: loc.district,
      markets: loc.markets
    }));

    res.json({
      success: true,
      count: districts.length,
      source: 'Database',
      data: districts
    });
  } catch (error) {
    console.error('Error fetching districts:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching districts'
    });
  }
};

// Duplicate removed - getDistricts defined above with live data support

// @desc    Get market prices for a crop
// @route   GET /api/pricing/market-prices
// @access  Public
exports.getMarketPrices = async (req, res) => {
  try {
    const { crop, state, days = 7 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const query = { priceDate: { $gte: startDate } };
    
    if (crop) {
      const cropInfo = await CropDictionary.findOne({
        $or: [
          { nameEn: { $regex: new RegExp(crop, 'i') } },
          { cropId: crop }
        ]
      });
      if (cropInfo) {
        query.cropId = cropInfo.cropId;
      }
    }
    
    if (state) {
      query.state = { $regex: new RegExp(`^${state}$`, 'i') };
    }

    const prices = await MandiPrice.find(query)
      .sort({ priceDate: -1 })
      .limit(100);

    res.json({
      success: true,
      count: prices.length,
      data: prices
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching market prices'
    });
  }
};

// @desc    Get price trends for a crop
// @route   GET /api/pricing/trends/:cropId
// @access  Public
exports.getPriceTrends = async (req, res) => {
  try {
    const { cropId } = req.params;
    const { state, district, days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const matchStage = {
      cropId,
      priceDate: { $gte: startDate }
    };

    if (state) {
      matchStage.state = { $regex: new RegExp(`^${state}$`, 'i') };
    }
    if (district) {
      matchStage.district = { $regex: new RegExp(`^${district}$`, 'i') };
    }

    const trends = await MandiPrice.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$priceDate' } },
          avgPrice: { $avg: '$modalPrice' },
          minPrice: { $min: '$minPrice' },
          maxPrice: { $max: '$maxPrice' },
          totalArrivals: { $sum: '$arrivals' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      cropId,
      period: `${days} days`,
      data: trends.map(t => ({
        date: t._id,
        avgPricePerKg: Math.round(t.avgPrice / 100),
        minPricePerKg: Math.round(t.minPrice / 100),
        maxPricePerKg: Math.round(t.maxPrice / 100),
        arrivals: t.totalArrivals,
        samples: t.count
      }))
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching price trends'
    });
  }
};
