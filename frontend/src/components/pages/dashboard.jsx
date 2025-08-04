import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChartLine,
  faShoppingCart,
  faBoxes,
  faUsers,
  faCalendarDay,
  faCalendarWeek,
  faRupeeSign
} from '@fortawesome/free-solid-svg-icons';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const DashboardMain = () => {
  const [inventoryData, setInventoryData] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [summaryData, setSummaryData] = useState({
    today: { total_sales: 0, order_count: 0, average_order_value: 0 },
    weekly: { total_sales: 0, order_count: 0, average_order_value: 0 },
    monthly: { total_sales: 0, order_count: 0, average_order_value: 0 },
    top_products: []
  });
  const [salesChartData, setSalesChartData] = useState([]);

  // Fetch all dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        
        const token = localStorage.getItem('shopToken');
        if (!token) {
          throw new Error('No authentication token found');
        }

        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        // Fetch data in parallel
        const [productsRes, ordersRes, summaryRes] = await Promise.all([
          axios.get('http://localhost:5000/api/products'),
          axios.get('http://localhost:5000/api/orders?limit=5'),
          axios.get('http://localhost:5000/api/sales/summary')
        ]);

        // Process products data
        setInventoryData(productsRes.data.map(product => ({
          id: product.id,
          name: product.name,
          stock: product.stock,
          threshold: Math.ceil(product.stock * 0.2)
        })));

        // Process orders data
        setRecentOrders(ordersRes.data.map(order => ({
          id: order.id,
          order_number: order.order_number,
          total: order.total,
          status: order.status || 'completed',
          created_at: order.created_at
        })));

        // Process summary data
        if (summaryRes.data) {
          setSummaryData({
            today: summaryRes.data.today || { total_sales: 0, order_count: 0 },
            weekly: summaryRes.data.weekly || { total_sales: 0, order_count: 0 },
            monthly: summaryRes.data.monthly || { total_sales: 0, order_count: 0 },
            top_products: summaryRes.data.top_products || []
          });

          // Prepare chart data
          setSalesChartData([
            { name: 'Today', sales: summaryRes.data.today.total_sales },
            { name: 'This Week', sales: summaryRes.data.weekly.total_sales },
            { name: 'This Month', sales: summaryRes.data.monthly.total_sales }
          ]);
        }

        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Calculate metrics
  const totalSales = summaryData.monthly.total_sales;
  const todaySales = summaryData.today.total_sales;
  const weeklySales = summaryData.weekly.total_sales;
  const orderCount = summaryData.today.order_count;
  const lowStockItems = inventoryData.filter(item => item.stock < 4).length;

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount).replace('₹', 'Rs.');
  };

  // Format date
  const formatDate = (dateString) => {
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-IN', options);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString('en-IN', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Today's Sales */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                  <FontAwesomeIcon icon={faCalendarDay} className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-gray-500 text-sm font-medium">Today's Sales</h3>
                  <p className="text-2xl font-bold mt-1">{formatCurrency(todaySales)}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {summaryData.today.order_count} orders
                  </p>
                </div>
              </div>
            </div>

            {/* Weekly Sales */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
                  <FontAwesomeIcon icon={faCalendarWeek} className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-gray-500 text-sm font-medium">Weekly Sales</h3>
                  <p className="text-2xl font-bold mt-1">{formatCurrency(weeklySales)}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {summaryData.weekly.order_count} orders
                  </p>
                </div>
              </div>
            </div>

            {/* Monthly Sales */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                  <FontAwesomeIcon icon={faChartLine} className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-gray-500 text-sm font-medium">Monthly Sales</h3>
                  <p className="text-2xl font-bold mt-1">{formatCurrency(totalSales)}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {summaryData.monthly.order_count} orders
                  </p>
                </div>
              </div>
            </div>

            {/* Low Stock Items */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-yellow-100 text-yellow-600 mr-4">
                  <FontAwesomeIcon icon={faBoxes} className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-gray-500 text-sm font-medium">Low Stock Items</h3>
                  <p className="text-2xl font-bold mt-1">{lowStockItems}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {inventoryData.length} total products
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Charts and Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Sales Chart */}
            <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Sales Overview</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value) => [`Rs.${value}`, 'Sales']}
                      labelFormatter={(label) => `${label}`}
                    />
                    <Legend />
                    <Bar dataKey="sales" fill="#4f46e5" name="Total Sales" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Products */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-4 border-b">
                <h2 className="text-lg font-semibold text-gray-800">Top Selling Products</h2>
              </div>
              <div className="divide-y divide-gray-200">
                {summaryData.top_products.length > 0 ? (
                  summaryData.top_products.map((product, index) => (
                    <div key={index} className="p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium text-gray-900">{product.name}</p>
                          <p className="text-sm text-gray-500">
                            Sold: {product.total_quantity}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">
                            {formatCurrency(product.total_sales)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-gray-500">
                    No top products data
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
            <div className="p-4 border-b flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">Recent Orders</h2>
              <Link
                to="/orders"
                className="text-blue-600 hover:text-blue-800 font-medium text-sm"
              >
                View all orders →
              </Link>
            </div>
            <div className="divide-y divide-gray-200">
              {recentOrders.length > 0 ? (
                recentOrders.map((order) => (
                  <div key={order.id} className="p-4 hover:bg-gray-50">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-gray-900">#{order.order_number}</p>
                        <p className="text-sm text-gray-500">
                          {formatDate(order.created_at)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(order.total)}</p>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            order.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : order.status === 'cancelled'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-gray-500">
                  No recent orders
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardMain;