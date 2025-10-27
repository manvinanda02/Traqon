// src/components/Sidebar.js
import React from 'react';
import './Sidebar.css';
import { FaHome, FaMapMarkerAlt, FaCarCrash, FaTruck, FaHistory, FaPowerOff } from 'react-icons/fa';
import { Link } from 'react-router-dom'; // Import Link for routing

const Sidebar = () => {
  const isLoggedIn = !!localStorage.getItem('userToken'); // or use context/auth state

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userId'); // Remove userId if you store it
    window.location.href = '/login'; // Redirect to login page
  };

  if (!isLoggedIn) return null; // Hide sidebar if not logged in

  return (
    <nav className="sidebar">
      <ul className="menu">
        <li><Link to="/userdashboard"><FaHome className="icon" /> Dashboard</Link></li>
        <li><Link to="/shipments"><FaTruck className="icon" /> Shipments</Link></li>
        <li><Link to="/live-location"><FaMapMarkerAlt className="icon" /> Live Location</Link></li>
        <li><Link to="/fastag-monitoring"><FaCarCrash className="icon" /> Fastag Monitoring</Link></li>
        <li><Link to="/history"><FaHistory className="icon" /> History</Link></li>
        <li>
          <button className="logout-btn" onClick={handleLogout}>
        <FaPowerOff className="icon" /> Logout
         </button>
      </li>
      </ul>
      
    </nav>
  );
};

export default Sidebar;