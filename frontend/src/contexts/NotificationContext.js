import React, { createContext, useState, useContext, useEffect } from 'react';
import io from 'socket.io-client';
import axios from 'axios';

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // Initialize socket connection
    console.log('Initializing Socket.IO connection...');
    const newSocket = io('http://localhost:5000');
    
    newSocket.on('connect', () => {
      console.log('Socket.IO connected with ID:', newSocket.id);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket.IO connection error:', error);
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      console.log('Cleaning up Socket.IO connection');
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    if (socket) {
      // Get user ID from localStorage
      const userId = localStorage.getItem('userId');
      console.log('Current user ID from localStorage:', userId);

      if (userId) {
        // Join user-specific room
        console.log('Joining notification room for user:', userId);
        socket.emit('join', userId);

        // Listen for new notifications
        socket.on('notification', (notification) => {
          console.log('Received new notification:', notification);
          setNotifications(prev => [notification, ...prev]);
          setUnreadCount(prev => prev + 1);
        });

        // Load existing notifications
        loadNotifications(userId);
      } else {
        console.warn('No user ID found in localStorage');
      }
    }
  }, [socket]);

  const loadNotifications = async (userId) => {
    try {
      console.log('Loading notifications for user:', userId);
      const response = await axios.get(`/api/notifications/user/${userId}`);
      console.log('Loaded notifications:', response.data);
      setNotifications(response.data);
      setUnreadCount(response.data.filter(n => !n.read).length);
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      console.log('Marking notification as read:', notificationId);
      await axios.put(`/api/notifications/${notificationId}/read`);
      setNotifications(prev =>
        prev.map(n =>
          n._id === notificationId ? { ...n, read: true } : n
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const userId = localStorage.getItem('userId');
      console.log('Marking all notifications as read for user:', userId);
      await axios.put(`/api/notifications/user/${userId}/read-all`);
      setNotifications(prev =>
        prev.map(n => ({ ...n, read: true }))
      );
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}; 