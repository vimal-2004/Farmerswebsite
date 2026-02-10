/**
 * Live Market Data Service
 * Fetches real-time mandi prices from official Government of India sources
 * 
 * Data Source: data.gov.in (Open Government Data Platform India)
 * API: AGMARKNET Daily Price Data
 */

const axios = require('axios');
const MandiPrice = require('../models/MandiPrice');
const CropDictionary = require('../models/CropDictionary');

class LiveMarketService {
  constructor() {
    // data.gov.in API configuration
    this.apiKey = process.env.DATA_GOV_API_KEY || '579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b';
    this.baseUrl = 'https://api.data.gov.in/resource';
    
    // Resource IDs for different datasets
    this.resources = {
      // Current daily mandi prices
      dailyPrices: '9ef84268-d588-465a-a308-a864a43d0070',
      // Variety-wise daily prices
      varietyPrices: '35985678-0d79-46b4-9ed6-6f13308a1d24'
    };

    // Cache settings (longer cache to avoid rate limits)
    this.cache = new Map();
    this.cacheExpiry = 60 * 60 * 1000; // 1 hour cache
    this.lastApiCall = 0;
    this.minApiInterval = 5000; // Minimum 5 seconds between API calls
  }

  /**
   * Fetch live mandi prices from data.gov.in
   */
  async fetchLivePrices({ commodity, state, district, limit = 100 }) {
    try {
      const cacheKey = `prices-${commodity}-${state}-${district}`;
      const cached = this.cache.get(cacheKey);
      
      // Return cached data if valid
      if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
        console.log('Returning cached market data');
        return cached.data;
      }

      // Rate limiting check
      const now = Date.now();
      if (now - this.lastApiCall < this.minApiInterval) {
        console.log('Rate limit: Using fallback data');
        return await this.getFallbackPrices({ commodity, state, district });
      }
      this.lastApiCall = now;

      // Build API URL with filters
      let url = `${this.baseUrl}/${this.resources.dailyPrices}?api-key=${this.apiKey}&format=json&limit=${limit}`;
      
      // Add filters
      const filters = [];
      if (commodity) {
        filters.push(`commodity=${encodeURIComponent(commodity.toUpperCase())}`);
      }
      if (state) {
        filters.push(`state=${encodeURIComponent(state.toUpperCase())}`);
      }
      if (district) {
        filters.push(`district=${encodeURIComponent(district.toUpperCase())}`);
      }
      
      if (filters.length > 0) {
        url += '&filters[' + filters.join(']&filters[') + ']';
      }

      console.log('Fetching live market data from:', url.replace(this.apiKey, '***'));

      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.data && response.data.records) {
        const prices = this.transformApiResponse(response.data.records);
        
        // Cache the results
        this.cache.set(cacheKey, {
          data: prices,
          timestamp: Date.now()
        });

        // Also save to database for fallback
        await this.savePricesToDB(prices);

        return prices;
      }

      return [];
    } catch (error) {
      console.error('Error fetching live market data:', error.message);
      // Fallback to database
      return await this.getFallbackPrices({ commodity, state, district });
    }
  }

  /**
   * Transform API response to our format
   */
  transformApiResponse(records) {
    return records.map(record => ({
      crop: record.commodity,
      cropId: this.normalizeCropName(record.commodity),
      state: record.state,
      district: record.district,
      market: record.market,
      variety: record.variety || 'Other',
      grade: record.grade || 'FAQ',
      minPrice: parseFloat(record.min_price) || 0,
      maxPrice: parseFloat(record.max_price) || 0,
      modalPrice: parseFloat(record.modal_price) || 0,
      unit: 'Quintal',
      priceDate: this.parseArrivalDate(record.arrival_date),
      arrivals: parseFloat(record.arrivals) || 0,
      source: 'AGMARKNET (data.gov.in)'
    }));
  }

  /**
   * Parse date from API (DD/MM/YYYY format)
   */
  parseArrivalDate(dateStr) {
    if (!dateStr) return new Date();
    
    // Handle DD/MM/YYYY format
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      return new Date(parts[2], parts[1] - 1, parts[0]);
    }
    
    return new Date(dateStr);
  }

  /**
   * Normalize crop name to cropId
   */
  normalizeCropName(name) {
    if (!name) return 'other';
    
    const normalized = name.toLowerCase().trim();
    
    // Common mappings
    const mappings = {
      'tomato': 'tomato',
      'onion': 'onion',
      'potato': 'potato',
      'rice': 'rice',
      'wheat': 'wheat',
      'brinjal': 'brinjal',
      'cabbage': 'cabbage',
      'cauliflower': 'cauliflower',
      'carrot': 'carrot',
      'green chilli': 'green_chilli',
      'chilli': 'green_chilli',
      'banana': 'banana',
      'mango': 'mango',
      'apple': 'apple',
      'grapes': 'grapes',
      'grape': 'grapes',
      'arhar': 'toor_dal',
      'tur': 'toor_dal',
      'toor': 'toor_dal',
      'chana': 'chana_dal',
      'gram': 'chana_dal',
      'groundnut': 'groundnut',
      'peanut': 'groundnut',
      'mustard': 'mustard',
      'sugarcane': 'sugarcane',
      'cotton': 'cotton',
      'maize': 'maize',
      'corn': 'maize',
      'soyabean': 'soyabean',
      'soybean': 'soyabean',
      'garlic': 'garlic',
      'ginger': 'ginger',
      'turmeric': 'turmeric',
      'coriander': 'coriander',
      'cumin': 'cumin',
      'jeera': 'cumin',
      'ladies finger': 'ladyfinger',
      'bhindi': 'ladyfinger',
      'okra': 'ladyfinger',
      'bitter gourd': 'bittergourd',
      'karela': 'bittergourd',
      'bottle gourd': 'bottlegourd',
      'lauki': 'bottlegourd',
      'pumpkin': 'pumpkin',
      'cucumber': 'cucumber',
      'spinach': 'spinach',
      'palak': 'spinach',
      'methi': 'fenugreek',
      'fenugreek': 'fenugreek',
      'papaya': 'papaya',
      'pomegranate': 'pomegranate',
      'guava': 'guava',
      'orange': 'orange',
      'lemon': 'lemon',
      'lime': 'lemon',
      'watermelon': 'watermelon',
      'muskmelon': 'muskmelon'
    };

    // Find matching crop
    for (const [key, value] of Object.entries(mappings)) {
      if (normalized.includes(key)) {
        return value;
      }
    }

    return normalized.replace(/\s+/g, '_');
  }

  /**
   * Save prices to database for fallback
   */
  async savePricesToDB(prices) {
    try {
      const operations = prices.map(price => ({
        updateOne: {
          filter: {
            cropId: price.cropId,
            market: price.market,
            priceDate: price.priceDate
          },
          update: { $set: price },
          upsert: true
        }
      }));

      if (operations.length > 0) {
        await MandiPrice.bulkWrite(operations);
        console.log(`Saved ${operations.length} live prices to database`);
      }
    } catch (error) {
      console.error('Error saving prices to DB:', error.message);
    }
  }

  /**
   * Get fallback prices from database
   */
  async getFallbackPrices({ commodity, state, district }) {
    console.log('Using fallback database prices');
    
    const query = {};
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    query.priceDate = { $gte: thirtyDaysAgo };
    
    if (commodity) {
      const cropInfo = await CropDictionary.findOne({
        $or: [
          { nameEn: { $regex: new RegExp(commodity, 'i') } },
          { cropId: commodity.toLowerCase() },
          { aliases: { $regex: new RegExp(commodity, 'i') } }
        ]
      });
      if (cropInfo) {
        query.cropId = cropInfo.cropId;
      }
    }
    
    if (state) {
      query.state = { $regex: new RegExp(`^${state}$`, 'i') };
    }
    
    if (district) {
      query.district = { $regex: new RegExp(`^${district}$`, 'i') };
    }

    return await MandiPrice.find(query).sort({ priceDate: -1 }).limit(50);
  }

  /**
   * Get price suggestion using live data
   */
  async getLivePriceSuggestion({ crop, state, district, quantity, buyerType }) {
    try {
      // Fetch live prices
      const livePrices = await this.fetchLivePrices({
        commodity: crop,
        state: state,
        district: district,
        limit: 50
      });

      if (livePrices.length === 0) {
        // Try with just state
        const statePrices = await this.fetchLivePrices({
          commodity: crop,
          state: state,
          limit: 50
        });
        
        if (statePrices.length > 0) {
          return this.calculateSuggestion(statePrices, { crop, state, district, quantity, buyerType }, 'state');
        }

        // Try national level
        const nationalPrices = await this.fetchLivePrices({
          commodity: crop,
          limit: 100
        });

        if (nationalPrices.length > 0) {
          return this.calculateSuggestion(nationalPrices, { crop, state, district, quantity, buyerType }, 'national');
        }

        return null;
      }

      return this.calculateSuggestion(livePrices, { crop, state, district, quantity, buyerType }, 'district');
    } catch (error) {
      console.error('Error getting live price suggestion:', error);
      return null;
    }
  }

  /**
   * Calculate price suggestion from live data
   */
  calculateSuggestion(prices, params, dataLevel) {
    const { crop, state, district, quantity, buyerType } = params;

    // Calculate averages
    const validPrices = prices.filter(p => p.modalPrice > 0);
    if (validPrices.length === 0) return null;

    const avgMin = validPrices.reduce((sum, p) => sum + p.minPrice, 0) / validPrices.length;
    const avgMax = validPrices.reduce((sum, p) => sum + p.maxPrice, 0) / validPrices.length;
    const avgModal = validPrices.reduce((sum, p) => sum + p.modalPrice, 0) / validPrices.length;
    const totalArrivals = validPrices.reduce((sum, p) => sum + (p.arrivals || 0), 0);

    // Convert from quintal to kg (divide by 100)
    const basePricePerKg = Math.round(avgModal / 100);
    const minPricePerKg = Math.round(avgMin / 100);
    const maxPricePerKg = Math.round(avgMax / 100);

    // Calculate adjustments
    const bulkDiscount = this.calculateBulkDiscount(quantity, buyerType);
    const demandFactor = this.calculateDemandFactor(totalArrivals, validPrices.length);

    // Apply adjustments
    const adjustedPrice = Math.round(basePricePerKg * (1 + demandFactor) * (1 - bulkDiscount));
    const adjustedMin = Math.round(minPricePerKg * (1 + demandFactor) * (1 - bulkDiscount));
    const adjustedMax = Math.round(maxPricePerKg * (1 + demandFactor) * (1 - bulkDiscount));

    // Find most recent price for data freshness
    const mostRecent = validPrices.sort((a, b) => new Date(b.priceDate) - new Date(a.priceDate))[0];

    return {
      success: true,
      data: {
        crop: crop,
        cropLocal: crop,
        category: 'Market Data',
        location: {
          state: state,
          district: district,
          nearestMandi: mostRecent?.market || `${district} APMC`
        },
        quantity: `${quantity || 10} kg`,
        buyerType: buyerType || 'retail',
        suggestedPriceRange: {
          min: Math.max(adjustedMin, 1),
          avg: Math.max(adjustedPrice, 1),
          max: Math.max(adjustedMax, adjustedPrice + 5),
          unit: '₹/kg'
        },
        demandLevel: this.getDemandLevel(demandFactor),
        demandReason: this.getDemandReason(totalArrivals, validPrices.length),
        priceBreakdown: {
          baseMandiPrice: basePricePerKg,
          seasonalAdjustment: '0% (live data)',
          demandAdjustment: `${demandFactor >= 0 ? '+' : ''}${(demandFactor * 100).toFixed(0)}%`,
          bulkDiscount: `-${(bulkDiscount * 100).toFixed(0)}%`,
          formula: `Live market average: ₹${basePricePerKg}/kg from ${validPrices.length} records`
        },
        dataSource: {
          primary: `AGMARKNET - ${dataLevel} level (${validPrices.length} markets)`,
          dataDate: mostRecent?.priceDate || new Date(),
          dataFreshness: this.getDataFreshness(mostRecent?.priceDate),
          marketsIncluded: [...new Set(validPrices.map(p => p.market))].slice(0, 5)
        },
        confidence: this.getConfidence(validPrices.length, dataLevel),
        advisoryNote: '⚡ LIVE DATA from Government of India (data.gov.in/AGMARKNET). Prices are based on actual mandi transactions. Final prices may vary based on quality and negotiations. आप अपना मूल्य स्वयं निर्धारित कर सकते हैं।'
      }
    };
  }

  calculateBulkDiscount(quantity, buyerType) {
    const qty = parseFloat(quantity) || 0;
    if (buyerType === 'bulk' || qty >= 500) {
      return qty >= 1000 ? 0.08 : (qty >= 500 ? 0.05 : 0.02);
    }
    return qty >= 100 ? 0.02 : 0;
  }

  calculateDemandFactor(totalArrivals, recordCount) {
    // Lower arrivals = higher demand
    const avgArrivals = totalArrivals / Math.max(recordCount, 1);
    if (avgArrivals < 50) return 0.05; // Low supply
    if (avgArrivals > 500) return -0.05; // High supply
    return 0;
  }

  getDemandLevel(factor) {
    if (factor > 0) return 'High';
    if (factor < 0) return 'Low';
    return 'Medium';
  }

  getDemandReason(arrivals, records) {
    const avg = arrivals / Math.max(records, 1);
    if (avg < 50) return `Low arrivals (avg ${Math.round(avg)} quintals) - कम आवक`;
    if (avg > 500) return `High arrivals (avg ${Math.round(avg)} quintals) - अधिक आवक`;
    return `Normal arrivals (avg ${Math.round(avg)} quintals) - सामान्य`;
  }

  getDataFreshness(priceDate) {
    if (!priceDate) return 'Unknown';
    const daysDiff = Math.floor((new Date() - new Date(priceDate)) / (1000 * 60 * 60 * 24));
    if (daysDiff === 0) return '🟢 Today (Live)';
    if (daysDiff === 1) return '🟢 Yesterday';
    if (daysDiff <= 3) return `🟡 ${daysDiff} days old`;
    return `🔴 ${daysDiff} days old`;
  }

  getConfidence(recordCount, dataLevel) {
    if (dataLevel === 'district' && recordCount >= 5) return 'High';
    if (dataLevel === 'state' && recordCount >= 10) return 'High';
    if (recordCount >= 3) return 'Medium';
    return 'Low';
  }

  /**
   * Get available commodities from API
   */
  async getAvailableCommodities() {
    try {
      const cacheKey = 'commodities-list';
      const cached = this.cache.get(cacheKey);
      
      if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
        return cached.data;
      }

      // Rate limiting
      if (Date.now() - this.lastApiCall < this.minApiInterval) {
        return [];
      }
      this.lastApiCall = Date.now();

      const url = `${this.baseUrl}/${this.resources.dailyPrices}?api-key=${this.apiKey}&format=json&limit=1000&fields=commodity`;
      
      const response = await axios.get(url, { timeout: 10000 });
      
      if (response.data && response.data.records) {
        const commodities = [...new Set(response.data.records.map(r => r.commodity))];
        this.cache.set(cacheKey, { data: commodities.sort(), timestamp: Date.now() });
        return commodities.sort();
      }
      return [];
    } catch (error) {
      console.error('Error fetching commodities:', error.message);
      return [];
    }
  }

  /**
   * Get available states from API
   */
  async getAvailableStates() {
    try {
      const cacheKey = 'states-list';
      const cached = this.cache.get(cacheKey);
      
      if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
        return cached.data;
      }

      // Rate limiting
      if (Date.now() - this.lastApiCall < this.minApiInterval) {
        return [];
      }
      this.lastApiCall = Date.now();

      const url = `${this.baseUrl}/${this.resources.dailyPrices}?api-key=${this.apiKey}&format=json&limit=1000&fields=state`;
      
      const response = await axios.get(url, { timeout: 10000 });
      
      if (response.data && response.data.records) {
        const states = [...new Set(response.data.records.map(r => r.state))];
        this.cache.set(cacheKey, { data: states.sort(), timestamp: Date.now() });
        return states.sort();
      }
      return [];
    } catch (error) {
      console.error('Error fetching states:', error.message);
      return [];
    }
  }

  /**
   * Get districts for a state from API
   */
  async getDistrictsForState(state) {
    try {
      const cacheKey = `districts-${state}`;
      const cached = this.cache.get(cacheKey);
      
      if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
        return cached.data;
      }

      // Rate limiting
      if (Date.now() - this.lastApiCall < this.minApiInterval) {
        return [];
      }
      this.lastApiCall = Date.now();

      const url = `${this.baseUrl}/${this.resources.dailyPrices}?api-key=${this.apiKey}&format=json&limit=500&fields=district&filters[state]=${encodeURIComponent(state.toUpperCase())}`;
      
      const response = await axios.get(url, { timeout: 10000 });
      
      if (response.data && response.data.records) {
        const districts = [...new Set(response.data.records.map(r => r.district))];
        this.cache.set(cacheKey, { data: districts.sort(), timestamp: Date.now() });
        return districts.sort();
      }
      return [];
    } catch (error) {
      console.error('Error fetching districts:', error.message);
      return [];
    }
  }
}

module.exports = new LiveMarketService();
