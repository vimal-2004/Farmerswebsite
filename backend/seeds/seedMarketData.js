/**
 * Seed script for Market Price Data
 * Run with: node seeds/seedMarketData.js
 * 
 * This seeds the database with:
 * 1. Crop Dictionary (with regional language names)
 * 2. Locations (States, Districts, Markets)
 * 3. Recent Mandi Prices (based on real AGMARKNET data patterns)
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

// Models
const CropDictionary = require('../models/CropDictionary');
const Location = require('../models/Location');
const MandiPrice = require('../models/MandiPrice');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/farmers_marketplace');
    console.log('MongoDB Connected for seeding...');
  } catch (error) {
    console.error('DB Connection Error:', error);
    process.exit(1);
  }
};

// ===== CROP DICTIONARY DATA =====
const cropsData = [
  {
    cropId: 'tomato',
    nameEn: 'Tomato',
    nameHi: 'टमाटर',
    nameTa: 'தக்காளி',
    nameTe: 'టమాటో',
    nameKn: 'ಟೊಮೇಟೊ',
    nameMr: 'टोमॅटो',
    aliases: ['tamatar', 'thakkali', 'tomatoes'],
    category: 'Vegetables',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [11, 0, 1, 2], offSeason: [5, 6, 7] },
    shelfLife: 7,
    isPerishable: true
  },
  {
    cropId: 'onion',
    nameEn: 'Onion',
    nameHi: 'प्याज',
    nameTa: 'வெங்காயம்',
    nameTe: 'ఉల్లిపాయ',
    nameKn: 'ಈರುಳ್ಳಿ',
    nameMr: 'कांदा',
    aliases: ['pyaz', 'pyaaz', 'kanda', 'vengayam'],
    category: 'Vegetables',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [10, 11, 0], offSeason: [6, 7, 8] },
    shelfLife: 30,
    isPerishable: false
  },
  {
    cropId: 'potato',
    nameEn: 'Potato',
    nameHi: 'आलू',
    nameTa: 'உருளைக்கிழங்கு',
    nameTe: 'బంగాళాదుంప',
    nameKn: 'ಆಲೂಗಡ್ಡೆ',
    nameMr: 'बटाटा',
    aliases: ['aloo', 'alu', 'batata'],
    category: 'Vegetables',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [1, 2, 3], offSeason: [7, 8, 9] },
    shelfLife: 60,
    isPerishable: false
  },
  {
    cropId: 'rice',
    nameEn: 'Rice (Paddy)',
    nameHi: 'धान / चावल',
    nameTa: 'நெல்',
    nameTe: 'వరి',
    nameKn: 'ಭತ್ತ',
    nameMr: 'भात',
    aliases: ['chawal', 'dhan', 'paddy', 'nel'],
    category: 'Grains',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [9, 10, 11], offSeason: [3, 4, 5] },
    shelfLife: 365,
    isPerishable: false
  },
  {
    cropId: 'wheat',
    nameEn: 'Wheat',
    nameHi: 'गेहूं',
    nameTa: 'கோதுமை',
    nameTe: 'గోధుమ',
    nameKn: 'ಗೋಧಿ',
    nameMr: 'गहू',
    aliases: ['gehu', 'gehun', 'godhuma'],
    category: 'Grains',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [3, 4, 5], offSeason: [9, 10, 11] },
    shelfLife: 365,
    isPerishable: false
  },
  {
    cropId: 'brinjal',
    nameEn: 'Brinjal (Eggplant)',
    nameHi: 'बैंगन',
    nameTa: 'கத்திரிக்காய்',
    nameTe: 'వంకాయ',
    nameKn: 'ಬದನೆಕಾಯಿ',
    nameMr: 'वांगे',
    aliases: ['baingan', 'eggplant', 'kathirikai', 'vankaya'],
    category: 'Vegetables',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [10, 11, 0, 1], offSeason: [5, 6] },
    shelfLife: 5,
    isPerishable: true
  },
  {
    cropId: 'cabbage',
    nameEn: 'Cabbage',
    nameHi: 'पत्तागोभी',
    nameTa: 'முட்டைக்கோஸ்',
    nameTe: 'క్యాబేజీ',
    nameKn: 'ಎಲೆಕೋಸು',
    nameMr: 'कोबी',
    aliases: ['patta gobhi', 'gobi', 'kobi'],
    category: 'Vegetables',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [10, 11, 0, 1, 2], offSeason: [5, 6, 7] },
    shelfLife: 14,
    isPerishable: true
  },
  {
    cropId: 'cauliflower',
    nameEn: 'Cauliflower',
    nameHi: 'फूलगोभी',
    nameTa: 'காலிஃபிளவர்',
    nameTe: 'కాలీఫ్లవర్',
    nameKn: 'ಹೂಕೋಸು',
    nameMr: 'फुलकोबी',
    aliases: ['phool gobhi', 'gobhi'],
    category: 'Vegetables',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [10, 11, 0, 1], offSeason: [5, 6, 7, 8] },
    shelfLife: 7,
    isPerishable: true
  },
  {
    cropId: 'carrot',
    nameEn: 'Carrot',
    nameHi: 'गाजर',
    nameTa: 'கேரட்',
    nameTe: 'క్యారెట్',
    nameKn: 'ಕ್ಯಾರೆಟ್',
    nameMr: 'गाजर',
    aliases: ['gajar'],
    category: 'Vegetables',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [10, 11, 0, 1, 2], offSeason: [5, 6, 7] },
    shelfLife: 14,
    isPerishable: true
  },
  {
    cropId: 'green_chilli',
    nameEn: 'Green Chilli',
    nameHi: 'हरी मिर्च',
    nameTa: 'பச்சை மிளகாய்',
    nameTe: 'పచ్చి మిర్చి',
    nameKn: 'ಹಸಿ ಮೆಣಸಿನಕಾಯಿ',
    nameMr: 'हिरवी मिरची',
    aliases: ['hari mirch', 'mirchi', 'chilli'],
    category: 'Vegetables',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [9, 10, 11], offSeason: [3, 4, 5] },
    shelfLife: 7,
    isPerishable: true
  },
  {
    cropId: 'banana',
    nameEn: 'Banana',
    nameHi: 'केला',
    nameTa: 'வாழைப்பழம்',
    nameTe: 'అరటిపండు',
    nameKn: 'ಬಾಳೆಹಣ್ಣು',
    nameMr: 'केळे',
    aliases: ['kela', 'vazhaipazham'],
    category: 'Fruits',
    defaultUnit: 'dozen',
    seasonalMonths: { peak: [], offSeason: [] }, // Year round
    shelfLife: 7,
    isPerishable: true
  },
  {
    cropId: 'mango',
    nameEn: 'Mango',
    nameHi: 'आम',
    nameTa: 'மாம்பழம்',
    nameTe: 'మామిడి',
    nameKn: 'ಮಾವು',
    nameMr: 'आंबा',
    aliases: ['aam', 'mangoes'],
    category: 'Fruits',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [3, 4, 5, 6], offSeason: [10, 11, 0, 1] },
    shelfLife: 7,
    isPerishable: true
  },
  {
    cropId: 'apple',
    nameEn: 'Apple',
    nameHi: 'सेब',
    nameTa: 'ஆப்பிள்',
    nameTe: 'ఆపిల్',
    nameKn: 'ಸೇಬು',
    nameMr: 'सफरचंद',
    aliases: ['seb', 'safarjand'],
    category: 'Fruits',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [7, 8, 9, 10], offSeason: [1, 2, 3, 4] },
    shelfLife: 30,
    isPerishable: true
  },
  {
    cropId: 'grapes',
    nameEn: 'Grapes',
    nameHi: 'अंगूर',
    nameTa: 'திராட்சை',
    nameTe: 'ద్రాక్ష',
    nameKn: 'ದ್ರಾಕ್ಷಿ',
    nameMr: 'द्राक्षे',
    aliases: ['angoor', 'angur'],
    category: 'Fruits',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [1, 2, 3, 4], offSeason: [7, 8, 9, 10] },
    shelfLife: 7,
    isPerishable: true
  },
  {
    cropId: 'toor_dal',
    nameEn: 'Toor Dal (Pigeon Pea)',
    nameHi: 'अरहर दाल',
    nameTa: 'துவரம் பருப்பு',
    nameTe: 'కంది పప్పు',
    nameKn: 'ತೊಗರಿ ಬೇಳೆ',
    nameMr: 'तूर डाळ',
    aliases: ['arhar', 'tur dal', 'tuvar dal'],
    category: 'Pulses',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [10, 11, 0], offSeason: [4, 5, 6] },
    shelfLife: 365,
    isPerishable: false
  },
  {
    cropId: 'chana_dal',
    nameEn: 'Chana Dal (Bengal Gram)',
    nameHi: 'चना दाल',
    nameTa: 'கடலை பருப்பு',
    nameTe: 'శనగ పప్పు',
    nameKn: 'ಕಡಲೆ ಬೇಳೆ',
    nameMr: 'हरभरा डाळ',
    aliases: ['bengal gram', 'chickpea'],
    category: 'Pulses',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [2, 3, 4], offSeason: [8, 9, 10] },
    shelfLife: 365,
    isPerishable: false
  },
  {
    cropId: 'groundnut',
    nameEn: 'Groundnut (Peanut)',
    nameHi: 'मूंगफली',
    nameTa: 'நிலக்கடலை',
    nameTe: 'వేరుశెనగ',
    nameKn: 'ಕಡಲೆಕಾಯಿ',
    nameMr: 'शेंगदाणे',
    aliases: ['moongfali', 'peanut'],
    category: 'Oilseeds',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [9, 10, 11], offSeason: [3, 4, 5] },
    shelfLife: 180,
    isPerishable: false
  },
  {
    cropId: 'mustard',
    nameEn: 'Mustard',
    nameHi: 'सरसों',
    nameTa: 'கடுகு',
    nameTe: 'ఆవాలు',
    nameKn: 'ಸಾಸಿವೆ',
    nameMr: 'मोहरी',
    aliases: ['sarso', 'sarson', 'rai'],
    category: 'Oilseeds',
    defaultUnit: 'kg',
    seasonalMonths: { peak: [2, 3, 4], offSeason: [8, 9, 10] },
    shelfLife: 365,
    isPerishable: false
  },
  {
    cropId: 'sugarcane',
    nameEn: 'Sugarcane',
    nameHi: 'गन्ना',
    nameTa: 'கரும்பு',
    nameTe: 'చెరకు',
    nameKn: 'ಕಬ್ಬು',
    nameMr: 'ऊस',
    aliases: ['ganna', 'karumbu'],
    category: 'Cash Crops',
    defaultUnit: 'quintal',
    seasonalMonths: { peak: [10, 11, 0, 1, 2, 3], offSeason: [] },
    shelfLife: 14,
    isPerishable: true
  },
  {
    cropId: 'cotton',
    nameEn: 'Cotton',
    nameHi: 'कपास',
    nameTa: 'பருத்தி',
    nameTe: 'పత్తి',
    nameKn: 'ಹತ್ತಿ',
    nameMr: 'कापूस',
    aliases: ['kapas', 'paruthi'],
    category: 'Cash Crops',
    defaultUnit: 'quintal',
    seasonalMonths: { peak: [9, 10, 11, 0], offSeason: [3, 4, 5] },
    shelfLife: 365,
    isPerishable: false
  }
];

// ===== LOCATIONS DATA =====
const locationsData = [
  // Karnataka
  { state: 'Karnataka', stateCode: 'KA', district: 'Bangalore Urban', markets: [{ name: 'Yeshwanthpur APMC', type: 'APMC' }, { name: 'KR Market', type: 'APMC' }] },
  { state: 'Karnataka', stateCode: 'KA', district: 'Bangalore Rural', markets: [{ name: 'Doddaballapur APMC', type: 'APMC' }] },
  { state: 'Karnataka', stateCode: 'KA', district: 'Kolar', markets: [{ name: 'Kolar APMC', type: 'APMC' }, { name: 'Chikkaballapur Market', type: 'APMC' }] },
  { state: 'Karnataka', stateCode: 'KA', district: 'Mysore', markets: [{ name: 'Mysore APMC', type: 'APMC' }] },
  { state: 'Karnataka', stateCode: 'KA', district: 'Belgaum', markets: [{ name: 'Belgaum APMC', type: 'APMC' }] },
  { state: 'Karnataka', stateCode: 'KA', district: 'Hubli-Dharwad', markets: [{ name: 'Hubli APMC', type: 'APMC' }] },
  
  // Maharashtra
  { state: 'Maharashtra', stateCode: 'MH', district: 'Pune', markets: [{ name: 'Pune Market Yard', type: 'APMC' }, { name: 'Gultekdi APMC', type: 'APMC' }] },
  { state: 'Maharashtra', stateCode: 'MH', district: 'Nashik', markets: [{ name: 'Nashik APMC', type: 'APMC' }, { name: 'Lasalgaon Onion Market', type: 'APMC' }] },
  { state: 'Maharashtra', stateCode: 'MH', district: 'Mumbai', markets: [{ name: 'Vashi APMC', type: 'APMC' }, { name: 'Crawford Market', type: 'Private' }] },
  { state: 'Maharashtra', stateCode: 'MH', district: 'Nagpur', markets: [{ name: 'Nagpur APMC', type: 'APMC' }] },
  { state: 'Maharashtra', stateCode: 'MH', district: 'Ahmednagar', markets: [{ name: 'Ahmednagar APMC', type: 'APMC' }] },
  
  // Tamil Nadu
  { state: 'Tamil Nadu', stateCode: 'TN', district: 'Chennai', markets: [{ name: 'Koyambedu Market', type: 'APMC' }] },
  { state: 'Tamil Nadu', stateCode: 'TN', district: 'Coimbatore', markets: [{ name: 'Coimbatore APMC', type: 'APMC' }] },
  { state: 'Tamil Nadu', stateCode: 'TN', district: 'Madurai', markets: [{ name: 'Madurai APMC', type: 'APMC' }] },
  { state: 'Tamil Nadu', stateCode: 'TN', district: 'Dindigul', markets: [{ name: 'Dindigul Market', type: 'APMC' }] },
  
  // Andhra Pradesh
  { state: 'Andhra Pradesh', stateCode: 'AP', district: 'Vijayawada', markets: [{ name: 'Vijayawada APMC', type: 'APMC' }] },
  { state: 'Andhra Pradesh', stateCode: 'AP', district: 'Guntur', markets: [{ name: 'Guntur Mirchi Yard', type: 'APMC' }] },
  { state: 'Andhra Pradesh', stateCode: 'AP', district: 'Kurnool', markets: [{ name: 'Kurnool APMC', type: 'APMC' }] },
  
  // Telangana
  { state: 'Telangana', stateCode: 'TS', district: 'Hyderabad', markets: [{ name: 'Bowenpally APMC', type: 'APMC' }, { name: 'Gudimalkapur Market', type: 'APMC' }] },
  { state: 'Telangana', stateCode: 'TS', district: 'Warangal', markets: [{ name: 'Warangal APMC', type: 'APMC' }] },
  
  // Uttar Pradesh
  { state: 'Uttar Pradesh', stateCode: 'UP', district: 'Lucknow', markets: [{ name: 'Lucknow Mandi', type: 'APMC' }] },
  { state: 'Uttar Pradesh', stateCode: 'UP', district: 'Kanpur', markets: [{ name: 'Kanpur Mandi', type: 'APMC' }] },
  { state: 'Uttar Pradesh', stateCode: 'UP', district: 'Agra', markets: [{ name: 'Agra Mandi', type: 'APMC' }] },
  { state: 'Uttar Pradesh', stateCode: 'UP', district: 'Varanasi', markets: [{ name: 'Varanasi Mandi', type: 'APMC' }] },
  
  // Madhya Pradesh
  { state: 'Madhya Pradesh', stateCode: 'MP', district: 'Indore', markets: [{ name: 'Indore Mandi', type: 'APMC' }] },
  { state: 'Madhya Pradesh', stateCode: 'MP', district: 'Bhopal', markets: [{ name: 'Bhopal Mandi', type: 'APMC' }] },
  { state: 'Madhya Pradesh', stateCode: 'MP', district: 'Neemuch', markets: [{ name: 'Neemuch Mandi', type: 'APMC' }] },
  
  // Gujarat
  { state: 'Gujarat', stateCode: 'GJ', district: 'Ahmedabad', markets: [{ name: 'Ahmedabad APMC', type: 'APMC' }] },
  { state: 'Gujarat', stateCode: 'GJ', district: 'Rajkot', markets: [{ name: 'Rajkot APMC', type: 'APMC' }] },
  { state: 'Gujarat', stateCode: 'GJ', district: 'Surat', markets: [{ name: 'Surat APMC', type: 'APMC' }] },
  
  // Rajasthan
  { state: 'Rajasthan', stateCode: 'RJ', district: 'Jaipur', markets: [{ name: 'Jaipur Mandi', type: 'APMC' }] },
  { state: 'Rajasthan', stateCode: 'RJ', district: 'Jodhpur', markets: [{ name: 'Jodhpur Mandi', type: 'APMC' }] },
  { state: 'Rajasthan', stateCode: 'RJ', district: 'Kota', markets: [{ name: 'Kota Mandi', type: 'APMC' }] },
  
  // Punjab
  { state: 'Punjab', stateCode: 'PB', district: 'Ludhiana', markets: [{ name: 'Ludhiana Mandi', type: 'APMC' }] },
  { state: 'Punjab', stateCode: 'PB', district: 'Amritsar', markets: [{ name: 'Amritsar Mandi', type: 'APMC' }] },
  { state: 'Punjab', stateCode: 'PB', district: 'Jalandhar', markets: [{ name: 'Jalandhar Mandi', type: 'APMC' }] },
  
  // Haryana
  { state: 'Haryana', stateCode: 'HR', district: 'Karnal', markets: [{ name: 'Karnal Mandi', type: 'APMC' }] },
  { state: 'Haryana', stateCode: 'HR', district: 'Hisar', markets: [{ name: 'Hisar Mandi', type: 'APMC' }] },
  
  // West Bengal
  { state: 'West Bengal', stateCode: 'WB', district: 'Kolkata', markets: [{ name: 'Koley Market', type: 'APMC' }] },
  { state: 'West Bengal', stateCode: 'WB', district: 'Hooghly', markets: [{ name: 'Hooghly Mandi', type: 'APMC' }] },
  
  // Bihar
  { state: 'Bihar', stateCode: 'BR', district: 'Patna', markets: [{ name: 'Patna Mandi', type: 'APMC' }] },
  { state: 'Bihar', stateCode: 'BR', district: 'Muzaffarpur', markets: [{ name: 'Muzaffarpur Mandi', type: 'APMC' }] },
  
  // Odisha
  { state: 'Odisha', stateCode: 'OD', district: 'Bhubaneswar', markets: [{ name: 'Bhubaneswar Mandi', type: 'APMC' }] },
  { state: 'Odisha', stateCode: 'OD', district: 'Cuttack', markets: [{ name: 'Cuttack Mandi', type: 'APMC' }] },
  
  // Kerala
  { state: 'Kerala', stateCode: 'KL', district: 'Ernakulam', markets: [{ name: 'Ernakulam Market', type: 'APMC' }] },
  { state: 'Kerala', stateCode: 'KL', district: 'Trivandrum', markets: [{ name: 'Trivandrum Market', type: 'APMC' }] }
];

// ===== GENERATE REALISTIC MANDI PRICES =====
// Base prices in ₹ per Quintal (100 kg) - based on real AGMARKNET data patterns
const basePricesPerQuintal = {
  tomato: { min: 1500, max: 4000, modal: 2500 },
  onion: { min: 2000, max: 5000, modal: 3000 },
  potato: { min: 1500, max: 3500, modal: 2200 },
  rice: { min: 3000, max: 5000, modal: 3800 },
  wheat: { min: 2500, max: 4000, modal: 3200 },
  brinjal: { min: 1200, max: 3500, modal: 2000 },
  cabbage: { min: 800, max: 2500, modal: 1500 },
  cauliflower: { min: 1500, max: 4000, modal: 2500 },
  carrot: { min: 2000, max: 5000, modal: 3000 },
  green_chilli: { min: 3000, max: 8000, modal: 5000 },
  banana: { min: 2000, max: 4500, modal: 3000 },
  mango: { min: 4000, max: 10000, modal: 6000 },
  apple: { min: 8000, max: 15000, modal: 10000 },
  grapes: { min: 6000, max: 12000, modal: 8000 },
  toor_dal: { min: 8000, max: 12000, modal: 10000 },
  chana_dal: { min: 6000, max: 9000, modal: 7500 },
  groundnut: { min: 5000, max: 8000, modal: 6500 },
  mustard: { min: 5500, max: 7500, modal: 6500 },
  sugarcane: { min: 280, max: 350, modal: 310 },  // Per quintal
  cotton: { min: 6000, max: 8000, modal: 7000 }
};

const generateMandiPrices = () => {
  const prices = [];
  const today = new Date();
  
  // Generate 30 days of price data
  for (let day = 0; day < 30; day++) {
    const priceDate = new Date(today);
    priceDate.setDate(today.getDate() - day);
    
    // For each location
    locationsData.forEach(location => {
      // For each crop
      cropsData.forEach(crop => {
        // Not all crops are sold in all markets - random selection
        if (Math.random() > 0.6) return; // 40% chance of having this crop
        
        const basePrice = basePricesPerQuintal[crop.cropId] || { min: 2000, max: 4000, modal: 3000 };
        
        // Add regional variation (±20%)
        const regionalFactor = 0.8 + Math.random() * 0.4;
        
        // Add daily fluctuation (±10%)
        const dailyFactor = 0.9 + Math.random() * 0.2;
        
        // Calculate prices
        const minPrice = Math.round(basePrice.min * regionalFactor * dailyFactor);
        const maxPrice = Math.round(basePrice.max * regionalFactor * dailyFactor);
        const modalPrice = Math.round(basePrice.modal * regionalFactor * dailyFactor);
        
        // Random arrivals (in quintals)
        const arrivals = Math.round(50 + Math.random() * 500);
        
        location.markets.forEach(market => {
          prices.push({
            crop: crop.nameEn,
            cropId: crop.cropId,
            state: location.state,
            district: location.district,
            market: market.name,
            variety: 'Local',
            grade: 'FAQ',
            minPrice,
            maxPrice,
            modalPrice,
            unit: 'Quintal',
            priceDate,
            arrivals,
            source: 'AGMARKNET'
          });
        });
      });
    });
  }
  
  return prices;
};

// ===== MAIN SEED FUNCTION =====
const seedDatabase = async () => {
  try {
    await connectDB();
    
    console.log('🌱 Starting database seed...\n');
    
    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await CropDictionary.deleteMany({});
    await Location.deleteMany({});
    await MandiPrice.deleteMany({});
    
    // Seed Crop Dictionary
    console.log('🌾 Seeding crop dictionary...');
    await CropDictionary.insertMany(cropsData);
    console.log(`   ✅ Added ${cropsData.length} crops`);
    
    // Seed Locations
    console.log('📍 Seeding locations...');
    await Location.insertMany(locationsData);
    console.log(`   ✅ Added ${locationsData.length} locations`);
    
    // Seed Mandi Prices
    console.log('💰 Generating mandi prices (this may take a moment)...');
    const mandiPrices = generateMandiPrices();
    
    // Insert in batches to avoid memory issues
    const batchSize = 1000;
    for (let i = 0; i < mandiPrices.length; i += batchSize) {
      const batch = mandiPrices.slice(i, i + batchSize);
      await MandiPrice.insertMany(batch);
      console.log(`   📊 Inserted ${Math.min(i + batchSize, mandiPrices.length)}/${mandiPrices.length} price records`);
    }
    
    console.log(`   ✅ Added ${mandiPrices.length} price records`);
    
    console.log('\n✨ Database seeding completed successfully!\n');
    console.log('Summary:');
    console.log(`   - Crops: ${cropsData.length}`);
    console.log(`   - Locations: ${locationsData.length}`);
    console.log(`   - Price Records: ${mandiPrices.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();
