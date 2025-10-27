import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import Header from '../components/Header';
import AdminSidebar from '../components/AdminSidebar';
import LeafletLiveMap from '../components/LeafletLiveMap';
import { useSearch } from '../contexts/SearchContext';
// import './AdminVehicleManagement.css';

const AdminLiveLocation = () => {
  const navigate = useNavigate();
  const { search } = useSearch();
  // Example: You can pass an array of marker objects if you want
  const markers = [
    { lat: 26.9124, lng: 75.7873, label: 'Jaipur' }
    // Add more markers as needed
  ];

  return (
    <div className="admin-live-location">
      <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
        <FaArrowLeft /> Back
      </button>
      <div className="dashboard-container">
        <Header />
        <div className="main-content">
          <AdminSidebar />
          <div className="dashboard-content">
            <h1>Live Location</h1>
            <div className="location-status">
              <LeafletLiveMap markers={markers} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLiveLocation;
