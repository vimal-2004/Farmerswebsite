const mongoose = require('mongoose');

const demandSchema = new mongoose.Schema({
  crop: {
    type: String,
    required: true,
    lowercase: true,
  },
  district: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    required: true,
  },
  demandScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  averagePrice: {
    type: Number,
    required: true,
  },
  totalOrders: {
    type: Number,
    default: 0,
  },
  totalQuantity: {
    type: Number,
    default: 0,
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
  priceHistory: [{
    date: Date,
    price: Number,
  }],
  month: {
    type: String,
    required: true,
  },
  year: {
    type: Number,
    required: true,
  },
});

// Index for efficient queries
demandSchema.index({ crop: 1, district: 1, state: 1 });
demandSchema.index({ demandScore: -1 });

module.exports = mongoose.model('Demand', demandSchema);
