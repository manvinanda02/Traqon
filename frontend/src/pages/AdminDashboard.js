import React, { useState, useEffect } from "react";
import AdminHeader from "../components/AdminHeader";
import AdminSidebar from "../components/AdminSidebar";
import { unifiedTrackingService } from "../services/unifiedTrackingService";
import { getVehicles, addVehicle, getAvailableUsers } from "../services/vehicleService";
import { getAllocations } from "../services/allocationService";
import { createUser, fetchAllUsers } from "../services/userService";
import { Pie, Line, Bar, Doughnut } from 'react-chartjs-2';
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
  Filler
} from 'chart.js';
import { FaPlus, FaCar, FaUser, FaArrowLeft } from 'react-icons/fa';
import './AdminDashboard.css';
import { useNavigate } from 'react-router-dom';
import { useSearch } from '../contexts/SearchContext';

// Register ChartJS components
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Filler
);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { search } = useSearch();
  const [stats, setStats] = useState({
    totalVehicles: 0,
    activeVehicles: 0,
    totalShipments: 0,
    totalUsers: 0
  });
  const [trackingStats, setTrackingStats] = useState({
    gps: 0,
    sim: 0,
    fastag: 0
  });
  const [vehicleStatus, setVehicleStatus] = useState({
    Active: 0,
    InActive: 0,
    Available: 0,
    Maintenance: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [vehicleForm, setVehicleForm] = useState({
    vehicle_number: '',
    type: '',
    model: '',
    v_status: 'Available',
    owner_id: '',
    fastag_id: ''
  });
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    driving_license: '',
    vehicle_number: '',
    u_status: 'Offline'
  });

  useEffect(() => {
    fetchDashboardData();
    // Set up polling for real-time updates
    const interval = setInterval(fetchDashboardData, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [trackingData, vehicles, allocations, users, allUsersResponse] = await Promise.all([
        unifiedTrackingService.getDashboardStats(),
        getVehicles(),
        getAllocations(),
        getAvailableUsers(),
        fetchAllUsers()
      ]);

      // Process vehicle status counts
      const statusCounts = vehicles.reduce((acc, vehicle) => {
        const status = vehicle.v_status || 'Available';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {});

      // Get total users count from the response
      const totalUsers = allUsersResponse?.data?.length || 0;

      setVehicleStatus(statusCounts);
      setTrackingStats(trackingData.logsByType);
      setStats({
        totalVehicles: vehicles.length,
        activeVehicles: vehicles.filter(v => v.v_status === 'Active').length,
        totalShipments: allocations.length,
        totalUsers: totalUsers // Using the correct count from the response
      });
      setAvailableUsers(users);
      setVehicles(vehicles);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleVehicleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addVehicle(vehicleForm);
      setShowVehicleModal(false);
      setVehicleForm({
        vehicle_number: '',
        type: '',
        model: '',
        v_status: 'Available',
        owner_id: '',
        fastag_id: ''
      });
      fetchDashboardData();
    } catch (err) {
      setError('Failed to add vehicle');
    }
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    try {
      await createUser(userForm);
      setShowUserModal(false);
      setUserForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        driving_license: ''
      });
      fetchDashboardData();
    } catch (err) {
      setError('Failed to add user');
    }
  };

  // Enhanced chart configurations
  const trackingTypeData = {
    labels: ['GPS', 'SIM', 'Fastag'],
    datasets: [{
      data: [trackingStats.gps, trackingStats.sim, trackingStats.fastag],
      backgroundColor: [
        'rgba(255, 99, 132, 0.8)',
        'rgba(54, 162, 235, 0.8)',
        'rgba(255, 206, 86, 0.8)'
      ],
      borderColor: [
        'rgba(255, 99, 132, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 206, 86, 1)'
      ],
      borderWidth: 2,
      hoverOffset: 15
    }]
  };

  const vehicleStatusData = {
    labels: Object.keys(vehicleStatus),
    datasets: [{
      label: 'Vehicle Status Distribution',
      data: Object.values(vehicleStatus),
      backgroundColor: [
        'rgba(76, 175, 80, 0.8)',
        'rgba(255, 193, 7, 0.8)',
        'rgba(33, 150, 243, 0.8)',
        'rgba(244, 67, 54, 0.8)'
      ],
      borderColor: [
        'rgba(76, 175, 80, 1)',
        'rgba(255, 193, 7, 1)',
        'rgba(33, 150, 243, 1)',
        'rgba(244, 67, 54, 1)'
      ],
      borderWidth: 2,
      borderRadius: 5,
      barThickness: 40
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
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
    }
  };

  const doughnutOptions = {
    ...chartOptions,
    cutout: '70%',
    plugins: {
      ...chartOptions.plugins,
      legend: {
        ...chartOptions.plugins.legend,
        position: 'right'
      }
    }
  };

 const [vehicles, setVehicles] = useState([]);
  const filteredVehicles = vehicles.filter(vehicle =>
    (vehicle.vehicle_number || '')
      .toLowerCase()
      .includes(search.toLowerCase()) ||
    (vehicle.type || '')
      .toLowerCase()
      .includes(search.toLowerCase())
    // Add more fields as needed
  );

  if (loading) {
    return (
      <div className="dashboard-container">
        <AdminHeader />
        <div className="main-content">
          <AdminSidebar />
          <div className="dashboard-content">
            <div className="loading">Loading dashboard data...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <AdminHeader />
        <div className="main-content">
          <AdminSidebar />
          <div className="dashboard-content">
            <div className="error-message">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <AdminHeader />
      <div className="main-content">
        <AdminSidebar />
        <div className="dashboard-content">
          <div className="dashboard-header">
            <h2>Admin Dashboard</h2>
            <div className="action-buttons">
              <button className="action-btn" onClick={() => setShowVehicleModal(true)}>
                <FaCar /> Add Vehicle
              </button>
              <button className="action-btn" onClick={() => setShowUserModal(true)}>
                <FaUser /> Add User
              </button>
            </div>
          </div>
          
          <section className="stats-cards">
            <div className="stat-card">
              <h3>Total Vehicles</h3>
              <p>{stats.totalVehicles}</p>
            </div>
            <div className="stat-card">
              <h3>Active Vehicles</h3>
              <p>{stats.activeVehicles}</p>
            </div>
            <div className="stat-card">
              <h3>Total Shipments</h3>
              <p>{stats.totalShipments}</p>
            </div>
            <div className="stat-card">
              <h3>Total Users</h3>
              <p>{stats.totalUsers}</p>
            </div>
          </section>

          <section className="charts-section">
            <div className="chart-card">
              <h3>Tracking Type Distribution</h3>
              <div className="chart-container">
                <Doughnut data={trackingTypeData} options={doughnutOptions} />
              </div>
            </div>
            <div className="chart-card">
              <h3>Vehicle Status Distribution</h3>
              <div className="chart-container">
                <Bar data={vehicleStatusData} options={chartOptions} />
              </div>
            </div>
          </section>

          {/* Add Vehicle Modal */}
          {showVehicleModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <button className="modal-close" onClick={() => setShowVehicleModal(false)}>×</button>
                <h3>Add New Vehicle</h3>
                <form onSubmit={handleVehicleSubmit}>
                  <div className="form-group">
                    <label>Vehicle Number</label>
                    <input
                      type="text"
                      value={vehicleForm.vehicle_number}
                      onChange={(e) => setVehicleForm({...vehicleForm, vehicle_number: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Type</label>
                    <select
                      value={vehicleForm.type}
                      onChange={(e) => setVehicleForm({...vehicleForm, type: e.target.value})}
                      required
                    >
                      <option value="">Select Type</option>
                      <option value="Truck">Truck</option>
                      <option value="Van">Van</option>
                      <option value="Bike">Bike</option>
                      <option value="Bus">Bus</option>
                      <option value="Car">Car</option>
                      <option value="Riksha">Riksha</option>
                      <option value="Auto">Auto</option>
                      <option value="Tempo">Tempo</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Model</label>
                    <input
                      type="text"
                      value={vehicleForm.model}
                      onChange={(e) => setVehicleForm({...vehicleForm, model: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Fastag ID (Optional)</label>
                    <input
                      type="text"
                      value={vehicleForm.fastag_id}
                      onChange={(e) => setVehicleForm({...vehicleForm, fastag_id: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Owner/Driver</label>
                    <select
                      value={vehicleForm.owner_id}
                      onChange={(e) => setVehicleForm({...vehicleForm, owner_id: e.target.value})}
                    >
                      <option value="">Select Owner/Driver</option>
                      {availableUsers.map(user => (
                        <option key={user._id} value={user._id}>
                          {user.name} ({user.phone})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select
                      value={vehicleForm.v_status}
                      onChange={(e) => setVehicleForm({...vehicleForm, v_status: e.target.value})}
                      required
                    >
                      <option value="Available">Available</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>
                  <div className="modal-actions">
                    <button type="submit" className="submit-btn">Add Vehicle</button>
                    <button type="button" className="cancel-btn" onClick={() => setShowVehicleModal(false)}>Cancel</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Add User Modal */}
          {showUserModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <button className="modal-close" onClick={() => setShowUserModal(false)}>×</button>
                <h3>Add New User</h3>
                <form onSubmit={handleUserSubmit}>
                  <div className="form-group">
                    <label>Name</label>
                    <input
                      type="text"
                      value={userForm.name}
                      onChange={(e) => setUserForm({...userForm, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={userForm.email}
                      onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      value={userForm.phone}
                      onChange={(e) => setUserForm({...userForm, phone: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Address</label>
                    <textarea
                      value={userForm.address}
                      onChange={(e) => setUserForm({...userForm, address: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Driving License</label>
                    <input
                      type="text"
                      value={userForm.driving_license}
                      onChange={(e) => setUserForm({...userForm, driving_license: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Vehicle Number (Optional)</label>
                    <input
                      type="text"
                      value={userForm.vehicle_number}
                      onChange={(e) => setUserForm({...userForm, vehicle_number: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select
                      value={userForm.u_status}
                      onChange={(e) => setUserForm({...userForm, u_status: e.target.value})}
                      required
                    >
                      <option value="Online">Online</option>
                      <option value="Offline">Offline</option>
                      <option value="Not Using">Not Using</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
                  <div className="modal-actions">
                    <button type="submit" className="submit-btn">Add User</button>
                    <button type="button" className="cancel-btn" onClick={() => setShowUserModal(false)}>Cancel</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;