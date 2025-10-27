// src/pages/UserProfile.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import {  FaEdit, FaCamera, FaArrowLeft } from 'react-icons/fa';
import axios from 'axios';
import './UserProfile.css';

const UserProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    driving_license: '',
    vehicle_number: '',
    fastag_id: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('userToken');
      const userId = localStorage.getItem('userId');

      console.log('Token:', token);
      console.log('User ID:', userId);

      if (!token) {
        setError('No authentication token found');
        return;
      }

      if (!userId) {
        setError('User ID not found. Please log in again.');
        return;
      }

      // Fetch user profile with populated vehicle data
      const userResponse = await axios.get(`/api/auth/users/${userId}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('User Response:', userResponse);

      if (userResponse.data) {
        console.log('User profile data received:', userResponse.data);
        const userData = userResponse.data;

        // Set form data with user and vehicle information
        setFormData({
          name: userData.name || '',
          email: userData.email || '',
          phone: userData.phone || '',
          address: userData.address || '',
          driving_license: userData.driving_license || '',
          vehicle_number: userData.vehicle_number || 'Not assigned',
          fastag_id: userData.fastag_id || 'Not assigned'
        });
        
        if (userData.profileImage) {
          setProfileImage(userData.profileImage);
        }
      }
    } catch (error) {
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });

      if (error.response?.status === 401) {
        setError('Session expired. Please log in again.');
      } else if (error.response?.status === 404) {
        setError('User profile not found. Please check your login credentials.');
      } else {
        setError(error.response?.data?.message || 'Failed to fetch profile data. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('profileImage', file);

      try {
        const token = localStorage.getItem('userToken');
        const userId = localStorage.getItem('userId');
        
        const response = await axios.post(`/api/users/profile/${userId}/image`, formData, {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });

        if (response.data.profileImage) {
          setProfileImage(response.data.profileImage);
          setSuccess('Profile image updated successfully');
        }
      } catch (error) {
        console.error('Error uploading profile image:', error);
        setError(error.response?.data?.message || 'Failed to upload profile image');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      const token = localStorage.getItem('userToken');
      const userId = localStorage.getItem('userId');
      
      if (!token || !userId) {
        setError('Authentication information not found');
        return;
      }

      await axios.put(`/api/auth/users/${userId}`, formData, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      setSuccess('Profile updated successfully');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating user profile:', error);
      setError(error.response?.data?.message || 'Failed to update profile');
    }
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase();
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <Header />
        <div className="main-content">
          <Sidebar />
          <div className="dashboard-content">
            <div className="user-profile">
              <div className="loading">Loading profile...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <Header />
      <div className="main-content">
        <Sidebar />
        <div className="dashboard-content">
          <button className="back-button" onClick={() => navigate('/user/dashboard')}>
            <FaArrowLeft /> Back
          </button>
          <div className="dashboard-header">
            <h2>User Profile</h2>
          </div>
          <div className="user-profile">
            <div className="profile-header">
              <h2>User Profile</h2>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <div className="profile-content">
              <div className="profile-image-section">
                <div className="profile-image-container">
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="profile-image" />
                  ) : (
                    <div className="profile-initials">
                      {getInitials(formData.name)}
                    </div>
                  )}
                  {isEditing && (
                    <label className="image-upload-label">
                      <FaCamera />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        style={{ display: 'none' }}
                      />
                    </label>
                  )}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="profile-form">
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Address</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    rows="3"
                  />
                </div>

                <div className="form-group">
                  <label>Driving License</label>
                  <input
                    type="text"
                    name="driving_license"
                    value={formData.driving_license}
                    disabled
                  />
                </div>

                <div className="form-group">
                  <label>Vehicle Number</label>
                  <input
                    type="text"
                    name="vehicle_number"
                    value={formData.vehicle_number}
                    disabled
                  />
                </div>

                <div className="form-group">
                  <label>Fastag ID</label>
                  <input
                    type="text"
                    name="fastag_id"
                    value={formData.fastag_id}
                    disabled
                  />
                </div>

                {isEditing && (
                  <div className="form-actions">
                    <button type="submit" className="save-button">Save Changes</button>
                    <button 
                      type="button" 
                      className="cancel-button"
                      onClick={() => {
                        setIsEditing(false);
                        fetchUserProfile(); // Reset form data to original values
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </form>
            </div>

            {!isEditing && (
              <div className="profile-actions">
                <button 
                  className="edit-button"
                  onClick={() => setIsEditing(true)}
                >
                  <FaEdit /> Edit Profile
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
