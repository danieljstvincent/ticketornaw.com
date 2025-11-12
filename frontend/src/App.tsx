import React, { useState } from 'react';
import MapView from './components/MapView';
import { LeftSidebar, RightSidebar } from './components/Whitespace';

interface Location {
  id: number;
  address: string;
  city: string;
  status: 'working' | 'broken' | 'inoperative';
  lat?: number;
  lng?: number;
}

interface Statistic {
  label: string;
  value: string;
}

const App: React.FC = () => {
  // Default NYC map center
  const defaultCenter: [number, number] = [40.7128, -74.0060];
  const defaultZoom = 12;

  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);

  // Demo data (replace with your real data source later)
  const locations: Location[] = [
    { id: 1, address: '1006 S Main St', city: 'South Hutchinson', status: 'working', lat: 37.993, lng: -97.333 },
    { id: 2, address: '20 E 4th St', city: 'Hutchinson', status: 'broken', lat: 38.063, lng: -97.345 },
  ];

  const statistics: Statistic[] = [
    { label: 'Currently Broken', value: '8.59%' },
    { label: 'in Columbia, SC', value: '37.5%' },
  ];

  const handleLocationClick = (location: Location) => {
    setSelectedLocation(location);
    // Later, you can add logic to pan the map here if needed
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Left sidebar (list of McDonald’s + legend) */}
      <LeftSidebar
        locations={locations}
        selectedLocation={selectedLocation}
        onLocationClick={handleLocationClick}
      />

      {/* Map View (Leaflet) */}
      <div className="flex-1 relative">
        <MapView
          center={defaultCenter}
          zoom={defaultZoom}
          onLocationsLoaded={(loaded) => console.log('Loaded locations:', loaded)}
        />
      </div>

      {/* Right sidebar (stats + footer) */}
      <RightSidebar statistics={statistics} />
    </div>
  );
};

export default App;
