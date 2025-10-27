import React, { useState, useEffect } from 'react';
import { FaMapMarkerAlt, FaCreditCard, FaSignal, FaSearch, FaHistory, FaArrowLeft } from 'react-icons/fa';
import Modal from '../components/Modal';
import LeafletLiveMap from '../components/LeafletLiveMap';
import AdminHeader from '../components/AdminHeader';
import AdminSidebar from '../components/AdminSidebar';
import './AdminUnifiedTracking.css';
import { getAllocations } from '../services/allocationService';
import { unifiedTrackingService } from '../services/unifiedTrackingService';
import EnhancedLeafletMap from '../components/EnhancedLeafletMap';
import UnifiedTrackingLogs from '../components/UnifiedTrackingLogs';
import { useNavigate } from 'react-router-dom';
import { useSearch } from '../contexts/SearchContext';

const statusColor = {
  'in_transit': '#4caf50',  // Green for active trips
  'completed': '#2196f3',   // Blue for completed trips
  'cancelled': '#f44336',   // Red for cancelled trips
  'assigned': '#ff9800',    // Orange for assigned trips
  'active': '#4caf50',      // For tracking icons
  'pending': '#ff9800',     // For tracking icons
  'inactive': '#f44336'     // For tracking icons
};

const getStatusBadge = (status) => {
  switch(status) {
    case 'in_transit':
      return <span style={{ color: statusColor.in_transit }}>In Transit</span>;
    case 'completed':
      return <span style={{ color: statusColor.completed }}>Completed</span>;
    case 'cancelled':
      return <span style={{ color: statusColor.cancelled }}>Cancelled</span>;
    case 'assigned':
      return <span style={{ color: statusColor.assigned }}>Assigned</span>;
    case 'pending':
      return <span style={{ color: statusColor.pending }}>Pending</span>;
    default:
      return <span style={{ color: '#666' }}>{status}</span>;
  }
};

const AdminUnifiedTracking = () => {
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState({ 
    open: false, 
    type: '', 
    allocation: null, 
    loading: false, 
    error: null, 
    details: null,
    source: '',
    destination: ''
  });
  const [search, setSearch] = useState('');
  const [trackingData, setTrackingData] = useState({
    gps: null,
    sim: null,
    fastag: null
  });
  const [routeInfo, setRouteInfo] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [showLogs, setShowLogs] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [generatingLogs, setGeneratingLogs] = useState(false);
  const navigate = useNavigate();

  // Fetch allocations on mount
  useEffect(() => {
    const fetchAllocs = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getAllocations();
        // Show all allocations without filtering by status
        setAllocations(data);
      } catch (err) {
        setError('Failed to load allocations');
      } finally {
        setLoading(false);
      }
    };
    fetchAllocs();
  }, []);

  // Helper to get status for icons (mock logic, adapt as needed)
  const getTrackingStatus = (allocation, type) => {
    const vehicle = allocation.vehicle_id;
    if (!vehicle) return 'inactive';
    // Always return active for now to show all tracking options
    return 'active';
  };

  // Update allocation status in the main list
  const updateAllocationStatus = (allocationId, newStatus) => {
    setAllocations(prevAllocations => 
      prevAllocations.map(allocation => 
        allocation._id === allocationId 
          ? { ...allocation, status: newStatus }
          : allocation
      )
    );
  };

  // Update the handleIconClick function
  const handleIconClick = async (type, allocation) => {
    setModal({ open: true, type, allocation, loading: true, error: null, details: null });
    const vehicle = allocation.vehicle_id;
    if (!vehicle) return setModal(m => ({ ...m, error: 'No vehicle info', loading: false }));

    try {
      // All tracking data is now fetched from UnifiedTracking collection
      if (type === 'gps') {
        const logs = await unifiedTrackingService.getTaskLogs(allocation._id, { logType: 'gps', limit: 1 });
        if (!logs || logs.length === 0) {
          throw new Error('No GPS data available');
        }
        
        // Update status to in_transit if it's assigned
        const updatedAllocation = {
          ...allocation,
          status: allocation.status === 'assigned' ? 'in_transit' : allocation.status
        };
        
        if (allocation.status === 'assigned') {
          updateAllocationStatus(allocation._id, 'in_transit');
        }

        setModal(m => ({ 
          ...m, 
          allocation: updatedAllocation,
          details: logs, 
          loading: false 
        }));
      } 
      else if (type === 'fastag') {
        const logs = await unifiedTrackingService.getTaskLogs(allocation._id, { logType: 'fastag', limit: 1 });
        if (!logs || logs.length === 0) {
          throw new Error('No Fastag data available');
        }
        setModal(m => ({ 
          ...m, 
          details: logs, 
          loading: false 
        }));
      } 
      else if (type === 'sim') {
        const logs = await unifiedTrackingService.getTaskLogs(allocation._id, { logType: 'sim', limit: 1 });
        if (!logs || logs.length === 0) {
          throw new Error('No SIM data available');
        }
        setModal(m => ({ ...m, details: logs, loading: false }));
      } 
      else if (type === 'logs') {
        setShowLogs(true);
        setSelectedUser(allocation.user_id._id);
        setModal(m => ({ ...m, loading: false }));
      }
    } catch (err) {
      console.error('Error fetching tracking data:', err);
      setModal(m => ({ 
        ...m, 
        error: err.response?.data?.message || err.message || 'Failed to load tracking data', 
        loading: false 
      }));
    }
  };

  const closeModal = () => {
    setModal({ open: false, type: '', allocation: null, loading: false, error: null, details: null });
    setShowLogs(false);
    setSelectedUser(null);
  };

  // Filter allocations by search
  const filteredAllocations = allocations.filter(a => {
    const vehicle = a.vehicle_id || {};
    const user = a.user_id || {};
    const searchLower = search.toLowerCase();
    return (
      vehicle.vehicle_number?.toLowerCase().includes(searchLower) ||
      vehicle.type?.toLowerCase().includes(searchLower) ||
      user.name?.toLowerCase().includes(searchLower) ||
      a._id?.toLowerCase().includes(searchLower)
    );
  });

  const fetchTrackingData = async (vehicleId, type) => {
    try {
      let response;
      switch (type) {
        case 'gps':
          response = await unifiedTrackingService.getTrackData(vehicleId, 'gps');
          break;
        case 'sim':
          response = await unifiedTrackingService.getTrackData(vehicleId, 'sim');
          break;
        case 'fastag':
          response = await unifiedTrackingService.getTrackData(vehicleId, 'fastag');
          break;
        default:
          return;
      }
      
      if (response.data) {
        setTrackingData(prev => ({
          ...prev,
          [type]: response.data
        }));
      }
    } catch (error) {
      console.error(`Error fetching ${type} data:`, error);
      setTrackingData(prev => ({
        ...prev,
        [type]: null
      }));
    }
  };

  const renderTrackingDetails = (type) => {
    const data = trackingData[type];
    if (!data) return <p>No tracking data available</p>;

    switch (type) {
      case 'gps':
        return (
          <div>
            <p><strong>Location:</strong> {data.location}</p>
            <p><strong>Last Updated:</strong> {new Date(data.timestamp).toLocaleString()}</p>
            <p><strong>Speed:</strong> {data.speed} km/h</p>
          </div>
        );
      case 'sim':
        return (
          <div>
            <p><strong>Signal Strength:</strong> {data.signal_strength}</p>
            <p><strong>Last Updated:</strong> {new Date(data.timestamp).toLocaleString()}</p>
            <p><strong>Network:</strong> {data.network}</p>
          </div>
        );
      case 'fastag':
        return (
          <div>
            <p><strong>Fastag ID:</strong> {data.fastag_id}</p>
            <p><strong>Last Transaction:</strong> {new Date(data.last_transaction).toLocaleString()}</p>
            <p><strong>Balance:</strong> ₹{data.balance}</p>
            <p><strong>Status:</strong> {data.status}</p>
          </div>
        );
      default:
        return null;
    }
  };

  // Helper function to truncate text
  const truncateText = (text, maxLength = 20) => {
    if (!text) return '-';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  // Helper function to create tooltip content
  const createTooltipContent = (text) => {
    if (!text) return '-';
    return text;
  };

  // Simulate real-time location updates
  useEffect(() => {
    if (modal.open && modal.type === 'gps' && modal.details?.length > 0) {
      const initialLocation = {
        lat: modal.details[0].latitude,
        lng: modal.details[0].longitude
      };
      setCurrentLocation(initialLocation);

      // Simulate movement along the route
      const interval = setInterval(() => {
        if (routeInfo?.coordinates) {
          const currentIndex = routeInfo.coordinates.findIndex(
            coord => coord.lat === currentLocation.lat && coord.lng === currentLocation.lng
          );
          
          if (currentIndex < routeInfo.coordinates.length - 1) {
            const nextCoord = routeInfo.coordinates[currentIndex + 1];
            setCurrentLocation({
              lat: nextCoord.lat,
              lng: nextCoord.lng
            });
          } else {
            clearInterval(interval);
          }
        }
      }, 2000); // Update every 2 seconds

      return () => clearInterval(interval);
    }
  }, [modal.open, modal.type, modal.details, routeInfo]);

  const { search: contextSearch } = useSearch();

  // Use context search if available, otherwise fallback to local search state
  const effectiveSearch = contextSearch || search;

  // Filter allocations by search (using context search)
  const filteredAllocationsWithContext = allocations.filter(a => {
    const vehicle = a.vehicle_id || {};
    const user = a.user_id || {};
    const searchLower = effectiveSearch.toLowerCase();
    return (
      vehicle.vehicle_number?.toLowerCase().includes(searchLower) ||
      vehicle.type?.toLowerCase().includes(searchLower) ||
      user.name?.toLowerCase().includes(searchLower) ||
      a._id?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="dashboard-container">
      <AdminHeader />
      <div className="main-content">
        <AdminSidebar />
        <div className="dashboard-content">
          <div className="admin-unified-tracking">
            <button className="back-button" onClick={() => navigate('/admin/dashboard')}>
              <FaArrowLeft /> Back
            </button>
            <div className="tracking-header">
              <h2>Vehicle Tracking Dashboard</h2>
              <div className="tracking-actions">
                <div className="tracking-search-bar">
                  <FaSearch className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search by vehicle number, type, or user..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="tracking-table-wrapper">
              {loading ? (
                <div className="loading">Loading...</div>
              ) : error ? (
                <div className="error">{error}</div>
              ) : filteredAllocations.length === 0 ? (
                <div className="error">No allocations found</div>
              ) : (
                <table className="tracking-table">
                  <thead>
                    <tr>
                      <th>Task ID</th>
                      <th>Vehicle No.</th>
                      <th>Type</th>
                      <th>Model</th>
                      <th>Fastag ID</th>
                      <th>User</th>
                      <th>Contact</th>
                      <th>Source</th>
                      <th>Destination</th>
                      <th>Status</th>
                      <th>GPS</th>
                      <th>Fastag</th>
                      <th>SIM</th>
                      <th>Logs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAllocationsWithContext.map((a) => (
                      <tr key={a._id}>
                        <td title={a._id}>{a._id}</td>
                        <td title={a.vehicle_id ? a.vehicle_id.vehicle_number : '-'}>
                          {a.vehicle_id ? a.vehicle_id.vehicle_number : '-'}
                        </td>
                        <td title={a.vehicle_id ? a.vehicle_id.type : '-'}>
                          {a.vehicle_id ? a.vehicle_id.type : '-'}
                        </td>
                        <td title={a.vehicle_id ? a.vehicle_id.model : '-'}>
                          {a.vehicle_id ? a.vehicle_id.model : '-'}
                        </td>
                        <td title={a.vehicle_id ? a.vehicle_id.fastag_id || '-' : '-'}>
                          {a.vehicle_id ? a.vehicle_id.fastag_id || '-' : '-'}
                        </td>
                        <td title={a.user_id ? a.user_id.name : '-'}>
                          {a.user_id ? a.user_id.name : '-'}
                        </td>
                        <td title={a.user_id ? a.user_id.phone || a.user_id.email || '-' : '-'}>
                          {a.user_id ? a.user_id.phone || a.user_id.email || '-' : '-'}
                        </td>
                        <td title={a.source?.location || '-'}>
                          {a.source?.location || '-'}
                        </td>
                        <td title={a.destination?.location || '-'}>
                          {a.destination?.location || '-'}
                        </td>
                        <td title={a.status}>
                          {getStatusBadge(a.status)}
                        </td>
                        <td>
                          <FaMapMarkerAlt
                            className="tracking-icon"
                            style={{ color: statusColor[getTrackingStatus(a, 'gps')] }}
                            title="Live Location"
                            onClick={() => handleIconClick('gps', a)}
                          />
                        </td>
                        <td>
                          <FaCreditCard
                            className="tracking-icon"
                            style={{ color: statusColor[getTrackingStatus(a, 'fastag')] }}
                            title="Fastag Monitoring"
                            onClick={() => handleIconClick('fastag', a)}
                          />
                        </td>
                        <td>
                          <FaSignal
                            className="tracking-icon"
                            style={{ color: statusColor[getTrackingStatus(a, 'sim')] }}
                            title="SIM Tracking"
                            onClick={() => handleIconClick('sim', a)}
                          />
                        </td>
                        <td>
                          <FaHistory
                            className="tracking-icon"
                            style={{ color: '#1890ff' }}
                            title="View All Logs"
                            onClick={() => handleIconClick('logs', a)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal for tracking details */}
      <Modal
        open={modal.open}
        onClose={closeModal}
        title={
          modal.type === 'gps'
            ? 'Live Location'
            : modal.type === 'fastag'
            ? 'Fastag Monitoring'
            : modal.type === 'sim'
            ? 'SIM Tracking'
            : modal.type === 'logs'
            ? 'Live Tracking Logs'
            : ''
        }
      >
        {modal.loading && <div style={{ padding: 30, textAlign: 'center' }}>Loading...</div>}
        {modal.error && <div style={{ color: 'red', padding: 20 }}>{modal.error}</div>}
        {!modal.loading && !modal.error && (
          <>
            {modal.type === 'gps' && (
              <div className="route-info" style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#f5f5f5', borderRadius: '5px' }}>
                <h4>Route Information</h4>
                <p><strong>Source:</strong> {modal.allocation?.source?.location || 'Not specified'}</p>
                <p><strong>Destination:</strong> {modal.allocation?.destination?.location || 'Not specified'}</p>
                <p><strong>Status:</strong> {modal.allocation?.status || 'Unknown'}</p>
                {routeInfo && (
                  <>
                    <p><strong>Distance:</strong> {routeInfo.distance}</p>
                    <p><strong>Estimated Time:</strong> {routeInfo.duration}</p>
                  </>
                )}
              </div>
            )}
            
            {modal.type === 'gps' && (
              <div>
                <h4>GPS Details</h4>
                {modal.details && modal.details[0] && (
                  <>
                    <p><strong>Location:</strong> {modal.details[0].latitude}, {modal.details[0].longitude}</p>
                    <p><strong>Speed:</strong> {modal.details[0].speed != null ? `${modal.details[0].speed} km/h` : '-'}</p>
                    <p><strong>Heading:</strong> {modal.details[0].heading != null ? `${modal.details[0].heading}°` : '-'}</p>
                    <p><strong>Time:</strong> {modal.details[0].timestamp ? new Date(modal.details[0].timestamp).toLocaleString() : '-'}</p>
                  </>
                )}
                <div style={{ height: 350, width: '100%', marginTop: '20px' }}>
                  <EnhancedLeafletMap 
                    source={modal.allocation?.source}
                    destination={modal.allocation?.destination}
                    currentLocation={currentLocation}
                    onRouteCalculated={setRouteInfo}
                    showRoute={modal.allocation?.status === 'in_transit'}
                  />
                  <div style={{ marginTop: 10, color: '#555' }}>
                    Last updated: {modal.details?.length ? new Date(modal.details[0].timestamp).toLocaleString() : 'N/A'}
                    {currentLocation && ' (Live)'}
                  </div>
                </div>
              </div>
            )}
            {modal.type === 'fastag' && (
              <div>
                <h4>Fastag Details</h4>
                {modal.details && modal.details[0] && (
                  <>
                    <p><strong>Fastag ID:</strong> {modal.details[0].fastag_id || '-'}</p>
                    <p><strong>Toll:</strong> {modal.details[0].toll_name || '-'}</p>
                    <p><strong>Amount:</strong> {modal.details[0].toll_amount != null ? `₹${modal.details[0].toll_amount}` : '-'}</p>
                    <p><strong>Transaction ID:</strong> {modal.details[0].transaction_id || '-'}</p>
                    <p><strong>Time:</strong> {modal.details[0].timestamp ? new Date(modal.details[0].timestamp).toLocaleString() : '-'}</p>
                    <p><strong>Status:</strong> Connected</p>
                  </>
                )}
              </div>
            )}
            {modal.type === 'sim' && (
              <div>
                <h4>SIM Details</h4>
                {modal.details && modal.details[0] && (
                  <>
                    <p><strong>SIM Number:</strong> {modal.details[0].sim_number || '-'}</p>
                    <p><strong>Network Type:</strong> {modal.details[0].network_type || '-'}</p>
                    <p><strong>Location:</strong> {modal.details[0].latitude}, {modal.details[0].longitude}</p>
                    <p><strong>Signal:</strong> {modal.details[0].signal_strength != null ? `${modal.details[0].signal_strength} dBm` : '-'}</p>
                    <p><strong>Connection Status:</strong> {modal.details[0].connection_status ? 'Connected' : 'Disconnected'}</p>
                    <p><strong>Time:</strong> {modal.details[0].timestamp ? new Date(modal.details[0].timestamp).toLocaleString() : '-'}</p>
                  </>
                )}
              </div>
            )}
            {modal.type === 'logs' && showLogs && (
              <div style={{ height: 500, width: '100%', overflow: 'hidden' }}>
                <UnifiedTrackingLogs 
                  userId={selectedUser}
                  vehicleId={modal.allocation?.vehicle_id?._id}
                  taskId={modal.allocation?._id}
                  selectedRowData={{
                    Contact: modal.allocation?.user_id?.phone || modal.allocation?.user_id?.email,
                    Fastag_ID: modal.allocation?.vehicle_id?.fastag_id
                  }}
                  onClose={closeModal}
                />
              </div>
            )}
          </>
        )}
      </Modal>
    </div>
  );
};

export default AdminUnifiedTracking;