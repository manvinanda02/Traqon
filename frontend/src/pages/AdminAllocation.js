import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/AdminHeader';
import AdminSidebar from '../components/AdminSidebar';
import { FaMapMarkerAlt, FaEdit, FaTrash, FaArrowLeft } from 'react-icons/fa';
import Select from 'react-select';
import './AdminAllocation.css';
import {
  getAllocations,
  createAllocation,
  updateAllocation,
  deleteAllocation
} from '../services/allocationService';
import { getVehicles, getAvailableUsers } from '../services/vehicleService';
import MapPicker from '../components/MapPicker';
import { useSearch } from '../contexts/SearchContext';
import LocationAutocomplete from '../components/LocationAutocomplete';
import '../components/LocationAutocomplete.css';

const initialForm = {
  user_id: '',
  vehicle_id: '',
  date: '',
  source: '',
  destination: '',
  status: 'assigned',
};

const AdminAllocation = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [allocations, setAllocations] = useState([]);
  const [users, setUsers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editId, setEditId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [disableUserSelect, setDisableUserSelect] = useState(false);
  const [disableVehicleSelect, setDisableVehicleSelect] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [mapPickerOpen, setMapPickerOpen] = useState(false);
  const [mapPickerField, setMapPickerField] = useState(null); // 'source' or 'destination'
  const { search } = useSearch();

  // Fetch allocations, users, vehicles
  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [allocs, usersList, vehiclesList] = await Promise.all([
        getAllocations(),
        getAvailableUsers(),
        getVehicles(),
      ]);
      console.log('Fetched Users List:', usersList);
      console.log('Fetched Allocations:', allocs);
      setAllocations(allocs);
      setUsers(usersList);
      setVehicles(vehiclesList);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};
    const currentDate = new Date();
    const selectedDate = new Date(form.date);

    if (!form.user_id) errors.user_id = 'User is required';
    if (!form.vehicle_id) errors.vehicle_id = 'Vehicle is required';
    if (!form.date) errors.date = 'Date is required';
    if (!form.source) errors.source = 'Source location is required';
    if (!form.destination) errors.destination = 'Destination location is required';

    if (selectedDate < currentDate) {
      errors.date = 'Cannot select past date';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleUserChange = (selectedOption) => {
    if (selectedOption) {
      const userId = selectedOption.value;
      const selectedUser = users.find(u => u._id === userId);
      
      if (selectedUser?.vehicle_id) {
        setForm(prev => ({ 
          ...prev, 
          user_id: userId, 
          vehicle_id: selectedUser.vehicle_id 
        }));
        setDisableVehicleSelect(true);
      } else {
        setForm(prev => ({ 
          ...prev, 
          user_id: userId, 
          vehicle_id: '' 
        }));
        setDisableVehicleSelect(false);
      }
      setDisableUserSelect(false);
      setFormErrors(prev => ({ ...prev, user_id: '' }));
    } else {
      setForm(prev => ({ ...prev, user_id: '' }));
    }
  };

  const handleVehicleChange = (selectedOption) => {
    if (selectedOption) {
      const vehicleId = selectedOption.value;
      const selectedVehicle = vehicles.find(v => v._id === vehicleId);
      
      if (selectedVehicle?.owner_id) {
        setForm(prev => ({ 
          ...prev, 
          vehicle_id: vehicleId, 
          user_id: selectedVehicle.owner_id 
        }));
        setDisableUserSelect(true);
      } else {
        setForm(prev => ({ 
          ...prev, 
          vehicle_id: vehicleId 
        }));
        setDisableUserSelect(false);
      }
      setDisableVehicleSelect(false);
      setFormErrors(prev => ({ ...prev, vehicle_id: '' }));
    } else {
      setForm(prev => ({ ...prev, vehicle_id: '' }));
    }
  };

  const handleCancel = () => {
    setForm(initialForm);
    setEditId(null);
    setModalOpen(false);
    setFormErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError(null);
    try {
      // Format the data according to the backend model
      const allocationData = {
        user_id: form.user_id,
        vehicle_id: form.vehicle_id,
        date: form.date,
        source: {
          location: form.source,
          coordinates: form.source_coordinates || ''
        },
        destination: {
          location: form.destination,
          coordinates: form.destination_coordinates || ''
        },
        status: form.status || 'assigned'
      };

      if (editId) {
        await updateAllocation(editId, allocationData);
      } else {
        await createAllocation(allocationData);
      }
      await fetchAllData();
      handleCancel();
    } catch (err) {
      console.error('Error saving allocation:', err);
      setError(err.message || 'Failed to save allocation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (allocation) => {
    const selectedUser = users.find(u => u._id === (allocation.user_id?._id || allocation.user_id));
    const selectedVehicle = vehicles.find(v => v._id === (allocation.vehicle_id?._id || allocation.vehicle_id));
    // Format date as YYYY-MM-DD for input type="date"
    const date = allocation.date
      ? new Date(allocation.date).toISOString().split('T')[0]
      : '';
    setForm({
      user_id: allocation.user_id?._id || allocation.user_id,
      vehicle_id: allocation.vehicle_id?._id || allocation.vehicle_id,
      date,
      source: allocation.source?.location || '',
      source_coordinates: allocation.source?.coordinates || '',
      destination: allocation.destination?.location || '',
      destination_coordinates: allocation.destination?.coordinates || '',
      status: allocation.status || 'assigned'
    });
    setEditId(allocation._id);
    setModalOpen(true);
    setDisableUserSelect(!!selectedVehicle?.owner_id);
    setDisableVehicleSelect(!!selectedUser?.vehicle_id);
    setFormErrors({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task allocation?')) return;
    setLoading(true);
    setError(null);
    try {
      await deleteAllocation(id);
      await fetchAllData();
    } catch (err) {
      console.error('Error deleting allocation:', err);
      setError(err.message || 'Failed to delete allocation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setForm(initialForm);
    setEditId(null);
    setModalOpen(true);
    setDisableUserSelect(false);
    setDisableVehicleSelect(false);
    setFormErrors({});
  };

  // Helper: Get users without active allocation
  const getAvailableUsersForDropdown = () => {
    console.log('=== Getting Available Users for Dropdown ===');
    console.log('Current Users State:', users);
    
    // Map users to dropdown format
    const dropdownUsers = users.map(user => ({
      value: user._id,
      label: `${user.name} (${user.email})`,
      key: user._id
    }));

    console.log('Dropdown Users:', dropdownUsers);
    return dropdownUsers;
  };

  // Helper: Get vehicles that are available for assignment
  const getAvailableVehiclesForDropdown = () => {
    const activeVehicleIds = allocations
      .filter(a => a.status === 'assigned' || a.status === 'in_transit')
      .map(a => a.vehicle_id);
    
    return vehicles
      .filter(v => !v.owner_id && !activeVehicleIds.includes(v._id) && v.v_status !== 'Maintenance')
      .map(vehicle => ({
        value: vehicle._id,
        label: `${vehicle.vehicle_number} (${vehicle.model})`,
        key: vehicle._id
      }));
  };

  // Map Picker handlers
  const openMapPicker = (field) => {
    setMapPickerField(field);
    setMapPickerOpen(true);
  };

  const closeMapPicker = () => {
    setMapPickerOpen(false);
    setMapPickerField(null);
  };

  const handleMapSelect = (locationData) => {
    if (locationData) {
      setForm(prev => ({
        ...prev,
        [mapPickerField]: locationData.address,
        [`${mapPickerField}_coordinates`]: `${locationData.coordinates.lat},${locationData.coordinates.lng}`
      }));
      // Clear error when location is selected
      if (formErrors[mapPickerField]) {
        setFormErrors(prev => ({ ...prev, [mapPickerField]: '' }));
      }
    }
    closeMapPicker();
  };

  // Add status update functionality
  const handleStatusChange = async (allocationId, newStatus) => {
    if (!window.confirm(`Are you sure you want to change the status to ${newStatus}?`)) return;
    setLoading(true);
    setError(null);
    try {
      const allocation = allocations.find(a => a._id === allocationId);
      if (!allocation) throw new Error('Allocation not found');
      const updateData = {
        ...allocation,
        status: newStatus
      };
      await updateAllocation(allocationId, updateData);
      await fetchAllData();
    } catch (err) {
      console.error('Error updating status:', err);
      setError(err.message || 'Failed to update status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Suppose vehicles is your array of vehicle objects
  const filteredVehicles = vehicles.filter(vehicle =>
    (vehicle.vehicle_number || '')
      .toLowerCase()
      .includes(search.toLowerCase()) ||
    (vehicle.type || '')
      .toLowerCase()
      .includes(search.toLowerCase())
    // Add more fields as needed
  );

  // New: Filter allocations based on search
  const filteredAllocations = allocations.filter(a =>
    (a.user_id?.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (a.vehicle_id?.vehicle_number || '').toLowerCase().includes(search.toLowerCase()) ||
    (a.vehicle_id?.model || '').toLowerCase().includes(search.toLowerCase()) ||
    (a.source?.location || '').toLowerCase().includes(search.toLowerCase()) ||
    (a.destination?.location || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-allocation">
      
      <Header />
      <div className="main-content">
        <AdminSidebar />
        <div className="dashboard-content">
        <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
          <FaArrowLeft /> Back
        </button>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h2>Task Allocations</h2>
            <button className="ok-btn" onClick={openCreateModal}>+ New Task Allocation</button>
          </div>
          {error && <div className="error-message">{error}</div>}
          {loading && <div className="loading">Loading...</div>}
          <div style={{ overflowX: 'auto', marginBottom: 32 }}>
            <table className="vehicle-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Vehicle</th>
                  <th>Date</th>
                  <th>Source</th>
                  <th>Destination</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAllocations.map((a) => (
                  <tr key={a._id}>
                    <td>{a.user_id?.name || a.user_id?.email || 'N/A'}</td>
                    <td>{a.vehicle_id?.vehicle_number || a.vehicle_id?.model || 'N/A'}</td>
                    <td>{new Date(a.date).toLocaleDateString()}</td>
                    <td className="truncate-cell" title={a.source?.location}>{a.source?.location || 'N/A'}</td>
                    <td className="truncate-cell" title={a.destination?.location}>{a.destination?.location || 'N/A'}</td>
                    <td>
                      <select
                        value={a.status}
                        onChange={(e) => handleStatusChange(a._id, e.target.value)}
                        className={`status-select ${a.status.toLowerCase()}`}
                        disabled={loading}
                      >
                        <option value="assigned">Assigned</option>
                        <option value="in_transit">In Transit</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <button 
                        className="action-icon" 
                        onClick={() => handleEdit(a)}
                        disabled={loading}
                        title="Edit allocation"
                      >
                        <FaEdit />
                      </button>
                      <button 
                        className="action-icon delete" 
                        onClick={() => handleDelete(a._id)}
                        disabled={loading}
                        title="Delete allocation"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))}
                {allocations.length === 0 && !loading && (
                  <tr><td colSpan={7} style={{ textAlign: 'center' }}>No task allocations found.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Modal for Create/Edit */}
          {modalOpen && (
            <div className="modal-overlay">
              <div className="modal modern-modal">
                <h2 style={{ marginBottom: 16 }}>{editId ? 'Edit Task Allocation' : 'New Task Allocation'}</h2>
                <form onSubmit={handleSubmit} className="allocation-form modern-form">
                  <div className="form-section">
                    <div className="allocation-row">
                      <div className="allocation-field">
                        <label>User</label>
                        <Select
                          value={getAvailableUsersForDropdown().find(option => option.value === form.user_id)}
                          onChange={handleUserChange}
                          options={getAvailableUsersForDropdown()}
                          isDisabled={disableUserSelect}
                          isClearable
                          placeholder="Select User"
                          className={`react-select ${formErrors.user_id ? 'error' : ''}`}
                          classNamePrefix="select"
                        />
                        {formErrors.user_id && <span className="error-text">{formErrors.user_id}</span>}
                        {disableUserSelect && (
                          <span className="auto-badge">Auto-selected: This vehicle is already assigned to a user.</span>
                        )}
                      </div>
                      <div className="allocation-field">
                        <label>Vehicle</label>
                        <Select
                          value={getAvailableVehiclesForDropdown().find(option => option.value === form.vehicle_id)}
                          onChange={handleVehicleChange}
                          options={getAvailableVehiclesForDropdown()}
                          isDisabled={disableVehicleSelect}
                          isClearable
                          placeholder="Select Vehicle"
                          className={`react-select ${formErrors.vehicle_id ? 'error' : ''}`}
                          classNamePrefix="select"
                        />
                        {formErrors.vehicle_id && <span className="error-text">{formErrors.vehicle_id}</span>}
                        {disableVehicleSelect && (
                          <span className="auto-badge">Auto-selected: This user is already assigned to a vehicle.</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="form-section">
                    <div className="allocation-row">
                      <div className="allocation-field">
                        <label>Date</label>
                        <input 
                          type="date" 
                          name="date" 
                          value={form.date} 
                          onChange={handleChange} 
                          required 
                          className={`modern-input ${formErrors.date ? 'error' : ''}`}
                          min={new Date().toISOString().split('T')[0]}
                        />
                        {formErrors.date && <span className="error-text">{formErrors.date}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="form-section">
                    <div className="allocation-row">
                      <div className="allocation-field">
                        <label>Source</label>
                        <LocationAutocomplete
                          value={form.source}
                          onChange={(e) => handleChange(e)}
                          onSelect={(location) => {
                            setForm(prev => ({
                              ...prev,
                              source: location.address,
                              source_coordinates: `${location.coordinates.lat},${location.coordinates.lng}`
                            }));
                            if (formErrors.source) {
                              setFormErrors(prev => ({ ...prev, source: '' }));
                            }
                          }}
                          placeholder="Start location"
                          error={formErrors.source}
                          onMapClick={() => openMapPicker('source')}
                        />
                      </div>
                      <div className="allocation-field">
                        <label>Destination</label>
                        <LocationAutocomplete
                          value={form.destination}
                          onChange={(e) => handleChange(e)}
                          onSelect={(location) => {
                            setForm(prev => ({
                              ...prev,
                              destination: location.address,
                              destination_coordinates: `${location.coordinates.lat},${location.coordinates.lng}`
                            }));
                            if (formErrors.destination) {
                              setFormErrors(prev => ({ ...prev, destination: '' }));
                            }
                          }}
                          placeholder="End location"
                          error={formErrors.destination}
                          onMapClick={() => openMapPicker('destination')}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="modal-actions">
                    <button type="button" onClick={handleCancel} className="cancel-btn modern-btn">Cancel</button>
                    <button type="submit" className="ok-btn modern-btn" disabled={loading}>
                      {loading ? 'Saving...' : (editId ? 'Update' : 'Create')}
                    </button>
                  </div>
                </form>
                {/* Map Picker Modal */}
                {mapPickerOpen && (
                  <MapPicker
                    open={mapPickerOpen}
                    onClose={closeMapPicker}
                    onSelect={handleMapSelect}
                    initialPosition={(() => {
                      const coordStr = form[mapPickerField + '_coordinates'];
                      if (coordStr && typeof coordStr === 'string' && coordStr.includes(',')) {
                        const [latStr, lngStr] = coordStr.split(',');
                        const lat = parseFloat(latStr);
                        const lng = parseFloat(lngStr);
                        if (!isNaN(lat) && !isNaN(lng)) {
                          return { lat, lng };
                        }
                      }
                      return undefined;
                    })()}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminAllocation;
