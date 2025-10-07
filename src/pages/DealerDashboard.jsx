import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  BarChart3, 
  Package, 
  Upload, 
  ShoppingCart, 
  TrendingUp,
  Users,
  DollarSign,
  AlertCircle
} from 'lucide-react';
import NotificationBell from '../components/NotificationBell';
import { useApp } from '../context/AppContext';

export default function DealerDashboard() {
  const location = useLocation();
  const { state } = useApp();

  // Mock dashboard data
  const dashboardStats = {
    totalSales: 324500,
    totalOrders: 156,
    activeListings: 89,
    pendingTrades: 5
  };

  const recentTrades = [
    { id: 'T001', buyer: 'SpeedyParts', amount: 45000, status: 'Completed', date: '2024-01-15' },
    { id: 'T002', buyer: 'FilterMax', amount: 32000, status: 'Pending', date: '2024-01-16' },
    { id: 'T003', buyer: 'CarCare Hub', amount: 67000, status: 'In Progress', date: '2024-01-17' },
  ];

  const lowStockItems = [
    { partId: 'P001', name: 'Brake Pad Set - Honda City', stock: 15, minStock: 50 },
    { partId: 'P003', name: 'Headlight Assembly - Hyundai i20', stock: 8, minStock: 20 },
    { partId: 'P005', name: 'Battery - Mahindra XUV300', stock: 12, minStock: 30 },
  ];

  const Sidebar = () => {
    const menuItems = [
      { icon: BarChart3, label: 'Dashboard', path: '/dealer/dashboard' },
      { icon: Package, label: 'My Products', path: '/dealer/products' },
      { icon: Upload, label: 'Upload Products', path: '/dealer/upload' },
      { icon: ShoppingCart, label: 'Purchase Orders', path: '/dealer/purchase-orders' },
      { icon: TrendingUp, label: 'Sales Orders', path: '/dealer/sales-orders' },
      { icon: Upload, label: 'Stock Replenish', path: '/dealer/stock-replenish' },
    ];

    return (
      <div className="w-64 bg-white shadow-lg min-h-screen">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            {state.currentDealer?.name}
          </h2>
          <p className="text-sm text-gray-600">Dealer Portal</p>
        </div>
        
        <nav className="mt-8">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={index}
                to={item.path}
                className={`flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className="h-5 w-5 mr-3" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1">
        {/* Header */}
        <div className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600">Welcome back! Here's what's happening with your business.</p>
              </div>
              <NotificationBell />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Sales</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ₹{dashboardStats.totalSales.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ShoppingCart className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Orders</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalOrders}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Package className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Listings</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.activeListings}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending Trades</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.pendingTrades}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Trades */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Recent Trades</h3>
                <Link 
                  to="/dealer/sales-orders" 
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  View All
                </Link>
              </div>
              
              <div className="space-y-4">
                {recentTrades.map((trade) => (
                  <div key={trade.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{trade.buyer}</p>
                      <p className="text-sm text-gray-600">{trade.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">₹{trade.amount.toLocaleString()}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        trade.status === 'Completed' ? 'bg-green-100 text-green-800' :
                        trade.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {trade.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Low Stock Alert */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Low Stock Alerts</h3>
                <Link 
                  to="/dealer/stock-replenish" 
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Replenish Stock
                </Link>
              </div>
              
              <div className="space-y-4">
                {lowStockItems.map((item) => (
                  <div key={item.partId} className="flex items-center p-4 border border-orange-200 rounded-lg bg-orange-50">
                    <AlertCircle className="h-5 w-5 text-orange-600 flex-shrink-0" />
                    <div className="ml-3 flex-1">
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-sm text-orange-700">
                        Stock: {item.stock} (Min: {item.minStock})
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-md p-6 mt-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Link
                to="/dealer/upload"
                className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-center"
              >
                <Upload className="h-8 w-8 text-gray-600 mx-auto mb-2" />
                <p className="font-medium text-gray-900">Upload New Products</p>
                <p className="text-sm text-gray-600">Add products to your catalog</p>
              </Link>

              <Link
                to="/dealer/purchase-orders"
                className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-center"
              >
                <ShoppingCart className="h-8 w-8 text-gray-600 mx-auto mb-2" />
                <p className="font-medium text-gray-900">Create Purchase Order</p>
                <p className="text-sm text-gray-600">Order stock from other dealers</p>
              </Link>

              <Link
                to="/dealer/stock-replenish"
                className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-center"
              >
                <Package className="h-8 w-8 text-gray-600 mx-auto mb-2" />
                <p className="font-medium text-gray-900">Replenish Stock</p>
                <p className="text-sm text-gray-600">Update your inventory</p>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}