import axios from 'axios';
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import './Header.css';
import { FaSearch, FaUserCircle, FaBell } from 'react-icons/fa';
import NotificationBell from './NotificationBell';
import { useSearch } from '../contexts/SearchContext';

const AdminHeader = () => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [adminName, setAdminName] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { search, setSearch } = useSearch();

  useEffect(() => {
    fetchAdminProfile();
  }, []);

  const fetchAdminProfile = async () => {
    try {
      const token = localStorage.getItem('userToken');
      const adminId = localStorage.getItem('adminId');
      
      if (!token || !adminId) {
        console.error('Authentication information not found');
        return;
      }

      const response = await axios.get(`/api/admin/profile/${adminId}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data) {
        setAdminName(response.data.name);
        if (response.data.profileImage) {
          setProfileImage(response.data.profileImage);
        }
      }
    } catch (error) {
      console.error('Error fetching admin profile:', error);
    }
  };

  const handleDropdown = () => setShowDropdown((prev) => !prev);

  const handleOptionClick = (path) => {
    setShowDropdown(false);
    navigate(path);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminId');
    navigate('/login/admin');
  };

  const getInitials = (name) => {
    if (!name) return '';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase();
  };
  const showSearch = [
    "/admin/dashboard",
    "/admin/vehicle-management",
    "/admin/user-management",
    "/admin/allocation",
    "/admin/history",
    "/admin/unified-tracking",
    "/admin/sim-tracking",
    "/admin/fastag-monitoring",
    "/admin/live-location"
  ].some(path => location.pathname.startsWith(path));

  return (
    <header className="header">
      <div className="logo-container">
        <img src="/img/traqon-logo.png" alt="Traqon Logo" className="logo-icon" />
        <span className="logo-text">Traqon</span>
      </div>

      {showSearch && (
        <div className="search-container">
          <input
            className="search-bar"
            type="text"
            placeholder="Search..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <FaSearch className="search-icon" />
        </div>
      )}

      <div className="profile-section">
        <NotificationBell />
        <div className="profile-menu">
          <span className="profile-icon" onClick={handleDropdown}>
            {profileImage ? (
              <img 
                src={profileImage} 
                alt="Profile" 
                className="profile-image"
                style={{ 
                  width: '32px', 
                  height: '32px', 
                  borderRadius: '50%',
                  cursor: 'pointer',
                  border: '2px solid white',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                }} 
              />
            ) : adminName ? (
              <div 
                className="profile-initials"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'white',
                  color: '#0D47A1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  cursor: 'pointer',
                  border: '2px solid white',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                }}
              >
                {getInitials(adminName)}
              </div>
            ) : (
              <FaUserCircle size={32} style={{ cursor: "pointer", color: 'white' }} />
            )}
          </span>
          {showDropdown && (
            <div className="dropdown-menu">
              <div onClick={() => handleOptionClick("/admin/profile")}>View Profile</div>
              <div onClick={handleLogout}>Logout</div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;