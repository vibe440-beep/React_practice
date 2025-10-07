import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Login from "./components/Login"; // ✅ Correct import

// Customer Pages
import Home from "./pages/Home";
import SearchResults from "./pages/SearchResults";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";

// Dealer Pages
import DealerDashboard from "./pages/DealerDashboard";
import DealerUpload from "./pages/DealerUpload";
import Dashboard from "./pages/Dashboard";
import MasterPartsUpload from "./pages/MasterPartsUpload";
import PurchaseOrders from "./pages/PurchaseOrders";
import SalesOrders from "./pages/SalesOrders";
import StockReplenish from "./pages/StockReplenish";

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="app">
          {/* Navbar will hide automatically on /login if you added logic in Navbar */}
          <Navbar />
          
          <main>
            <Routes>
              {/* Redirect root to login */}
              <Route path="/" element={<Navigate to="/login" replace />} />

              {/* Auth Route */}
              <Route path="/login" element={<Login />} />

              {/* Customer Routes */}
              <Route path="/home" element={<Home />} />
              <Route path="/search" element={<SearchResults />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />

              {/* Dealer Routes */}
              <Route path="/dealer/dashboard" element={<DealerDashboard />} />
              <Route path="/dealer/upload" element={<DealerUpload />} />
              <Route path="/dealer/purchase-orders" element={<PurchaseOrders />} />
              <Route path="/dealer/sales-orders" element={<SalesOrders />} />
              <Route path="/dealer/stock-replenish" element={<StockReplenish />} />

              {/* Alias routes */}
              <Route path="/dealer/products" element={<DealerUpload />} />

              {/* Admin Route */}
              <Route path="/admin/master-parts-upload" element={<MasterPartsUpload />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
