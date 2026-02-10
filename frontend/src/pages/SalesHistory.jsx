import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IndianRupee, Package, TrendingUp, Calendar } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const SalesHistory = () => {
  const [orders, setOrders] = useState([]);
  const [salesData, setSalesData] = useState([]);
  const [stats, setStats] = useState({
    totalSales: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    topProduct: '',
  });
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('30days');

  useEffect(() => {
    fetchSalesHistory();
  }, [period]);

  const fetchSalesHistory = async () => {
    try {
      const [ordersRes, chartRes] = await Promise.all([
        axios.get('/api/orders/my-orders'),
        axios.get('/api/analytics/sales-chart', { params: { period } }),
      ]);

      const completedOrders = ordersRes.data.orders.filter(
        (o) => ['delivered', 'shipped'].includes(o.status)
      );

      setOrders(completedOrders);
      setSalesData(chartRes.data.chartData || []);

      // Calculate stats
      const totalRevenue = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0);
      const avgOrderValue = completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0;

      setStats({
        totalSales: completedOrders.length,
        totalRevenue,
        averageOrderValue: avgOrderValue,
        topProduct: 'Mixed Vegetables', // This can be calculated from orders
      });
    } catch (error) {
      console.error('Error fetching sales history:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Sales History</h1>
          
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="input-field w-auto"
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
          </select>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Sales</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalSales}</p>
              </div>
              <Package className="text-primary-600" size={40} />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900">₹{stats.totalRevenue.toFixed(2)}</p>
              </div>
              <IndianRupee className="text-green-600" size={40} />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Order Value</p>
                <p className="text-3xl font-bold text-gray-900">₹{stats.averageOrderValue.toFixed(2)}</p>
              </div>
              <TrendingUp className="text-blue-600" size={40} />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Period</p>
                <p className="text-2xl font-bold text-gray-900">{period.replace('days', ' Days')}</p>
              </div>
              <Calendar className="text-purple-600" size={40} />
            </div>
          </div>
        </div>

        {/* Sales Chart */}
        {salesData.length > 0 && (
          <div className="card mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Sales Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="sales" stroke="#16a34a" strokeWidth={2} name="Sales (₹)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Orders List */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Completed Orders</h2>

          {orders.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No completed sales yet</p>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold text-lg">Order #{order._id.slice(-8)}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary-600">₹{order.totalAmount.toFixed(2)}</p>
                      <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div className="border-t pt-3">
                    <p className="text-sm text-gray-600 mb-2">Items:</p>
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span>{item.product?.name || 'Product'}</span>
                        <span>
                          {item.quantity} × ₹{item.price} = ₹{(item.quantity * item.price).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t mt-3 pt-3 text-sm text-gray-600">
                    <p><strong>Buyer:</strong> {order.buyer?.name}</p>
                    <p><strong>Payment:</strong> {order.paymentStatus}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SalesHistory;
