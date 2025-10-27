// src/pages/History.js
import React, { useState, useEffect } from 'react';
import {   FaDownload, FaMapMarkerAlt, FaCreditCard, FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import { unifiedTrackingService } from '../services/unifiedTrackingService';
import API from '../services/api';
import { useSearch } from '../contexts/SearchContext';
import './History.css';

const History = () => {
  const { search } = useSearch();
  const [historyType, setHistoryType] = useState('allocation');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [statusFilter, setStatusFilter] = useState('all');
  const navigate = useNavigate();

  // Get userId from localStorage or auth context
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line
  }, [historyType]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      let response;
      switch (historyType) {
        case 'allocation':
          // Get only this user's allocations
          response = await API.get('/allocations/my');
          setData(response.data || []);
          break;
        case 'fastag':
          response = await unifiedTrackingService.getUserLogs(userId, { logType: 'fastag' });
          setData(Array.isArray(response) ? response : (response?.data || []));
          break;
       
        case 'gps':
          response = await unifiedTrackingService.getUserLogs(userId, { logType: 'gps' });
          setData(Array.isArray(response) ? response : (response?.data || []));
          break;
        default:
          setData([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load history data');
    } finally {
      setLoading(false);
    }
  };

  // Helper functions (reuse from AdminHistory)
  const getVehicleDetails = (item) => {
    if (!item) return { fastag_id: '-', type: '-', vehicle_number: '-', model: '-' };
    const vehicle = item.vehicle_id || {};
    return {
      fastag_id: vehicle.fastag_id || '-',
      type: vehicle.type || '-',
      vehicle_number: vehicle.vehicle_number || '-',
      model: vehicle.model || '-'
    };
  };

  const getUserDetails = (item) => {
    if (!item) return { name: '-', contact: '-' };
    const user = item.user_id || {};
    return {
      name: user.name || '-',
      contact: user.phone || user.email || '-'
    };
  };

  // Filtering logic (reuse from AdminHistory)
  const filterData = (data) => {
    if (!data || !Array.isArray(data)) return [];
    return data.filter(item => {
      if (!item) return false;
      const vehicleDetails = getVehicleDetails(item);
      const userDetails = getUserDetails(item);
      const searchLower = search.toLowerCase();
      const matchesSearch =
        (vehicleDetails.vehicle_number?.toLowerCase() || '').includes(searchLower) ||
        (vehicleDetails.type?.toLowerCase() || '').includes(searchLower) ||
        (userDetails.name?.toLowerCase() || '').includes(searchLower) ||
        (userDetails.contact?.toLowerCase() || '').includes(searchLower) ||
        (item.source?.location?.toLowerCase() || '').includes(searchLower) ||
        (item.destination?.location?.toLowerCase() || '').includes(searchLower);
      const itemDate = new Date(item.date || item.created_at || item.timestamp);
      const matchesDateRange =
        (!dateRange.start || itemDate >= new Date(dateRange.start)) &&
        (!dateRange.end || itemDate <= new Date(dateRange.end));
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesSearch && matchesDateRange && matchesStatus;
    });
  };

  // Export to CSV (reuse from AdminHistory)
  const exportToCSV = (data, type) => {
    const headers = {
      allocation: ['Task ID', 'Vehicle Number', 'Vehicle Type', 'Source', 'Destination', 'Start Date', 'End Date', 'Status'],
      fastag: ['Fastag ID', 'Vehicle Number', 'Vehicle Type', 'Toll Name', 'Toll Amount', 'Transaction Date', 'Status'],
      sim: ['SIM Number', 'Vehicle Number', 'Vehicle Type', 'Signal Strength', 'Network Type', 'Location', 'Timestamp', 'Status'],
      gps: ['Vehicle Number', 'Vehicle Type', 'Location', 'Speed', 'Heading', 'Timestamp']
    };
    const csvContent = [
      headers[type].join(','),
      ...data.map(item => {
        const vehicleDetails = getVehicleDetails(item);
        
        switch (type) {
          case 'allocation':
            return [
              `"${item._id || ''}"`,
              `"${vehicleDetails.vehicle_number}"`,
              `"${vehicleDetails.type}"`,
              `"${item.source?.location || '-'}"`,
              `"${item.destination?.location || '-'}"`,
              `"${item.date ? new Date(item.date).toLocaleString() : '-'}"`,
              `"${item.end_date ? new Date(item.end_date).toLocaleString() : '-'}"`,
              `"${item.status || 'Pending'}"`
            ].join(',');
          case 'fastag':
            return [
              `"${vehicleDetails.fastag_id}"`,
              `"${vehicleDetails.vehicle_number}"`,
              `"${vehicleDetails.type}"`,
              `"${item.toll_name || '-'}"`,
              `"₹${item.toll_amount || 0}"`,
              `"${new Date(item.timestamp).toLocaleString()}"`,
              `"${item.transaction_status || 'Success'}"`
            ].join(',');
          
          case 'gps':
            return [
              `"${vehicleDetails.vehicle_number}"`,
              `"${vehicleDetails.type}"`,
              `"${item.latitude || '-'}, ${item.longitude || '-'}"`,
              `"${item.speed || 0} km/h"`,
              `"${item.heading || 0}°"`,
              `"${new Date(item.timestamp).toLocaleString()}"`
            ].join(',');
          default:
            return '';
        }
      })
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${type}_history_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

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
            <h2>History</h2>
          </div>
          <div className="history-header">
            <h2>My Tracking History</h2>
            <div className="history-actions">
              
              <div className="date-filter">
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                />
                <span>to</span>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="status-filter"
              >
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="in_transit">In Transit</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <button
                className="export-btn"
                onClick={() => exportToCSV(
                  historyType === 'allocation' ? data :
                  historyType === 'fastag' ? data :
                  historyType === 'sim' ? data : data,
                  historyType
                )}
              >
                <FaDownload /> Export
              </button>
            </div>
          </div>

          <div className="history-tabs">
            <button
              className={historyType === 'allocation' ? 'active' : ''}
              onClick={() => setHistoryType('allocation')}
            >
              <FaMapMarkerAlt /> Allocation History
            </button>
            <button
              className={historyType === 'fastag' ? 'active' : ''}
              onClick={() => setHistoryType('fastag')}
            >
              <FaCreditCard /> Fastag Transactions
            </button>
            
            <button
              className={historyType === 'gps' ? 'active' : ''}
              onClick={() => setHistoryType('gps')}
            >
              <FaMapMarkerAlt /> GPS Tracking
            </button>
          </div>

          <div className="history-table-wrapper">
            {loading ? (
              <div className="loading">Loading...</div>
            ) : error ? (
              <div className="error">{error}</div>
            ) : (
              <div className="history-table">
                {historyType === 'allocation' && (
                  <table>
                    <thead>
                      <tr>
                        <th>Task ID</th>
                        <th>Vehicle Number</th>
                        <th>Vehicle Type</th>
                        <th>Source</th>
                        <th>Destination</th>
                        <th>Start Date</th>
                        <th>End Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filterData(data).map((allocation) => {
                        const vehicleDetails = getVehicleDetails(allocation);
                        return (
                          <tr key={allocation._id}>
                            <td title={allocation._id}>{allocation._id}</td>
                            <td title={vehicleDetails.vehicle_number}>{vehicleDetails.vehicle_number}</td>
                            <td title={vehicleDetails.type}>{vehicleDetails.type}</td>
                            <td title={allocation.source?.location || '-'}>{allocation.source?.location || '-'}</td>
                            <td title={allocation.destination?.location || '-'}>{allocation.destination?.location || '-'}</td>
                            <td>{allocation.date ? new Date(allocation.date).toLocaleString() : '-'}</td>
                            <td>{allocation.end_date ? new Date(allocation.end_date).toLocaleString() : '-'}</td>
                            <td>
                              <span className={`status-badge ${allocation.status || 'pending'}`}>
                                {allocation.status || 'Pending'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}

                {historyType === 'fastag' && (
                  <table>
                    <thead>
                      <tr>
                        <th>Fastag ID</th>
                        <th>Vehicle Number</th>
                        <th>Vehicle Type</th>
                        <th>Toll Name</th>
                        <th>Toll Amount</th>
                        <th>Transaction Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filterData(data).map((transaction) => {
                        const vehicleDetails = getVehicleDetails(transaction);
                        return (
                          <tr key={transaction._id}>
                            <td>{transaction.fastag_id || vehicleDetails.fastag_id}</td>
                            <td title={vehicleDetails.vehicle_number}>{vehicleDetails.vehicle_number}</td>
                            <td title={vehicleDetails.type}>{vehicleDetails.type}</td>
                            <td>{transaction.toll_name || '-'}</td>
                            <td>₹{transaction.toll_amount || 0}</td>
                            <td>{new Date(transaction.timestamp).toLocaleString()}</td>
                            <td>
                              <span className="status-badge success">
                                Success
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}

                {historyType === 'sim' && (
                  <table>
                    <thead>
                      <tr>
                        <th>SIM Number</th>
                        <th>Vehicle Number</th>
                        <th>Vehicle Type</th>
                        <th>Signal Strength</th>
                        <th>Network</th>
                        <th>Location</th>
                        <th>Timestamp</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filterData(data).map((log) => {
                        const vehicleDetails = getVehicleDetails(log);
                        return (
                          <tr key={log._id}>
                            <td>{log.sim_number}</td>
                            <td title={vehicleDetails.vehicle_number}>{vehicleDetails.vehicle_number}</td>
                            <td title={vehicleDetails.type}>{vehicleDetails.type}</td>
                            <td>{log.signal_strength} dBm</td>
                            <td>{log.network_type}</td>
                            <td>{log.latitude}, {log.longitude}</td>
                            <td>{new Date(log.timestamp).toLocaleString()}</td>
                            <td>
                              <span className={`status-badge ${log.connection_status ? 'connected' : 'disconnected'}`}>
                                {log.connection_status ? 'Connected' : 'Disconnected'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}

                {historyType === 'gps' && (
                  <table>
                    <thead>
                      <tr>
                        <th>Vehicle Number</th>
                        <th>Vehicle Type</th>
                        <th>Location</th>
                        <th>Speed</th>
                        <th>Heading</th>
                        <th>Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filterData(data).map((log) => {
                        const vehicleDetails = getVehicleDetails(log);
                        return (
                          <tr key={log._id}>
                            <td title={vehicleDetails.vehicle_number}>{vehicleDetails.vehicle_number}</td>
                            <td title={vehicleDetails.type}>{vehicleDetails.type}</td>
                            <td>{log.latitude}, {log.longitude}</td>
                            <td>{log.speed} km/h</td>
                            <td>{log.heading}°</td>
                            <td>{new Date(log.timestamp).toLocaleString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default History;
