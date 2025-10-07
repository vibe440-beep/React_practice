import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const { state, dispatch } = useApp();
  
  const unreadCount = state.notifications.filter(n => n.unread).length;

  const markAsRead = (id) => {
    dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id });
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 rounded-full hover:bg-gray-100 transition-colors ${
          unreadCount > 0 ? 'animate-pulse' : ''
        }`}
      >
        <Bell className="h-6 w-6 text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border z-50">
          <div className="p-4 border-b">
            <h3 className="font-semibold text-gray-900">Notifications</h3>
          </div>
          
          <div className="max-h-64 overflow-y-auto">
            {state.notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No notifications
              </div>
            ) : (
              state.notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-b last:border-b-0 cursor-pointer hover:bg-gray-50 ${
                    notification.unread ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <p className="text-sm text-gray-900">{notification.message}</p>
                  <span className={`text-xs ${
                    notification.type === 'trade' ? 'text-blue-600' : 
                    notification.type === 'stock' ? 'text-orange-600' : 'text-green-600'
                  }`}>
                    {notification.type}
                  </span>
                  {notification.unread && (
                    <span className="ml-2 w-2 h-2 bg-blue-500 rounded-full inline-block"></span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}