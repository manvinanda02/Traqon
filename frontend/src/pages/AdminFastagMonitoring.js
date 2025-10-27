import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import Header from '../components/Header';
import AdminSidebar from '../components/AdminSidebar';
import api from '../services/api';
import { useSearch } from '../contexts/SearchContext';
import './FastagMonitoring.css';

const AdminFastagMonitoring = () => {
  const navigate = useNavigate();
  const { search } = useSearch();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        const response = await api.get('/fastag-tracking/logs');
        setLogs(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch Fastag logs');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  // Helper function to get vehicle details from log
  const getVehicleDetails = (log) => {
    if (!log?.task_id?.vehicle_id) return { fastag_id: '-', type: '-', vehicle_number: '-' };
    
    return {
      fastag_id: log.task_id.vehicle_id.fastag_id || '-',
      type: log.task_id.vehicle_id.type || '-',
      vehicle_number: log.task_id.vehicle_id.vehicle_number || '-'
    };
  };

  // Helper function to get transaction details
  const getTransactionDetails = (log) => {
    if (!log?.fastag_transaction_id) return { amount: '-', status: '-' };
    
    return {
      amount: log.fastag_transaction_id.amount || '-',
      status: log.fastag_transaction_id.transaction_status || '-'
    };
  };

  // Suppose vehicles is your array of vehicle objects
  const filteredLogs = logs.filter(log =>
    (log.task_id?.vehicle_id?.vehicle_number || '')
      .toLowerCase()
      .includes(search.toLowerCase()) ||
    (log.task_id?.vehicle_id?.type || '')
      .toLowerCase()
      .includes(search.toLowerCase())
    // Add more fields as needed
  );

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="admin-fastag-monitoring">
      
      <Header />
      <div className="main-content">
        <AdminSidebar />
        <div className="dashboard-content">
        <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
          <FaArrowLeft /> Back
        </button>
          <h1>Fastag Monitoring</h1>
          <div className="fastag-status">
            <div className="logs-table">
              <table>
                <thead>
                  <tr>
                    <th>Fastag ID</th>
                    <th>Vehicle Number</th>
                    <th>Vehicle Type</th>
                    <th>Amount</th>
                    <th>Toll Location</th>
                    <th>Direction</th>
                    <th>Timestamp</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => {
                    const vehicleDetails = getVehicleDetails(log);
                    const transactionDetails = getTransactionDetails(log);
                    return (
                      <tr key={log._id}>
                        <td>{vehicleDetails.fastag_id}</td>
                        <td>{vehicleDetails.vehicle_number}</td>
                        <td>{vehicleDetails.type}</td>
                        <td>₹{transactionDetails.amount}</td>
                        <td>{log.toll_name}</td>
                        <td>{log.direction}</td>
                        <td>{new Date(log.timestamp).toLocaleString()}</td>
                        <td>{transactionDetails.status}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminFastagMonitoring;
