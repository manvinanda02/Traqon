import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import AdminHeader from '../components/AdminHeader';
import AdminSidebar from '../components/AdminSidebar';
import { addVehicle, getVehicles, updateVehicle, deleteVehicle, getAvailableUsers } from '../services/vehicleService';
import { useSearch } from '../contexts/SearchContext';
import './AdminVehicleManagement.css';

const VehicleManagement = () => {
  const [vehicles, setVehicles] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('vehicle_number');
  const [sortDirection, setSortDirection] = useState('asc');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [vehicleForm, setVehicleForm] = useState({
    vehicle_number: '',
    type: '',
    model: '',
    v_status: 'Available',
    owner_id: '',
    fastag_id: ''
  });
  const { search } = useSearch();
  const navigate = useNavigate();

  // Fetch vehicles and available users on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        await Promise.all([fetchVehicles(), fetchAvailableUsers()]);
      } catch (err) {
        console.error('Error in initial data fetch:', err);
        setError('Failed to load data. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fetchAvailableUsers = async () => {
    try {
      const users = await getAvailableUsers();
      setAvailableUsers(users);
    } catch (err) {
      console.error('Error fetching available users:', err);
      setError('Failed to fetch available users. Please try again.');
    }
  };

  const fetchVehicles = async () => {
    try {
      const data = await getVehicles();
      console.log('Vehicles data received:', data);
      setVehicles(data);
    } catch (err) {
      console.error('Error fetching vehicles:', err);
      setError('Failed to fetch vehicles. Please try again.');
      throw err; // Re-throw to be caught by the parent try-catch
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setVehicleForm({ ...vehicleForm, [name]: value });
  };

  const handleAddVehicle = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await addVehicle(vehicleForm);
      setVehicles(prevVehicles => [...prevVehicles, response.vehicle]);
      setIsAddModalOpen(false);
      resetForm();
    } catch (err) {
      console.error('Error adding vehicle:', err);
      setError(err.response?.data?.message || 'Failed to add vehicle. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (vehicleId) => {
    if (window.confirm('Are you sure you want to delete this vehicle?')) {
      try {
        setLoading(true);
        setError(null);
        await deleteVehicle(vehicleId);
        setVehicles(prevVehicles => prevVehicles.filter(v => v._id !== vehicleId));
      } catch (err) {
        console.error('Error deleting vehicle:', err);
        setError(err.response?.data?.message || 'Failed to delete vehicle. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEdit = (vehicle) => {
    setEditIndex(vehicles.findIndex(v => v._id === vehicle._id));
    setVehicleForm({
      vehicle_number: vehicle.vehicle_number,
      type: vehicle.type,
      model: vehicle.model,
      v_status: vehicle.v_status,
      owner_id: vehicle.owner?._id || '',
      fastag_id: vehicle.fastag_id || ''
    });
    setIsAddModalOpen(true);
  };

  const handleUpdateVehicle = async () => {
    try {
      setLoading(true);
      setError(null);
      const vehicleId = vehicles[editIndex]._id;
      const response = await updateVehicle(vehicleId, vehicleForm);
      setVehicles(prevVehicles => 
        prevVehicles.map((v, index) => 
          index === editIndex ? response.vehicle : v
        )
      );
      setIsAddModalOpen(false);
      resetForm();
    } catch (err) {
      console.error('Error updating vehicle:', err);
      setError(err.response?.data?.message || 'Failed to update vehicle. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setVehicleForm({
      vehicle_number: '',
      type: '',
      model: '',
      v_status: 'Available',
      owner_id: '',
      fastag_id: ''
    });
    setEditIndex(null);
  };

  // Filter and sort vehicles
  const getFilteredAndSortedVehicles = () => {
    let filteredVehicles = [...vehicles];

    // Apply search filters (both local and header search)
    const searchTerms = [searchTerm, search].filter(Boolean);
    if (searchTerms.length > 0) {
      filteredVehicles = filteredVehicles.filter(vehicle => {
        const searchLower = searchTerms.map(term => term.toLowerCase());
        return searchLower.some(term => 
          (vehicle.vehicle_number || '').toLowerCase().includes(term) ||
          (vehicle.model || '').toLowerCase().includes(term) ||
          (vehicle.type || '').toLowerCase().includes(term) ||
          (vehicle.owner?.name || '').toLowerCase().includes(term) ||
          (vehicle.owner?.email || '').toLowerCase().includes(term) ||
          (vehicle.owner?.phone || '').toLowerCase().includes(term)
        );
      });
    }

    // Apply status filter
    if (filterStatus !== 'all') {
      filteredVehicles = filteredVehicles.filter(vehicle => 
        getVehicleVStatus(vehicle) === filterStatus
      );
    }

    // Apply type filter
    if (filterType !== 'all') {
      filteredVehicles = filteredVehicles.filter(vehicle => 
        vehicle.type === filterType
      );
    }

    // Apply sorting
    filteredVehicles.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle nested owner properties
      if (sortField.startsWith('owner.')) {
        const ownerField = sortField.split('.')[1];
        aValue = a.owner?.[ownerField] || '';
        bValue = b.owner?.[ownerField] || '';
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filteredVehicles;
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleFilterStatus = (e) => {
    setFilterStatus(e.target.value);
  };

  const handleFilterType = (e) => {
    setFilterType(e.target.value);
  };

  // Function to determine vehicle's v_status
  const getVehicleVStatus = (vehicle) => {
    if (vehicle.v_status === 'Maintenance') {
      return 'Maintenance';
    }
    if (!vehicle.owner_id) {
      return 'Available';
    }
    return vehicle.owner?.is_online ? 'Active' : 'InActive';
  };

  // Update local search when header search changes
  useEffect(() => {
    if (search) {
      setSearchTerm(search);
    }
  }, [search]);

  if (loading) {
    return (
      <div className="dashboard-container">
        <AdminHeader />
        <div className="main-content">
          <AdminSidebar />
          <div className="dashboard-content">
            <div className="loading">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-vehicle-management">
      
      <AdminHeader />
      <div className="main-content">
        <AdminSidebar />
        <div className="dashboard-content">
        <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
          <FaArrowLeft /> Back
        </button>
        <h1>Vehicle Management</h1>
          {error && <div className="error-message">{error}</div>}
          
          <div className="vehicle-header">
            <div className="search-filter-container">
              <input 
                type="text" 
                placeholder="Search vehicles..." 
                className="search-input"
                value={searchTerm}
                onChange={handleSearch}
              />
              <select 
                className="filter-select"
                value={filterStatus}
                onChange={handleFilterStatus}
              >
                <option value="all">All Status</option>
                <option value="Active">Active</option>
                <option value="InActive">InActive</option>
                <option value="Available">Available</option>
                <option value="Maintenance">Maintenance</option>
              </select>
              <select 
                className="filter-select"
                value={filterType}
                onChange={handleFilterType}
              >
                <option value="all">All Types</option>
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
            <button className="add-button" onClick={() => setIsAddModalOpen(true)} disabled={loading}>
              + ADD VEHICLE
            </button>
          </div>

          <div className="vehicle-table-container">
            <table className="vehicle-table">
              <thead>
                <tr>
                  <th onClick={() => handleSort('vehicle_number')}>
                    Vehicle Number {sortField === 'vehicle_number' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </th>
                  <th onClick={() => handleSort('type')}>
                    Type {sortField === 'type' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </th>
                  <th onClick={() => handleSort('model')}>
                    Model {sortField === 'model' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </th>
                  <th onClick={() => handleSort('fastag_id')}>
                    Fastag ID {sortField === 'fastag_id' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </th>
                  <th onClick={() => handleSort('v_status')}>
                    Status {sortField === 'v_status' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </th>
                  <th onClick={() => handleSort('owner.name')}>
                    Driver/Owner {sortField === 'owner.name' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </th>
                  <th onClick={() => handleSort('owner.email')}>
                    Contact {sortField === 'owner.email' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {getFilteredAndSortedVehicles().map((vehicle) => (
                  <tr key={vehicle._id}>
                    <td>{vehicle.vehicle_number}</td>
                    <td>{vehicle.type}</td>
                    <td>{vehicle.model}</td>
                    <td>{vehicle.fastag_id || '-'}</td>
                    <td>
                      <span className={`status-badge ${getVehicleVStatus(vehicle).toLowerCase()}`}>
                        {getVehicleVStatus(vehicle)}
                      </span>
                    </td>
                    <td>
                      {vehicle.owner ? (
                        <>
                          <div>{vehicle.owner.name}</div>
                          <div className="text-gray-500">{vehicle.owner.phone}</div>
                        </>
                      ) : (
                        <span className="text-gray-400">Not assigned</span>
                      )}
                    </td>
                    <td>
                      {vehicle.owner ? (
                        <>
                          <div>{vehicle.owner.email}</div>
                          <div className="text-gray-500">{vehicle.owner.phone}</div>
                        </>
                      ) : (
                        <span className="text-gray-400">Not assigned</span>
                      )}
                    </td>
                    <td>
                      <button
                        className="action-icon edit"
                        onClick={() => handleEdit(vehicle)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="action-icon delete"
                        onClick={() => handleDelete(vehicle._id)}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Available Vehicles Table */}
          <div className="available-vehicles-section">
            <h3 className="section-title">Available Vehicles</h3>
            <div className="vehicle-table-container">
              <table className="vehicle-table">
                <thead>
                  <tr>
                    <th>Vehicle Number</th>
                    <th>Type</th>
                    <th>Model</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles
                    .filter(vehicle => vehicle.v_status === 'Available')
                    .map((vehicle) => (
                      <tr key={vehicle._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {vehicle.vehicle_number}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {vehicle.type}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {vehicle.model}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span className="status-badge available">
                            Available
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal */}
          {isAddModalOpen && (
            <div className="modal-overlay">
              <div className="modal">
                <h2>{editIndex !== null ? 'Edit Vehicle' : 'Add Vehicle'}</h2>
                <input
                  name="vehicle_number"
                  value={vehicleForm.vehicle_number}
                  onChange={handleChange}
                  placeholder="Vehicle Number"
                  disabled={loading}
                />
                <select name="type" value={vehicleForm.type} onChange={handleChange} disabled={loading}>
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
                <input
                  name="model"
                  value={vehicleForm.model}
                  onChange={handleChange}
                  placeholder="Model"
                  disabled={loading}
                />
                <input
                  name="fastag_id"
                  value={vehicleForm.fastag_id}
                  onChange={handleChange}
                  placeholder="Fastag ID (Optional)"
                  disabled={loading}
                />
                <select 
                  name="owner_id" 
                  value={vehicleForm.owner_id} 
                  onChange={handleChange}
                  disabled={loading}
                >
                  <option value="">Select Owner/Driver</option>
                  {availableUsers.map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.phone})
                    </option>
                  ))}
                </select>
                <select 
                  name="v_status" 
                  value={vehicleForm.v_status} 
                  onChange={handleChange} 
                  disabled={loading}
                >
                  <option value="Available">Available</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
                <div className="modal-actions">
                  <button
                    onClick={() => {
                      setIsAddModalOpen(false);
                      setEditIndex(null);
                      resetForm();
                    }}
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button onClick={editIndex !== null ? handleUpdateVehicle : handleAddVehicle} disabled={loading}>
                    {editIndex !== null ? 'Update' : 'Add'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VehicleManagement;
