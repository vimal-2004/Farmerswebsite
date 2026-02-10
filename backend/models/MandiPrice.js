const mongoose = require('mongoose');

const MandiPriceSchema = new mongoose.Schema({
  crop: {
    type: String,
    required: true,
    index: true
  },
  cropId: {
    type: String,
    required: true,
    index: true
  },
  state: {
    type: String,
    required: true,
    index: true
  },
  district: {
    type: String,
    required: true,
    index: true
  },
  market: {
    type: String,
    required: true
  },
  variety: {
    type: String,
    default: 'Other'
  },
  grade: {
    type: String,
    default: 'FAQ'
  },
  minPrice: {
    type: Number,
    required: true
  },
  maxPrice: {
    type: Number,
    required: true
  },
  modalPrice: {
    type: Number,
    required: true
  },
  unit: {
    type: String,
    default: 'Quintal'
  },
  priceDate: {
    type: Date,
    required: true,
    index: true
  },
  arrivals: {
    type: Number,
    default: 0
  },
  source: {
    type: String,
    default: 'AGMARKNET'
  }
}, {
  timestamps: true
});

// Compound index for efficient queries
MandiPriceSchema.index({ cropId: 1, state: 1, district: 1, priceDate: -1 });
MandiPriceSchema.index({ cropId: 1, state: 1, priceDate: -1 });

module.exports = mongoose.model('MandiPrice', MandiPriceSchema);
