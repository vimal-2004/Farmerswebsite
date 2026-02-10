const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get dashboard analytics
// @route   GET /api/analytics/dashboard
// @access  Private
router.get('/dashboard', protect, async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let analytics = {};

    if (userRole === 'farmer') {
      // Farmer analytics
      const products = await Product.find({ farmer: userId });
      const orders = await Order.find({ farmer: userId });

      const totalRevenue = orders
        .filter(order => order.status !== 'cancelled')
        .reduce((sum, order) => sum + order.totalAmount, 0);

      const activeProducts = products.filter(p => p.status === 'available').length;
      const soldProducts = products.filter(p => p.status === 'sold').length;

      analytics = {
        totalProducts: products.length,
        activeProducts,
        soldProducts,
        totalOrders: orders.length,
        pendingOrders: orders.filter(o => o.status === 'pending').length,
        totalRevenue,
        averagePrice: products.length > 0 
          ? products.reduce((sum, p) => sum + p.price, 0) / products.length 
          : 0,
        totalViews: products.reduce((sum, p) => sum + p.views, 0),
      };
    } else if (userRole === 'buyer') {
      // Buyer analytics
      const orders = await Order.find({ buyer: userId });

      const totalSpent = orders
        .filter(order => order.status !== 'cancelled')
        .reduce((sum, order) => sum + order.totalAmount, 0);

      analytics = {
        totalOrders: orders.length,
        pendingOrders: orders.filter(o => o.status === 'pending').length,
        completedOrders: orders.filter(o => o.status === 'delivered').length,
        cancelledOrders: orders.filter(o => o.status === 'cancelled').length,
        totalSpent,
        averageOrderValue: orders.length > 0 ? totalSpent / orders.length : 0,
      };
    }

    res.status(200).json({
      success: true,
      analytics,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @desc    Get sales chart data
// @route   GET /api/analytics/sales-chart
// @access  Private (Farmer)
router.get('/sales-chart', protect, authorize('farmer'), async (req, res) => {
  try {
    const { period = '7days' } = req.query;
    
    const days = period === '7days' ? 7 : period === '30days' ? 30 : 90;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const orders = await Order.find({
      farmer: req.user.id,
      createdAt: { $gte: startDate },
      status: { $ne: 'cancelled' },
    });

    // Group by date
    const salesByDate = {};
    orders.forEach(order => {
      const date = order.createdAt.toISOString().split('T')[0];
      salesByDate[date] = (salesByDate[date] || 0) + order.totalAmount;
    });

    const chartData = Object.keys(salesByDate).map(date => ({
      date,
      sales: salesByDate[date],
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    res.status(200).json({
      success: true,
      chartData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// @desc    Get popular products
// @route   GET /api/analytics/popular-products
// @access  Private (Farmer)
router.get('/popular-products', protect, authorize('farmer'), async (req, res) => {
  try {
    const products = await Product.find({ farmer: req.user.id })
      .sort('-views')
      .limit(5)
      .select('name views price status');

    res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
