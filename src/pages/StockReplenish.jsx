import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Upload, Download, Package, TrendingUp, AlertCircle } from 'lucide-react';
import NotificationBell from '../components/NotificationBell';
import { useApp } from '../context/AppContext';

export default function StockReplenish() {
  const location = useLocation();
  const { state, dispatch } = useApp();
  const [csvData, setCsvData] = useState([]);
  const [replenishmentHistory, setReplenishmentHistory] = useState([
    {
      id: 'R001',
      date: '2024-01-15',
      partsCount: 25,
      totalValue: 450000,
      status: 'Completed'
    },
    {
      id: 'R002',
      date: '2024-01-10',
      partsCount: 18,
      totalValue: 320000,
      status: 'Completed'
    }
  ]);

  // Mock current stock levels
  const currentStock = [
    { partId: 'P001', name: 'Brake Pad Set - Honda City', currentStock: 15, minStock: 50, maxStock: 200, suggestedOrder: 185 },
    { partId: 'P002', name: 'Air Filter - Maruti Swift', currentStock: 45, minStock: 30, maxStock: 150, suggestedOrder: 105 },
    { partId: 'P003', name: 'Headlight Assembly - Hyundai i20', currentStock: 8, minStock: 20, maxStock: 80, suggestedOrder: 72 },
    { partId: 'P004', name: 'Shock Absorber - Tata Nexon', currentStock: 25, minStock: 40, maxStock: 120, suggestedOrder: 95 },
    { partId: 'P005', name: 'Battery - Mahindra XUV300', currentStock: 12, minStock: 30, maxStock: 100, suggestedOrder: 88 },
  ];

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'text/csv') {
      const reader = new FileReader();
      reader.onload = (event) => {
        const csv = event.target.result;
        const lines = csv.split('\n');
        const headers = lines[0].split(',').map(h => h.trim());
        const data = lines.slice(1).map(line => {
          const values = line.split(',').map(v => v.trim());
          return headers.reduce((obj, header, index) => {
            obj[header] = values[index] || '';
            return obj;
          }, {});
        }).filter(row => row.partId);
        
        setCsvData(data);
      };
      reader.readAsText(file);
    }
  };

  const handleReplenishment = () => {
    const totalParts = csvData.length;
    const totalValue = csvData.reduce((sum, item) => sum + (parseFloat(item.price) * parseInt(item.quantity) || 0), 0);
    
    const newEntry = {
      id: `R${(replenishmentHistory.length + 1).toString().padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      partsCount: totalParts,
      totalValue,
      status: 'Completed'
    };

    setReplenishmentHistory([newEntry, ...replenishmentHistory]);
    setCsvData([]);

    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: {
        message: `Stock replenished for ${totalParts} parts worth ₹${totalValue.toLocaleString()}`,
        type: 'success'
      }
    });

    alert(`Stock updated successfully! ${totalParts} parts replenished.`);
  };

  const downloadTemplate = () => {
    const csvContent = "partId,quantity,price\nP001,100,3100\nP002,150,800\nP003,25,8500";
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stock_replenish_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const generateSuggestedOrder = () => {
    const lowStockItems = currentStock.filter(item => item.currentStock < item.minStock);
    const csvContent = [
      'partId,partName,currentStock,suggestedQuantity,estimatedPrice',
      ...lowStockItems.map(item => 
        `${item.partId},${item.name},${item.currentStock},${item.suggestedOrder},${item.suggestedOrder * 100}`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'suggested_reorder_list.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const Sidebar = () => {
    const menuItems = [
      { icon: 'BarChart3', label: 'Dashboard', path: '/dealer/dashboard' },
      { icon: 'Package', label: 'My Products', path: '/dealer/products' },
      { icon: 'Upload', label: 'Upload Products', path: '/dealer/upload' },
      { icon: 'ShoppingCart', label: 'Purchase Orders', path: '/dealer/purchase-orders' },
      { icon: 'TrendingUp', label: 'Sales Orders', path: '/dealer/sales-orders' },
      { icon: 'Upload', label: 'Stock Replenish', path: '/dealer/stock-replenish' },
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
                <span className="mr-3">📊</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    );
  };

  const getStockStatus = (current, min) => {
    if (current < min) return { status: 'Low', color: 'text-red-600 bg-red-100' };
    if (current < min * 1.5) return { status: 'Medium', color: 'text-yellow-600 bg-yellow-100' };
    return { status: 'Good', color: 'text-green-600 bg-green-100' };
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
                <h1 className="text-2xl font-bold text-gray-900">Stock Replenishment</h1>
                <p className="text-gray-600">Manage inventory levels and restock products</p>
              </div>
              <NotificationBell />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Stock Levels Overview */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-xl shadow-md p-6 mb-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Current Stock Levels</h3>
                  <button
                    onClick={generateSuggestedOrder}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download Reorder List</span>
                  </button>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Product
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Current Stock
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Min Level
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Suggested Order
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {currentStock.map((item, index) => {
                        const stockStatus = getStockStatus(item.currentStock, item.minStock);
                        return (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-4 py-4">
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {item.name}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {item.partId}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-sm text-gray-900">
                              {item.currentStock}
                            </td>
                            <td className="px-4 py-4 text-sm text-gray-900">
                              {item.minStock}
                            </td>
                            <td className="px-4 py-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${stockStatus.color}`}>
                                {item.currentStock < item.minStock && <AlertCircle className="h-3 w-3 mr-1" />}
                                {stockStatus.status}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-sm font-medium text-blue-600">
                              {item.currentStock < item.minStock ? item.suggestedOrder : '-'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Upload Section */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Stock Replenishment</h3>
                  <button
                    onClick={downloadTemplate}
                    className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download Template</span>
                  </button>
                </div>
                
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-6">
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">
                    Upload CSV file with updated stock quantities
                  </p>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="csvUpload"
                  />
                  <label
                    htmlFor="csvUpload"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium cursor-pointer transition-colors"
                  >
                    Choose File
                  </label>
                </div>

                {csvData.length > 0 && (
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                      Preview ({csvData.length} parts)
                    </h4>
                    <div className="bg-gray-50 rounded-lg p-4 max-h-48 overflow-y-auto mb-6">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2">Part ID</th>
                            <th className="text-left py-2">Quantity</th>
                            <th className="text-left py-2">Price</th>
                            <th className="text-left py-2">Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {csvData.slice(0, 5).map((row, index) => (
                            <tr key={index} className="border-b">
                              <td className="py-2">{row.partId}</td>
                              <td className="py-2">{row.quantity}</td>
                              <td className="py-2">₹{row.price}</td>
                              <td className="py-2">₹{(parseFloat(row.price) * parseInt(row.quantity)).toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {csvData.length > 5 && (
                        <p className="text-gray-500 text-center mt-2">
                          ... and {csvData.length - 5} more parts
                        </p>
                      )}
                    </div>
                    
                    <div className="flex justify-between items-center bg-blue-50 rounded-lg p-4 mb-6">
                      <div>
                        <span className="text-sm font-medium text-blue-900">Total Value:</span>
                        <span className="text-xl font-bold text-blue-600 ml-2">
                          ₹{csvData.reduce((sum, item) => sum + (parseFloat(item.price) * parseInt(item.quantity) || 0), 0).toLocaleString()}
                        </span>
                      </div>
                      <button
                        onClick={handleReplenishment}
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                      >
                        Update Stock
                      </button>
                    </div>
                  </div>
                )}

                <div className="bg-yellow-50 rounded-lg p-4">
                  <h4 className="font-medium text-yellow-900 mb-2">CSV Format:</h4>
                  <ul className="text-sm text-yellow-800 space-y-1">
                    <li>• Required columns: partId, quantity, price</li>
                    <li>• Use comma separation</li>
                    <li>• First row should contain headers</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Sidebar - Statistics and History */}
            <div className="space-y-6">
              {/* Stock Statistics */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Stock Overview</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div className="flex items-center">
                      <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                      <span className="text-sm font-medium text-red-900">Low Stock</span>
                    </div>
                    <span className="text-lg font-bold text-red-600">
                      {currentStock.filter(item => item.currentStock < item.minStock).length}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                    <div className="flex items-center">
                      <Package className="h-5 w-5 text-yellow-600 mr-2" />
                      <span className="text-sm font-medium text-yellow-900">Total Products</span>
                    </div>
                    <span className="text-lg font-bold text-yellow-600">
                      {currentStock.length}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center">
                      <TrendingUp className="h-5 w-5 text-green-600 mr-2" />
                      <span className="text-sm font-medium text-green-900">Total Stock Value</span>
                    </div>
                    <span className="text-lg font-bold text-green-600">
                      ₹12.5L
                    </span>
                  </div>
                </div>
              </div>

              {/* Replenishment History */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Replenishments</h3>
                
                <div className="space-y-3">
                  {replenishmentHistory.map((entry) => (
                    <div key={entry.id} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-sm font-medium text-gray-900">{entry.id}</span>
                        <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">
                          {entry.status}
                        </span>
                      </div>
                      <div className="text-xs text-gray-600">
                        {new Date(entry.date).toLocaleDateString()}
                      </div>
                      <div className="text-sm text-gray-900 mt-1">
                        {entry.partsCount} parts • ₹{entry.totalValue.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}