const Alert = require('../models/Alert');
const Demand = require('../models/Demand');

// @desc    Get alerts for farmer
// @route   GET /api/alerts
// @access  Private
exports.getAlerts = async (req, res) => {
  try {
    const { isRead, type } = req.query;

    const query = { farmer: req.user.id };
    if (isRead !== undefined) query.isRead = isRead === 'true';
    if (type) query.type = type;

    const alerts = await Alert.find(query)
      .sort('-createdAt')
      .limit(50);

    const unreadCount = await Alert.countDocuments({
      farmer: req.user.id,
      isRead: false,
    });

    res.status(200).json({
      success: true,
      count: alerts.length,
      unreadCount,
      alerts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Mark alert as read
// @route   PUT /api/alerts/:id/read
// @access  Private
exports.markAsRead = async (req, res) => {
  try {
    const alert = await Alert.findOne({
      _id: req.params.id,
      farmer: req.user.id,
    });

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found',
      });
    }

    alert.isRead = true;
    await alert.save();

    res.status(200).json({
      success: true,
      alert,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Create high-demand alerts for farmers
// @route   POST /api/alerts/check-demand
// @access  Private (System/Admin)
exports.checkAndCreateDemandAlerts = async (req, res) => {
  try {
    const User = require('../models/User');
    const Product = require('../models/Product');

    // Get all farmers
    const farmers = await User.find({ role: 'farmer' });

    let alertsCreated = 0;

    for (const farmer of farmers) {
      // Get farmer's products
      const farmerProducts = await Product.find({ farmer: farmer._id });

      if (farmerProducts.length === 0) continue;

      // Check demand for farmer's location
      const highDemandCrops = await Demand.find({
        district: farmer.district || farmerProducts[0]?.district,
        demandScore: { $gte: 75 },
      }).limit(5);

      for (const demand of highDemandCrops) {
        // Check if farmer has this crop
        const hasCrop = farmerProducts.some(
          (p) => p.category === demand.crop
        );

        // Check if alert already exists (within last 7 days)
        const existingAlert = await Alert.findOne({
          farmer: farmer._id,
          type: 'high_demand',
          crop: demand.crop,
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        });

        if (!existingAlert) {
          await Alert.create({
            farmer: farmer._id,
            type: 'high_demand',
            title: hasCrop
              ? `High Demand for ${demand.crop}!`
              : `New Opportunity: ${demand.crop}`,
            message: `${demand.crop} has ${demand.demandScore}% demand in ${demand.district}. Average price: ₹${demand.averagePrice}`,
            crop: demand.crop,
            district: demand.district,
            data: {
              demandScore: demand.demandScore,
              averagePrice: demand.averagePrice,
              totalOrders: demand.totalOrders,
            },
            priority: demand.demandScore >= 85 ? 'high' : 'medium',
          });
          alertsCreated++;
        }
      }
    }

    res.status(200).json({
      success: true,
      message: `Created ${alertsCreated} demand alerts`,
      alertsCreated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Mark all alerts as read
// @route   PUT /api/alerts/read-all
// @access  Private
exports.markAllAsRead = async (req, res) => {
  try {
    await Alert.updateMany(
      { farmer: req.user.id, isRead: false },
      { isRead: true }
    );

    res.status(200).json({
      success: true,
      message: 'All alerts marked as read',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
