import React, { createContext, useContext, useReducer } from 'react';

const AppContext = createContext();

const initialState = {
  cart: [],
  currentUser: null,
  currentDealer: { id: 'D001', name: 'AutoParts Pro' }, // Mock logged-in dealer
  notifications: [
    { id: 1, message: 'New trade request from SpeedyParts', type: 'trade', unread: true },
    { id: 2, message: 'Stock low for P001 - Honda City Brake Pads', type: 'stock', unread: true }
  ],
  trades: [],
  searchFilters: {
    category: '',
    priceRange: { min: '', max: '' },
    carModel: ''
  }
};

function appReducer(state, action) {
  switch (action.type) {
    case 'ADD_TO_CART':
      const existingItem = state.cart.find(
        item => item.productId === action.payload.productId && item.sellerId === action.payload.sellerId
      );
      
      if (existingItem) {
        return {
          ...state,
          cart: state.cart.map(item =>
            item.productId === action.payload.productId && item.sellerId === action.payload.sellerId
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          )
        };
      } else {
        return {
          ...state,
          cart: [...state.cart, { ...action.payload, id: Date.now() }]
        };
      }

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter(item => item.id !== action.payload)
      };

    case 'UPDATE_CART_QUANTITY':
      return {
        ...state,
        cart: state.cart.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        )
      };

    case 'CLEAR_CART':
      return {
        ...state,
        cart: []
      };

    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map(notif =>
          notif.id === action.payload ? { ...notif, unread: false } : notif
        )
      };

    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [
          { id: Date.now(), ...action.payload, unread: true },
          ...state.notifications
        ]
      };

    case 'SET_SEARCH_FILTERS':
      return {
        ...state,
        searchFilters: { ...state.searchFilters, ...action.payload }
      };

    case 'ADD_TRADE':
      return {
        ...state,
        trades: [...state.trades, { ...action.payload, id: Date.now() }]
      };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}