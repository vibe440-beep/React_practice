import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Filter, Eye, Edit, CheckCircle, Clock, AlertTriangle, MessageCircle } from 'lucide-react';
import NotificationBell from '../components/NotificationBell';
import { useApp } from '../context/AppContext';
import tradesData from '../data/trades.json';

export default function SalesOrders() {
  const location = useLocation();
  const { state, dispatch } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [negotiationModal, setNegotiationModal] = useState(false);

  // Mock incoming orders (as if we're the seller)
  const incomingOrders = [
    {
      tradeId: 'T004',
      buyer: 'FilterMax',
      buyerId: 'D005',
      seller: state.currentDealer?.name,
      sellerId: state.currentDealer?.id,
      items: [
        { partId: 'P001', partName: 'Brake Pad Set - Honda City', requested: 25, confirmed: 25, unitPrice: 3100 }
      ],
      status: 'Pending',
      totalAmount: 77500,
      createdAt: '2024-01-17T10:30:00Z',
      updatedAt: '2024-01-17T10:30:00Z'
    },
    {
      tradeId: 'T005',
      buyer: 'SpeedyParts',
      buyerId: 'D002',
      seller: state.currentDealer?.name,
      sellerId: state.currentDealer?.id,
      items: [
        { partId: 'P002', partName: 'Air Filter - Maruti Swift', requested: 150, confirmed: 120, unitPrice: 800 }
      ],
      status: 'Negotiation',
      totalAmount: 96000,
      createdAt: '2024-01-16T14:20:00Z',
      updatedAt: '2024-01-16T16:45:00Z'
    }
  ];

  const allOrders = [...tradesData, ...incomingOrders].filter(trade => 
    trade.sellerId === state.currentDealer?.id || trade.seller === state.currentDealer?.name
  );

  const filteredOrders = allOrders.filter(order => {
    const matchesSearch = order.buyer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.tradeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || order.status.toLowerCase() === filterStatus.toLowerCase();
    
    return matchesSearch && matchesStatus;
  });

  const handleStatusUpdate = (tradeId, newStatus, updatedItems = null) => {
    console.log('Updating order status:', { tradeId, newStatus, updatedItems });
    
    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: {
        message: `Order ${tradeId} status updated to ${newStatus}`,
        type: 'success'
      }
    });

    alert(`Order ${tradeId} ${newStatus.toLowerCase()} successfully!`);
    setNegotiationModal(false);
    setSelectedOrder(null);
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

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'negotiation':
        return 'bg-blue-100 text-blue-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return <CheckCircle className="h-4 w-4" />;
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'negotiation':
        return <MessageCircle className="h-4 w-4" />;
      case 'rejected':
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const NegotiationModal = ({ order, onClose, onUpdate }) => {
    const [items, setItems] = useState(order.items.map(item => ({ ...item })));

    const updateItemQuantity = (index, newQuantity) => {
      const updatedItems = [...items];
      updatedItems[index].confirmed = Math.max(0, Math.min(newQuantity, updatedItems[index].requested));
      setItems(updatedItems);
    };

    const totalAmount = items.reduce((sum, item) => sum + (item.confirmed * item.unitPrice), 0);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Negotiate Order - {order.tradeId}
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Buyer: {order.buyer}</h4>
                <p className="text-sm text-gray-600">
                  Order Date: {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-3">Items</h4>
                <div className="space-y-3">
                  {items.map((item, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h5 className="font-medium text-gray-900">{item.partName}</h5>
                          <p className="text-sm text-gray-600">Part ID: {item.partId}</p>
                          <p className="text-sm text-gray-600">Unit Price: ₹{item.unitPrice.toLocaleString()}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Requested
                          </label>
                          <input
                            type="number"
                            value={item.requested}
                            disabled
                            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Available
                          </label>
                          <input
                            type="number"
                            value={item.confirmed}
                            onChange={(e) => updateItemQuantity(index, parseInt(e.target.value) || 0)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Amount
                          </label>
                          <input
                            type="text"
                            value={`₹${(item.confirmed * item.unitPrice).toLocaleString()}`}
                            disabled
                            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-900">Total Amount:</span>
                  <span className="text-xl font-bold text-blue-600">₹{totalAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => onUpdate(order.tradeId, 'Negotiation', items)}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Send Counter Offer
              </button>
              <button
                onClick={() => onUpdate(order.tradeId, 'Confirmed', items)}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Accept Order
              </button>
            </div>
          </div>
        </div>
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
                <h1 className="text-2xl font-bold text-gray-900">Sales Orders</h1>
                <p className="text-gray-600">Manage incoming orders from other dealers</p>
              </div>
              <NotificationBell />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            {/* Search and Filter */}
            <div className="p-6 border-b">
              <div className="flex items-center space-x-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by buyer name or order ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="negotiation">Negotiation</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="rejected">Rejected</option>
                </select>
                
                <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Filter className="h-4 w-4" />
                  <span>More Filters</span>
                </button>
              </div>
            </div>

            {/* Orders Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Buyer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Items
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredOrders.map((order) => (
                    <tr key={order.tradeId} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {order.tradeId}
                          </div>
                          <div className="text-sm text-gray-500">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          {order.buyer}
                        </div>
                        <div className="text-sm text-gray-500">
                          ID: {order.buyerId}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {order.items.length} item{order.items.length > 1 ? 's' : ''}
                        </div>
                        <div className="text-sm text-gray-500">
                          {order.items[0]?.partName?.slice(0, 30)}...
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">
                          ₹{order.totalAmount?.toLocaleString() || 0}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)}
                          <span className="ml-1">{order.status}</span>
                        </span>
                      </td>
                      
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button 
                          className="text-blue-600 hover:text-blue-900"
                          onClick={() => setSelectedOrder(order)}
                        >
                          <Eye className="h-4 w-4 inline mr-1" />
                          View
                        </button>
                        
                        {order.status === 'Pending' && (
                          <>
                            <button 
                              className="text-green-600 hover:text-green-900"
                              onClick={() => handleStatusUpdate(order.tradeId, 'Confirmed')}
                            >
                              <CheckCircle className="h-4 w-4 inline mr-1" />
                              Accept
                            </button>
                            <button 
                              className="text-orange-600 hover:text-orange-900"
                              onClick={() => {
                                setSelectedOrder(order);
                                setNegotiationModal(true);
                              }}
                            >
                              <Edit className="h-4 w-4 inline mr-1" />
                              Negotiate
                            </button>
                          </>
                        )}
                        
                        {order.status === 'Negotiation' && (
                          <button 
                            className="text-orange-600 hover:text-orange-900"
                            onClick={() => {
                              setSelectedOrder(order);
                              setNegotiationModal(true);
                            }}
                          >
                            <MessageCircle className="h-4 w-4 inline mr-1" />
                            Continue
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredOrders.length === 0 && (
              <div className="p-8 text-center">
                <div className="text-gray-500 text-lg mb-2">No orders found</div>
                <p className="text-gray-400">
                  {searchTerm || filterStatus !== 'all' 
                    ? 'Try adjusting your search or filters' 
                    : 'No incoming orders at the moment'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Negotiation Modal */}
      {negotiationModal && selectedOrder && (
        <NegotiationModal
          order={selectedOrder}
          onClose={() => {
            setNegotiationModal(false);
            setSelectedOrder(null);
          }}
          onUpdate={handleStatusUpdate}
        />
      )}

      {/* Order Details Modal */}
      {selectedOrder && !negotiationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Order Details - {selectedOrder.tradeId}
                </h3>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Buyer Information</h4>
                  <p className="text-sm text-gray-600">Name: {selectedOrder.buyer}</p>
                  <p className="text-sm text-gray-600">ID: {selectedOrder.buyerId}</p>
                  <p className="text-sm text-gray-600">
                    Date: {new Date(selectedOrder.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Items</h4>
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded-lg mb-2">
                      <p className="font-medium text-sm">{item.partName}</p>
                      <p className="text-sm text-gray-600">
                        Quantity: {item.requested} • Price: ₹{item.unitPrice.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-600">
                        Amount: ₹{(item.requested * item.unitPrice).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Total Amount:</span>
                    <span className="text-lg font-bold text-green-600">
                      ₹{selectedOrder.totalAmount?.toLocaleString() || 0}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}