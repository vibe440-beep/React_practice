import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ShoppingCart, Heart, Share2, Check, Truck, Shield, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import PriceComparison from '../components/PriceComparison';
import ProductCard from '../components/ProductCard';
import productsData from '../data/products.json';
import { useApp } from '../context/AppContext';

export default function ProductDetail() {
  const { id } = useParams();
  const { dispatch } = useApp();
  const [selectedDealer, setSelectedDealer] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const product = productsData.find(p => p.id === parseInt(id));
  const relatedProducts = productsData
    .filter(p => p.id !== product?.id && p.category === product?.category)
    .slice(0, 4);

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Product not found</h1>
          <Link to="/" className="text-blue-600 hover:text-blue-700">
            Return to home
          </Link>
        </div>
      </div>
    );
  }

  const bestDealer = product.dealers.reduce((best, current) =>
    current.price < best.price ? current : best
  );

  const addToCart = () => {
    const dealer = selectedDealer || bestDealer;
    
    dispatch({
      type: 'ADD_TO_CART',
      payload: {
        productId: product.id,
        productName: product.name,
        sellerId: dealer.sellerId,
        sellerName: dealer.seller,
        price: dealer.price,
        quantity,
        image: product.image,
        delivery: dealer.delivery
      }
    });

    dispatch({
      type: 'ADD_NOTIFICATION',
      payload: {
        message: `${product.name} added to cart`,
        type: 'success'
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-gray-500 mb-8">
          <Link to="/" className="hover:text-blue-600">Home</Link>
          <span>›</span>
          <Link to="/search" className="hover:text-blue-600">Products</Link>
          <span>›</span>
          <span className="text-gray-900">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Product Image */}
          <div className="space-y-4">
            <div className="aspect-square bg-white rounded-xl shadow-md overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <span className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full mb-3">
                {product.category}
              </span>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>
              <p className="text-gray-600 text-lg leading-relaxed">{product.description}</p>
            </div>

            {/* Compatibility */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Compatible with:</h3>
              <div className="flex flex-wrap gap-2">
                {product.compatibleCars.map((car, index) => (
                  <span
                    key={index}
                    className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm"
                  >
                    {car}
                  </span>
                ))}
              </div>
            </div>

            {/* Price and Dealer Selection */}
            <div className="border-t pt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-3xl font-bold text-green-600">
                    ₹{(selectedDealer || bestDealer).price.toLocaleString()}
                  </span>
                  <span className="text-gray-500 ml-2">per piece</span>
                </div>
                {product.dealers.length > 1 && !selectedDealer && (
                  <span className="bg-green-100 text-green-800 text-sm px-2 py-1 rounded">
                    Best Price
                  </span>
                )}
              </div>

              <div className="mb-6">
                <h4 className="font-medium text-gray-900 mb-3">Select Seller:</h4>
                <div className="space-y-2">
                  {product.dealers.map((dealer) => (
                    <label
                      key={dealer.sellerId}
                      className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                        (selectedDealer?.sellerId || bestDealer.sellerId) === dealer.sellerId
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <input
                        type="radio"
                        name="dealer"
                        value={dealer.sellerId}
                        checked={(selectedDealer?.sellerId || bestDealer.sellerId) === dealer.sellerId}
                        onChange={() => setSelectedDealer(dealer)}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <div className="ml-3 flex-1">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{dealer.seller}</span>
                          <span className="font-bold">₹{dealer.price.toLocaleString()}</span>
                        </div>
                        <div className="text-sm text-gray-500">
                          Rating: {dealer.rating} • Delivery: {dealer.delivery}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Quantity and Add to Cart */}
              <div className="flex items-center space-x-4 mb-6">
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2 hover:bg-gray-100 transition-colors"
                  >
                    -
                  </button>
                  <span className="px-4 py-2 border-x border-gray-300">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-3 py-2 hover:bg-gray-100 transition-colors"
                  >
                    +
                  </button>
                </div>
                <span className="text-gray-600">
                  Total: ₹{((selectedDealer || bestDealer).price * quantity).toLocaleString()}
                </span>
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={addToCart}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                >
                  <ShoppingCart className="h-5 w-5" />
                  <span>Add to Cart</span>
                </button>
                <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Heart className="h-5 w-5" />
                </button>
                <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Share2 className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t">
              <div className="flex items-center space-x-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <Check className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">Genuine Parts</div>
                  <div className="text-sm text-gray-500">OEM Quality</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Truck className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">Fast Delivery</div>
                  <div className="text-sm text-gray-500">{(selectedDealer || bestDealer).delivery}</div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <Shield className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">Warranty</div>
                  <div className="text-sm text-gray-500">6 Months</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Price Comparison */}
        <div className="mb-16">
          <PriceComparison dealers={product.dealers} />
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-8">Related Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}