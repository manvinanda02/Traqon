// src/pages/LiveLocation.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import LeafletLiveMap from '../components/LeafletLiveMap';

import './LiveLocation.css';

const LiveLocation = () => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [watchId, setWatchId] = useState(null);
  const navigate = useNavigate();
  

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      setLoading(false);
      return;
    }

    const id = navigator.geolocation.watchPosition(
      (pos) => {
        setLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        setError('');
        setLoading(false);
      },
      (err) => {
        setError('Unable to retrieve your location. ' + err.message);
        setLoading(false);
      },
      { enableHighAccuracy: true }
    );
    setWatchId(id);

    // Cleanup watcher on unmount
    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
    // eslint-disable-next-line
  }, []);

  // Prepare markers array for LeafletLiveMap
  const markers = location
    ? [
        {
          lat: location.latitude,
          lng: location.longitude,
          label: 'Your Location',
        },
      ]
    : [];

  // Example: filter markers if you have multiple
  // const filteredMarkers = markers.filter(m => m.label.toLowerCase().includes(search.toLowerCase()));
  // Pass filteredMarkers to LeafletLiveMap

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
            <h2>Live Location</h2>
          </div>
          <div className="location-status">
            {loading && <p>Fetching location...</p>}
            {error && <p className="error-message">{error}</p>}
            {location && (
              <>
                <p>
                  <strong>Latitude:</strong> {location.latitude}
                </p>
                <p>
                  <strong>Longitude:</strong> {location.longitude}
                </p>
                <LeafletLiveMap markers={markers} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveLocation;
