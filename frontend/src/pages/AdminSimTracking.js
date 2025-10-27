import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import { getVehicles } from '../services/vehicleService';

const AdminSimTracking = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);

  useEffect(() => {
    const fetchVehicles = async () => {
      const data = await getVehicles();
      setVehicles(data);
    };
    fetchVehicles();
  }, []);

  return (
    <div className="admin-sim-tracking">
      <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
        <FaArrowLeft /> Back
      </button>
      <div className="container mt-4">
        <h2>Admin SIM Tracking</h2>
        <p>Admin SIM tracking functionality is under development.</p>
      </div>
    </div>
  );
};

export default AdminSimTracking;