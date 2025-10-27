import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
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

const LeafletLiveMap = ({ markers = [] }) => (
  <MapContainer
    center={defaultCenter}
    zoom={defaultZoom}
    style={{ width: '100%', height: 400, borderRadius: 12 }}
    scrollWheelZoom={true}
  >
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
    {markers.map((m, idx) => (
      <Marker key={idx} position={[m.lat, m.lng]}>
        <Popup>
          {m.label || `Marker ${idx + 1}`}
        </Popup>
      </Marker>
    ))}
  </MapContainer>
);

export default LeafletLiveMap; 