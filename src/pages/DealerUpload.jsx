// src/pages/DealerUpload.jsx
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Upload, Plus, Download } from 'lucide-react';
import NotificationBell from '../components/NotificationBell';
import { useApp } from '../context/AppContext';

// Vite env variable (fallback to local)
const API_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1';

export default function DealerUpload() {
  const location = useLocation();
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState('manual');
  const [csvData, setCsvData] = useState([]);
  const [manualLoading, setManualLoading] = useState(false);
  const [csvLoading, setCsvLoading] = useState(false);

  const [manualForm, setManualForm] = useState({
    part_no: '',
    part_name: '',
    brand: 'HONDA',
    hsn_code: '',
    gst_percent: 23,
    default_qty: 1,
    attribute_desc: '',
    attribute_quantity: '1',
    attribute_country_origin: 'India'
  });

  // ---------------- CSV parsing ----------------
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // accept any file, try parse as CSV
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      // basic CSV split (works for simple CSVs without quoted commas)
      const lines = text.split(/\r?\n/).filter(Boolean);
      if (!lines.length) {
        alert('Empty CSV');
        return;
      }
      // use header names as-is trimmed and lowercase
      const rawHeaders = lines[0].split(',').map(h => h.trim());
      // normalize headers to expected snake_case (assume CSV header uses snake_case)
      const headers = rawHeaders.map(h => h.toLowerCase());

      const rows = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim());
        const obj = {};
        headers.forEach((header, idx) => {
          obj[header] = values[idx] ?? '';
        });
        return obj;
      }).filter(r => r.part_no && r.part_name); // require minimal fields

      if (!rows.length) {
        alert('No valid rows found (need part_no and part_name)');
        return;
      }
      setCsvData(rows);
    };
    reader.readAsText(file);
  };

  // ---------------- Manual create ----------------
  const handleManualSubmit = async (e) => {
    e.preventDefault();
    setManualLoading(true);

    // ensure numeric fields are numbers
    const payload = {
      ...manualForm,
      gst_percent: manualForm.gst_percent ? Number(manualForm.gst_percent) : undefined,
      default_qty: manualForm.default_qty ? Number(manualForm.default_qty) : 0
    };

    try {
      const res = await fetch(`${API_URL}/parts/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        console.error('Create error', res.status, errBody);
        throw new Error(errBody?.detail ?? `Error ${res.status}`);
      }

      const data = await res.json();
      console.log('Created part', data);
      alert('Product added successfully!');
      setManualForm({
        part_no: '',
        part_name: '',
        brand: 'HONDA',
        hsn_code: '',
        gst_percent: 23,
        default_qty: 1,
        attribute_desc: '',
        attribute_quantity: '1',
        attribute_country_origin: 'India'
      });
    } catch (err) {
      console.error(err);
      alert(`Failed to add product: ${err.message || err}`);
    } finally {
      setManualLoading(false);
    }
  };

  // ---------------- Bulk CSV upload (single request) ----------------
  const handleCsvUpload = async () => {
    if (!csvData.length) return alert('No CSV data to upload');
    setCsvLoading(true);

    // Map csv rows to PartCreate shape — ensure numeric types
    const partsPayload = csvData.map(row => ({
      part_no: row.part_no,
      part_name: row.part_name,
      brand: row.brand || manualForm.brand || 'HONDA',
      hsn_code: row.hsn_code || '',
      gst_percent: row.gst_percent ? parseFloat(row.gst_percent) : (manualForm.gst_percent ?? 23),
      default_qty: row.default_qty ? parseInt(row.default_qty, 10) : (manualForm.default_qty ?? 1),
      attribute_desc: row.attribute_desc || '',
      attribute_quantity: row.attribute_quantity || '1',
      attribute_country_origin: row.attribute_country_origin || 'India'
    }));

    try {
      // POST to bulk endpoint (expects array of PartCreate)
      const res = await fetch(`${API_URL}/parts/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(partsPayload)
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => null);
        console.error('Bulk error', res.status, errBody);
        throw new Error(errBody?.detail ?? `Error ${res.status}`);
      }

      const created = await res.json();
      alert(`${created.length} products uploaded successfully!`);
      setCsvData([]);
    } catch (err) {
      console.error(err);
      alert(`CSV upload failed: ${err.message || err}`);
    } finally {
      setCsvLoading(false);
    }
  };

  // ---------------- Download template ----------------
  const downloadTemplate = () => {
    const csvContent = `part_no,part_name,brand,hsn_code,gst_percent,default_qty,attribute_desc,attribute_quantity,attribute_country_origin
P001,Brake Pad Set,HONDA,870088,23,10,High-quality brake pads,1,India
P002,Clutch Plate,HONDA,870899,18,5,Clutch plate OEM,1,India`;
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'product_upload_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // ---------------- Sidebar ----------------
  const Sidebar = () => {
    const menuItems = [
      { label: 'Dashboard', path: '/dealer/dashboard' },
      { label: 'My Products', path: '/dealer/products' },
      { label: 'Upload Products', path: '/dealer/upload' },
      { label: 'Purchase Orders', path: '/dealer/purchase-orders' },
      { label: 'Sales Orders', path: '/dealer/sales-orders' },
      { label: 'Stock Replenish', path: '/dealer/stock-replenish' },
      { icon: 'FileText', label: 'Master Parts Upload', path: '/admin/master-parts-upload' },
    ];
    return (
      <div className="w-64 bg-white shadow-lg min-h-screen">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900">{state.currentDealer?.name}</h2>
          <p className="text-sm text-gray-600">Dealer Portal</p>
        </div>
        <nav className="mt-8">
          {menuItems.map((item, idx) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={idx}
                to={item.path}
                className={`flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                📊 {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    );
  };

  // ---------------- Render ----------------
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1">
        {/* Header */}
        <div className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Upload Products</h1>
                <p className="text-gray-600">Add new products to your catalog</p>
              </div>
              <NotificationBell />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            {/* Tabs */}
            <div className="border-b flex">
              <button
                onClick={() => setActiveTab('manual')}
                className={`px-6 py-4 font-medium text-sm border-b-2 ${activeTab === 'manual' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
              >
                <Plus className="h-4 w-4 inline mr-2" /> Manual Upload
              </button>
              <button
                onClick={() => setActiveTab('bulk')}
                className={`px-6 py-4 font-medium text-sm border-b-2 ${activeTab === 'bulk' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
              >
                <Upload className="h-4 w-4 inline mr-2" /> Bulk Upload (CSV)
              </button>
            </div>

            {/* Tab Content */}
            <div className="p-8">
              {activeTab === 'manual' ? (
                <form onSubmit={handleManualSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <input value={manualForm.part_no} onChange={e => setManualForm({...manualForm, part_no: e.target.value})} placeholder="Part Number" className="input"/>
                  <input value={manualForm.part_name} onChange={e => setManualForm({...manualForm, part_name: e.target.value})} placeholder="Part Name" className="input"/>
                  <input value={manualForm.brand} onChange={e => setManualForm({...manualForm, brand: e.target.value})} placeholder="Brand" className="input"/>
                  <input value={manualForm.hsn_code} onChange={e => setManualForm({...manualForm, hsn_code: e.target.value})} placeholder="HSN Code" className="input"/>
                  <input type="number" value={manualForm.gst_percent} onChange={e => setManualForm({...manualForm, gst_percent: e.target.value})} placeholder="GST %" className="input"/>
                  <input type="number" value={manualForm.default_qty} onChange={e => setManualForm({...manualForm, default_qty: e.target.value})} placeholder="Default Quantity" className="input"/>
                  <input value={manualForm.attribute_quantity} onChange={e => setManualForm({...manualForm, attribute_quantity: e.target.value})} placeholder="Attribute Quantity" className="input"/>
                  <input value={manualForm.attribute_country_origin} onChange={e => setManualForm({...manualForm, attribute_country_origin: e.target.value})} placeholder="Country of Origin" className="input"/>
                  <textarea value={manualForm.attribute_desc} onChange={e => setManualForm({...manualForm, attribute_desc: e.target.value})} placeholder="Attribute Description" className="input md:col-span-2"/>
                  <button type="submit" disabled={manualLoading} className="btn-blue md:col-span-2">
                    {manualLoading ? 'Adding...' : 'Add Product'}
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <button onClick={downloadTemplate} className="btn-blue flex items-center space-x-2">
                    <Download className="h-4 w-4"/> Download CSV Template
                  </button>

                  <input type="file" accept=".csv,text/csv" onChange={handleFileUpload} className="hidden" id="csvUpload"/>
                  <label htmlFor="csvUpload" className="btn-blue cursor-pointer">Choose CSV File</label>

                  {csvData.length > 0 && (
                    <div>
                      <p className="mt-4">{csvData.length} products ready to upload</p>
                      <button onClick={handleCsvUpload} disabled={csvLoading} className="btn-green mt-2">
                        {csvLoading ? 'Uploading...' : 'Upload CSV Products'}
                      </button>

                      {/* small preview table */}
                      <div className="mt-4 max-h-48 overflow-auto border rounded">
                        <table className="w-full text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="p-2 text-left">part_no</th>
                              <th className="p-2 text-left">part_name</th>
                              <th className="p-2 text-left">brand</th>
                              <th className="p-2 text-left">default_qty</th>
                            </tr>
                          </thead>
                          <tbody>
                            {csvData.slice(0, 20).map((r, i) => (
                              <tr key={i} className="border-t">
                                <td className="p-2">{r.part_no}</td>
                                <td className="p-2">{r.part_name}</td>
                                <td className="p-2">{r.brand}</td>
                                <td className="p-2">{r.default_qty}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
