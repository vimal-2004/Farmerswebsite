import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  IndianRupee, 
  MapPin, 
  Calendar, 
  Package,
  AlertCircle,
  CheckCircle,
  Info,
  Sparkles,
  BarChart3,
  RefreshCw,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const PriceSuggestion = ({ crop, state, district, quantity, buyerType, onPriceSelect }) => {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState(null);
  const [error, setError] = useState(null);
  const [showBreakdown, setShowBreakdown] = useState(false);

  const fetchPriceSuggestion = async () => {
    if (!crop || !state || !district) return;

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('/api/pricing/suggest', {
        crop,
        state,
        district,
        quantity: quantity || 10,
        buyerType: buyerType || 'retail',
        month: new Date().getMonth()
      });

      if (response.data.success) {
        setSuggestion(response.data.data);
      } else {
        setError('Could not get price suggestion');
      }
    } catch (err) {
      console.error('Price suggestion error:', err);
      setError('Unable to fetch market prices. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (crop && state && district) {
      fetchPriceSuggestion();
    }
  }, [crop, state, district, quantity, buyerType]);

  const getDemandIcon = (level) => {
    switch (level) {
      case 'High':
        return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'Low':
        return <TrendingDown className="w-5 h-5 text-red-500" />;
      default:
        return <Minus className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getDemandColor = (level) => {
    switch (level) {
      case 'High':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Low':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getConfidenceColor = (confidence) => {
    switch (confidence) {
      case 'High':
        return 'text-green-600';
      case 'Low':
        return 'text-red-600';
      default:
        return 'text-yellow-600';
    }
  };

  if (!crop || !state || !district) {
    return (
      <div className="bg-gray-50 rounded-xl p-6 border-2 border-dashed border-gray-200">
        <div className="flex items-center gap-3 text-gray-500">
          <Sparkles className="w-6 h-6" />
          <div>
            <p className="font-medium">AI Price Suggestion</p>
            <p className="text-sm">Enter crop, state & district to get market price</p>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-primary-50 to-blue-50 rounded-xl p-6 border border-primary-100">
        <div className="flex items-center gap-3">
          <div className="animate-spin">
            <RefreshCw className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <p className="font-medium text-primary-900">Analyzing Market Data...</p>
            <p className="text-sm text-primary-600">Fetching latest mandi prices</p>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-4 bg-primary-200 rounded animate-pulse w-3/4"></div>
          <div className="h-4 bg-primary-200 rounded animate-pulse w-1/2"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 rounded-xl p-6 border border-red-200">
        <div className="flex items-center gap-3 text-red-700">
          <AlertCircle className="w-6 h-6" />
          <div>
            <p className="font-medium">Unable to fetch price</p>
            <p className="text-sm">{error}</p>
          </div>
        </div>
        <button
          onClick={fetchPriceSuggestion}
          className="mt-4 text-sm text-red-600 hover:text-red-800 flex items-center gap-1"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    );
  }

  if (!suggestion) return null;

  return (
    <div className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 rounded-xl border border-green-200 overflow-hidden shadow-sm">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            <span className="font-semibold">AI Price Suggestion</span>
          </div>
          <span className={`text-xs px-2 py-1 rounded-full bg-white/20`}>
            {suggestion.confidence} Confidence
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* Price Range - Main Focus */}
        <div className="text-center mb-6">
          <p className="text-sm text-gray-600 mb-2">Suggested Price Range</p>
          <div className="flex items-center justify-center gap-2">
            <IndianRupee className="w-8 h-8 text-green-600" />
            <span className="text-4xl font-bold text-gray-900">
              {suggestion.suggestedPriceRange.min} - {suggestion.suggestedPriceRange.max}
            </span>
            <span className="text-lg text-gray-500">/kg</span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Average: <span className="font-semibold text-green-600">₹{suggestion.suggestedPriceRange.avg}/kg</span>
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* Demand Level */}
          <div className={`rounded-lg p-4 border ${getDemandColor(suggestion.demandLevel)}`}>
            <div className="flex items-center gap-2 mb-1">
              {getDemandIcon(suggestion.demandLevel)}
              <span className="font-medium">Demand</span>
            </div>
            <p className="text-lg font-bold">{suggestion.demandLevel}</p>
            <p className="text-xs mt-1 opacity-80">{suggestion.demandReason}</p>
          </div>

          {/* Data Source */}
          <div className="rounded-lg p-4 border border-blue-200 bg-blue-50 text-blue-800">
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="w-5 h-5" />
              <span className="font-medium">Source</span>
            </div>
            <p className="text-sm font-semibold truncate">{suggestion.dataSource.primary}</p>
            <p className="text-xs mt-1 opacity-80">{suggestion.dataSource.dataFreshness}</p>
          </div>
        </div>

        {/* Location Info */}
        <div className="flex items-center gap-4 text-sm text-gray-600 mb-4 bg-white/50 rounded-lg p-3">
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4 text-gray-400" />
            <span>{suggestion.location.nearestMandi}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span>{new Date(suggestion.dataSource.dataDate).toLocaleDateString('en-IN')}</span>
          </div>
        </div>

        {/* Price Breakdown Toggle */}
        <button
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="w-full flex items-center justify-between text-sm text-gray-600 hover:text-gray-900 py-2 border-t border-gray-200"
        >
          <span className="flex items-center gap-2">
            <Info className="w-4 h-4" />
            How is this price calculated?
          </span>
          {showBreakdown ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {/* Price Breakdown Details */}
        {showBreakdown && suggestion.priceBreakdown && (
          <div className="mt-4 bg-white rounded-lg p-4 border border-gray-200 text-sm">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Base Mandi Price:</span>
                <span className="font-medium">₹{suggestion.priceBreakdown.baseMandiPrice}/kg</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Seasonal Adjustment:</span>
                <span className="font-medium">{suggestion.priceBreakdown.seasonalAdjustment}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Demand Adjustment:</span>
                <span className="font-medium">{suggestion.priceBreakdown.demandAdjustment}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Bulk Discount:</span>
                <span className="font-medium">{suggestion.priceBreakdown.bulkDiscount}</span>
              </div>
              <div className="border-t pt-3 mt-3">
                <p className="text-xs text-gray-500 font-mono bg-gray-50 p-2 rounded">
                  {suggestion.priceBreakdown.formula}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {onPriceSelect && (
          <div className="mt-6 grid grid-cols-3 gap-2">
            <button
              onClick={() => onPriceSelect(suggestion.suggestedPriceRange.min)}
              className="py-2 px-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
            >
              ₹{suggestion.suggestedPriceRange.min}
              <span className="block text-xs text-gray-500">Min</span>
            </button>
            <button
              onClick={() => onPriceSelect(suggestion.suggestedPriceRange.avg)}
              className="py-2 px-3 bg-green-100 hover:bg-green-200 rounded-lg text-sm font-medium text-green-700 transition-colors ring-2 ring-green-300"
            >
              ₹{suggestion.suggestedPriceRange.avg}
              <span className="block text-xs text-green-600">Recommended</span>
            </button>
            <button
              onClick={() => onPriceSelect(suggestion.suggestedPriceRange.max)}
              className="py-2 px-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
            >
              ₹{suggestion.suggestedPriceRange.max}
              <span className="block text-xs text-gray-500">Max</span>
            </button>
          </div>
        )}

        {/* Advisory Note */}
        <div className="mt-6 p-3 bg-amber-50 rounded-lg border border-amber-200">
          <div className="flex gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 leading-relaxed">
              {suggestion.advisoryNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriceSuggestion;
