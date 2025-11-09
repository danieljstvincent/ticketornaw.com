import React, { useEffect, useState, useCallback, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import { LatLngBounds } from 'leaflet';
import { ParkingLocation, MapBounds } from '../types';
import { fetchParkingLocations } from '../services/api';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons
import L from 'leaflet';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconShadowUrl from 'leaflet/dist/images/marker-shadow.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';

// Custom icon configuration
const defaultIcon = new L.Icon({
  iconUrl: iconUrl,
  iconRetinaUrl: iconRetinaUrl,
  shadowUrl: iconShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = defaultIcon;

interface MapViewProps {
  center: [number, number];
  zoom: number;
  onLocationsLoaded?: (locations: ParkingLocation[]) => void;
}

const MapView: React.FC<MapViewProps> = ({ center, zoom, onLocationsLoaded }) => {
  const [locations, setLocations] = useState<ParkingLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastBounds, setLastBounds] = useState<LatLngBounds | null>(null);

  // Memoized API call with bounds comparison
  const loadLocations = useCallback(async (bounds: LatLngBounds) => {
    // Check if bounds have significantly changed
    if (lastBounds && bounds.equals(lastBounds, 0.001)) {
      return;
    }

    if (!bounds || !bounds.isValid()) {
      console.warn('Invalid map bounds');
      return;
    }

    const mapBounds: MapBounds = {
      north: bounds.getNorth(),
      south: bounds.getSouth(),
      east: bounds.getEast(),
      west: bounds.getWest(),
    };

    setLoading(true);
    setError(null);
    
    try {
      const response = await fetchParkingLocations(mapBounds);
      if (response.error) {
        setError(response.error);
        setLocations([]);
      } else if (response.data) {
        setLocations(response.data);
        setLastBounds(bounds);
        setError(null);
        onLocationsLoaded?.(response.data);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load parking locations';
      setError(errorMessage);
      console.error('Error loading parking locations:', error);
      setLocations([]);
    } finally {
      setLoading(false);
    }
  }, [lastBounds, onLocationsLoaded]);

  // Map event handler component
  const MapEventHandler: React.FC = () => {
    const map = useMap();
    const [hasLoaded, setHasLoaded] = useState(false);
    const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Debounced bounds update
    const debouncedLoadLocations = useCallback((bounds: LatLngBounds) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      
      debounceTimerRef.current = setTimeout(() => {
        if (bounds && bounds.isValid()) {
          loadLocations(bounds);
          if (!hasLoaded) setHasLoaded(true);
        }
      }, 300);
    }, [loadLocations, hasLoaded]);

    // Initial load
    useEffect(() => {
      if (!hasLoaded && map) {
        const timer = setTimeout(() => {
          try {
            const bounds = map.getBounds();
            if (bounds?.isValid()) {
              debouncedLoadLocations(bounds);
            }
          } catch (error) {
            console.error('Error getting initial map bounds:', error);
          }
        }, 200);
        
        return () => clearTimeout(timer);
      }
    }, [map, hasLoaded, debouncedLoadLocations]);

    // Map event handlers
    useMapEvents({
      moveend: () => {
        const bounds = map.getBounds();
        if (bounds?.isValid()) {
          debouncedLoadLocations(bounds);
        }
      },
      zoomend: () => {
        const bounds = map.getBounds();
        if (bounds?.isValid()) {
          debouncedLoadLocations(bounds);
        }
      },
    });

    // Cleanup
    useEffect(() => {
      return () => {
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
      };
    }, []);

    return null;
  };

  // Custom popup content component
  const PopupContent: React.FC<{ location: ParkingLocation }> = ({ location }) => (
    <div style={{ minWidth: '200px' }}>
      <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 'bold' }}>
        Parking Regulation
      </h3>
      <p style={{ margin: '4px 0', fontSize: '14px' }}>
        <strong>Address:</strong> {location.address}
      </p>
      <p style={{ margin: '4px 0', fontSize: '14px' }}>
        <strong>Regulation:</strong> {location.regulation_text}
      </p>
      <p style={{ margin: '4px 0', fontSize: '14px' }}>
        <strong>Borough:</strong> {location.borough}
      </p>
    </div>
  );

  return (
    <div style={{ height: '100vh', width: '100%', position: 'relative' }}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapEventHandler />
        {locations.map((location) => (
          <Marker
            key={location.id}
            position={[location.latitude, location.longitude]}
          >
            <Popup>
              <PopupContent location={location} />
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Status Indicators */}
      {loading && (
        <StatusMessage
          type="loading"
          message="Loading parking locations..."
          position="right"
        />
      )}
      
      {error && (
        <StatusMessage
          type="error"
          message={`Error: ${error}`}
          position="left"
        />
      )}
      
      {!loading && !error && locations.length > 0 && (
        <StatusMessage
          type="info"
          message={`${locations.length} parking location${locations.length !== 1 ? 's' : ''} shown`}
          position="right"
        />
      )}
    </div>
  );
};

// Status message component
interface StatusMessageProps {
  type: 'loading' | 'error' | 'info';
  message: string;
  position: 'left' | 'right';
}

const StatusMessage: React.FC<StatusMessageProps> = ({ type, message, position }) => {
  const styles = {
    loading: { background: 'white', color: '#333' },
    error: { background: '#fee', color: '#c33' },
    info: { background: 'white', color: '#666' },
  };

  const positionStyle = position === 'left' 
    ? { left: '10px' } 
    : { right: '10px' };

  return (
    <div
      style={{
        position: 'absolute',
        top: '10px',
        ...positionStyle,
        padding: type === 'error' ? '10px 14px' : '6px 10px',
        borderRadius: '4px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        zIndex: 1000,
        fontSize: type === 'error' ? '14px' : '12px',
        maxWidth: '300px',
        ...styles[type],
      }}
    >
      {message}
    </div>
  );
};

export default MapView;