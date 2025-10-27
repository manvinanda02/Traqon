// src/components/Header.js
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import './Header.css';
import { FaUserCircle } from 'react-icons/fa';
import NotificationBell from './NotificationBell';
import { useSearch } from '../contexts/SearchContext';
import axios from 'axios';

const Header = () => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [userName, setUserName] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { search, setSearch } = useSearch();

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const token = localStorage.getItem('userToken');
      const userId = localStorage.getItem('userId');
      
      if (!token || !userId) {
        console.error('Authentication information not found');
        return;
      }

      const response = await axios.get(`/api/auth/users/${userId}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data) {
        setUserName(response.data.name);
        if (response.data.profileImage) {
          setProfileImage(response.data.profileImage);
        }
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  // Show search bar on all main user pages (add or remove paths as needed)
  const showSearch = [
    "/history",
    "/user/dashboard",
    "/userdashboard",
    "/shipments",
    "/live-location",
    "/fastag-monitoring",
    "/user/profile"
  ].some(path => location.pathname.startsWith(path));

  const handleDropdown = () => setShowDropdown((prev) => !prev);

  const handleOptionClick = (path) => {
    setShowDropdown(false);
    navigate(path);
  };

  const getInitials = (name) => {
    if (!name) return '';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase();
  };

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
            ) : userName ? (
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
                {getInitials(userName)}
              </div>
            ) : (
              <FaUserCircle size={32} style={{ cursor: "pointer", color: 'white' }} />
            )}
          </span>
          {showDropdown && (
            <div className="dropdown-menu">
              <div onClick={() => handleOptionClick("/user/profile")}>View Profile</div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
