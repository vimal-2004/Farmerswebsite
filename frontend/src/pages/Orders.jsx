import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Package, Clock, Truck, CheckCircle, XCircle, ShoppingBag, MapPin, User, Calendar, ArrowRight, Filter, Search, MoreVertical, Eye, Download } from 'lucide-react';

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/orders/my-orders');
      setOrders(response.data.orders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`/api/orders/${orderId}/status`, { status: newStatus });
      fetchOrders();
    } catch (error) {
      alert('Failed to update order status');
    }
  };

  const cancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    try {
      await axios.put(`/api/orders/${orderId}/cancel`);
      fetchOrders();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to cancel order');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="text-yellow-600" size={20} />;
      case 'confirmed':
        return <CheckCircle className="text-blue-600" size={20} />;
      case 'shipped':
        return <Truck className="text-purple-600" size={20} />;
      case 'delivered':
        return <CheckCircle className="text-green-600" size={20} />;
      case 'cancelled':
        return <XCircle className="text-red-600" size={20} />;
      default:
        return <Package className="text-gray-600" size={20} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'shipped':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusProgress = (status) => {
    switch (status) {
      case 'pending': return 25;
      case 'confirmed': return 50;
      case 'shipped': return 75;
      case 'delivered': return 100;
      default: return 0;
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesFilter = filter === 'all' || order.status === filter;
    const matchesSearch = order._id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const statusCounts = {
    all: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    confirmed: orders.filter(o => o.status === 'confirmed').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-gradient-to-br from-gray-50 to-green-50">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-primary-200 rounded-full animate-spin border-t-primary-600"></div>
          <ShoppingBag className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-primary-600" size={32} />
        </div>
        <p className="mt-4 text-gray-600 animate-pulse">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-green-50">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-primary-600 via-primary-500 to-green-500 overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-5 left-10 w-32 h-32 bg-white/20 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-5 right-20 w-40 h-40 bg-yellow-300/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-fade-in">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              {user.role === 'farmer' ? '📦 Incoming Orders' : '🛒 My Orders'}
            </h1>
            <p className="text-white/90">
              {user.role === 'farmer' 
                ? 'Manage and track orders from your customers' 
                : 'Track and manage your purchase history'}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 -mt-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {[
            { key: 'all', label: 'All Orders', icon: Package, color: 'gray' },
            { key: 'pending', label: 'Pending', icon: Clock, color: 'yellow' },
            { key: 'confirmed', label: 'Confirmed', icon: CheckCircle, color: 'blue' },
            { key: 'shipped', label: 'Shipped', icon: Truck, color: 'purple' },
            { key: 'delivered', label: 'Delivered', icon: CheckCircle, color: 'green' },
            { key: 'cancelled', label: 'Cancelled', icon: XCircle, color: 'red' },
          ].map((stat, index) => (
            <button
              key={stat.key}
              onClick={() => setFilter(stat.key)}
              className={`p-4 rounded-2xl border-2 transition-all duration-300 animate-fade-in-up ${
                filter === stat.key
                  ? `bg-${stat.color}-50 border-${stat.color}-300 shadow-lg`
                  : 'bg-white border-transparent hover:border-gray-200 shadow-md'
              }`}
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <stat.icon className={`text-${stat.color}-500 mb-2`} size={24} />
              <p className="text-2xl font-bold text-gray-900">{statusCounts[stat.key]}</p>
              <p className="text-xs text-gray-500">{stat.label}</p>
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl shadow-md p-4 mb-8 animate-fade-in">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by order ID..."
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 border-0 focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-md p-12 text-center animate-fade-in">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="text-gray-400" size={40} />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders found</h3>
            <p className="text-gray-600">
              {filter !== 'all' ? 'No orders match the selected filter' : 'You don\'t have any orders yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order, index) => (
              <div 
                key={order._id} 
                className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-500 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Order Header */}
                <div className="bg-gradient-to-r from-gray-50 to-white p-6 border-b border-gray-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-primary-100 rounded-xl">
                        <Package className="text-primary-600" size={24} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          Order #{order._id.slice(-8).toUpperCase()}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Calendar size={14} />
                          <span>{new Date(order.createdAt).toLocaleDateString('en-US', { 
                            weekday: 'short', 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric' 
                          })}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {getStatusIcon(order.status)}
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(order.status)}`}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {order.status !== 'cancelled' && (
                    <div className="mt-6">
                      <div className="flex justify-between text-xs text-gray-500 mb-2">
                        <span>Pending</span>
                        <span>Confirmed</span>
                        <span>Shipped</span>
                        <span>Delivered</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-primary-500 to-green-500 rounded-full transition-all duration-500"
                          style={{ width: `${getStatusProgress(order.status)}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Order Items */}
                <div className="p-6">
                  <div className="space-y-4">
                    {order.items.map((item, itemIndex) => (
                      <div key={itemIndex} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                        {item.product && (
                          <>
                            <img
                              src={item.product.images?.[0] || '/placeholder.jpg'}
                              alt={item.product.name}
                              className="w-20 h-20 object-cover rounded-xl shadow-md"
                            />
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900">{item.product.name}</p>
                              <p className="text-sm text-gray-500">
                                {item.quantity} {item.product.unit} × ₹{item.price}
                              </p>
                            </div>
                            <p className="text-lg font-bold text-primary-600">
                              ₹{(item.quantity * item.price).toFixed(2)}
                            </p>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Info */}
                <div className="px-6 pb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <User className="text-blue-600" size={18} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 text-sm">
                          {user.role === 'farmer' ? 'Buyer' : 'Farmer'} Info
                        </h4>
                        <p className="text-gray-600">
                          {user.role === 'farmer' ? order.buyer?.name : order.farmer?.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {user.role === 'farmer' ? order.buyer?.email : order.farmer?.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <MapPin className="text-green-600" size={18} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 text-sm">Shipping Address</h4>
                        <p className="text-gray-600">
                          {order.shippingAddress?.street}, {order.shippingAddress?.city}
                        </p>
                        <p className="text-sm text-gray-500">
                          {order.shippingAddress?.state} {order.shippingAddress?.zipCode}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Order Footer */}
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-t border-gray-100">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Total Amount</p>
                      <p className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-green-500 bg-clip-text text-transparent">
                        ₹{order.totalAmount.toFixed(2)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      {user.role === 'farmer' && order.status === 'pending' && (
                        <button
                          onClick={() => updateOrderStatus(order._id, 'confirmed')}
                          className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center gap-2 shadow-lg shadow-blue-500/30"
                        >
                          <CheckCircle size={18} />
                          Confirm Order
                        </button>
                      )}
                      
                      {user.role === 'farmer' && order.status === 'confirmed' && (
                        <button
                          onClick={() => updateOrderStatus(order._id, 'shipped')}
                          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-purple-700 transition-all duration-300 flex items-center gap-2 shadow-lg shadow-purple-500/30"
                        >
                          <Truck size={18} />
                          Mark as Shipped
                        </button>
                      )}
                      
                      {user.role === 'farmer' && order.status === 'shipped' && (
                        <button
                          onClick={() => updateOrderStatus(order._id, 'delivered')}
                          className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 flex items-center gap-2 shadow-lg shadow-green-500/30"
                        >
                          <CheckCircle size={18} />
                          Mark as Delivered
                        </button>
                      )}
                      
                      {user.role === 'buyer' && (order.status === 'pending' || order.status === 'confirmed') && (
                        <button
                          onClick={() => cancelOrder(order._id)}
                          className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold hover:from-red-600 hover:to-red-700 transition-all duration-300 flex items-center gap-2 shadow-lg shadow-red-500/30"
                        >
                          <XCircle size={18} />
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
