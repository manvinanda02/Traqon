// src/pages/Shipments.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import './Shipments.css';
import { getUserShipments, updateShipmentStatus } from '../services/shipmentService';
import { FaMapMarkerAlt,  FaArrowLeft } from 'react-icons/fa'; // Add FaDirections and FaArrowLeft
import MapPicker from '../components/MapPicker';
import { useSearch } from '../contexts/SearchContext';



const Shipments = () => {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [mapPickerOpen, setMapPickerOpen] = useState(false);
  const [mapPickerField, setMapPickerField] = useState(null);
  const [mapPickerShipmentId, setMapPickerShipmentId] = useState(null);
  const { search } = useSearch();
  const navigate = useNavigate();

  useEffect(() => {
    fetchShipments();
    // eslint-disable-next-line
  }, []);

  // Fetch shipments
  const fetchShipments = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getUserShipments();
      setShipments(data);
    } catch (err) {
      setError('Failed to load shipments.');
    } finally {
      setLoading(false);
    }
  };

  // Update status
  const handleStatusChange = async (shipmentId, newStatus) => {
    setUpdatingId(shipmentId);
    setError('');
    try {
      await updateShipmentStatus(shipmentId, newStatus);
      setShipments((prev) =>
        prev.map((s) =>
          s._id === shipmentId ? { ...s, status: newStatus } : s
        )
      );
    } catch (err) {
      setError('Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  // Map Picker handlers
  

  const closeMapPicker = () => {
    setMapPickerOpen(false);
    setMapPickerField(null);
    setMapPickerShipmentId(null);
  };

  const handleMapSelect = (locationData) => {
    if (locationData && mapPickerShipmentId && mapPickerField) {
      setShipments((prev) =>
        prev.map((s) =>
          s._id === mapPickerShipmentId
            ? {
                ...s,
                [mapPickerField]: {
                  location: locationData.address,
                  coordinates: `${locationData.coordinates.lat},${locationData.coordinates.lng}`,
                },
              }
            : s
        )
      );
    }
    closeMapPicker();
  };

  // Status update button handler

  const filteredShipments = shipments.filter(s =>
    (s.vehicle_id?.vehicle_number || '')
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
            <h2>Shipments</h2>
          </div>
          {error && <div className="error-message">{error}</div>}
          {loading && <div className="loading">Loading...</div>}
          <div style={{ overflowX: 'auto', marginBottom: 32 }}>
            <table className="vehicle-table">
              <thead>
                <tr>
                  <th>Vehicle Number</th>
                  <th>Source</th>
                  <th>Destination</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredShipments.map((s) => (
                  <tr key={s._id}>
                    <td>{s.vehicle_id?.vehicle_number || 'N/A'}</td>
                    <td className="truncate-cell" title={s.source?.location}>
                      <div className="input-with-icon">
                        <input
                          type="text"
                          value={s.source?.location || ''}
                          readOnly
                          className="modern-input"
                          placeholder="Source"
                        />
                        {s.source?.coordinates && (
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${s.source.coordinates}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Show directions"
                            style={{ marginLeft: 8, color: '#007bff' }}
                          >
                            <FaMapMarkerAlt className="location-icon clickable" />
                          </a>
                        )}
                        {/* Directions icon optional, since Map icon itself opens directions */}
                      </div>
                    </td>
                    <td className="truncate-cell" title={s.destination?.location}>
                      <div className="input-with-icon">
                        <input
                          type="text"
                          value={s.destination?.location || ''}
                          readOnly
                          className="modern-input"
                          placeholder="Destination"
                        />
                        {s.destination?.coordinates && (
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${s.destination.coordinates}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Show directions"
                            style={{ marginLeft: 8, color: '#007bff' }}
                          >
                            <FaMapMarkerAlt className="location-icon clickable" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td>{s.date ? new Date(s.date).toLocaleDateString() : 'N/A'}</td>
                    <td>{s.date ? new Date(s.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}</td>
                    <td>
                      <span className={`status-badge status-${s.status}`}>{s.status.replace('_', ' ').toUpperCase()}</span>
                    </td>
                    <td>
                      {s.status === 'assigned' && (
                        <button
                          className="ok-btn"
                          disabled={updatingId === s._id || loading}
                          onClick={() => handleStatusChange(s._id, 'in_transit')}
                        >
                          Mark In Transit
                        </button>
                      )}
                      {s.status === 'in_transit' && (
                        <button
                          className="ok-btn"
                          disabled={updatingId === s._id || loading}
                          onClick={() => handleStatusChange(s._id, 'completed')}
                        >
                          Mark Completed
                        </button>
                      )}
                      {s.status === 'completed' && (
                        <button className="ok-btn" disabled>
                          Completed
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {shipments.length === 0 && !loading && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center' }}>
                      No shipments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            {/* Map Picker Modal */}
            {mapPickerOpen && (
              <MapPicker
                open={mapPickerOpen}
                onClose={closeMapPicker}
                onSelect={handleMapSelect}
                initialPosition={(() => {
                  const shipment = shipments.find(s => s._id === mapPickerShipmentId);
                  const coordStr = shipment?.[mapPickerField]?.coordinates;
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
      </div>
    </div>
  );
};

export default Shipments;
