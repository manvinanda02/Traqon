// src/components/AdminSidebar.js
import React from 'react';
import { Link } from 'react-router-dom';
import { FaHome, FaUsers, FaCar, FaMapMarkerAlt, FaTasks, FaHistory, FaCreditCard, FaPowerOff, FaSignal } from 'react-icons/fa';
import './AdminSidebar.css';

export default function AdminSidebar() {
  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userId');
    window.location.href = '/login';
  };

  return (
    <aside className="admin-sidebar">
      <nav>
        <ul className="menu">
          <li><Link to="/admin/dashboard"><FaHome className="icon" /> Dashboard</Link></li>
          <li><Link to="/admin/user-management"><FaUsers className="icon" /> User Management</Link></li>
          <li><Link to="/admin/vehicle-management"><FaCar className="icon" /> Vehicle Management</Link></li>
          <li><Link to="/admin/allocation"><FaTasks className="icon" /> Allocation</Link></li>
          <li><Link to="/admin/unified-tracking"><FaMapMarkerAlt className="icon" /> Unified Tracking</Link></li>
          <li><Link to="/admin/history"><FaHistory className="icon" /> History</Link></li>
        </ul>
      </nav>
      <button className="admin-logout-btn" onClick={handleLogout}>
        <FaPowerOff className="icon" /> Logout
      </button>
    </aside>
  );
}