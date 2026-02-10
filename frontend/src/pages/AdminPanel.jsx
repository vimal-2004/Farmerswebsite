import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  Package, 
  ShoppingCart, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Search, 
  Shield, 
  TrendingUp, 
  AlertTriangle,
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color, trend, delay }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  return (
    <div 
      className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 animate-fade-in-up"
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
          <Icon size={24} />
        </div>
        {trend && (
          <span className="flex items-center text-sm font-medium text-green-600 bg-green-50 px-2 py-1 rounded-lg">
            <TrendingUp size={14} className="mr-1" />
            {trend}
          </span>
        )}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
      </div>
    </div>
  );
};

const AdminPanel = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState({ role: '', verificationStatus: '' });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, [filter]);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/admin/users', { params: filter }),
      ]);

      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const verifyUser = async (userId, status) => {
    try {
      await axios.put(`/api/admin/users/${userId}/verify`, { status });
      fetchData();
    } catch (error) {
      alert('Failed to verify user');
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      await axios.delete(`/api/admin/users/${userId}`);
      fetchData();
    } catch (error) {
      alert('Failed to delete user');
    }
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-white via-white to-primary-50 border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center gap-3 animate-fade-in-down">
              <div className="p-2 bg-primary-100 rounded-xl">
                <Shield className="text-primary-700" size={22} />
              </div>
              <div>
                <div className="h-6 w-40 bg-gray-200 rounded-lg animate-pulse" />
                <div className="h-4 w-72 bg-gray-100 rounded-lg animate-pulse mt-2" />
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 animate-fade-in-up" style={{ animationDelay: `${0.05 * i}s` }}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="h-4 w-24 bg-gray-100 rounded animate-pulse" />
                    <div className="h-8 w-16 bg-gray-200 rounded-lg animate-pulse mt-3" />
                  </div>
                  <div className="h-12 w-12 bg-gray-100 rounded-2xl animate-pulse" />
                </div>
                <div className="mt-4 h-1 bg-gray-100 rounded-full" />
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
            <div className="p-6 border-b border-gray-100">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="h-5 w-40 bg-gray-200 rounded animate-pulse" />
                <div className="flex flex-col md:flex-row gap-3">
                  <div className="h-10 w-64 bg-gray-100 rounded-xl animate-pulse" />
                  <div className="h-10 w-40 bg-gray-100 rounded-xl animate-pulse" />
                  <div className="h-10 w-40 bg-gray-100 rounded-xl animate-pulse" />
                </div>
              </div>
            </div>

            <div className="p-6 space-y-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 bg-gray-50 rounded-xl border border-gray-100 animate-pulse" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-white via-white to-primary-50 border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 animate-fade-in-down">
                <span className="p-2 bg-primary-100 rounded-xl">
                  <Shield className="text-primary-700" size={22} />
                </span>
                Admin Dashboard
              </h1>
              <p className="text-gray-500 mt-1">Manage users, verify farmers, and monitor platform activity</p>
            </div>
            <div className="hidden md:flex items-center gap-3" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            title="Total Users" 
            value={stats.users.total} 
            icon={Users} 
            color="blue" 
            trend="+12%"
            delay={0.1}
          />
          <StatCard 
            title="Farmers" 
            value={stats.users.farmers} 
            icon={Users} 
            color="green" 
            trend="+5%"
            delay={0.2}
          />
          <StatCard 
            title="Total Products" 
            value={stats.products.total} 
            icon={Package} 
            color="orange" 
            trend="+8%"
            delay={0.3}
          />
          <StatCard 
            title="Total Orders" 
            value={stats.orders.total} 
            icon={ShoppingCart} 
            color="purple" 
            trend="+15%"
            delay={0.4}
          />
        </div>

        {/* Pending Verifications Alert */}
        {stats.users.pendingVerifications > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-8 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
            <div className="flex items-start gap-4">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <AlertTriangle className="text-yellow-600" size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-yellow-900">Action Required</h3>
                <p className="text-yellow-700 mt-1">
                  There are <span className="font-bold">{stats.users.pendingVerifications}</span> new farmers waiting for verification. 
                  Please review their documents and approve their accounts.
                </p>
              </div>
              <button 
                onClick={() => setFilter({ ...filter, verificationStatus: 'pending' })}
                className="ml-auto text-sm font-medium text-yellow-700 hover:text-yellow-800 underline"
              >
                View Pending
              </button>
            </div>
          </div>
        )}

        {/* User Management Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
          <div className="p-6 border-b border-gray-100">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-gray-900">User Management</h2>
              
              <div className="flex flex-col md:flex-row gap-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none w-full md:w-64 transition-all duration-200 hover:border-gray-300"
                  />
                </div>

                {/* Filters */}
                <div className="flex gap-2">
                  <select
                    value={filter.role}
                    onChange={(e) => setFilter({ ...filter, role: e.target.value })}
                    className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none bg-white text-sm transition-all duration-200 hover:border-gray-300"
                  >
                    <option value="">All Roles</option>
                    <option value="farmer">Farmers</option>
                    <option value="buyer">Buyers</option>
                  </select>

                  <select
                    value={filter.verificationStatus}
                    onChange={(e) => setFilter({ ...filter, verificationStatus: e.target.value })}
                    className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none bg-white text-sm transition-all duration-200 hover:border-gray-300"
                  >
                    <option value="">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User Details</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined Date</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="max-w-sm mx-auto">
                        <div className="w-12 h-12 mx-auto rounded-2xl bg-gray-100 flex items-center justify-center">
                          <Users className="text-gray-400" size={22} />
                        </div>
                        <p className="mt-4 font-semibold text-gray-900">No users found</p>
                        <p className="mt-1 text-sm text-gray-500">Try adjusting your search or filters.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user, index) => (
                    <tr 
                      key={user._id} 
                      className="hover:bg-gray-50 transition-colors duration-150 animate-fade-in-up"
                      style={{ animationDelay: `${0.05 + (index * 0.03)}s` }}
                    >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-lg">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                        ${user.role === 'farmer' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                        ${user.verificationStatus === 'approved' ? 'bg-green-100 text-green-800' : 
                          user.verificationStatus === 'rejected' ? 'bg-red-100 text-red-800' : 
                          'bg-yellow-100 text-yellow-800'}`}>
                        {user.verificationStatus === 'approved' && <CheckCircle size={12} className="mr-1" />}
                        {user.verificationStatus === 'rejected' && <XCircle size={12} className="mr-1" />}
                        {user.verificationStatus === 'pending' && <Clock size={12} className="mr-1" />}
                        {user.verificationStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        {user.verificationStatus === 'pending' && (
                          <>
                            <button
                              onClick={() => verifyUser(user._id, 'approved')}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
                              title="Approve"
                              type="button"
                            >
                              <CheckCircle size={18} />
                            </button>
                            <button
                              onClick={() => verifyUser(user._id, 'rejected')}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
                              title="Reject"
                              type="button"
                            >
                              <XCircle size={18} />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => deleteUser(user._id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95"
                          title="Delete User"
                          type="button"
                        >
                          <XCircle size={18} />
                        </button>
                      </div>
                    </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination (Visual only for now) */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <span className="text-sm text-gray-500">Showing {filteredUsers.length} users</span>
            <div className="flex gap-2">
              <button type="button" className="px-3 py-1 border border-gray-300 rounded-lg text-sm disabled:opacity-50" disabled>Previous</button>
              <button type="button" className="px-3 py-1 border border-gray-300 rounded-lg text-sm disabled:opacity-50" disabled>Next</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
