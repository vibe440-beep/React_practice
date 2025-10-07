import React from 'react';
import { Star, Truck, Award } from 'lucide-react';

export default function PriceComparison({ dealers }) {
  const sortedDealers = [...dealers].sort((a, b) => a.price - b.price);

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
        <Award className="h-5 w-5 text-blue-600 mr-2" />
        Price Comparison
      </h3>
      
      <div className="space-y-4">
        {sortedDealers.map((dealer, index) => (
          <div
            key={dealer.sellerId}
            className={`p-4 rounded-lg border-2 transition-all ${
              index === 0
                ? 'border-green-500 bg-green-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3">
                  <h4 className="font-semibold text-gray-900">{dealer.seller}</h4>
                  {index === 0 && (
                    <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                      Best Price
                    </span>
                  )}
                </div>
                
                <div className="flex items-center space-x-4 mt-2">
                  <div className="flex items-center">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="text-sm text-gray-600 ml-1">{dealer.rating}</span>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-600">
                    <Truck className="h-4 w-4 mr-1" />
                    {dealer.delivery}
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">₹{dealer.price.toLocaleString()}</div>
                {index === 0 && sortedDealers.length > 1 && (
                  <div className="text-sm text-green-600">
                    Save ₹{(sortedDealers[1].price - dealer.price).toLocaleString()}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}