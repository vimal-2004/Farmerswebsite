import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Package, ShoppingCart, IndianRupee, TrendingUp, Eye, ArrowUpRight, ArrowDownRight, Activity, Clock, CheckCircle, AlertCircle, Wheat, Sun } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

// Stat Card Component - Harvest Gold Theme
const StatCard = ({ title, value, icon: Icon, color, trend, trendValue, delay = 0, t }) => {
  const colorClasses = {
    primary: 'from-harvest-gold to-sunset-orange',
    green: 'from-leaf-green to-leaf-green-light',
    blue: 'from-earth-brown to-soil-dark',
    purple: 'from-terracotta to-sunset-orange',
    yellow: 'from-harvest-gold-light to-harvest-gold',
    orange: 'from-sunset-orange to-terracotta',
  };

  const bgClasses = {
    primary: 'bg-harvest-gold/10',
    green: 'bg-leaf-green/10',
    blue: 'bg-earth-brown/10',
    purple: 'bg-terracotta/10',
    yellow: 'bg-harvest-gold/10',
    orange: 'bg-sunset-orange/10',
  };

  const iconClasses = {
    primary: 'text-harvest-gold',
    green: 'text-leaf-green',
    blue: 'text-earth-brown',
    purple: 'text-terracotta',
    yellow: 'text-harvest-gold-dark',
    orange: 'text-sunset-orange',
  };

  return (
    <div 
      className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1 active:scale-[0.99] animate-fade-in-up border border-harvest-gold/10"
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-earth-brown/70 mb-1">{title}</p>
          <p className="text-3xl font-bold text-soil-dark font-display">{value}</p>
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${trend === 'up' ? 'text-leaf-green' : 'text-terracotta'}`}>
              {trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              <span className="font-medium">{trendValue}</span>
              <span className="text-earth-brown/50 ml-1">{t('vsLastMonth')}</span>
            </div>
          )}
        </div>
        <div className={`${bgClasses[color]} p-4 rounded-2xl border border-harvest-gold/10`}>
          <Icon className={iconClasses[color]} size={28} />
        </div>
      </div>
      <div className={`mt-4 h-1 rounded-full bg-gradient-to-r ${colorClasses[color]} opacity-60`}></div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get('/api/analytics/dashboard');
      setAnalytics(response.data.analytics);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-gradient-to-br from-wheat-cream via-white to-harvest-gold/10">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-harvest-gold/30 rounded-full animate-spin border-t-harvest-gold"></div>
          <Wheat className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-harvest-gold animate-pulse" size={32} />
        </div>
        <p className="mt-4 text-earth-brown/70 animate-pulse">{t('loadingDashboard')}</p>
      </div>
    );
  }

  // Sample chart data
  const revenueData = [
    { name: 'Jan', revenue: 4000, orders: 24 },
    { name: 'Feb', revenue: 3000, orders: 18 },
    { name: 'Mar', revenue: 5000, orders: 32 },
    { name: 'Apr', revenue: 4500, orders: 28 },
    { name: 'May', revenue: 6000, orders: 40 },
    { name: 'Jun', revenue: 5500, orders: 35 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-wheat-cream via-white to-harvest-gold/5">
      {/* Header Section - Harvest Gold Theme */}
      <div className="relative bg-gradient-to-r from-earth-brown via-soil-dark to-earth-brown overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-5 left-10 w-32 h-32 bg-harvest-gold/30 rounded-full blur-3xl animate-float animate-pulse-slow"></div>
          <div className="absolute bottom-5 right-20 w-40 h-40 bg-sunset-orange/20 rounded-full blur-3xl animate-float animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
        </div>
        
        {/* Decorative Wheat */}
        <div className="absolute top-4 right-8 opacity-10">
          <Wheat className="h-32 w-32 text-harvest-gold" />
        </div>
        <div className="absolute bottom-4 left-8 opacity-10">
          <Sun className="h-24 w-24 text-sunset-orange" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between animate-fade-in">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-harvest-gold/20 backdrop-blur-sm rounded-xl border border-harvest-gold/30 animate-bounce-in">
                  <Wheat className="text-harvest-gold" size={24} />
                </div>
                <span className="text-wheat-cream/80 text-sm font-medium">{t('welcomeBack')}</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-wheat-cream font-display">
                {t('hello')}, {user.name}! 👋
              </h1>
              <p className="text-wheat-cream/80 mt-2">
                {user.role === 'farmer' ? t('farmActivityOverview') : t('buyingActivityOverview')}
              </p>
            </div>
            <div className="mt-6 md:mt-0">
              <div className="bg-harvest-gold/10 backdrop-blur-sm rounded-2xl p-4 border border-harvest-gold/30 animate-scale-in transition-all duration-300 hover:bg-harvest-gold/20">
                <p className="text-wheat-cream/70 text-sm">{t('todaysDate')}</p>
                <p className="text-wheat-cream text-xl font-semibold">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 -mt-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {user.role === 'farmer' ? (
            <>
              <StatCard
                title={t('totalProducts')}
                value={analytics.totalProducts}
                icon={Package}
                color="primary"
                trend="up"
                trendValue="+12%"
                delay={0}
                t={t}
              />
              <StatCard
                title={t('activeListings')}
                value={analytics.activeProducts}
                icon={TrendingUp}
                color="green"
                trend="up"
                trendValue="+8%"
                delay={0.1}
                t={t}
              />
              <StatCard
                title={t('totalRevenue')}
                value={`₹${analytics.totalRevenue.toFixed(2)}`}
                icon={IndianRupee}
                color="blue"
                trend="up"
                trendValue="+23%"
                delay={0.2}
                t={t}
              />
              <StatCard
                title={t('totalOrders')}
                value={analytics.totalOrders}
                icon={ShoppingCart}
                color="purple"
                trend="up"
                trendValue="+15%"
                delay={0.3}
                t={t}
              />
            </>
          ) : (
            <>
              <StatCard
                title={t('totalOrders')}
                value={analytics.totalOrders}
                icon={ShoppingCart}
                color="primary"
                trend="up"
                trendValue="+10%"
                delay={0}
                t={t}
              />
              <StatCard
                title={t('pendingOrders')}
                value={analytics.pendingOrders}
                icon={Clock}
                color="yellow"
                delay={0.1}
                t={t}
              />
              <StatCard
                title={t('completedOrders')}
                value={analytics.completedOrders}
                icon={CheckCircle}
                color="green"
                trend="up"
                trendValue="+18%"
                delay={0.2}
                t={t}
              />
              <StatCard
                title={t('totalSpent')}
                value={`₹${analytics.totalSpent.toFixed(2)}`}
                icon={IndianRupee}
                color="blue"
                delay={0.3}
                t={t}
              />
            </>
          )}
        </div>

        {/* Charts Section - Harvest Gold Theme */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Chart */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-harvest-gold/10 animate-slide-in-left hover:shadow-xl transition-all duration-300" style={{ animationDelay: '0.35s' }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-soil-dark font-display">{t('revenueOverview')}</h3>
                <p className="text-sm text-earth-brown/60">{t('monthlyRevenueTrends')}</p>
              </div>
              <select className="px-3 py-2 bg-harvest-gold/10 rounded-xl text-sm font-medium focus:ring-2 focus:ring-harvest-gold/30 border border-harvest-gold/20 text-earth-brown transition-all duration-200 hover:bg-harvest-gold/20">
                <option>{t('last6Months')}</option>
                <option>{t('lastYear')}</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4A7C59" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4A7C59" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#5C4033" strokeOpacity={0.1} />
                <XAxis dataKey="name" stroke="#5C4033" strokeOpacity={0.5} fontSize={12} />
                <YAxis stroke="#5C4033" strokeOpacity={0.5} fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#FDF6E3', 
                    borderRadius: '12px', 
                    border: '1px solid rgba(212, 168, 75, 0.2)',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                  }} 
                />
                <Area type="monotone" dataKey="revenue" stroke="#4A7C59" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Orders Chart */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-harvest-gold/10 animate-slide-in-right hover:shadow-xl transition-all duration-300" style={{ animationDelay: '0.45s' }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-soil-dark font-display">{t('ordersAnalytics')}</h3>
                <p className="text-sm text-earth-brown/60">{t('monthlyOrderVolume')}</p>
              </div>
              <select className="px-3 py-2 bg-harvest-gold/10 rounded-xl text-sm font-medium focus:ring-2 focus:ring-harvest-gold/30 border border-harvest-gold/20 text-earth-brown transition-all duration-200 hover:bg-harvest-gold/20">
                <option>{t('last6Months')}</option>
                <option>{t('lastYear')}</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#5C4033" strokeOpacity={0.1} />
                <XAxis dataKey="name" stroke="#5C4033" strokeOpacity={0.5} fontSize={12} />
                <YAxis stroke="#5C4033" strokeOpacity={0.5} fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#FDF6E3', 
                    borderRadius: '12px', 
                    border: '1px solid rgba(212, 168, 75, 0.2)',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                  }} 
                />
                <Bar dataKey="orders" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D4A84B" />
                    <stop offset="100%" stopColor="#E8985E" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Stats */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-harvest-gold/10 animate-fade-in-up hover:shadow-xl transition-all duration-300" style={{ animationDelay: '0.6s' }}>
            <h3 className="text-lg font-bold text-soil-dark font-display mb-6">{t('quickStats')}</h3>
            <div className="space-y-4">
              {user.role === 'farmer' ? (
                <>
                  <div className="flex justify-between items-center p-3 bg-leaf-green/5 rounded-xl hover:bg-leaf-green/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm border border-leaf-green/10 animate-fade-in-up" style={{ animationDelay: '0.7s' }}>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-leaf-green/20 rounded-lg">
                        <CheckCircle className="text-leaf-green" size={18} />
                      </div>
                      <span className="text-earth-brown font-medium">{t('soldProducts')}</span>
                    </div>
                    <span className="font-bold text-soil-dark">{analytics.soldProducts}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-harvest-gold/5 rounded-xl hover:bg-harvest-gold/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm border border-harvest-gold/10 animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-harvest-gold/20 rounded-lg">
                        <Clock className="text-harvest-gold-dark" size={18} />
                      </div>
                      <span className="text-earth-brown font-medium">{t('pendingOrders')}</span>
                    </div>
                    <span className="font-bold text-soil-dark">{analytics.pendingOrders}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-earth-brown/5 rounded-xl hover:bg-earth-brown/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm border border-earth-brown/10 animate-fade-in-up" style={{ animationDelay: '0.9s' }}>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-earth-brown/20 rounded-lg">
                        <IndianRupee className="text-earth-brown" size={18} />
                      </div>
                      <span className="text-earth-brown font-medium">{t('averagePrice')}</span>
                    </div>
                    <span className="font-bold text-soil-dark">₹{analytics.averagePrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-sunset-orange/5 rounded-xl hover:bg-sunset-orange/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm border border-sunset-orange/10 animate-fade-in-up" style={{ animationDelay: '1.0s' }}>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-sunset-orange/20 rounded-lg">
                        <Eye className="text-sunset-orange" size={18} />
                      </div>
                      <span className="text-earth-brown font-medium">{t('totalViews')}</span>
                    </div>
                    <span className="font-bold text-soil-dark">{analytics.totalViews}</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between items-center p-3 bg-terracotta/5 rounded-xl hover:bg-terracotta/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm border border-terracotta/10 animate-fade-in-up" style={{ animationDelay: '0.7s' }}>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-terracotta/20 rounded-lg">
                        <AlertCircle className="text-terracotta" size={18} />
                      </div>
                      <span className="text-earth-brown font-medium">{t('cancelledOrders')}</span>
                    </div>
                    <span className="font-bold text-soil-dark">{analytics.cancelledOrders}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-earth-brown/5 rounded-xl hover:bg-earth-brown/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm border border-earth-brown/10 animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-earth-brown/20 rounded-lg">
                        <IndianRupee className="text-earth-brown" size={18} />
                      </div>
                      <span className="text-earth-brown font-medium">{t('averageOrderValue')}</span>
                    </div>
                    <span className="font-bold text-soil-dark">₹{analytics.averageOrderValue.toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-2 bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-harvest-gold/10 animate-fade-in-up hover:shadow-xl transition-all duration-300" style={{ animationDelay: '0.7s' }}>
            <h3 className="text-lg font-bold text-soil-dark font-display mb-6">{t('recentActivity')}</h3>
            <div className="space-y-4">
              {[1, 2, 3, 4].map((_, index) => (
                <div 
                  key={index} 
                  className={`flex items-center gap-4 p-4 rounded-xl hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 animate-fade-in-up border ${
                    index % 2 === 0 
                      ? 'bg-leaf-green/5 border-leaf-green/10 hover:bg-leaf-green/10' 
                      : 'bg-harvest-gold/5 border-harvest-gold/10 hover:bg-harvest-gold/10'
                  }`}
                  style={{ animationDelay: `${0.8 + (index * 0.1)}s` }}
                >
                  <div className={`p-3 rounded-xl ${index % 2 === 0 ? 'bg-leaf-green/20' : 'bg-harvest-gold/20'}`}>
                    {index % 2 === 0 ? (
                      <ShoppingCart className="text-leaf-green" size={20} />
                    ) : (
                      <Package className="text-harvest-gold-dark" size={20} />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-soil-dark">
                      {index % 2 === 0 ? t('newOrderReceived') : t('productListedSuccessfully')}
                    </p>
                    <p className="text-sm text-earth-brown/60">
                      {index % 2 === 0 ? 'Order #12345 - Fresh Tomatoes' : 'Organic Rice - 50kg'}
                    </p>
                  </div>
                  <span className="text-sm text-earth-brown/50">{index + 1}h ago</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
