const Demand = require('../models/Demand');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Get district-wise demand data
// @route   GET /api/demand/district
// @access  Public
exports.getDistrictDemand = async (req, res) => {
  try {
    const { state, district, crop } = req.query;

    const query = {};
    if (state) query.state = state;
    if (district) query.district = district;
    if (crop) query.crop = crop.toLowerCase();

    const demands = await Demand.find(query)
      .sort('-demandScore -lastUpdated')
      .limit(50);

    res.status(200).json({
      success: true,
      count: demands.length,
      demands,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get demand heatmap data
// @route   GET /api/demand/heatmap
// @access  Public
exports.getDemandHeatmap = async (req, res) => {
  try {
    const { crop, state } = req.query;

    const matchQuery = {};
    if (crop) matchQuery.crop = crop.toLowerCase();
    if (state) matchQuery.state = state;

    const heatmapData = await Demand.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            district: '$district',
            state: '$state',
          },
          avgDemandScore: { $avg: '$demandScore' },
          avgPrice: { $avg: '$averagePrice' },
          totalOrders: { $sum: '$totalOrders' },
        },
      },
      {
        $project: {
          _id: 0,
          district: '$_id.district',
          state: '$_id.state',
          demandScore: { $round: ['$avgDemandScore', 2] },
          averagePrice: { $round: ['$avgPrice', 2] },
          totalOrders: 1,
        },
      },
      { $sort: { demandScore: -1 } },
    ]);

    res.status(200).json({
      success: true,
      count: heatmapData.length,
      heatmapData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get high-demand crops
// @route   GET /api/demand/high-demand
// @access  Public
exports.getHighDemandCrops = async (req, res) => {
  try {
    const { district, state, minDemandScore = 70 } = req.query;

    const query = {
      demandScore: { $gte: parseInt(minDemandScore) },
    };

    if (district) query.district = district;
    if (state) query.state = state;

    const highDemandCrops = await Demand.find(query)
      .sort('-demandScore')
      .limit(20);

    res.status(200).json({
      success: true,
      count: highDemandCrops.length,
      crops: highDemandCrops,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get price trends for a crop
// @route   GET /api/demand/price-trends/:crop
// @access  Public
exports.getPriceTrends = async (req, res) => {
  try {
    const { crop } = req.params;
    const { district, state, months = 6 } = req.query;

    const query = { crop: crop.toLowerCase() };
    if (district) query.district = district;
    if (state) query.state = state;

    const trends = await Demand.find(query)
      .sort('-year -month')
      .limit(parseInt(months))
      .select('crop district state averagePrice month year priceHistory');

    res.status(200).json({
      success: true,
      crop,
      trends,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update demand data (Background job/Admin)
// @route   POST /api/demand/update
// @access  Private (Admin)
exports.updateDemandData = async (req, res) => {
  try {
    // Calculate demand based on orders and product views
    const currentMonth = new Date().toLocaleString('en-US', { month: 'short' });
    const currentYear = new Date().getFullYear();

    // Get all products grouped by crop and district
    const productStats = await Product.aggregate([
      {
        $match: { status: 'available' },
      },
      {
        $group: {
          _id: {
            category: '$category',
            district: '$district',
            state: '$state',
          },
          avgPrice: { $avg: '$price' },
          totalViews: { $sum: '$views' },
          count: { $sum: 1 },
        },
      },
    ]);

    // Get order stats
    const orderStats = await Order.aggregate([
      {
        $match: {
          status: { $in: ['confirmed', 'shipped', 'delivered'] },
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'productDetails',
        },
      },
      { $unwind: '$productDetails' },
      {
        $group: {
          _id: {
            category: '$productDetails.category',
            district: '$productDetails.district',
            state: '$productDetails.state',
          },
          totalOrders: { $sum: 1 },
          totalQuantity: { $sum: '$items.quantity' },
        },
      },
    ]);

    // Update or create demand records
    for (const stat of productStats) {
      const orderStat = orderStats.find(
        (o) =>
          o._id.category === stat._id.category &&
          o._id.district === stat._id.district
      ) || { totalOrders: 0, totalQuantity: 0 };

      // Calculate demand score based on views, orders, and product availability
      const demandScore = Math.min(
        100,
        Math.round(
          (stat.totalViews * 0.3 + orderStat.totalOrders * 10 + stat.count * 5)
        )
      );

      await Demand.findOneAndUpdate(
        {
          crop: stat._id.category,
          district: stat._id.district,
          state: stat._id.state,
          month: currentMonth,
          year: currentYear,
        },
        {
          demandScore,
          averagePrice: Math.round(stat.avgPrice * 100) / 100,
          totalOrders: orderStat.totalOrders,
          totalQuantity: orderStat.totalQuantity,
          lastUpdated: new Date(),
          $push: {
            priceHistory: {
              $each: [{ date: new Date(), price: stat.avgPrice }],
              $slice: -12, // Keep last 12 months
            },
          },
        },
        { upsert: true, new: true }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Demand data updated successfully',
      updatedRecords: productStats.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
