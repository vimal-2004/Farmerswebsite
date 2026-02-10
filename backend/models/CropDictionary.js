const mongoose = require('mongoose');

const CropDictionarySchema = new mongoose.Schema({
  cropId: {
    type: String,
    required: true,
    unique: true
  },
  nameEn: {
    type: String,
    required: true
  },
  nameHi: {
    type: String
  },
  nameTa: {
    type: String
  },
  nameTe: {
    type: String
  },
  nameKn: {
    type: String
  },
  nameMr: {
    type: String
  },
  aliases: [{
    type: String
  }],
  category: {
    type: String,
    enum: ['Vegetables', 'Fruits', 'Grains', 'Pulses', 'Spices', 'Oilseeds', 'Cash Crops', 'Other'],
    default: 'Other'
  },
  defaultUnit: {
    type: String,
    default: 'kg'
  },
  seasonalMonths: {
    peak: [Number],      // Months with peak harvest (0-11)
    offSeason: [Number]  // Off-season months
  },
  shelfLife: {
    type: Number,  // Days
    default: 7
  },
  isPerishable: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Text index for search
CropDictionarySchema.index({ nameEn: 'text', nameHi: 'text', aliases: 'text' });

module.exports = mongoose.model('CropDictionary', CropDictionarySchema);
