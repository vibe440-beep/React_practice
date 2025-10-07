import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import ProductCard from '../components/ProductCard';

// Use .env variable for API URL
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]); // store backend results
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    minPrice: '',
    maxPrice: '',
    carModel: ''
  });

  const searchQuery = searchParams.get('q') || '';

  // Fetch products from backend API
  useEffect(() => {
    if (!searchQuery) {
      setAllProducts([]);
      return;
    }

    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_URL}/search?q=${searchQuery}`);
        const data = await response.json();

        // Transform backend data to match frontend expected structure
        const transformed = data.results.map((item, index) => ({
          id: index + 1, // auto-increment for UI
          partNo: item.partNo,
          partName: item.partName,
          hsnCode: item.hsnCode,
          gstPercent: item.gstPercent,
          defaultQty: item.defaultQty,
          description: item.description, // already mapped
          countryOfOrigin: item.countryOfOrigin,
          categories: item.categories,
          compatibleCars: item.brand, // compatibleCars = brand
          image: item.image || 'https://images.pexels.com/photos/3806249/pexels-photo-3806249.jpeg?auto=compress&cs=tinysrgb&w=400', // default image
          dealers: item.dealers?.map(d => ({
            sellerId: d.sellerId || d.dealerId,
            sellerName: d.sellerName || d.dealerName,
            price: d.price,
            quantity: d.quantity,
            delivery: d.tat_days // mapped to delivery
          })) || []
        }));

        setAllProducts(transformed);
      } catch (error) {
        console.error('Error fetching products:', error);
        setAllProducts([]);
      }
    };

    fetchProducts();
  }, [searchQuery]);

  // Apply frontend filters
  useEffect(() => {
    let products = [...allProducts];

    // Filter by category
    if (filters.category) {
      products = products.filter(product =>
        product.categories?.toLowerCase() === filters.category.toLowerCase()
      );
    }

    // Filter by price range
    if (filters.minPrice || filters.maxPrice) {
      products = products.filter(product => {
        const minPrice = Math.min(...product.dealers.map(d => d.price || 0));
        const min = filters.minPrice ? parseInt(filters.minPrice) : 0;
        const max = filters.maxPrice ? parseInt(filters.maxPrice) : Infinity;
        return minPrice >= min && minPrice <= max;
      });
    }

    // Filter by car model (brand)
    if (filters.carModel) {
      products = products.filter(product =>
        product.compatibleCars?.toLowerCase().includes(filters.carModel.toLowerCase())
      );
    }

    setFilteredProducts(products);
  }, [allProducts, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      minPrice: '',
      maxPrice: '',
      carModel: ''
    });
  };

  const categories = ['Engine', 'Brakes', 'Lighting', 'Suspension', 'Electrical'];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {searchQuery ? `Search results for "${searchQuery}"` : 'All Products'}
          </h1>
          <p className="text-gray-600">{filteredProducts.length} products found</p>
        </div>

        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
                <button
                  onClick={clearFilters}
                  className="text-blue-600 hover:text-blue-700 text-sm"
                >
                  Clear All
                </button>
              </div>
              <div className="space-y-6">
                {/* Category Filter */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Category</h4>
                  <div className="space-y-2">
                    {categories.map(category => (
                      <label key={category} className="flex items-center">
                        <input
                          type="radio"
                          name="category"
                          value={category}
                          checked={filters.category === category}
                          onChange={e => handleFilterChange('category', e.target.value)}
                          className="text-blue-600 focus:ring-blue-500 h-4 w-4"
                        />
                        <span className="ml-2 text-sm text-gray-700">{category}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Price Range</h4>
                  <div className="flex space-x-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={e => handleFilterChange('minPrice', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={filters.maxPrice}
                      onChange={e => handleFilterChange('maxPrice', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Car Model */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Car Model</h4>
                  <input
                    type="text"
                    placeholder="e.g., Honda City"
                    value={filters.carModel}
                    onChange={e => handleFilterChange('carModel', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Filter Button */}
          <div className="lg:hidden mb-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 bg-white px-4 py-2 rounded-lg shadow-md"
            >
              <SlidersHorizontal className="h-5 w-5" />
              <span>Filters</span>
            </button>
          </div>

          {/* Products Grid */}
          <div className="flex-1">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-500 text-lg mb-4">No products found</div>
                <button
                  onClick={clearFilters}
                  className="text-blue-600 hover:text-blue-700"
                >
                  Clear filters to see all products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
