import React, { useState, useEffect } from 'react';
import { FaMapMarkerAlt, FaCreditCard, FaSignal, FaFilter, FaSync } from 'react-icons/fa';
import API from '../services/api';
import './UnifiedTrackingLogs.css';

const LogTypeIcon = ({ type }) => {
  switch (type) {
    case 'gps':
      return <FaMapMarkerAlt className="log-icon gps" />;
    case 'sim':
      return <FaSignal className="log-icon sim" />;
    case 'fastag':
      return <FaCreditCard className="log-icon fastag" />;
    default:
      return null;
  }
};

// Initial mock data
const initialMockLogs = [
  {
    _id: '1',
    log_type: 'gps',
    latitude: 28.6139,
    longitude: 77.2090,
    timestamp: new Date(),
    speed: 65,
    heading: 180
  },
  {
    _id: '2',
    log_type: 'sim',
    latitude: 28.6129,
    longitude: 77.2080,
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    sim_number: '9876543210',
    signal_strength: 4,
    network_type: '4G',
    connection_status: true
  },
  {
    _id: '3',
    log_type: 'fastag',
    latitude: 28.6119,
    longitude: 77.2070,
    timestamp: new Date(Date.now() - 1000 * 60 * 60),
    toll_name: 'Delhi Toll Plaza',
    toll_amount: 150,
    fastag_id: 'FT123456',
    transaction_id: 'TXN987654'
  }
];

const UnifiedTrackingLogs = ({ userId, vehicleId, taskId, selectedRowData, onClose }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const limit = 20;

  // Initialize logs with actual data
  useEffect(() => {
    const logsWithActualData = initialMockLogs.map(log => {
      if (log.log_type === 'sim') {
        return {
          ...log,
          sim_number: selectedRowData?.Contact || log.sim_number
        };
      }
      if (log.log_type === 'fastag') {
        return {
          ...log,
          fastag_id: selectedRowData?.Fastag_ID || log.fastag_id
        };
      }
      return log;
    });
    setLogs(logsWithActualData);
    setLoading(false);
  }, [selectedRowData]);

  // Generate a new log entry and save to database
  const generateAndSaveLog = async (type) => {
    try {
      // Use the provided IDs or fallback to mock IDs
      const logData = {
        user_id: userId || '6838c6cb1ae27f945ce54f2b',
        vehicle_id: vehicleId || '6838c6cb1ae27f945ce54f2c',
        task_id: taskId || '6838c6cb1ae27f945ce54f2d',
        log_type: type
      };
      
      // Add type-specific fields
      switch (type) {
        case 'gps':
          logData.speed = Math.floor(Math.random() * 100);
          logData.heading = Math.floor(Math.random() * 360);
          break;
        case 'sim':
          // Use the actual SIM number from the selected row
          logData.sim_number = selectedRowData?.Contact;
          if (!logData.sim_number) {
            console.warn('No SIM number found in selectedRowData');
            logData.sim_number = `98${Math.floor(Math.random() * 100000000)}`;
          }
          logData.signal_strength = Math.floor(Math.random() * 5);
          logData.network_type = ['2G', '3G', '4G', '5G'][Math.floor(Math.random() * 4)];
          logData.connection_status = Math.random() > 0.1;
          break;
        case 'fastag':
          // Use the actual Fastag ID from the selected row
          logData.fastag_id = selectedRowData?.Fastag_ID;
          if (!logData.fastag_id) {
            console.warn('No Fastag ID found in selectedRowData');
            logData.fastag_id = `FT${Math.floor(Math.random() * 1000000)}`;
          }
          logData.toll_name = `Toll Plaza ${Math.floor(Math.random() * 10) + 1}`;
          logData.toll_amount = Math.floor(Math.random() * 500) + 50;
          logData.transaction_id = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
          break;
      }
      
      // Send to backend
      const response = await API.post('/logs/generate', logData);
      
      if (response.data && response.data.success) {
        // Add the new log to the state
        setLogs(prevLogs => [response.data.log, ...prevLogs]);
        console.log(`New ${type} log saved to database`);
      }
    } catch (error) {
      console.error(`Error saving ${type} log:`, error);
      
      // If API fails, still add a mock log to the UI
      const baseLatitude = 28.61;
      const baseLongitude = 77.20;
      
      // Add small random offset to coordinates
      const latitude = baseLatitude + (Math.random() - 0.5) * 0.01;
      const longitude = baseLongitude + (Math.random() - 0.5) * 0.01;
      
      const mockLog = {
        _id: Date.now().toString() + Math.floor(Math.random() * 1000),
        log_type: type,
        latitude,
        longitude,
        timestamp: new Date(),
        user_id: userId || '6838c6cb1ae27f945ce54f2b',
        vehicle_id: vehicleId || '6838c6cb1ae27f945ce54f2c',
        task_id: taskId || '6838c6cb1ae27f945ce54f2d'
      };

      // Add type-specific fields to mock log
      switch (type) {
        case 'gps':
          mockLog.speed = Math.floor(Math.random() * 100);
          mockLog.heading = Math.floor(Math.random() * 360);
          break;
        case 'sim':
          mockLog.sim_number = selectedRowData?.Contact;
          if (!mockLog.sim_number) {
            console.warn('No SIM number found in selectedRowData');
            mockLog.sim_number = `98${Math.floor(Math.random() * 100000000)}`;
          }
          mockLog.signal_strength = Math.floor(Math.random() * 5);
          mockLog.network_type = ['2G', '3G', '4G', '5G'][Math.floor(Math.random() * 4)];
          mockLog.connection_status = Math.random() > 0.1;
          break;
        case 'fastag':
          mockLog.fastag_id = selectedRowData?.Fastag_ID;
          if (!mockLog.fastag_id) {
            console.warn('No Fastag ID found in selectedRowData');
            mockLog.fastag_id = `FT${Math.floor(Math.random() * 1000000)}`;
          }
          mockLog.toll_name = `Toll Plaza ${Math.floor(Math.random() * 10) + 1}`;
          mockLog.toll_amount = Math.floor(Math.random() * 500) + 50;
          mockLog.transaction_id = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
          break;
      }
      
      setLogs(prevLogs => [mockLog, ...prevLogs]);
    }
  };

  // Set up intervals for different log types
  useEffect(() => {
    // GPS logs every 1-2 minutes
    const gpsInterval = setInterval(() => {
      generateAndSaveLog('gps');
    }, (60 + Math.random() * 60) * 1000); // 1-2 minutes
    
    // SIM logs every 15-20 minutes
    const simInterval = setInterval(() => {
      generateAndSaveLog('sim');
    }, (15 * 60 + Math.random() * 5 * 60) * 1000); // 15-20 minutes
    
    // Fastag logs every 1-2 hours
    const fastagInterval = setInterval(() => {
      generateAndSaveLog('fastag');
    }, (60 * 60 + Math.random() * 60 * 60) * 1000); // 1-2 hours
    
    // For demo purposes, add logs more frequently
    const demoGpsInterval = setInterval(() => {
      generateAndSaveLog('gps');
    }, 10000); // Every 10 seconds for demo
    
    const demoSimInterval = setInterval(() => {
      generateAndSaveLog('sim');
    }, 30000); // Every 30 seconds for demo
    
    const demoFastagInterval = setInterval(() => {
      generateAndSaveLog('fastag');
    }, 60000); // Every 60 seconds for demo
    
    return () => {
      clearInterval(gpsInterval);
      clearInterval(simInterval);
      clearInterval(fastagInterval);
      clearInterval(demoGpsInterval);
      clearInterval(demoSimInterval);
      clearInterval(demoFastagInterval);
    };
  }, [userId, vehicleId, taskId]);

  // Handle filter change
  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
  };

  // Refresh logs
  const refreshLogs = () => {
    // Just reset the filter to show all logs
    setFilter('all');
  };

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  // Render log details based on type
  const renderLogDetails = (log) => {
    switch (log.log_type) {
      case 'gps':
        return (
          <>
            <div className="log-detail">
              <strong>Speed:</strong> {log.speed || 'N/A'} km/h
            </div>
            <div className="log-detail">
              <strong>Heading:</strong> {log.heading || 'N/A'}°
            </div>
          </>
        );
      case 'sim':
        return (
          <>
            <div className="log-detail">
              <strong>SIM:</strong> {log.sim_number || 'N/A'}
            </div>
            <div className="log-detail">
              <strong>Signal:</strong> {log.signal_strength || 'N/A'} dBm
            </div>
            <div className="log-detail">
              <strong>Network:</strong> {log.network_type || 'N/A'}
            </div>
            <div className="log-detail">
              <strong>Status:</strong> {log.connection_status ? 'Connected' : 'Disconnected'}
            </div>
          </>
        );
      case 'fastag':
        return (
          <>
            <div className="log-detail">
              <strong>Toll:</strong> {log.toll_name || 'N/A'}
            </div>
            <div className="log-detail">
              <strong>Amount:</strong> ₹{log.toll_amount || 'N/A'}
            </div>
            <div className="log-detail">
              <strong>Fastag ID:</strong> {log.fastag_id || 'N/A'}
            </div>
            <div className="log-detail">
              <strong>Transaction:</strong> {log.transaction_id || 'N/A'}
            </div>
          </>
        );
      default:
        return null;
    }
  };

  // Filter logs based on selected type
  const filteredLogs = filter === 'all' 
    ? logs 
    : logs.filter(log => log.log_type === filter);

  return (
    <div className="unified-tracking-logs">
      <div className="logs-header">
        <h3>Tracking Logs (Live Updates)</h3>
        <div className="logs-actions">
          <div className="filter-buttons">
            <button 
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => handleFilterChange('all')}
            >
              All
            </button>
            <button 
              className={`filter-btn ${filter === 'gps' ? 'active' : ''}`}
              onClick={() => handleFilterChange('gps')}
            >
              <FaMapMarkerAlt /> GPS
            </button>
            <button 
              className={`filter-btn ${filter === 'sim' ? 'active' : ''}`}
              onClick={() => handleFilterChange('sim')}
            >
              <FaSignal /> SIM
            </button>
            <button 
              className={`filter-btn ${filter === 'fastag' ? 'active' : ''}`}
              onClick={() => handleFilterChange('fastag')}
            >
              <FaCreditCard /> Fastag
            </button>
          </div>
          <button className="refresh-btn" onClick={refreshLogs} disabled={loading}>
            <FaSync className={loading ? 'spinning' : ''} />
          </button>
        </div>
      </div>

      <div className="logs-container">
        {loading ? (
          <div className="logs-loading">Loading logs...</div>
        ) : error ? (
          <div className="logs-error">{error}</div>
        ) : filteredLogs.length === 0 ? (
          <div className="logs-empty">No logs found</div>
        ) : (
          <>
            <div className="logs-list">
              {filteredLogs.map((log) => (
                <div key={log._id} className={`log-item ${log.log_type}`}>
                  <div className="log-header">
                    <LogTypeIcon type={log.log_type} />
                    <div className="log-timestamp">{formatTimestamp(log.timestamp)}</div>
                  </div>
                  <div className="log-content">
                    <div className="log-location">
                      <strong>Location:</strong> {log.latitude.toFixed(6)}, {log.longitude.toFixed(6)}
                    </div>
                    {renderLogDetails(log)}
                  </div>
                </div>
              ))}
            </div>
            
            {hasMore && (
              <div className="load-more">
                <button 
                  className="load-more-btn" 
                  onClick={() => {}} 
                  disabled={loading}
                >
                  {loading ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default UnifiedTrackingLogs;