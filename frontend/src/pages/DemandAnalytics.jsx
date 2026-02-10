import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, TrendingUp, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const DemandAnalytics = () => {
  const [heatmapData, setHeatmapData] = useState([]);
  const [highDemandCrops, setHighDemandCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    crop: '',
    state: '',
  });

  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    try {
      const [heatmap, highDemand] = await Promise.all([
        axios.get('/api/demand/heatmap', { params: filters }),
        axios.get('/api/demand/high-demand', { params: filters }),
      ]);

      setHeatmapData(heatmap.data.heatmapData);
      setHighDemandCrops(highDemand.data.crops);
    } catch (error) {
      console.error('Error fetching demand data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDemandColor = (score) => {
    if (score >= 80) return 'bg-red-500';
    if (score >= 60) return 'bg-orange-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-green-500';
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
        <h1 className="text-3xl font-bold text-gray-900 mb-8">District-Wise Demand Analytics</h1>

        {/* Filters */}
        <div className="card mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Crop Category
              </label>
              <select
                value={filters.crop}
                onChange={(e) => setFilters({ ...filters, crop: e.target.value })}
                className="input-field"
              >
                <option value="">All Crops</option>
                <option value="vegetables">Vegetables</option>
                <option value="fruits">Fruits</option>
                <option value="grains">Grains</option>
                <option value="dairy">Dairy</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                State
              </label>
              <input
                type="text"
                value={filters.state}
                onChange={(e) => setFilters({ ...filters, state: e.target.value })}
                placeholder="Enter state name"
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* High Demand Crops */}
        <div className="card mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="mr-2 text-primary-600" size={24} />
            High Demand Crops Right Now
          </h2>
          
          {highDemandCrops.length === 0 ? (
            <p className="text-gray-600">No high-demand crops found for selected filters</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {highDemandCrops.map((crop, index) => (
                <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg capitalize">{crop.crop}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      crop.demandScore >= 85 ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'
                    }`}>
                      {crop.demandScore}% Demand
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600 space-y-1">
                    <p className="flex items-center">
                      <MapPin size={14} className="mr-1" />
                      {crop.district}, {crop.state}
                    </p>
                    <p className="font-semibold text-primary-600">
                      ₹{crop.averagePrice} avg. price
                    </p>
                    <p className="text-xs">{crop.totalOrders} orders in last month</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Demand Heatmap */}
        <div className="card mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">District Demand Heatmap</h2>
          
          {heatmapData.length === 0 ? (
            <p className="text-gray-600">No data available for selected filters</p>
          ) : (
            <>
              <div className="mb-6">
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={heatmapData.slice(0, 10)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="district" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="demandScore" fill="#16a34a" name="Demand Score" />
                    <Bar dataKey="averagePrice" fill="#3b82f6" name="Avg Price (₹)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {heatmapData.map((data, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${getDemandColor(data.demandScore)}`}></div>
                      <div>
                        <p className="font-medium">{data.district}, {data.state}</p>
                        <p className="text-sm text-gray-600">
                          {data.totalOrders} orders
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="font-semibold text-primary-600">₹{data.averagePrice}</p>
                      <p className="text-sm text-gray-600">{data.demandScore}% demand</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Legend */}
        <div className="card">
          <h3 className="font-semibold mb-3">Demand Score Legend</h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-sm">Very High (80-100%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-orange-500 rounded"></div>
              <span className="text-sm">High (60-79%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <span className="text-sm">Medium (40-59%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm">Low (0-39%)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DemandAnalytics;
