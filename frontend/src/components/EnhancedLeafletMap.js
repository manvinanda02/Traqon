import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';

const EnhancedLeafletMap = ({ 
  markers = [], 
  source, 
  destination,
  currentLocation,
  onRouteCalculated,
  showRoute = true
}) => {
  const mapRef = useRef(null);
  const markersRef = useRef({});
  const routeRef = useRef(null);
  const vehicleMarkerRef = useRef(null);
  const routeLineRef = useRef(null);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current) {
      mapRef.current = L.map('map').setView([20.5937, 78.9629], 5);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapRef.current);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Cleanup function for routing control
  const cleanupRouting = () => {
    if (routeRef.current) {
      try {
        routeRef.current.getPlan().setWaypoints([]);
        mapRef.current.removeControl(routeRef.current);
        routeRef.current = null;
      } catch (error) {
        console.warn('Error cleaning up routing:', error);
      }
    }
    if (routeLineRef.current) {
      try {
        mapRef.current.removeLayer(routeLineRef.current);
        routeLineRef.current = null;
      } catch (error) {
        console.warn('Error removing route line:', error);
      }
    }
  };

  // Update markers and route
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    Object.values(markersRef.current).forEach(marker => {
      try {
        marker.remove();
      } catch (error) {
        console.warn('Error removing marker:', error);
      }
    });
    markersRef.current = {};

    // Cleanup existing route
    cleanupRouting();

    // Add source marker
    if (source?.coordinates) {
      try {
        const [lat, lng] = source.coordinates.split(',').map(Number);
        const sourceMarker = L.marker([lat, lng])
          .bindPopup('Source: ' + source.location)
          .addTo(mapRef.current);
        markersRef.current.source = sourceMarker;
      } catch (error) {
        console.warn('Error adding source marker:', error);
      }
    }

    // Add destination marker
    if (destination?.coordinates) {
      try {
        const [lat, lng] = destination.coordinates.split(',').map(Number);
        const destMarker = L.marker([lat, lng])
          .bindPopup('Destination: ' + destination.location)
          .addTo(mapRef.current);
        markersRef.current.destination = destMarker;
      } catch (error) {
        console.warn('Error adding destination marker:', error);
      }
    }

    // Add vehicle marker
    if (currentLocation) {
      try {
        if (vehicleMarkerRef.current) {
          vehicleMarkerRef.current.setLatLng([currentLocation.lat, currentLocation.lng]);
        } else {
          const vehicleIcon = L.divIcon({
            className: 'vehicle-marker',
            html: '<div class="vehicle-icon"></div>',
            iconSize: [20, 20]
          });
          vehicleMarkerRef.current = L.marker([currentLocation.lat, currentLocation.lng], { icon: vehicleIcon })
            .addTo(mapRef.current);
        }
      } catch (error) {
        console.warn('Error updating vehicle marker:', error);
      }
    }

    // Calculate and display route
    if (showRoute && source?.coordinates && destination?.coordinates) {
      try {
        const [sourceLat, sourceLng] = source.coordinates.split(',').map(Number);
        const [destLat, destLng] = destination.coordinates.split(',').map(Number);

        const routingControl = L.Routing.control({
          waypoints: [
            L.latLng(sourceLat, sourceLng),
            L.latLng(destLat, destLng)
          ],
          routeWhileDragging: false,
          show: false,
          createMarker: () => null,
          lineOptions: {
            styles: [{ 
              color: '#0D47A1', 
              weight: 4,
              opacity: 0.8,
              dashArray: '5, 10'
            }]
          }
        });

        routingControl.on('routesfound', (e) => {
          const routes = e.routes;
          if (routes && routes.length > 0) {
            const route = routes[0];
            const distance = (route.summary.totalDistance / 1000).toFixed(1); // Convert to km
            const duration = Math.ceil(route.summary.totalTime / 60); // Convert to minutes
            
            // Draw the route line
            if (routeLineRef.current) {
              mapRef.current.removeLayer(routeLineRef.current);
            }
            routeLineRef.current = L.polyline(route.coordinates, {
              color: '#0D47A1',
              weight: 4,
              opacity: 0.8,
              dashArray: '5, 10'
            }).addTo(mapRef.current);
            
            if (onRouteCalculated) {
              onRouteCalculated({
                distance: `${distance} km`,
                duration: `${duration} minutes`,
                coordinates: route.coordinates
              });
            }
          }
        });

        routingControl.addTo(mapRef.current);
        routeRef.current = routingControl;
      } catch (error) {
        console.warn('Error setting up routing:', error);
      }
    }

    // Fit map to show all markers
    try {
      const bounds = L.latLngBounds(
        Object.values(markersRef.current).map(marker => marker.getLatLng())
      );
      if (bounds.isValid()) {
        mapRef.current.fitBounds(bounds, { padding: [50, 50] });
      }
    } catch (error) {
      console.warn('Error fitting bounds:', error);
    }

    // Cleanup on unmount
    return () => {
      cleanupRouting();
    };
  }, [source, destination, currentLocation, onRouteCalculated, showRoute]);

  return (
    <div id="map" style={{ height: '100%', width: '100%', position: 'relative' }}>
      <style>
        {`
          .vehicle-marker {
            background: none;
            border: none;
          }
          .vehicle-icon {
            width: 20px;
            height: 20px;
            background: #0D47A1;
            border: 2px solid white;
            border-radius: 50%;
            box-shadow: 0 0 4px rgba(0,0,0,0.3);
          }
          .leaflet-routing-container {
            display: none;
          }
        `}
      </style>
    </div>
  );
};

export default EnhancedLeafletMap; 