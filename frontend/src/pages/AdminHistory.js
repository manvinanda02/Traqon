import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaFilter, FaDownload, FaMapMarkerAlt, FaCreditCard, FaSignal, FaArrowLeft } from 'react-icons/fa';
import AdminHeader from '../components/AdminHeader';
import AdminSidebar from '../components/AdminSidebar';
import { unifiedTrackingService } from '../services/unifiedTrackingService';
import API from '../services/api';
import { useSearch } from '../contexts/SearchContext';
import './AdminHistory.css';

const AdminHistory = () => {
  const navigate = useNavigate();
  const { search, setSearch } = useSearch();
  const [historyType, setHistoryType] = useState('allocation');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, [historyType]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      let response;
      switch (historyType) {
        case 'allocation':
          // Get all task allocations
          response = await API.get('/allocations');
          console.log('Raw allocation data:', response);
          const allocations = response.data || [];
          console.log('Processed allocations:', allocations);
          setData(allocations);
          break;

        case 'fastag':
          // Get Fastag logs from unified tracking
          response = await unifiedTrackingService.getAllLogs('fastag');
          console.log('Fastag data:', response);
          // Handle both direct array response and response with data property
          const fastagData = Array.isArray(response) ? response : (response?.data || []);
          console.log('Processed Fastag data:', fastagData);
          setData(fastagData);
          break;

        case 'sim':
          response = await unifiedTrackingService.getAllLogs('sim');
          console.log('SIM data:', response);
          // Handle both direct array response and response with data property
          const simData = Array.isArray(response) ? response : (response?.data || []);
          console.log('Processed SIM data:', simData);
          setData(simData);
          break;

        case 'gps':
          response = await unifiedTrackingService.getAllLogs('gps');
          console.log('GPS data:', response);
          // Handle both direct array response and response with data property
          const gpsData = Array.isArray(response) ? response : (response?.data || []);
          console.log('Processed GPS data:', gpsData);
          setData(gpsData);
          break;

        default:
          setData([]);
      }
    } catch (err) {
      console.error('API Error:', err);
      setError(err.response?.data?.message || 'Failed to load history data');
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get vehicle details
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

  // Helper function to get user details
  const getUserDetails = (item) => {
    if (!item) return { name: '-', contact: '-' };
    
    const user = item.user_id || {};
    return {
      name: user.name || '-',
      contact: user.phone || user.email || '-'
    };
  };

  // Filter data based on search and date range
  const filterData = (data) => {
    if (!data || !Array.isArray(data)) {
      console.log('Invalid data received:', data);
      return [];
    }

    return data.filter(item => {
      if (!item) return false;

      const vehicleDetails = getVehicleDetails(item);
      const userDetails = getUserDetails(item);
      const searchLower = search.toLowerCase();
      
      // Search in vehicle and user details
      const matchesSearch = 
        (vehicleDetails.vehicle_number?.toLowerCase() || '').includes(searchLower) ||
        (vehicleDetails.type?.toLowerCase() || '').includes(searchLower) ||
        (userDetails.name?.toLowerCase() || '').includes(searchLower) ||
        (userDetails.contact?.toLowerCase() || '').includes(searchLower) ||
        (item.source?.location?.toLowerCase() || '').includes(searchLower) ||
        (item.destination?.location?.toLowerCase() || '').includes(searchLower);

      // Filter by date range if set
      const itemDate = new Date(item.date || item.created_at);
      const matchesDateRange = 
        (!dateRange.start || itemDate >= new Date(dateRange.start)) &&
        (!dateRange.end || itemDate <= new Date(dateRange.end));

      // Filter by status if not 'all'
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

      return matchesSearch && matchesDateRange && matchesStatus;
    });
  };

  // Export data to CSV
  const exportToCSV = (data, type) => {
    const headers = {
      allocation: ['Task ID', 'Vehicle Number', 'Vehicle Type', 'Driver Name', 'Contact', 'Source', 'Destination', 'Start Date', 'End Date', 'Status'],
      fastag: ['Fastag ID', 'Vehicle Number', 'Vehicle Type', 'Toll Name', 'Toll Amount', 'Transaction Date', 'Status'],
      sim: ['SIM Number', 'Vehicle Number', 'Vehicle Type', 'Signal Strength', 'Network Type', 'Location', 'Timestamp', 'Status'],
      gps: ['Vehicle Number', 'Vehicle Type', 'Location', 'Speed', 'Heading', 'Timestamp']
    };

    const csvContent = [
      headers[type].join(','),
      ...data.map(item => {
        const vehicleDetails = getVehicleDetails(item);
        const userDetails = getUserDetails(item);
        
        switch (type) {
          case 'allocation':
            return [
              `"${item._id || ''}"`,
              `"${vehicleDetails.vehicle_number}"`,
              `"${vehicleDetails.type}"`,
              `"${userDetails.name}"`,
              `"${userDetails.contact}"`,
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
          case 'sim':
            return [
              `"${item.sim_number || '-'}"`,
              `"${vehicleDetails.vehicle_number}"`,
              `"${vehicleDetails.type}"`,
              `"${item.signal_strength || '-'} dBm"`,
              `"${item.network_type || '-'}"`,
              `"${item.latitude || '-'}, ${item.longitude || '-'}"`,
              `"${new Date(item.timestamp).toLocaleString()}"`,
              `"${item.connection_status ? 'Connected' : 'Disconnected'}"`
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
    <div className="admin-history">
      
      <AdminHeader />
      <div className="main-content">
        <AdminSidebar />
        <div className="dashboard-content">
        <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
          <FaArrowLeft /> Back
        </button>
          <div className="history-header">
            <h2>Tracking History</h2>
            <div className="history-actions">
              <div className="search-bar">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search by vehicle, driver, or location..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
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
              className={historyType === 'sim' ? 'active' : ''}
              onClick={() => setHistoryType('sim')}
            >
              <FaSignal /> SIM Tracking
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
                        <th>Vehicle</th>
                        <th>Driver</th>
                        <th>Contact</th>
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
                        const userDetails = getUserDetails(allocation);
                        return (
                          <tr key={allocation._id}>
                            <td title={allocation._id}>{allocation._id}</td>
                            <td title={vehicleDetails.vehicle_number}>
                              {vehicleDetails.vehicle_number}
                              <br />
                              <small>{vehicleDetails.type}</small>
                            </td>
                            <td title={userDetails.name}>{userDetails.name}</td>
                            <td title={userDetails.contact}>{userDetails.contact}</td>
                            <td title={allocation.source?.location || '-'}>
                              {allocation.source?.location || '-'}
                            </td>
                            <td title={allocation.destination?.location || '-'}>
                              {allocation.destination?.location || '-'}
                            </td>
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
                        <th>Vehicle</th>
                        <th>Amount</th>
                        <th>Toll Location</th>
                        <th>Timestamp</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filterData(data).map((transaction) => {
                        const vehicleDetails = getVehicleDetails(transaction);
                        console.log('Fastag transaction:', transaction); // Debug log
                        return (
                          <tr key={transaction._id}>
                            <td>{transaction.fastag_id || vehicleDetails.fastag_id}</td>
                            <td title={vehicleDetails.vehicle_number}>
                              {vehicleDetails.vehicle_number}
                              <br />
                              <small>{vehicleDetails.type}</small>
                            </td>
                            <td>₹{transaction.toll_amount || 0}</td>
                            <td>{transaction.toll_name || '-'}</td>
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
                        <th>Vehicle</th>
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
                            <td title={vehicleDetails.vehicle_number}>
                              {vehicleDetails.vehicle_number}
                              <br />
                              <small>{vehicleDetails.type}</small>
                            </td>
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
                        <th>Vehicle</th>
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
                            <td title={vehicleDetails.vehicle_number}>
                              {vehicleDetails.vehicle_number}
                              <br />
                              <small>{vehicleDetails.type}</small>
                            </td>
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

export default AdminHistory;
