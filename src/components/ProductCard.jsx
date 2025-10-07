import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ProductCard({ product, compact = false }) {
  const { dispatch } = useApp();

  const dealers = product.dealers || [];
  const bestPrice = dealers.length ? Math.min(...dealers.map(d => d.price)) : 0;
  const bestDealer = dealers.find(d => d.price === bestPrice);
  const priceRange = dealers.length > 1 
    ? `₹${bestPrice} - ₹${Math.max(...dealers.map(d => d.price))}`
    : `₹${bestPrice}`;

  const addToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!bestDealer) return; // Prevent errors if no dealer

    dispatch({
      type: 'ADD_TO_CART',
      payload: {
        productId: product.id,
        productName: product.partName || 'Unknown',
        sellerId: bestDealer.sellerId,
        sellerName: bestDealer.seller,
        price: bestDealer.price,
        quantity: 1,
        image: product.image,
        delivery: bestDealer.delivery
      }
    });

    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: {
        message: `${product.partName || 'Product'} added to cart`,
        type: 'success'
      }
    });
  };

  if (compact) {
    return (
      <Link to={`/product/${product.id}`} className="block">
        <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-4">
          <img
            src={product.image}
            alt={product.partName}
            className="w-full h-32 object-cover rounded-md mb-3"
          />
          <h3 className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">
            {product.partName}
          </h3>
          <p className="text-gray-500 text-xs mb-1">Part No: {product.partNo}</p>
          <p className="text-blue-600 font-semibold">{priceRange}</p>
        </div>
      </Link>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative overflow-hidden">
          <img
            src={product.image}
            alt={product.partName}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 right-3">
            <span className="bg-green-500 text-white px-2 py-1 rounded-full text-xs font-medium">
              {dealers.length} sellers
            </span>
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
                {product.partName}
              </h3>
              <p className="text-gray-500 text-sm mb-2">Part No: {product.partNo}</p>
              <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                {product.category}
              </span>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-2xl font-bold text-green-600">{priceRange}</p>
            {bestDealer && (
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-sm text-gray-600">Best: {bestDealer.seller}</span>
                <div className="flex items-center">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="text-sm text-gray-600 ml-1">{bestDealer.rating}</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-sm text-gray-500">
            {product.compatibleCars?.slice(0, 2).join(', ')}
            {product.compatibleCars?.length > 2 && '...'}
          </div>
        </div>
      </Link>

      <div className="px-5 pb-5">
        <button
          onClick={addToCart}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
        >
          <ShoppingCart className="h-4 w-4" />
          <span>Add to Cart</span>
        </button>
      </div>
    </div>
  );
}
