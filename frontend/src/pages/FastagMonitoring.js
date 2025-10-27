// src/pages/FastagMonitoring.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { getMyFastagLogs } from '../services/fastagService'; // ya api.js
import { useSearch } from '../contexts/SearchContext';
import './FastagMonitoring.css';

const FastagMonitoring = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { search } = useSearch();

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        const data = await getMyFastagLogs();
        setLogs(data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch Fastag logs');
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter(log =>
    (log.task_id?.vehicle_id?.vehicle_number || '')
      .toLowerCase()
      .includes(search.toLowerCase())
  );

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
            <h2>Fastag Monitoring</h2>
          </div>
          <div className="table-container">
            <table className="monitoring-table">
              <thead>
                <tr>
                  <th>Vehicle Number</th>
                  <th>Toll</th>
                  <th>Toll Amount</th>
                  <th>Date</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="placeholder-row">Loading...</td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="5" className="placeholder-row">{error}</td>
                  </tr>
                ) : filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="placeholder-row">No data available</td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log._id}>
                      <td>{log.task_id?.vehicle_id?.vehicle_number || '-'}</td>
                      <td>{log.toll_name || '-'}</td>
                      <td>{log.fastag_transaction_id?.amount ? `₹${log.fastag_transaction_id.amount}` : '-'}</td>
                      <td>{log.timestamp ? new Date(log.timestamp).toLocaleDateString() : '-'}</td>
                      <td>{log.timestamp ? new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FastagMonitoring;
