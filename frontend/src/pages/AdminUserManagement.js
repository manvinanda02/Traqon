import React, { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import AdminHeader from '../components/AdminHeader';
import AdminSidebar from '../components/AdminSidebar';
import './AdminUserManagement.css';
import {
  fetchUserRequests,
  updateUserRequestStatus,
  fetchAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getUserById,
  deleteUserRequest
} from "../services/userService";
import { useSearch } from '../contexts/SearchContext';

const AdminUserManagement = () => {
  const navigate = useNavigate();
  const { search } = useSearch();
  const [activeTab, setActiveTab] = useState('users');
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [selectedUser, setSelectedUser] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    driving_license: '',
    vehicle_number: '',
    u_status: 'Offline'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('Fetching data...');
      const [reqRes, userRes] = await Promise.all([
        fetchUserRequests(),
        fetchAllUsers(),
      ]);
      console.log('Requests response:', reqRes);
      console.log('Users response:', userRes);
      console.log('Users data:', userRes.data);
      console.log('First user vehicle:', userRes.data[0]?.vehicle_id);
      setRequests(reqRes.data);
      setUsers(userRes.data);
    } catch (error) {
      console.error('Detailed error:', {
        message: error.message,
        response: error.response,
        request: error.request
      });
      setError(error.response?.data?.message || 'Failed to load data. Please try again.');
    }
    setLoading(false);
  };

  const handleRequestAction = async (id, status) => {
    setError(null);
    try {
      console.log('Updating request status:', { id, status });
      
      // If request is rejected, delete it first
      if (status === 'Rejected') {
        await deleteUserRequest(id);
        console.log('Request deleted successfully');
        setSuccess('Request rejected and deleted successfully');
      } else {
        // For approval, update status
        const response = await updateUserRequestStatus(id, status);
        console.log('Update response:', response);
        setSuccess(`Request ${status.toLowerCase()} successfully`);
      }
      
      await loadData(); // Reload data after successful operation
    } catch (error) {
      console.error('Error handling request:', error);
      setError(error.response?.data?.message || `Failed to ${status.toLowerCase()} request. Please try again.`);
    }
  };

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    setError(null);
    setSuccess(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await createUser(formData);
      setSuccess('User created successfully');
      setShowModal(false);
      loadData();
      resetForm();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create user. Please try again.');
      console.error('Error creating user:', error);
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await updateUser(selectedUser._id, formData);
      setSuccess('User updated successfully');
      setShowModal(false);
      loadData();
      resetForm();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update user. Please try again.');
      console.error('Error updating user:', error);
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      setError(null);
      setSuccess(null);
      try {
        await deleteUser(id);
        setSuccess('User deleted successfully');
        loadData();
      } catch (error) {
        setError('Failed to delete user. Please try again.');
        console.error('Error deleting user:', error);
      }
    }
  };

  const handleEditUser = async (user) => {
    setError(null);
    try {
      // Fetch complete user details
      const response = await getUserById(user._id);
      const userDetails = response.data;
      
      setSelectedUser(userDetails);
      setFormData({
        name: userDetails.name,
        email: userDetails.email,
        phone: userDetails.phone,
        address: userDetails.address || '',
        driving_license: userDetails.driving_license,
        vehicle_number: userDetails.vehicle_id ? userDetails.vehicle_id.vehicle_number : '',
        u_status: userDetails.u_status
      });
      setModalMode('edit');
      setShowModal(true);
    } catch (error) {
      console.error('Error fetching user details:', error);
      setError('Failed to load user details. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      driving_license: '',
      vehicle_number: '',
      u_status: 'Offline'
    });
    setSelectedUser(null);
    setModalMode('create');
  };

  const filteredUsers = users.filter(user =>
    (user.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (user.email || '').toLowerCase().includes(search.toLowerCase()) ||
    (user.phone || '').toLowerCase().includes(search.toLowerCase()) ||
    (user.address || '').toLowerCase().includes(search.toLowerCase()) ||
    (user.driving_license || '').toLowerCase().includes(search.toLowerCase()) ||
    (user.vehicle_id?.vehicle_number || '').toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="admin-user-management">
      
      <AdminHeader />
      <div className="main-content">
        <AdminSidebar />
        <div className="dashboard-content">
        <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
          <FaArrowLeft /> Back
        </button>
          <h1>User Management</h1>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <div className="tabs-container">
            <div className={`tab ${activeTab === 'users' ? 'active' : ''}`} onClick={() => handleTabClick('users')}>
              USERS
            </div>
            <div className={`tab ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => handleTabClick('requests')}>
              REQUESTS
            </div>
          </div>

          <div className="tab-content">
            {activeTab === 'users' ? (
              <div className="user-table">
                <div className="table-header">
                  <h2>All Users</h2>
                  <button className="add-user-btn" onClick={() => {
                    resetForm();
                    setModalMode('create');
                    setShowModal(true);
                  }}> + Add New User</button>
                </div>
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Address</th>
                      <th>Driving License</th>
                      <th>Vehicle Number</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(user => (
                      <tr key={user._id}>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>{user.phone}</td>
                        <td>{user.address}</td>
                        <td>{user.driving_license}</td>
                        <td>{user.vehicle_id ? user.vehicle_id.vehicle_number : 'Not Assigned'}</td>
                        <td>{user.u_status}</td>
                        <td>
                          <button className="edit-btn" onClick={() => handleEditUser(user)}>Edit</button>
                          <button className="delete-btn" onClick={() => handleDeleteUser(user._id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="request-table">
                <h2>User Requests</h2>
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Address</th>
                      <th>Driving License</th>
                      <th>Vehicle Number</th>
                      <th>Requested At</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map(req => (
                      <tr key={req._id}>
                        <td>{req.name}</td>
                        <td>{req.email}</td>
                        <td>{req.phone}</td>
                        <td>{req.address}</td>
                        <td>{req.driving_license}</td>
                        <td>{req.vehicle_number || '-'}</td>
                        <td>{req.requested_at ? new Date(req.requested_at).toLocaleString() : '-'}</td>
                        <td>
                          <button onClick={() => handleRequestAction(req._id, "Approved")}>Approve</button>
                          <button onClick={() => handleRequestAction(req._id, "Rejected")}>Reject</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal for Create/Edit User */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => {
              setShowModal(false);
              resetForm();
            }}>×</button>
            <h2>{modalMode === 'create' ? 'Create New User' : 'Edit User'}</h2>
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}
            <form onSubmit={modalMode === 'create' ? handleCreateUser : handleUpdateUser}>
              <div className="form-group">
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter user's full name"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter user's email address"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Enter user's phone number"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="address">Address</label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Enter user's address"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="driving_license">Driving License</label>
                <input
                  id="driving_license"
                  type="text"
                  name="driving_license"
                  value={formData.driving_license}
                  onChange={handleInputChange}
                  placeholder="Enter driving license number"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="vehicle_number">Vehicle Number</label>
                <input
                  id="vehicle_number"
                  type="text"
                  name="vehicle_number"
                  value={formData.vehicle_number}
                  onChange={handleInputChange}
                  placeholder="Enter vehicle number (optional)"
                />
              </div>
              <div className="form-group">
                <label htmlFor="u_status">Status</label>
                <select
                  id="u_status"
                  name="u_status"
                  value={formData.u_status}
                  onChange={handleInputChange}
                  required
                >
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                  <option value="Not Using">Not Using</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}>Cancel</button>
                <button type="submit">{modalMode === 'create' ? 'Create User' : 'Update User'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUserManagement;
