import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Upload, Download, Eye, CheckCircle, AlertTriangle } from 'lucide-react';
import NotificationBell from '../components/NotificationBell';
import { useApp } from '../context/AppContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function PurchaseOrders() {
  const location = useLocation();
  const { state, dispatch } = useApp();
  const [activeTab, setActiveTab] = useState('create');
  const [csvData, setCsvData] = useState([]);
  const [processedOrders, setProcessedOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [orderHistory, setOrderHistory] = useState([]); // dynamic order history

  /** CSV Upload Handler */
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'text/csv') {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const csv = event.target.result;
        const lines = csv.split('\n').filter(l => l.trim());
        const headers = lines[0].split(',').map(h => h.trim());
        const data = lines.slice(1).map(line => {
          const values = line.split(',').map(v => v.trim());
          const row = headers.reduce((obj, header, index) => {
            obj[header] = values[index] || '';
            return obj;
          }, {});
          row.requested_qty = parseInt(row.quantity) || 0;
          return row;
        }).filter(row => row.partId);
        setCsvData(data);
        await processOrders(data);
      };
      reader.readAsText(file);
    }
  };

  /** Call Backend Analyze API */
  const processOrders = async (data) => {
    try {
      setLoading(true);
      const payload = data.map(item => ({
        part_no: item.partId,
        part_name: item.partName,
        quantity: parseInt(item.quantity) || 0
      }));
      const res = await axios.post(`${API_URL}/purchase-orders/analyze`, payload);
      setProcessedOrders(res.data);
    } catch (err) {
      console.error('Analyze API Error:', err);
      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: { message: 'Failed to analyze orders', type: 'error' }
      });
    } finally {
      setLoading(false);
    }
  };

  /** Confirm Order API */
  const createPurchaseOrder = async () => {
    try {
      setLoading(true);

      // ✅ Only keep AVAILABLE parts (ignore shortfall / unavailable)
      const lines = processedOrders
        .filter(order => order.status === "Available") // ✅ filter here
        .map(order => {
          const bestDealer = order.best_dealer;
          const requestedQty = order.requested_qty || order.quantity || 0;
          const availableQty = bestDealer?.available_qty || 0;

          if (!bestDealer || availableQty <= 0) return null;

          return {
            part_no: order.part_no || order.partId,
            part_name: order.part_name || order.partName,
            dealer_id: bestDealer.dealer_id,
            dealer_name: bestDealer.dealer_name,
            quantity: Math.min(requestedQty, availableQty),
            price: bestDealer.price || 0,
            tat_days: bestDealer.tat_days || 0
          };
        })
        .filter(line => line !== null);

      if (lines.length === 0) {
        dispatch({
          type: 'ADD_NOTIFICATION',
          payload: { message: 'No available parts to create purchase order', type: 'error' }
        });
        return;
      }

      const payload = {
        user_id: state.currentUser?.id || 1,
        lines
      };

      const res = await axios.post(`${API_URL}/purchase-orders/confirm`, payload);

      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: { message: `Order #${res.data.order_id} created successfully`, type: 'success' }
      });

      // Update order history dynamically
      setOrderHistory(prev => [
        ...prev,
        {
          order_id: res.data.order_id,
          date: new Date().toLocaleDateString(),
          status: res.data.status,
          lines: res.data.lines.map(line => ({
            part_no: line.part_no,
            part_name: line.part_name,
            dealer_name: line.dealer_name || line.dealer_id,
            quantity: line.quantity,
            price: line.price
          }))
        }
      ]);

      setCsvData([]);
      setProcessedOrders([]);
    } catch (err) {
      console.error('Confirm Order Error:', err.response?.data || err.message);
      dispatch({
        type: 'ADD_NOTIFICATION',
        payload: { message: 'Failed to create purchase order', type: 'error' }
      });
    } finally {
      setLoading(false);
    }
  };

  /** CSV Template Download */
  const downloadTemplate = () => {
    const csvContent = "partId,partName,quantity\nP001,Brake Pad Set - Honda City,50\nP002,Air Filter - Maruti Swift,100";
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'purchase_order_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  /** Status Badge */
  const getStatusBadge = (requestedQty, availableQty) => {
    if (requestedQty <= availableQty) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          <CheckCircle className="h-4 w-4 mr-1" /> Available
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <AlertTriangle className="h-4 w-4 mr-1" /> Not Available
        </span>
      );
    }
  };

  /** Sidebar Component */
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
          <h2 className="text-lg font-semibold text-gray-900">{state.currentDealer?.name}</h2>
          <p className="text-sm text-gray-600">Dealer Portal</p>
        </div>
        <nav className="mt-8">
          {menuItems.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={index}
                to={item.path}
                className={`flex items-center px-6 py-3 text-sm font-medium transition-colors ${isActive ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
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

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1">
        {/* Header */}
        <div className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Purchase Orders</h1>
                <p className="text-gray-600">Create and manage purchase orders from other dealers</p>
              </div>
              <NotificationBell />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="border-b">
              <nav className="flex">
                <button
                  onClick={() => setActiveTab('create')}
                  className={`px-6 py-4 font-medium text-sm border-b-2 ${activeTab === 'create' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                >
                  <Upload className="h-4 w-4 inline mr-2" /> Create Order
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={`px-6 py-4 font-medium text-sm border-b-2 ${activeTab === 'history' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                >
                  <Eye className="h-4 w-4 inline mr-2" /> Order History
                </button>
              </nav>
            </div>

            <div className="p-8">
              {activeTab === 'create' && (
                <>
                  {/* CSV Upload and Table */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">Upload Requirements (CSV)</h3>
                      <button onClick={downloadTemplate} className="flex items-center space-x-2 text-blue-600 hover:text-blue-700">
                        <Download className="h-4 w-4" /> <span>Download Template</span>
                      </button>
                    </div>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">Upload CSV with part requirements</p>
                      <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" id="csvUpload" />
                      <label htmlFor="csvUpload" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium cursor-pointer">Choose File</label>
                    </div>
                  </div>

                  {processedOrders.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-900">Order Analysis ({processedOrders.length} parts)</h3>
                        <button disabled={loading} onClick={createPurchaseOrder} className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium">
                          {loading ? 'Processing...' : 'Create Purchase Orders'}
                        </button>
                      </div>

                      <div className="bg-white border rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Part Details</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Requested Qty</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Best Dealer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Available Qty</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Next Best</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {processedOrders.map((order, index) => {
                                const bestDealerQty = order.best_dealer?.available_qty || 0;
                                const requestedQty = order.requested_qty || order.quantity || 0;
                                const rowClass = requestedQty > bestDealerQty ? 'bg-gray-100 text-gray-400' : 'hover:bg-gray-50';

                                return (
                                  <tr key={index} className={rowClass}>
                                    <td className="px-6 py-4 text-sm">{order.part_name || order.partId}</td>
                                    <td className="px-6 py-4 text-sm">{requestedQty}</td>
                                    <td className="px-6 py-4 text-sm">{order.best_dealer?.dealer_name || '-'}</td>
                                    <td className="px-6 py-4 text-sm">{bestDealerQty}</td>
                                    <td className="px-6 py-4 text-sm">{order.next_best_dealer?.dealer_name || '-'} {order.next_best_dealer?.available_qty ? `(${order.next_best_dealer.available_qty})` : ''}</td>
                                    <td className="px-6 py-4">{getStatusBadge(requestedQty, bestDealerQty)}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {activeTab === 'history' && (
                <>
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">Order History ({orderHistory.length})</h3>
                  </div>
                  <div className="bg-white border rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Parts</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dealer</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {orderHistory.map((order, index) => (
                            order.lines.map((line, idx) => (
                              <tr key={`${index}-${idx}`} className="hover:bg-gray-50">
                                <td className="px-6 py-4 text-sm text-gray-900">{order.order_id}</td>
                                <td className="px-6 py-4 text-sm text-gray-900">{order.date}</td>
                                <td className="px-6 py-4 text-sm text-gray-900">{line.part_name || line.part_no}</td>
                                <td className="px-6 py-4 text-sm text-gray-900">{line.quantity}</td>
                                <td className="px-6 py-4 text-sm text-gray-900">{line.dealer_name}</td>
                                <td className="px-6 py-4 text-sm text-gray-900">{order.status}</td>
                              </tr>
                            ))
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
