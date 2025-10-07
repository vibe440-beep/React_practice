import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Upload, Plus, FileText, Download } from 'lucide-react';
import NotificationBell from '../components/NotificationBell';
import { useApp } from '../context/AppContext';

export default function MasterPartsUpload() {
  const location = useLocation();
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState('manual');
  const [csvData, setCsvData] = useState([]);
  const [manualForm, setManualForm] = useState({
    name: '',
    category: 'Engine',
    partId: '',
    compatibleCars: '',
    price: '',
    quantity: '',
    description: ''
  });

  const categories = ['Engine', 'Brakes', 'Lighting', 'Suspension', 'Electrical'];

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'text/csv') {
      const reader = new FileReader();
      reader.onload = (event) => {
        const csv = event.target.result;
        const lines = csv.split('\n');
        const headers = lines[0].split(',');
        const data = lines.slice(1).map(line => {
          const values = line.split(',');
          return headers.reduce((obj, header, index) => {
            obj[header.trim()] = values[index]?.trim() || '';
            return obj;
          }, {});
        }).filter(row => row.partId);
        setCsvData(data);
      };
      reader.readAsText(file);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    console.log('Master Parts Manual form data:', manualForm);
    setManualForm({
      name: '',
      category: 'Engine',
      partId: '',
      compatibleCars: '',
      price: '',
      quantity: '',
      description: ''
    });
    alert('Master part added successfully!');
  };

  const handleCsvUpload = () => {
    console.log('Master Parts CSV data to upload:', csvData);
    alert(`${csvData.length} master parts uploaded successfully!`);
    setCsvData([]);
  };

  const downloadTemplate = () => {
    const csvContent = "partId,name,category,price,quantity,compatibleCars,description\nP006,Sample Part,Engine,1500,100,Honda City 2020,Sample description";
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'master_parts_upload_template.csv';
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
      { icon: 'FileText', label: 'Master Parts Upload', path: '/admin/master-parts-upload' },
    ];

    return (
      <div className="w-64 bg-white shadow-lg min-h-screen">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Admin Portal
          </h2>
          <p className="text-sm text-gray-600">Master Data Management</p>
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
                <span className="mr-3">{item.icon === 'FileText' ? <FileText className="inline h-4 w-4" /> : '📊'}</span>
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
                <h1 className="text-2xl font-bold text-gray-900">Master Parts Upload</h1>
                <p className="text-gray-600">Upload or add master parts to the catalogue</p>
              </div>
              <NotificationBell />
            </div>
          </div>
        </div>
        {/* Main Content */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Tabs */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="border-b">
              <nav className="flex">
                <button
                  onClick={() => setActiveTab('manual')}
                  className={`px-6 py-4 font-medium text-sm border-b-2 transition-colors ${
                    activeTab === 'manual'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Plus className="h-4 w-4 inline mr-2" />
                  Manual Upload
                </button>
                <button
                  onClick={() => setActiveTab('bulk')}
                  className={`px-6 py-4 font-medium text-sm border-b-2 transition-colors ${
                    activeTab === 'bulk'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Upload className="h-4 w-4 inline mr-2" />
                  Bulk Upload (CSV)
                </button>
              </nav>
            </div>
            <div className="p-8">
              {activeTab === 'manual' ? (
                <form onSubmit={handleManualSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Part Name
                      </label>
                      <input
                        type="text"
                        required
                        value={manualForm.name}
                        onChange={(e) => setManualForm({...manualForm, name: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., Brake Pad Set - Honda City"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Part ID
                      </label>
                      <input
                        type="text"
                        required
                        value={manualForm.partId}
                        onChange={(e) => setManualForm({...manualForm, partId: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., P001"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category
                      </label>
                      <select
                        value={manualForm.category}
                        onChange={(e) => setManualForm({...manualForm, category: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Price (₹)
                      </label>
                      <input
                        type="number"
                        required
                        value={manualForm.price}
                        onChange={(e) => setManualForm({...manualForm, price: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="3100"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Quantity
                      </label>
                      <input
                        type="number"
                        required
                        value={manualForm.quantity}
                        onChange={(e) => setManualForm({...manualForm, quantity: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="100"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Compatible Cars
                      </label>
                      <input
                        type="text"
                        required
                        value={manualForm.compatibleCars}
                        onChange={(e) => setManualForm({...manualForm, compatibleCars: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Honda City 2019, Honda City 2020"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      rows={4}
                      value={manualForm.description}
                      onChange={(e) => setManualForm({...manualForm, description: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Product description, features, benefits..."
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                    >
                      Add Master Part
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Upload Master Parts CSV File</h3>
                      <button
                        onClick={downloadTemplate}
                        className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download Template</span>
                      </button>
                    </div>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">
                        Drop your CSV file here or click to browse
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
                  </div>
                  {csvData.length > 0 && (
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">
                        Preview ({csvData.length} master parts)
                      </h4>
                      <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left py-2">Part ID</th>
                              <th className="text-left py-2">Name</th>
                              <th className="text-left py-2">Category</th>
                              <th className="text-left py-2">Price</th>
                              <th className="text-left py-2">Quantity</th>
                            </tr>
                          </thead>
                          <tbody>
                            {csvData.slice(0, 5).map((row, index) => (
                              <tr key={index} className="border-b">
                                <td className="py-2">{row.partId}</td>
                                <td className="py-2">{row.name}</td>
                                <td className="py-2">{row.category}</td>
                                <td className="py-2">₹{row.price}</td>
                                <td className="py-2">{row.quantity}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {csvData.length > 5 && (
                          <p className="text-gray-500 text-center mt-2">
                            ... and {csvData.length - 5} more master parts
                          </p>
                        )}
                      </div>
                      <div className="flex justify-end mt-6">
                        <button
                          onClick={handleCsvUpload}
                          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                        >
                          Upload {csvData.length} Master Parts
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="bg-blue-50 rounded-lg p-4">
                    <h4 className="font-medium text-blue-900 mb-2">CSV Format Requirements:</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Required columns: partId, name, category, price, quantity</li>
                      <li>• Optional columns: compatibleCars, description</li>
                      <li>• Use comma separation</li>
                      <li>• First row should contain column headers</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
