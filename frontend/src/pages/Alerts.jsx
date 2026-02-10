import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bell, AlertCircle, TrendingUp, Package, Check } from 'lucide-react';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchAlerts();
  }, [filter]);

  const fetchAlerts = async () => {
    try {
      const params = {};
      if (filter !== 'all') params.isRead = filter === 'read';

      const response = await axios.get('/api/alerts', { params });
      setAlerts(response.data.alerts);
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(`/api/alerts/${id}/read`);
      fetchAlerts();
    } catch (error) {
      console.error('Error marking alert as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put('/api/alerts/read-all');
      fetchAlerts();
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'high_demand':
        return <TrendingUp className="text-green-600" size={24} />;
      case 'price_increase':
        return <TrendingUp className="text-blue-600" size={24} />;
      case 'price_decrease':
        return <TrendingUp className="text-red-600" size={24} />;
      case 'new_order':
        return <Package className="text-purple-600" size={24} />;
      case 'low_stock':
        return <AlertCircle className="text-orange-600" size={24} />;
      default:
        return <Bell className="text-gray-600" size={24} />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'border-l-4 border-red-500';
      case 'medium':
        return 'border-l-4 border-yellow-500';
      default:
        return 'border-l-4 border-gray-300';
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Alerts & Notifications</h1>
            {unreadCount > 0 && (
              <p className="text-gray-600 mt-2">You have {unreadCount} unread alerts</p>
            )}
          </div>
          
          {unreadCount > 0 && (
            <button onClick={markAllAsRead} className="btn-secondary flex items-center">
              <Check size={20} className="mr-2" />
              Mark All Read
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="card mb-6">
          <div className="flex gap-2 overflow-x-auto">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg whitespace-nowrap ${
                filter === 'all'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Alerts
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-4 py-2 rounded-lg whitespace-nowrap ${
                filter === 'unread'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Unread ({unreadCount})
            </button>
            <button
              onClick={() => setFilter('read')}
              className={`px-4 py-2 rounded-lg whitespace-nowrap ${
                filter === 'read'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Read
            </button>
          </div>
        </div>

        {/* Alerts List */}
        {alerts.length === 0 ? (
          <div className="card text-center py-12">
            <Bell size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg">No alerts to display</p>
          </div>
        ) : (
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div
                key={alert._id}
                className={`card ${getPriorityColor(alert.priority)} ${
                  !alert.isRead ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex gap-4">
                  <div className="flex-shrink-0 mt-1">
                    {getAlertIcon(alert.type)}
                  </div>

                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-lg">{alert.title}</h3>
                      {!alert.isRead && (
                        <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded-full">
                          New
                        </span>
                      )}
                    </div>

                    <p className="text-gray-700 mb-3">{alert.message}</p>

                    {alert.data && (
                      <div className="bg-gray-100 rounded p-3 mb-3 text-sm">
                        {alert.data.demandScore && (
                          <p>Demand Score: <span className="font-semibold">{alert.data.demandScore}%</span></p>
                        )}
                        {alert.data.averagePrice && (
                          <p>Average Price: <span className="font-semibold">₹{alert.data.averagePrice}</span></p>
                        )}
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        {new Date(alert.createdAt).toLocaleString()}
                      </span>

                      {!alert.isRead && (
                        <button
                          onClick={() => markAsRead(alert._id)}
                          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                        >
                          Mark as read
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

export default Alerts;
