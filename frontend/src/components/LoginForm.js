import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './LoginForm.css';

const LoginForm = () => {
    const [role, setRole] = useState('user');
    const [contact, setContact] = useState('');
    const [otp, setOtp] = useState('');
    const [password, setPassword] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Admin forgot password state
    const [isForgotPassword, setIsForgotPassword] = useState(false);
    const [adminForgotStep, setAdminForgotStep] = useState(1); // 1: Request OTP, 2: Enter OTP & new password
    const [adminForgot, setAdminForgot] = useState({
        email: '',
        otp: '',
        newPassword: '',
        confirmPassword: ''
    });

    const navigate = useNavigate();

    const handleRequestOTP = async () => {
        if (contact) {
            try {
                await axios.post('/api/auth/request-otp', { contact, role });
                setOtpSent(true);
                setSuccess('OTP sent successfully');
                setError('');
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to send OTP');
                setSuccess('');
            }
        } else {
            setError('Enter a valid contact');
            setSuccess('');
        }
    };

    const handleLogin = async () => {
        const payload = role === 'user' ? { contact, otp, role } : { contact, password, role };
        try {
            const res = await axios.post('/api/auth/login', payload);
            if (!res.data.token) {
                throw new Error('No token received from server');
            }
            localStorage.setItem('userToken', res.data.token);
            if (role === 'user' && res.data.user) {
                localStorage.setItem('userId', res.data.user.id);
                localStorage.setItem('userName', res.data.user.name);
            } else if (role === 'admin' && res.data.admin) {
                localStorage.setItem('adminId', res.data.admin.id);
                localStorage.setItem('adminName', res.data.admin.name);
            }
            axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
            if (role === 'user') {
                navigate('/user/dashboard');
            } else {
                navigate('/admin/dashboard');
            }
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message || 'Server error';
            alert('Login failed: ' + errorMessage);
            localStorage.removeItem('userToken');
        }
    };

    // Admin forgot password handlers
    const handleAdminForgotRequest = async () => {
        if (!adminForgot.email) {
            alert('Please enter your admin email');
            return;
        }
        try {
            await axios.post('/api/auth/admin/forgot-password-request', {
                email: adminForgot.email
            });
            setAdminForgotStep(2);
            alert('OTP sent to your email');
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to send OTP');
        }
    };

    const handleAdminForgotSubmit = async (e) => {
        e.preventDefault();
        if (adminForgot.newPassword !== adminForgot.confirmPassword) {
            alert('Passwords do not match');
            return;
        }
        try {
            await axios.post('/api/auth/admin/forgot-password', {
                email: adminForgot.email,
                otp: adminForgot.otp,
                newPassword: adminForgot.newPassword
            });
            alert('Password reset successful. Please login with your new password.');
            setIsForgotPassword(false);
            setAdminForgotStep(1);
            setAdminForgot({
                email: '',
                otp: '',
                newPassword: '',
                confirmPassword: ''
            });
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to reset password');
        }
    };

    if (isForgotPassword && role === 'admin') {
        return (
            <div className="login-box">
                <h2>Admin Reset Password</h2>
                {adminForgotStep === 1 ? (
                    <>
                        <div className="form-group">
                            <label htmlFor="adminEmail">Admin Email:</label>
                            <input
                                type="email"
                                id="adminEmail"
                                value={adminForgot.email}
                                onChange={e => setAdminForgot(prev => ({ ...prev, email: e.target.value }))}
                                required
                            />
                        </div>
                        <div className="form-actions">
                            <button className="primary-btn" onClick={handleAdminForgotRequest}>Send OTP</button>
                            <button
                                type="button"
                                className="link-btn"
                                onClick={() => {
                                    setIsForgotPassword(false);
                                    setAdminForgotStep(1);
                                    setAdminForgot({
                                        email: '',
                                        otp: '',
                                        newPassword: '',
                                        confirmPassword: ''
                                    });
                                    setError('');
                                    setSuccess('');
                                }}
                            >
                                Back to Login
                            </button>
                        </div>
                    </>
                ) : (
                    <form onSubmit={handleAdminForgotSubmit}>
                        <div className="form-group">
                            <label htmlFor="adminOtp">OTP:</label>
                            <input
                                type="text"
                                id="adminOtp"
                                value={adminForgot.otp}
                                onChange={e => setAdminForgot(prev => ({ ...prev, otp: e.target.value }))}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="adminNewPassword">New Password:</label>
                            <input
                                type="password"
                                id="adminNewPassword"
                                value={adminForgot.newPassword}
                                onChange={e => setAdminForgot(prev => ({ ...prev, newPassword: e.target.value }))}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="adminConfirmPassword">Confirm Password:</label>
                            <input
                                type="password"
                                id="adminConfirmPassword"
                                value={adminForgot.confirmPassword}
                                onChange={e => setAdminForgot(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                required
                            />
                        </div>
                        <div className="form-actions">
                            <button type="submit" className="primary-btn">Reset Password</button>
                            <button
                                type="button"
                                className="link-btn"
                                onClick={() => {
                                    setIsForgotPassword(false);
                                    setAdminForgotStep(1);
                                    setAdminForgot({
                                        email: '',
                                        otp: '',
                                        newPassword: '',
                                        confirmPassword: ''
                                    });
                                    setError('');
                                    setSuccess('');
                                }}
                            >
                                Back to Login
                            </button>
                        </div>
                    </form>
                )}
            </div>
        );
    }

    return (
        <div className="login-box">
            <h2>Login</h2>
            <div className="form-group">
                <label htmlFor="role">Role:</label>
                <select id="role" value={role} onChange={e => setRole(e.target.value)}>
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                </select>
            </div>
            <div className="form-group">
                <label htmlFor="contact">Email/Phone:</label>
                <input
                    type="text"
                    id="contact"
                    value={contact}
                    onChange={e => setContact(e.target.value)}
                />
            </div>
            {role === 'user' ? (
                <>
                    {otpSent ? (
                        <div className="form-group">
                            <label htmlFor="otp">OTP:</label>
                            <input
                                type="text"
                                id="otp"
                                value={otp}
                                onChange={e => setOtp(e.target.value)}
                            />
                        </div>
                    ) : (
                        <button className="otp-btn" onClick={handleRequestOTP}>Request OTP</button>
                    )}
                </>
            ) : (
                <>
                    <div className="form-group">
                        <label htmlFor="password">Password:</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                        />
                    </div>
                    <button
                        type="button"
                        className="link-btn"
                        onClick={() => setIsForgotPassword(true)}
                    >
                        Forgot Password?
                    </button>
                </>
            )}
            <button className="primary-btn" onClick={handleLogin}>Login</button>
        </div>
    );
};

export default LoginForm;
