// src/pages/UserDashboard.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { getUserById } from '../services/userService';
import { getUserShipments } from '../services/shipmentService';
import { updateUserStatus } from '../services/userService';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Filler,
} from 'chart.js';
import './UserDashboard.css';
import { useSearch } from '../contexts/SearchContext';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  // Add these for consistency (even if not all are used)
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Filler
);

const UserDashboard = () => {
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');
  const [userData, setUserData] = useState(null);
  const [shipments, setShipments] = useState([]);
  const [status, setStatus] = useState('Offline');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const { search } = useSearch();

  // Fetch user and shipment data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get user info
        const userRes = await getUserById(userId);
        setUserData(userRes.data || userRes);
        setStatus(userRes.data?.u_status || userRes.u_status || 'Offline');

        // Get user's shipments
        const shipmentRes = await getUserShipments();
        setShipments(shipmentRes || []);
      } catch (err) {
        // Handle error
      }
    };
    fetchData();
  }, [userId]);

  // Status toggle handler
  const handleStatusToggle = async () => {
    setUpdatingStatus(true);
    try {
      const newStatus = status === 'Online' ? 'Offline' : 'Online';
      await updateUserStatus(userId, newStatus); // sends { u_status: newStatus }
      setStatus(newStatus);
    } catch (err) {
      // Handle error
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Vehicle number (prefer from first shipment, fallback to userData)
  const vehicleNumber =
    shipments[0]?.vehicle_id?.vehicle_number ||
    userData?.vehicle_number ||
    'Not Assigned';

  // Filter shipments by search
  const filteredShipments = shipments.filter(s =>
    (s.vehicle_id?.vehicle_number || '')
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Use filteredShipments for stats and chart:
  const totalShipments = filteredShipments.length;
  const completedShipments = filteredShipments.filter(s => s.status === 'completed').length;
  const pendingShipments = filteredShipments.filter(s => s.status !== 'completed').length;

  // Pie chart data
  const shipmentChartData = {
    labels: ['Completed', 'Pending'],
    datasets: [{
      data: [completedShipments, pendingShipments],
      backgroundColor: [
        'rgba(76, 175, 80, 0.8)',    // Green
        'rgba(255, 193, 7, 0.8)'     // Amber
      ],
      borderColor: [
        'rgba(76, 175, 80, 1)',
        'rgba(255, 193, 7, 1)'
      ],
      borderWidth: 2,
      hoverOffset: 15
    }]
  };

  const shipmentChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          padding: 20,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: {
          size: 14
        },
        bodyFont: {
          size: 13
        }
      }
    },
    cutout: '70%' // For doughnut style, optional
  };

  return (
    <div className="dashboard-container">
      <Header />
      <div className="main-content">
        <Sidebar />
        <div className="dashboard-content">
          <div className="dashboard-header">
            <h2>User Dashboard</h2>
          </div>
          {/* Stat cards grid */}
          <section className="stats-cards">
            <div className="stat-card status">
              <div>Status</div>
              <strong>{status}</strong>
              <button
                className="status-toggle-btn"
                onClick={handleStatusToggle}
                disabled={updatingStatus}
                style={{
                  marginTop: 8,
                  background: status === 'Online' ? '#f44336' : '#4caf50',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 4,
                  padding: '4px 12px',
                  cursor: 'pointer',
                }}
              >
                {updatingStatus
                  ? 'Updating...'
                  : status === 'Online'
                  ? 'Go Offline'
                  : 'Go Online'}
              </button>
            </div>
            <div className="stat-card">
              <div>Vehicle Number</div>
              <strong>{vehicleNumber}</strong>
            </div>
            <div className="stat-card">
              <div>Total Shipments</div>
              <strong>{totalShipments}</strong>
            </div>
          </section>

          {/* Chart card in its own section */}
          <section className="charts-section">
            <div className="chart-card">
              <h3>Shipment Status</h3>
              <div className="chart-container">
                <Pie data={shipmentChartData} options={shipmentChartOptions} />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
