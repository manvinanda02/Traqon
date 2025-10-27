import React, { useState, useEffect } from 'react';
import AdminHeader from '../components/AdminHeader';
import AdminSidebar from '../components/AdminSidebar';
import { FaUserCircle, FaEdit, FaCamera, FaLock, FaArrowLeft, FaKey } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminProfile.css';

const AdminProfile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Admin'
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [forgotStep, setForgotStep] = useState(1); // 1: Email, 2: OTP+Password
  const [forgotPasswordData, setForgotPasswordData] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAdminProfile();
  }, []);

  const fetchAdminProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('userToken');
      if (!token) {
        setError('No authentication token found');
        return;
      }

      // Get admin ID from token
      const adminId = localStorage.getItem('adminId');
      if (!adminId) {
        setError('Admin ID not found. Please log in again.');
        return;
      }

      console.log('Fetching admin profile for ID:', adminId);

      const response = await axios.get(`/api/admin/profile/${adminId}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data) {
        console.log('Admin profile data received:', response.data);
        setFormData({
          ...response.data,
          role: 'Admin'
        });
        if (response.data.profileImage) {
          setProfileImage(response.data.profileImage);
        }
      }
    } catch (error) {
      console.error('Error fetching admin profile:', error);
      if (error.response?.status === 401) {
        setError('Session expired. Please log in again.');
      } else if (error.response?.status === 404) {
        setError('Admin profile not found.');
      } else {
        setError(error.response?.data?.message || 'Failed to fetch profile data');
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

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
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
        const adminId = localStorage.getItem('adminId');
        
        const response = await axios.post(`/api/admin/profile/${adminId}/image`, formData, {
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
      const adminId = localStorage.getItem('adminId');
      
      if (!token || !adminId) {
        setError('Authentication information not found');
        return;
      }

      await axios.put(`/api/admin/profile/${adminId}`, formData, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      setSuccess('Profile updated successfully');
      setIsEditing(false);
      // Refresh profile data after successful update
      await fetchAdminProfile();
    } catch (error) {
      console.error('Error updating admin profile:', error);
      setError(error.response?.data?.message || 'Failed to update profile');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    try {
      const token = localStorage.getItem('userToken');
      const adminId = localStorage.getItem('adminId');
      
      if (!token || !adminId) {
        setError('Authentication information not found');
        return;
      }

      await axios.put(`/api/admin/profile/${adminId}/password`, {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      }, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      setSuccess('Password updated successfully');
      setIsChangingPassword(false);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Error updating password:', error);
      setError(error.response?.data?.message || 'Failed to update password');
    }
  };

  const handleForgotPasswordChange = (e) => {
    const { name, value } = e.target;
    setForgotPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Email -> Send OTP
  const handleForgotPasswordRequest = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!forgotPasswordData.email) {
      setError('Please enter your admin email');
      return;
    }
    try {
      await axios.post('/api/auth/admin/forgot-password-request', {
        email: forgotPasswordData.email
      });
      setForgotStep(2);
      setSuccess('OTP sent to your email (or check server logs)');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to send OTP');
    }
  };

  // OTP + New Password -> Reset
  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (forgotPasswordData.newPassword !== forgotPasswordData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    try {
      await axios.post('/api/auth/admin/forgot-password', {
        email: forgotPasswordData.email,
        otp: forgotPasswordData.otp,
        newPassword: forgotPasswordData.newPassword
      });
      setSuccess('Password reset successful. Please login with your new password.');
      setIsForgotPassword(false);
      setForgotStep(1);
      setForgotPasswordData({
        email: '',
        otp: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to reset password');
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
        <AdminHeader />
        <div className="main-content">
          <AdminSidebar />
          <div className="dashboard-content">
            <div className="admin-profile">
              <div className="loading">Loading profile...</div>
            </div>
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
          <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
            <FaArrowLeft /> Back
          </button>
          <div className="admin-profile">
            <div className="profile-header">
              <h2>Admin Profile</h2>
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

              <>
                {isForgotPassword ? (
                  <form onSubmit={forgotStep === 1 ? handleForgotPasswordRequest : handleForgotPasswordSubmit} className="profile-form">
                    {forgotStep === 1 ? (
                      <>
                        <div className="form-group">
                          <label>Email</label>
                          <input
                            type="email"
                            name="email"
                            value={forgotPasswordData.email}
                            onChange={handleForgotPasswordChange}
                            required
                          />
                        </div>
                        <div className="form-actions">
                          <button type="submit" className="save-button">Send OTP</button>
                          <button
                            type="button"
                            className="cancel-button"
                            onClick={() => {
                              setIsForgotPassword(false);
                              setForgotStep(1);
                              setForgotPasswordData({
                                email: '',
                                otp: '',
                                newPassword: '',
                                confirmPassword: ''
                              });
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="form-group">
                          <label>OTP</label>
                          <input
                            type="text"
                            name="otp"
                            value={forgotPasswordData.otp}
                            onChange={handleForgotPasswordChange}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>New Password</label>
                          <input
                            type="password"
                            name="newPassword"
                            value={forgotPasswordData.newPassword}
                            onChange={handleForgotPasswordChange}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Confirm New Password</label>
                          <input
                            type="password"
                            name="confirmPassword"
                            value={forgotPasswordData.confirmPassword}
                            onChange={handleForgotPasswordChange}
                            required
                          />
                        </div>
                        <div className="form-actions">
                          <button type="submit" className="save-button">Reset Password</button>
                          <button
                            type="button"
                            className="cancel-button"
                            onClick={() => {
                              setIsForgotPassword(false);
                              setForgotStep(1);
                              setForgotPasswordData({
                                email: '',
                                otp: '',
                                newPassword: '',
                                confirmPassword: ''
                              });
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </>
                    )}
                  </form>
                ) : isChangingPassword ? (
                  <form onSubmit={handlePasswordSubmit} className="profile-form">
                    <div className="form-group">
                      <label>Current Password</label>
                      <input
                        type="password"
                        name="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>New Password</label>
                      <input
                        type="password"
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Confirm New Password</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={passwordData.confirmPassword}
                        onChange={handlePasswordChange}
                        required
                      />
                    </div>

                    <div className="form-actions">
                      <button type="submit" className="save-button">Update Password</button>
                      <button 
                        type="button" 
                        className="cancel-button"
                        onClick={() => {
                          setIsChangingPassword(false);
                          setPasswordData({
                            currentPassword: '',
                            newPassword: '',
                            confirmPassword: ''
                          });
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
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
                      <label>Role</label>
                      <input
                        type="text"
                        name="role"
                        value={formData.role}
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
                            fetchAdminProfile(); // Reset form data to original values
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </form>
                )}
              </>
            </div>

            {!isEditing && !isChangingPassword && !isForgotPassword && (
              <div className="profile-actions">
                <button 
                  className="edit-button"
                  onClick={() => setIsEditing(true)}
                >
                  <FaEdit /> Edit Profile
                </button>
                <button 
                  className="password-button"
                  onClick={() => setIsChangingPassword(true)}
                >
                  <FaLock /> Change Password
                </button>
                <button 
                  className="forgot-password-button"
                  onClick={() => setIsForgotPassword(true)}
                >
                  <FaKey /> Forgot Password
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;