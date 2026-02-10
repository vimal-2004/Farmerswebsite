const MandiPrice = require('../models/MandiPrice');
const CropDictionary = require('../models/CropDictionary');

/**
 * AI-Powered Price Suggestion Service
 * Provides location-aware, demand-sensitive advisory price suggestions
 */
class PricingService {
  
  /**
   * Main method to get price suggestion
   */
  async getPriceSuggestion({ crop, state, district, quantity, month, buyerType }) {
    try {
      // Step 1: Normalize crop name
      const cropInfo = await this.normalizeCrop(crop);
      if (!cropInfo) {
        return this.getFallbackResponse(crop, state, district);
      }

      // Step 2: Get base market price
      const basePrice = await this.getBasePrice(cropInfo.cropId, state, district);
      
      // Step 3: Calculate adjustment factors
      const seasonalFactor = this.calculateSeasonalFactor(cropInfo, month);
      const demandFactor = await this.calculateDemandFactor(cropInfo.cropId, state, district);
      const bulkDiscount = this.calculateBulkDiscount(quantity, buyerType);
      
      // Step 4: Calculate final price range
      const priceRange = this.calculatePriceRange(basePrice, seasonalFactor, demandFactor, bulkDiscount);
      
      // Step 5: Determine demand level
      const demandLevel = this.getDemandLevel(demandFactor.factor);
      
      // Step 6: Build response
      return {
        success: true,
        data: {
          crop: cropInfo.nameEn,
          cropLocal: cropInfo.nameHi || cropInfo.nameEn,
          category: cropInfo.category,
          location: {
            state,
            district,
            nearestMandi: basePrice.market || `${district} APMC`
          },
          quantity: `${quantity} kg`,
          buyerType,
          suggestedPriceRange: {
            min: priceRange.min,
            avg: priceRange.avg,
            max: priceRange.max,
            unit: '₹/kg'
          },
          demandLevel: demandLevel.level,
          demandReason: demandLevel.reason,
          priceBreakdown: {
            baseMandiPrice: basePrice.modalPricePerKg,
            seasonalAdjustment: `${seasonalFactor.factor >= 0 ? '+' : ''}${(seasonalFactor.factor * 100).toFixed(0)}% (${seasonalFactor.reason})`,
            demandAdjustment: `${demandFactor.factor >= 0 ? '+' : ''}${(demandFactor.factor * 100).toFixed(0)}% (${demandFactor.reason})`,
            bulkDiscount: `${bulkDiscount.factor > 0 ? '-' : ''}${(bulkDiscount.factor * 100).toFixed(0)}% (${bulkDiscount.reason})`,
            formula: `${basePrice.modalPricePerKg} × ${(1 + seasonalFactor.factor).toFixed(2)} × ${(1 + demandFactor.factor).toFixed(2)} × ${(1 - bulkDiscount.factor).toFixed(2)} = ₹${priceRange.avg}/kg`
          },
          dataSource: {
            primary: basePrice.source,
            dataDate: basePrice.priceDate,
            dataFreshness: this.getDataFreshness(basePrice.priceDate)
          },
          confidence: this.getConfidenceLevel(basePrice),
          advisoryNote: 'यह मूल्य सुझाव हाल के मंडी भावों पर आधारित है। वास्तविक बिक्री मूल्य गुणवत्ता और बाजार स्थितियों के अनुसार भिन्न हो सकता है। आप अपना मूल्य स्वयं निर्धारित करने के लिए स्वतंत्र हैं। | This is a market trend reference based on recent mandi prices. Actual selling price may vary. You are free to set your own price.'
        }
      };
    } catch (error) {
      console.error('Price suggestion error:', error);
      return this.getFallbackResponse(crop, state, district);
    }
  }

  /**
   * Normalize crop name to standard format
   */
  async normalizeCrop(cropName) {
    const normalized = cropName.toLowerCase().trim();
    
    // Try exact match first
    let crop = await CropDictionary.findOne({
      $or: [
        { nameEn: { $regex: new RegExp(`^${normalized}$`, 'i') } },
        { nameHi: { $regex: new RegExp(`^${normalized}$`, 'i') } },
        { aliases: { $regex: new RegExp(`^${normalized}$`, 'i') } }
      ]
    });

    if (!crop) {
      // Try partial match
      crop = await CropDictionary.findOne({
        $or: [
          { nameEn: { $regex: new RegExp(normalized, 'i') } },
          { aliases: { $regex: new RegExp(normalized, 'i') } }
        ]
      });
    }

    return crop;
  }

  /**
   * Get base market price from database
   */
  async getBasePrice(cropId, state, district) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Try district level first
    let prices = await MandiPrice.find({
      cropId,
      state: { $regex: new RegExp(`^${state}$`, 'i') },
      district: { $regex: new RegExp(`^${district}$`, 'i') },
      priceDate: { $gte: thirtyDaysAgo }
    }).sort({ priceDate: -1 }).limit(14);

    let dataLevel = 'district';

    // Fallback to state level
    if (prices.length < 3) {
      prices = await MandiPrice.find({
        cropId,
        state: { $regex: new RegExp(`^${state}$`, 'i') },
        priceDate: { $gte: thirtyDaysAgo }
      }).sort({ priceDate: -1 }).limit(14);
      dataLevel = 'state';
    }

    // Fallback to national level
    if (prices.length < 3) {
      prices = await MandiPrice.find({
        cropId,
        priceDate: { $gte: thirtyDaysAgo }
      }).sort({ priceDate: -1 }).limit(30);
      dataLevel = 'national';
    }

    if (prices.length === 0) {
      return this.getDefaultPrice(cropId);
    }

    // Calculate 7-day rolling average
    const recentPrices = prices.slice(0, 7);
    const avgMin = recentPrices.reduce((sum, p) => sum + p.minPrice, 0) / recentPrices.length;
    const avgMax = recentPrices.reduce((sum, p) => sum + p.maxPrice, 0) / recentPrices.length;
    const avgModal = recentPrices.reduce((sum, p) => sum + p.modalPrice, 0) / recentPrices.length;
    const totalArrivals = recentPrices.reduce((sum, p) => sum + (p.arrivals || 0), 0);

    return {
      minPricePerKg: Math.round(avgMin / 100),  // Convert quintal to kg
      maxPricePerKg: Math.round(avgMax / 100),
      modalPricePerKg: Math.round(avgModal / 100),
      arrivals: totalArrivals,
      market: prices[0].market,
      source: `${prices[0].source} - ${dataLevel === 'district' ? prices[0].market : dataLevel + ' average'}`,
      priceDate: prices[0].priceDate,
      dataLevel,
      sampleSize: recentPrices.length
    };
  }

  /**
   * Get default price when no data available
   */
  getDefaultPrice(cropId) {
    // Default prices for common crops (₹/kg)
    const defaults = {
      'tomato': { min: 15, max: 40, modal: 25 },
      'onion': { min: 20, max: 50, modal: 30 },
      'potato': { min: 15, max: 35, modal: 22 },
      'rice': { min: 30, max: 50, modal: 38 },
      'wheat': { min: 25, max: 40, modal: 32 },
      'default': { min: 20, max: 45, modal: 30 }
    };

    const price = defaults[cropId] || defaults['default'];
    
    return {
      minPricePerKg: price.min,
      maxPricePerKg: price.max,
      modalPricePerKg: price.modal,
      arrivals: 0,
      market: 'Default Reference',
      source: 'Historical Average (No recent data)',
      priceDate: new Date(),
      dataLevel: 'default',
      sampleSize: 0
    };
  }

  /**
   * Calculate seasonal adjustment factor
   */
  calculateSeasonalFactor(cropInfo, month) {
    const currentMonth = month || new Date().getMonth();
    
    if (cropInfo.seasonalMonths) {
      const { peak, offSeason } = cropInfo.seasonalMonths;
      
      if (peak && peak.includes(currentMonth)) {
        return {
          factor: -0.10,  // Lower prices during peak harvest
          reason: 'peak harvest season - अधिक आवक'
        };
      }
      
      if (offSeason && offSeason.includes(currentMonth)) {
        return {
          factor: 0.15,  // Higher prices in off-season
          reason: 'off-season premium - कम आवक'
        };
      }
    }

    return {
      factor: 0,
      reason: 'normal season - सामान्य मौसम'
    };
  }

  /**
   * Calculate demand factor based on arrival trends
   */
  async calculateDemandFactor(cropId, state, district) {
    try {
      const fourteenDaysAgo = new Date();
      fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      // Get arrivals for last 7 days vs previous 7 days
      const recentArrivals = await MandiPrice.aggregate([
        {
          $match: {
            cropId,
            state: { $regex: new RegExp(`^${state}$`, 'i') },
            priceDate: { $gte: sevenDaysAgo }
          }
        },
        { $group: { _id: null, total: { $sum: '$arrivals' } } }
      ]);

      const previousArrivals = await MandiPrice.aggregate([
        {
          $match: {
            cropId,
            state: { $regex: new RegExp(`^${state}$`, 'i') },
            priceDate: { $gte: fourteenDaysAgo, $lt: sevenDaysAgo }
          }
        },
        { $group: { _id: null, total: { $sum: '$arrivals' } } }
      ]);

      const recent = recentArrivals[0]?.total || 0;
      const previous = previousArrivals[0]?.total || recent;

      if (previous === 0) {
        return { factor: 0, reason: 'stable supply - स्थिर आपूर्ति' };
      }

      const changePercent = ((recent - previous) / previous) * 100;

      if (changePercent < -20) {
        return {
          factor: 0.08,
          reason: `arrivals down ${Math.abs(changePercent).toFixed(0)}% - आवक में कमी`
        };
      } else if (changePercent > 20) {
        return {
          factor: -0.08,
          reason: `arrivals up ${changePercent.toFixed(0)}% - आवक में वृद्धि`
        };
      }

      return { factor: 0, reason: 'stable supply - स्थिर आपूर्ति' };
    } catch (error) {
      return { factor: 0, reason: 'stable supply - स्थिर आपूर्ति' };
    }
  }

  /**
   * Calculate bulk discount
   */
  calculateBulkDiscount(quantity, buyerType) {
    const qty = parseFloat(quantity) || 0;

    if (buyerType === 'bulk' || qty >= 500) {
      if (qty >= 1000) {
        return { factor: 0.08, reason: `bulk order (${qty}kg) - थोक खरीद` };
      } else if (qty >= 500) {
        return { factor: 0.05, reason: `bulk order (${qty}kg) - थोक खरीद` };
      }
    }

    if (qty >= 100) {
      return { factor: 0.02, reason: `medium quantity - मध्यम मात्रा` };
    }

    return { factor: 0, reason: 'retail quantity - खुदरा मात्रा' };
  }

  /**
   * Calculate final price range
   */
  calculatePriceRange(basePrice, seasonalFactor, demandFactor, bulkDiscount) {
    const multiplier = (1 + seasonalFactor.factor) * (1 + demandFactor.factor) * (1 - bulkDiscount.factor);
    
    const avgPrice = Math.round(basePrice.modalPricePerKg * multiplier);
    const minPrice = Math.round(basePrice.minPricePerKg * multiplier);
    const maxPrice = Math.round(basePrice.maxPricePerKg * multiplier);

    return {
      min: Math.max(minPrice, 1),
      avg: Math.max(avgPrice, 1),
      max: Math.max(maxPrice, avgPrice + 5)
    };
  }

  /**
   * Determine demand level from factor
   */
  getDemandLevel(factor) {
    if (factor >= 0.05) {
      return { level: 'High', reason: 'Low supply in market - बाजार में कम आपूर्ति' };
    } else if (factor <= -0.05) {
      return { level: 'Low', reason: 'High supply in market - बाजार में अधिक आपूर्ति' };
    }
    return { level: 'Medium', reason: 'Normal market conditions - सामान्य बाजार स्थिति' };
  }

  /**
   * Get data freshness label
   */
  getDataFreshness(priceDate) {
    const daysDiff = Math.floor((new Date() - new Date(priceDate)) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 0) return 'Today - आज का';
    if (daysDiff === 1) return '1 day old - 1 दिन पुराना';
    if (daysDiff <= 3) return `${daysDiff} days old - ${daysDiff} दिन पुराना`;
    return `${daysDiff} days old (may be outdated) - पुराना डेटा`;
  }

  /**
   * Get confidence level
   */
  getConfidenceLevel(basePrice) {
    if (basePrice.dataLevel === 'default') return 'Low';
    if (basePrice.dataLevel === 'national') return 'Medium';
    if (basePrice.sampleSize >= 5) return 'High';
    return 'Medium';
  }

  /**
   * Fallback response when crop not found
   */
  getFallbackResponse(crop, state, district) {
    return {
      success: true,
      data: {
        crop: crop,
        cropLocal: crop,
        category: 'Other',
        location: { state, district, nearestMandi: `${district} Market` },
        suggestedPriceRange: {
          min: 20,
          avg: 35,
          max: 50,
          unit: '₹/kg'
        },
        demandLevel: 'Medium',
        demandReason: 'Unable to determine - data not available',
        priceBreakdown: {
          baseMandiPrice: 35,
          seasonalAdjustment: '0% (default)',
          demandAdjustment: '0% (default)',
          bulkDiscount: '0%',
          formula: 'Default pricing used due to limited data'
        },
        dataSource: {
          primary: 'Default Reference',
          dataDate: new Date(),
          dataFreshness: 'Estimated'
        },
        confidence: 'Low',
        advisoryNote: 'Limited data available for this crop. Please verify with local mandi prices. | इस फसल के लिए सीमित डेटा उपलब्ध है। कृपया स्थानीय मंडी भावों से सत्यापित करें।'
      }
    };
  }

  /**
   * Get available crops list
   */
  async getAvailableCrops() {
    const crops = await CropDictionary.find({}).select('cropId nameEn nameHi category').sort({ nameEn: 1 });
    return crops;
  }

  /**
   * Get available locations
   */
  async getAvailableLocations(state = null) {
    const Location = require('../models/Location');
    
    if (state) {
      return await Location.find({ state: { $regex: new RegExp(`^${state}$`, 'i') } }).select('state district markets');
    }
    
    const states = await Location.distinct('state');
    return states;
  }
}

module.exports = new PricingService();
