const mongoose = require('mongoose');

const LocationSchema = new mongoose.Schema({
  state: {
    type: String,
    required: true,
    index: true
  },
  stateCode: {
    type: String,
    required: true
  },
  district: {
    type: String,
    required: true,
    index: true
  },
  markets: [{
    name: String,
    type: {
      type: String,
      enum: ['APMC', 'Private', 'Cooperative'],
      default: 'APMC'
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  coordinates: {
    lat: Number,
    lng: Number
  }
}, {
  timestamps: true
});

LocationSchema.index({ state: 1, district: 1 }, { unique: true });

module.exports = mongoose.model('Location', LocationSchema);
