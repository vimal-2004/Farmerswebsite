const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a product name'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['vegetables', 'fruits', 'grains', 'dairy', 'meat', 'poultry', 'organic', 'other'],
  },
  price: {
    type: Number,
    required: [true, 'Please provide a price'],
    min: 0,
  },
  unit: {
    type: String,
    required: [true, 'Please provide a unit'],
    enum: ['kg', 'quintal', 'ton', 'dozen', 'liter', 'piece', 'bunch'],
  },
  quantity: {
    type: Number,
    required: [true, 'Please provide quantity'],
    min: 0,
  },
  images: [{
    type: String,
  }],
  farmer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number },
  },
  district: {
    type: String,
  },
  state: {
    type: String,
  },
  cropVariety: {
    type: String,
  },
  qualityGrade: {
    type: String,
    enum: ['A', 'B', 'C'],
  },
  isOrganic: {
    type: Boolean,
    default: false,
  },
  harvestDate: {
    type: Date,
  },
  aiSuggestedPrice: {
    type: Number,
  },
  demandScore: {
    type: Number,
    min: 0,
    max: 100,
  },
  status: {
    type: String,
    enum: ['available', 'sold', 'reserved'],
    default: 'available',
  },
  views: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update timestamp on save
productSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Product', productSchema);
