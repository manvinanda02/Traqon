import React, { useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix default marker icon issue in Leaflet
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const defaultCenter = [26.9124, 75.7873]; // Jaipur
const defaultZoom = 10;

// Separate component for the map marker
const LocationMarker = ({ marker, setMarker, setAddress, setError, setIsGeocoding }) => {
  useMapEvents({
    click: async (e) => {
      setError(null);
      setIsGeocoding(true);
      const { lat, lng } = e.latlng;
      setMarker([lat, lng]);
      // Nominatim reverse geocoding
      try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch address');
        const data = await response.json();
        if (data.display_name) {
          setAddress(data.display_name);
        } else {
          setAddress('');
          setError('No address found for this location.');
        }
      } catch (err) {
        setAddress('');
        setError('Failed to get address. Please try again.');
      } finally {
        setIsGeocoding(false);
      }
    },
  });
  return marker ? <Marker position={marker} /> : null;
};

// Main MapPicker component
const MapPicker = ({ open, onClose, onSelect, initialPosition }) => {
  const [marker, setMarker] = useState(initialPosition ? [initialPosition.lat, initialPosition.lng] : null);
  const [address, setAddress] = useState('');
  const [error, setError] = useState(null);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const mapRef = useRef();

  // Center map on marker if editing
  const mapCenter = marker || defaultCenter;

  const handleSave = () => {
    if (marker) {
      onSelect({
        coordinates: { lat: marker[0], lng: marker[1] },
        address: address || 'Location selected (address not available)'
      });
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 1000 }}>
      <div className="modal modern-modal" style={{ maxWidth: 600, width: '95vw', padding: 0 }}>
        <div style={{ padding: 24 }}>
          <h3 style={{ marginBottom: 12 }}>Pick Location on Map</h3>
          <div style={{ width: '100%', height: 400, borderRadius: 12 }}>
            {open && (
              <MapContainer
                center={mapCenter}
                zoom={marker ? 15 : defaultZoom}
                style={{ width: '100%', height: '100%', borderRadius: 12 }}
                ref={mapRef}
                scrollWheelZoom={true}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker 
                  marker={marker} 
                  setMarker={setMarker} 
                  setAddress={setAddress} 
                  setError={setError} 
                  setIsGeocoding={setIsGeocoding} 
                />
              </MapContainer>
            )}
          </div>
          {isGeocoding && (
            <div style={{ marginTop: 12, padding: 12, background: '#f3f4f6', borderRadius: 8 }}>
              Getting address...
            </div>
          )}
          {error && (
            <div style={{ marginTop: 12, padding: 12, background: '#fee2e2', color: '#dc2626', borderRadius: 8 }}>
              {error}
            </div>
          )}
          {address && !error && (
            <div style={{ marginTop: 12, padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
              <strong>Selected Address:</strong> {address}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 18 }}>
            <button className="cancel-btn modern-btn" onClick={onClose}>Cancel</button>
            <button className="ok-btn modern-btn" onClick={handleSave} disabled={!marker}>Select</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapPicker; 