import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { MapPin, Phone, Mail, ShoppingCart, TrendingUp, Leaf, Star, Heart, Share2, Shield, Truck, ArrowLeft, Minus, Plus, Package, CheckCircle, Clock, MessageCircle, ChevronRight, Sparkles } from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [selectedImage, setSelectedImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`/api/products/${id}`);
      setProduct(response.data.product);
    } catch (error) {
      console.error('Error fetching product:', error);
      setMessage({ type: 'error', text: 'Failed to load product' });
    } finally {
      setLoading(false);
    }
  };

  const handleOrder = async () => {
    if (!user) {
      setMessage({ type: 'error', text: 'Please login to place an order' });
      return;
    }

    if (user.role !== 'buyer') {
      setMessage({ type: 'error', text: 'Only buyers can place orders' });
      return;
    }

    try {
      await axios.post('/api/orders', {
        items: [{
          product: product._id,
          quantity: quantity,
        }],
        shippingAddress: user.address || {},
        paymentMethod: 'cash',
      });

      setMessage({ type: 'success', text: 'Order placed successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to place order' });
    }
  };

  const increaseQuantity = () => {
    if (quantity < product.quantity) {
      setQuantity(q => q + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(q => q - 1);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-gradient-to-br from-gray-50 to-green-50">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-primary-200 rounded-full animate-spin border-t-primary-600"></div>
          <Package className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-primary-600" size={32} />
        </div>
        <p className="mt-4 text-gray-600 animate-pulse">Loading product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-green-50">
        <div className="text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Package className="text-gray-400" size={40} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Product not found</h2>
          <p className="text-gray-600 mb-6">The product you're looking for doesn't exist or has been removed.</p>
          <Link to="/marketplace" className="btn-primary inline-flex items-center gap-2">
            <ArrowLeft size={20} />
            Back to Marketplace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-green-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 text-sm">
            <Link to="/marketplace" className="text-gray-500 hover:text-primary-600 transition-colors">
              Marketplace
            </Link>
            <ChevronRight size={16} className="text-gray-400" />
            <span className="text-gray-500 capitalize">{product.category}</span>
            <ChevronRight size={16} className="text-gray-400" />
            <span className="text-gray-900 font-medium">{product.name}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Messages */}
        {message.text && (
          <div className={`mb-6 px-6 py-4 rounded-2xl flex items-center gap-3 animate-fade-in ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-700 border border-green-200' 
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.type === 'success' ? <CheckCircle size={20} /> : <Package size={20} />}
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Product Images */}
          <div className="animate-fade-in">
            <div className="bg-white rounded-3xl shadow-lg overflow-hidden border border-gray-100">
              {/* Main Image */}
              <div className="relative aspect-square">
                <img
                  src={product.images[selectedImage] || '/placeholder.jpg'}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                
                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {product.isOrganic && (
                    <span className="inline-flex items-center gap-1.5 bg-green-500 text-white text-sm font-semibold px-4 py-2 rounded-full shadow-lg">
                      <Leaf size={16} />
                      Organic
                    </span>
                  )}
                  {product.status === 'available' && (
                    <span className="inline-flex items-center gap-1.5 bg-blue-500 text-white text-sm font-semibold px-4 py-2 rounded-full shadow-lg">
                      <CheckCircle size={16} />
                      In Stock
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <button 
                    onClick={() => setIsWishlisted(!isWishlisted)}
                    className={`p-3 rounded-full shadow-lg transition-all duration-300 ${
                      isWishlisted ? 'bg-red-500 text-white' : 'bg-white text-gray-600 hover:bg-red-50 hover:text-red-500'
                    }`}
                  >
                    <Heart size={20} fill={isWishlisted ? 'currentColor' : 'none'} />
                  </button>
                  <button className="p-3 bg-white rounded-full shadow-lg text-gray-600 hover:bg-primary-50 hover:text-primary-600 transition-all duration-300">
                    <Share2 size={20} />
                  </button>
                </div>
              </div>

              {/* Thumbnail Gallery */}
              {product.images.length > 1 && (
                <div className="p-4 border-t border-gray-100">
                  <div className="flex gap-3 overflow-x-auto pb-2">
                    {product.images.map((img, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all duration-300 ${
                          selectedImage === index 
                            ? 'border-primary-500 shadow-lg scale-105' 
                            : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="bg-white rounded-3xl shadow-lg p-8 border border-gray-100">
              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={18} className={i < 4 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                  ))}
                </div>
                <span className="text-sm text-gray-600">(4.0 rating • 24 reviews)</span>
              </div>

              <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
              
              <div className="flex items-center gap-2 text-gray-600 mb-6">
                <MapPin size={18} className="text-primary-500" />
                <span>{product.location}</span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-green-500 bg-clip-text text-transparent">
                  ₹{product.price}
                </span>
                <span className="text-xl text-gray-500">/ {product.unit}</span>
              </div>

              <p className="text-gray-700 leading-relaxed mb-6">{product.description}</p>

              {/* Product Details */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Category</p>
                  <p className="font-semibold text-gray-900 capitalize">{product.category}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500 mb-1">Available Stock</p>
                  <p className="font-semibold text-gray-900">{product.quantity} {product.unit}</p>
                </div>
              </div>

              {/* AI Insights */}
              {product.aiSuggestedPrice && (
                <div className="relative bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 rounded-2xl p-6 mb-6 overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200/30 rounded-full blur-2xl"></div>
                  <div className="relative">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Sparkles className="text-blue-600" size={20} />
                      </div>
                      <span className="font-bold text-blue-900">AI Price Insight</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-blue-700 mb-1">Market Suggested Price</p>
                        <p className="text-2xl font-bold text-blue-900">₹{product.aiSuggestedPrice}/{product.unit}</p>
                      </div>
                      {product.demandScore && (
                        <div>
                          <p className="text-sm text-blue-700 mb-1">Demand Score</p>
                          <div className="flex items-center gap-2">
                            <p className="text-2xl font-bold text-blue-900">{product.demandScore}</p>
                            <span className="text-blue-700">/100</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Order Section */}
              {user && user.role === 'buyer' && product.status === 'available' && (
                <div className="border-t border-gray-100 pt-6">
                  {/* Quantity Selector */}
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-medium text-gray-700">Quantity:</span>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={decreaseQuantity}
                        className="p-2 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
                        disabled={quantity <= 1}
                      >
                        <Minus size={20} />
                      </button>
                      <span className="text-2xl font-bold w-12 text-center">{quantity}</span>
                      <button
                        onClick={increaseQuantity}
                        className="p-2 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
                        disabled={quantity >= product.quantity}
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="flex items-center justify-between mb-6 p-4 bg-primary-50 rounded-xl">
                    <span className="text-lg font-medium text-primary-900">Total Amount:</span>
                    <span className="text-3xl font-bold text-primary-600">
                      ₹{(product.price * quantity).toFixed(2)}
                    </span>
                  </div>

                  {/* Order Button */}
                  <button 
                    onClick={handleOrder} 
                    className="w-full bg-gradient-to-r from-primary-600 to-green-500 text-white py-4 px-6 rounded-xl font-semibold hover:from-primary-700 hover:to-green-600 transition-all duration-300 flex items-center justify-center gap-3 shadow-lg shadow-primary-500/30 group"
                  >
                    <ShoppingCart size={22} />
                    Place Order Now
                    <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              )}

              {/* Features */}
              <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100">
                <div className="text-center">
                  <div className="p-3 bg-green-50 rounded-xl inline-flex mb-2">
                    <Shield className="text-green-600" size={24} />
                  </div>
                  <p className="text-xs text-gray-600">Quality Assured</p>
                </div>
                <div className="text-center">
                  <div className="p-3 bg-blue-50 rounded-xl inline-flex mb-2">
                    <Truck className="text-blue-600" size={24} />
                  </div>
                  <p className="text-xs text-gray-600">Fast Delivery</p>
                </div>
                <div className="text-center">
                  <div className="p-3 bg-purple-50 rounded-xl inline-flex mb-2">
                    <MessageCircle className="text-purple-600" size={24} />
                  </div>
                  <p className="text-xs text-gray-600">24/7 Support</p>
                </div>
              </div>
            </div>

            {/* Farmer Info Card */}
            <div className="bg-white rounded-3xl shadow-lg p-6 mt-6 border border-gray-100 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <Leaf className="text-primary-600" size={18} />
                </div>
                Farmer Information
              </h3>
              
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-green-500 rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
                  {product.farmer.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900 text-lg">{product.farmer.name}</p>
                  {product.farmer.farmDetails && (
                    <p className="text-primary-600 font-medium">{product.farmer.farmDetails.farmName}</p>
                  )}
                  
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Mail size={16} className="text-gray-400" />
                      <span className="text-sm">{product.farmer.email}</span>
                    </div>
                    {product.farmer.phone && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Phone size={16} className="text-gray-400" />
                        <span className="text-sm">{product.farmer.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <button className="w-full mt-4 py-3 border-2 border-primary-500 text-primary-600 rounded-xl font-semibold hover:bg-primary-50 transition-colors flex items-center justify-center gap-2">
                <MessageCircle size={18} />
                Contact Farmer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
