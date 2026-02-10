import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, Loader, ShoppingBag, Wheat, MapPin, Package, SlidersHorizontal, Grid3X3, List, Star, Heart, Sprout } from 'lucide-react';

const Marketplace = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    isOrganic: '',
    minPrice: '',
    maxPrice: '',
  });

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  const fetchProducts = async () => {
    try {
      const params = {};
      Object.keys(filters).forEach(key => {
        if (filters[key]) params[key] = filters[key];
      });

      const response = await axios.get('/api/products', { params });
      setProducts(response.data.products);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const categories = [
    { value: '', label: 'All Categories', icon: '🌾' },
    { value: 'vegetables', label: 'Vegetables', icon: '🥬' },
    { value: 'fruits', label: 'Fruits', icon: '🍎' },
    { value: 'grains', label: 'Grains', icon: '🌾' },
    { value: 'dairy', label: 'Dairy', icon: '🥛' },
    { value: 'meat', label: 'Meat', icon: '🥩' },
    { value: 'poultry', label: 'Poultry', icon: '🍗' },
    { value: 'organic', label: 'Organic', icon: '🌿' },
  ];

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-gradient-to-br from-wheat-cream via-white to-harvest-gold/10">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-harvest-gold/30 rounded-full animate-spin border-t-harvest-gold"></div>
          <Wheat className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-harvest-gold" size={32} />
        </div>
        <p className="mt-4 text-earth-brown/70 animate-pulse">Loading fresh products...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-wheat-cream via-white to-harvest-gold/5">
      {/* Hero Section - Harvest Gold Theme */}
      <div className="relative bg-gradient-to-r from-earth-brown via-soil-dark to-earth-brown overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-10 left-10 w-32 h-32 bg-harvest-gold/30 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-10 right-20 w-40 h-40 bg-sunset-orange/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
        </div>
        
        {/* Decorative Elements */}
        <div className="absolute top-5 right-10 opacity-10">
          <Wheat className="h-40 w-40 text-harvest-gold" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center animate-fade-in">
            <h1 className="text-4xl md:text-5xl font-bold text-wheat-cream font-display mb-4">
              Fresh From Farm to You
            </h1>
            <p className="text-xl text-wheat-cream/80 max-w-2xl mx-auto">
              Discover fresh, organic produce directly from local farmers. Support sustainable agriculture.
            </p>
          </div>

          {/* Search Bar */}
          <div className="mt-8 max-w-3xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <form onSubmit={handleSearch} className="relative">
              <div className="flex items-center bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden border border-harvest-gold/20">
                <div className="flex-1 flex items-center px-6">
                  <Search className="text-harvest-gold" size={24} />
                  <input
                    type="text"
                    name="search"
                    value={filters.search}
                    onChange={handleFilterChange}
                    placeholder="Search for fresh vegetables, fruits, grains..."
                    className="w-full py-5 px-4 text-lg focus:outline-none text-soil-dark placeholder:text-earth-brown/40"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-harvest-gold to-sunset-orange text-white px-8 py-5 font-semibold hover:from-harvest-gold-dark hover:to-terracotta transition-all duration-300"
                >
                  Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Pills */}
        <div className="flex flex-wrap gap-3 mb-8 animate-fade-in" style={{ animationDelay: '0.3s' }}>
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setFilters({ ...filters, category: cat.value })}
              className={`px-5 py-2.5 rounded-full font-medium transition-all duration-300 flex items-center gap-2 ${
                filters.category === cat.value
                  ? 'bg-gradient-to-r from-harvest-gold to-sunset-orange text-white shadow-lg scale-105'
                  : 'bg-white/90 text-earth-brown hover:bg-harvest-gold/10 shadow-md hover:shadow-lg border border-harvest-gold/20'
              }`}
            >
              <span>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>

        {/* Filters Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 p-4 bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-harvest-gold/10 animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-harvest-gold/10 hover:bg-harvest-gold/20 text-earth-brown transition-colors border border-harvest-gold/20"
            >
              <SlidersHorizontal size={20} />
              <span className="font-medium">Filters</span>
            </button>

            <select
              name="isOrganic"
              value={filters.isOrganic}
              onChange={handleFilterChange}
              className="px-4 py-2 rounded-xl bg-harvest-gold/10 border border-harvest-gold/20 focus:ring-2 focus:ring-harvest-gold/30 text-earth-brown"
            >
              <option value="">All Types</option>
              <option value="true">🌿 Organic Only</option>
              <option value="false">Non-Organic</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-earth-brown/60 text-sm">{products.length} products</span>
            <div className="flex bg-harvest-gold/10 rounded-xl p-1 border border-harvest-gold/20">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-white shadow-md text-harvest-gold' : 'text-earth-brown/60 hover:text-earth-brown'}`}
              >
                <Grid3X3 size={20} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-white shadow-md text-harvest-gold' : 'text-earth-brown/60 hover:text-earth-brown'}`}
              >
                <List size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Advanced Filters Panel */}
        {showFilters && (
          <div className="mb-8 p-6 bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-harvest-gold/10 animate-fade-in-up">
            <h3 className="font-semibold text-soil-dark mb-4">Price Range</h3>
            <div className="flex gap-4">
              <input
                type="number"
                name="minPrice"
                value={filters.minPrice}
                onChange={handleFilterChange}
                placeholder="Min Price"
                className="flex-1 px-4 py-2 rounded-xl border-2 border-earth-brown/10 focus:ring-2 focus:ring-harvest-gold/30 focus:border-harvest-gold bg-white/70 text-soil-dark placeholder:text-earth-brown/40"
              />
              <span className="text-earth-brown/50 self-center">to</span>
              <input
                type="number"
                name="maxPrice"
                value={filters.maxPrice}
                onChange={handleFilterChange}
                placeholder="Max Price"
                className="flex-1 px-4 py-2 rounded-xl border-2 border-earth-brown/10 focus:ring-2 focus:ring-harvest-gold/30 focus:border-harvest-gold bg-white/70 text-soil-dark placeholder:text-earth-brown/40"
              />
            </div>
          </div>
        )}

        {/* Products Grid */}
        {products.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-24 h-24 bg-harvest-gold/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-harvest-gold/20">
              <Package className="text-harvest-gold" size={40} />
            </div>
            <h3 className="text-xl font-semibold text-soil-dark font-display mb-2">No products found</h3>
            <p className="text-earth-brown/70 mb-6">Try adjusting your filters or search terms</p>
            <button
              onClick={() => setFilters({ search: '', category: '', isOrganic: '', minPrice: '', maxPrice: '' })}
              className="btn-primary"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className={`${viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' : 'space-y-4'}`}>
            {products.map((product, index) => (
              <Link
                key={product._id}
                to={`/products/${product._id}`}
                className={`group bg-white/90 backdrop-blur-sm rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-harvest-gold/10 hover:border-harvest-gold/30 animate-fade-in-up ${
                  viewMode === 'list' ? 'flex' : ''
                }`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                {/* Image Container */}
                <div className={`relative overflow-hidden ${viewMode === 'list' ? 'w-48 flex-shrink-0' : ''}`}>
                  <img
                    src={product.images[0] || '/placeholder.jpg'}
                    alt={product.name}
                    className={`${viewMode === 'list' ? 'h-full' : 'w-full h-52'} object-cover group-hover:scale-110 transition-transform duration-500`}
                  />
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-soil-dark/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  {/* Quick Actions */}
                  <div className="absolute top-3 right-3 flex flex-col gap-2 transform translate-x-12 group-hover:translate-x-0 transition-transform duration-300">
                    <button className="p-2 bg-white rounded-full shadow-lg hover:bg-terracotta/10 hover:text-terracotta transition-colors">
                      <Heart size={18} />
                    </button>
                  </div>

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-col gap-2">
                    {product.isOrganic && (
                      <span className="inline-flex items-center gap-1 bg-leaf-green text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
                        <Sprout size={14} />
                        Organic
                      </span>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className={`p-5 ${viewMode === 'list' ? 'flex-1 flex flex-col justify-center' : ''}`}>
                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} className={i < 4 ? 'text-harvest-gold fill-harvest-gold' : 'text-earth-brown/20'} />
                    ))}
                    <span className="text-xs text-earth-brown/60 ml-1">(4.0)</span>
                  </div>

                  <h3 className="text-lg font-bold text-soil-dark mb-1 group-hover:text-harvest-gold transition-colors line-clamp-1 font-display">
                    {product.name}
                  </h3>

                  <p className="text-earth-brown/70 text-sm mb-3 line-clamp-2">
                    {product.description}
                  </p>

                  <div className="flex items-center gap-2 text-earth-brown/60 text-sm mb-4">
                    <MapPin size={14} className="text-harvest-gold" />
                    <span className="line-clamp-1">{product.location}</span>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-harvest-gold/10">
                    <div>
                      <span className="text-2xl font-bold bg-gradient-to-r from-harvest-gold to-sunset-orange bg-clip-text text-transparent">
                        ₹{product.price}
                      </span>
                      <span className="text-earth-brown/60 text-sm">/{product.unit}</span>
                    </div>
                    <span className="text-sm font-medium px-3 py-1 bg-harvest-gold/10 text-harvest-gold-dark rounded-full border border-harvest-gold/20">
                      {product.quantity} {product.unit}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;
