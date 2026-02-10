import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { PlusCircle, TrendingUp, MapPin, Search, Loader, X, Camera, Upload, Leaf, IndianRupee, Package, Calendar, Info, CheckCircle, AlertCircle, ChevronDown } from 'lucide-react';
import Toast from '../components/Toast';
import PriceSuggestion from '../components/PriceSuggestion';

// Location Picker Component with Map
const LocationPicker = ({ value, onChange, onLocationSelect }) => {
  const [searchQuery, setSearchQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [coordinates, setCoordinates] = useState({ lat: 20.5937, lng: 78.9629 }); // Default India center
  const [mapLoaded, setMapLoaded] = useState(false);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  // Indian states and districts for suggestions
  const indianLocations = [
    'Mumbai, Maharashtra', 'Delhi, Delhi', 'Bangalore, Karnataka', 'Chennai, Tamil Nadu',
    'Hyderabad, Telangana', 'Pune, Maharashtra', 'Ahmedabad, Gujarat', 'Kolkata, West Bengal',
    'Jaipur, Rajasthan', 'Lucknow, Uttar Pradesh', 'Nagpur, Maharashtra', 'Indore, Madhya Pradesh',
    'Bhopal, Madhya Pradesh', 'Patna, Bihar', 'Ludhiana, Punjab', 'Agra, Uttar Pradesh',
    'Nashik, Maharashtra', 'Vadodara, Gujarat', 'Varanasi, Uttar Pradesh', 'Srinagar, Jammu & Kashmir',
    'Chandigarh, Punjab', 'Coimbatore, Tamil Nadu', 'Madurai, Tamil Nadu', 'Mysore, Karnataka',
    'Vijayawada, Andhra Pradesh', 'Visakhapatnam, Andhra Pradesh', 'Raipur, Chhattisgarh',
    'Ranchi, Jharkhand', 'Guwahati, Assam', 'Thiruvananthapuram, Kerala', 'Kochi, Kerala'
  ];

  // Search for locations
  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
    onChange(query);
    
    if (query.length > 2) {
      setIsSearching(true);
      const filtered = indianLocations.filter(loc => 
        loc.toLowerCase().includes(query.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 6));
      setIsSearching(false);
    } else {
      setSuggestions([]);
    }
  }, [onChange]);

  const selectLocation = (location) => {
    setSearchQuery(location);
    onChange(location);
    setSuggestions([]);
    
    // Get coordinates for selected location using Nominatim (free)
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}&countrycodes=in`)
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          const { lat, lon } = data[0];
          setCoordinates({ lat: parseFloat(lat), lng: parseFloat(lon) });
          if (onLocationSelect) {
            onLocationSelect({ lat: parseFloat(lat), lng: parseFloat(lon), address: location });
          }
        }
      })
      .catch(err => console.error('Geocoding error:', err));
  };

  // Initialize map when showMap is true
  useEffect(() => {
    if (showMap && !mapLoaded) {
      // Load Leaflet CSS
      if (!document.querySelector('link[href*="leaflet"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }
      
      // Load Leaflet JS
      if (!window.L) {
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = () => {
          setMapLoaded(true);
          initMap();
        };
        document.body.appendChild(script);
      } else {
        setMapLoaded(true);
        initMap();
      }
    }
  }, [showMap]);

  const initMap = () => {
    if (!mapRef.current || !window.L) return;
    
    // Clear existing map
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
    }

    const map = window.L.map(mapRef.current).setView([coordinates.lat, coordinates.lng], 5);
    mapInstanceRef.current = map;

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Add marker
    const marker = window.L.marker([coordinates.lat, coordinates.lng], { draggable: true }).addTo(map);
    markerRef.current = marker;

    // Handle marker drag
    marker.on('dragend', function(e) {
      const { lat, lng } = e.target.getLatLng();
      setCoordinates({ lat, lng });
      
      // Reverse geocode
      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
        .then(res => res.json())
        .then(data => {
          if (data && data.display_name) {
            const address = data.display_name.split(',').slice(0, 3).join(',');
            setSearchQuery(address);
            onChange(address);
            if (onLocationSelect) {
              onLocationSelect({ lat, lng, address });
            }
          }
        });
    });

    // Handle map click
    map.on('click', function(e) {
      const { lat, lng } = e.latlng;
      marker.setLatLng([lat, lng]);
      setCoordinates({ lat, lng });
      
      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
        .then(res => res.json())
        .then(data => {
          if (data && data.display_name) {
            const address = data.display_name.split(',').slice(0, 3).join(',');
            setSearchQuery(address);
            onChange(address);
            if (onLocationSelect) {
              onLocationSelect({ lat, lng, address });
            }
          }
        });
    });
  };

  // Update map when coordinates change
  useEffect(() => {
    if (mapInstanceRef.current && markerRef.current && mapLoaded) {
      mapInstanceRef.current.setView([coordinates.lat, coordinates.lng], 10);
      markerRef.current.setLatLng([coordinates.lat, coordinates.lng]);
    }
  }, [coordinates, mapLoaded]);

  return (
    <div className="space-y-3">
      {/* Search Input */}
      <div className="relative">
        <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search for a location in India..."
          className="w-full pl-12 pr-12 py-3 bg-white border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all"
        />
        {isSearching && (
          <Loader className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 animate-spin" size={20} />
        )}
        {searchQuery && !isSearching && (
          <button
            type="button"
            onClick={() => { setSearchQuery(''); onChange(''); setSuggestions([]); }}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {suggestions.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden z-10">
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              type="button"
              onClick={() => selectLocation(suggestion)}
              className="w-full px-4 py-3 text-left hover:bg-primary-50 transition-colors flex items-center gap-3 border-b last:border-b-0"
            >
              <MapPin size={18} className="text-primary-500" />
              <span>{suggestion}</span>
            </button>
          ))}
        </div>
      )}

      {/* Map Toggle Button */}
      <button
        type="button"
        onClick={() => setShowMap(!showMap)}
        className="w-full py-3 px-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:border-primary-500 hover:text-primary-600 transition-colors flex items-center justify-center gap-2"
      >
        <MapPin size={20} />
        {showMap ? 'Hide Map' : 'Pick Location on Map'}
      </button>

      {/* Map Container */}
      {showMap && (
        <div className="relative rounded-xl overflow-hidden border border-gray-200 shadow-lg">
          <div ref={mapRef} style={{ height: '300px', width: '100%' }}></div>
          <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-2 text-sm text-gray-600">
            📍 Click on map or drag marker to select location
          </div>
        </div>
      )}

      {/* Coordinates Display */}
      {coordinates && searchQuery && (
        <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
          <MapPin size={14} className="text-primary-500" />
          <span>Lat: {coordinates.lat.toFixed(4)}, Lng: {coordinates.lng.toFixed(4)}</span>
        </div>
      )}
    </div>
  );
};

const CreateProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [aiInsights, setAiInsights] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastData, setToastData] = useState(null);
  const [availableCrops, setAvailableCrops] = useState([]);
  const [availableStates, setAvailableStates] = useState([]);
  const [availableDistricts, setAvailableDistricts] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'vegetables',
    price: '',
    unit: 'kg',
    quantity: '',
    location: '',
    state: '',
    district: '',
    coordinates: null,
    isOrganic: false,
    harvestDate: '',
    images: null,
  });

  // Fetch available crops and states on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cropsRes, statesRes] = await Promise.all([
          axios.get('/api/pricing/crops'),
          axios.get('/api/pricing/states')
        ]);
        if (cropsRes.data.success) setAvailableCrops(cropsRes.data.data);
        if (statesRes.data.success) setAvailableStates(statesRes.data.data);
      } catch (error) {
        console.error('Error fetching pricing data:', error);
      }
    };
    fetchData();
  }, []);

  // Fetch districts when state changes
  useEffect(() => {
    const fetchDistricts = async () => {
      if (!formData.state) {
        setAvailableDistricts([]);
        return;
      }
      try {
        const response = await axios.get(`/api/pricing/districts/${formData.state}`);
        if (response.data.success) {
          setAvailableDistricts(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching districts:', error);
      }
    };
    fetchDistricts();
  }, [formData.state]);

  // Handle price selection from AI suggestion
  const handlePriceSelect = (price) => {
    setFormData(prev => ({ ...prev, price: price.toString() }));
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    
    // Clear district when state changes
    if (e.target.name === 'state') {
      setFormData({
        ...formData,
        state: value,
        district: ''
      });
    } else {
      setFormData({
        ...formData,
        [e.target.name]: value,
      });
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, images: file });
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleLocationChange = (location) => {
    setFormData(prev => ({ ...prev, location }));
  };

  const handleLocationSelect = (locationData) => {
    setFormData(prev => ({ 
      ...prev, 
      location: locationData.address,
      coordinates: { lat: locationData.lat, lng: locationData.lng }
    }));
  };

  const getAiSuggestion = async () => {
    if (!formData.category || !formData.price) {
      setMessage({ type: 'error', text: 'Please fill category and price to get AI insights' });
      return;
    }

    try {
      const response = await axios.post('/api/pricing/suggest', {
        category: formData.category,
        price: parseFloat(formData.price),
        isOrganic: formData.isOrganic,
        location: formData.location,
        unit: formData.unit,
      });

      setAiInsights(response.data);
      setMessage({ type: 'success', text: 'AI insights generated!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to get AI insights' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    // Validation
    if (!formData.name || !formData.description || !formData.price || !formData.quantity || !formData.state || !formData.district) {
      setMessage({ type: 'error', text: 'Please fill all required fields including state and district' });
      setLoading(false);
      return;
    }

    try {
      // Combine state and district into location
      const locationString = formData.location || `${formData.district}, ${formData.state}`;
      
      const formDataToSend = new FormData();
      Object.keys(formData).forEach(key => {
        if (key === 'coordinates' && formData.coordinates) {
          formDataToSend.append(key, JSON.stringify(formData.coordinates));
        } else if (key === 'images' && formData.images) {
          formDataToSend.append('images', formData.images);
        } else if (key === 'location') {
          formDataToSend.append('location', locationString);
        } else if (formData[key] !== null && formData[key] !== '') {
          formDataToSend.append(key, formData[key]);
        }
      });

      const response = await axios.post('/api/products', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Show success toast with product data
      setToastData({
        name: formData.name,
        price: formData.price,
        unit: formData.unit,
        image: imagePreview,
        aiPrice: aiInsights?.suggestedPrice || null,
      });
      setShowToast(true);
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        category: 'vegetables',
        price: '',
        unit: 'kg',
        quantity: '',
        location: '',
        state: '',
        district: '',
        coordinates: null,
        isOrganic: false,
        harvestDate: '',
        images: null,
      });
      setImagePreview(null);
      setAiInsights(null);
    } catch (error) {
      setToastData(null);
      setShowToast(true);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to create product' });
    } finally {
      setLoading(false);
    }
  };

  const handleToastClose = () => {
    setShowToast(false);
    if (toastData) {
      // Only navigate if it was a success (toastData exists)
      // User can choose to add another or view products via toast buttons
    }
  };

  const categories = [
    { value: 'vegetables', label: 'Vegetables', icon: '🥬' },
    { value: 'fruits', label: 'Fruits', icon: '🍎' },
    { value: 'grains', label: 'Grains', icon: '🌾' },
    { value: 'dairy', label: 'Dairy', icon: '🥛' },
    { value: 'meat', label: 'Meat', icon: '🥩' },
    { value: 'poultry', label: 'Poultry', icon: '🍗' },
    { value: 'organic', label: 'Organic', icon: '🌿' },
    { value: 'other', label: 'Other', icon: '📦' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-green-50 py-8">
      {/* Success/Error Toast */}
      <Toast
        show={showToast}
        onClose={handleToastClose}
        type={toastData ? 'success' : 'error'}
        title={toastData ? '🎉 Product Listed Successfully!' : 'Upload Failed'}
        message={toastData 
          ? 'Your product is now live on the marketplace. Buyers can see and purchase it.'
          : message.text || 'Something went wrong. Please try again.'
        }
        productData={toastData}
        duration={0}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-gradient-to-br from-primary-500 to-green-500 rounded-2xl text-white">
              <Package size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">List New Product</h1>
              <p className="text-gray-600">Add your farm produce to the marketplace</p>
            </div>
          </div>
        </div>

        {/* Message */}
        {message.text && !showToast && (
          <div className={`mb-6 px-5 py-4 rounded-2xl flex items-center gap-3 animate-fade-in ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-700 border border-green-200' 
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.type === 'success' ? <CheckCircle size={22} /> : <AlertCircle size={22} />}
            <span className="font-medium">{message.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info Card */}
          <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6 md:p-8 animate-fade-in-up">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Info size={22} className="text-primary-500" />
              Basic Information
            </h2>

            <div className="space-y-5">
              {/* Product Name */}
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all"
                  placeholder="e.g., Fresh Organic Tomatoes"
                />
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows="4"
                  required
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all resize-none"
                  placeholder="Describe your product quality, freshness, farming methods..."
                />
              </div>

              {/* Category Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Category <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, category: cat.value })}
                      className={`p-3 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-1 ${
                        formData.category === cat.value
                          ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-md'
                          : 'border-gray-200 hover:border-gray-300 text-gray-600'
                      }`}
                    >
                      <span className="text-2xl">{cat.icon}</span>
                      <span className="text-xs font-medium">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Product Image
                </label>
                <div className="flex items-start gap-4">
                  <label className="flex-1 cursor-pointer">
                    <div className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                      imagePreview ? 'border-primary-300 bg-primary-50' : 'border-gray-300 hover:border-primary-400'
                    }`}>
                      {imagePreview ? (
                        <img src={imagePreview} alt="Preview" className="mx-auto h-32 w-32 object-cover rounded-xl" />
                      ) : (
                        <>
                          <Upload className="mx-auto text-gray-400 mb-2" size={40} />
                          <p className="text-gray-600">Click to upload image</p>
                          <p className="text-sm text-gray-400">PNG, JPG up to 5MB</p>
                        </>
                      )}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Pricing Card */}
          <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6 md:p-8 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <IndianRupee size={22} className="text-primary-500" />
              Pricing & Quantity
            </h2>

            {/* State & District Selection for Price Suggestion */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
              {/* State */}
              <div>
                <label htmlFor="state" className="block text-sm font-semibold text-gray-700 mb-2">
                  State <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="state"
                    name="state"
                    required
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all appearance-none"
                  >
                    <option value="">Select State</option>
                    {availableStates.map((state) => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                </div>
              </div>

              {/* District */}
              <div>
                <label htmlFor="district" className="block text-sm font-semibold text-gray-700 mb-2">
                  District <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="district"
                    name="district"
                    required
                    value={formData.district}
                    onChange={handleChange}
                    disabled={!formData.state}
                    className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all appearance-none disabled:opacity-50"
                  >
                    <option value="">Select District</option>
                    {availableDistricts.map((loc) => (
                      <option key={loc.district} value={loc.district}>{loc.district}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Price */}
              <div>
                <label htmlFor="price" className="block text-sm font-semibold text-gray-700 mb-2">
                  Price per Unit (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-semibold">₹</span>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Unit */}
              <div>
                <label htmlFor="unit" className="block text-sm font-semibold text-gray-700 mb-2">
                  Unit <span className="text-red-500">*</span>
                </label>
                <select
                  id="unit"
                  name="unit"
                  required
                  value={formData.unit}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all"
                >
                  <option value="kg">Kilogram (kg)</option>
                  <option value="quintal">Quintal</option>
                  <option value="ton">Ton</option>
                  <option value="dozen">Dozen</option>
                  <option value="liter">Liter</option>
                  <option value="piece">Piece</option>
                  <option value="bunch">Bunch</option>
                </select>
              </div>

              {/* Quantity */}
              <div>
                <label htmlFor="quantity" className="block text-sm font-semibold text-gray-700 mb-2">
                  Available Quantity <span className="text-red-500">*</span>
                </label>
                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  required
                  value={formData.quantity}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all"
                  placeholder="e.g., 100"
                />
              </div>
            </div>

            {/* AI Price Suggestion */}
            <div className="mt-6 pt-6 border-t border-gray-100">
              <PriceSuggestion
                crop={formData.name}
                state={formData.state}
                district={formData.district}
                quantity={formData.quantity}
                buyerType="retail"
                onPriceSelect={handlePriceSelect}
              />
            </div>
          </div>

          {/* Location Card */}
          <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6 md:p-8 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <MapPin size={22} className="text-primary-500" />
              Location
            </h2>

            <LocationPicker
              value={formData.location}
              onChange={handleLocationChange}
              onLocationSelect={handleLocationSelect}
            />
          </div>

          {/* Additional Info Card */}
          <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6 md:p-8 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Calendar size={22} className="text-primary-500" />
              Additional Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Harvest Date */}
              <div>
                <label htmlFor="harvestDate" className="block text-sm font-semibold text-gray-700 mb-2">
                  Harvest Date
                </label>
                <input
                  id="harvestDate"
                  name="harvestDate"
                  type="date"
                  value={formData.harvestDate}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all"
                />
              </div>

              {/* Organic Toggle */}
              <div className="flex items-center">
                <label className="flex items-center gap-4 cursor-pointer p-4 bg-gray-50 rounded-xl border-2 border-gray-200 hover:border-green-300 transition-colors w-full">
                  <input
                    id="isOrganic"
                    name="isOrganic"
                    type="checkbox"
                    checked={formData.isOrganic}
                    onChange={handleChange}
                    className="w-5 h-5 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                  <div className="flex items-center gap-2">
                    <Leaf className={formData.isOrganic ? 'text-green-600' : 'text-gray-400'} size={24} />
                    <div>
                      <p className="font-semibold text-gray-900">Organic Product</p>
                      <p className="text-sm text-gray-500">Certified organic produce</p>
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-primary-600 to-green-500 text-white py-4 px-6 rounded-xl font-bold hover:from-primary-700 hover:to-green-600 transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-primary-500/30 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader className="animate-spin" size={22} />
                  Creating Product...
                </>
              ) : (
                <>
                  <PlusCircle size={22} />
                  Create Product
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/my-products')}
              className="flex-1 sm:flex-initial px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-xl font-bold hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProduct;
