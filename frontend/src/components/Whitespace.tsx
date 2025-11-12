import React, { useState } from 'react';

export { LeftSidebar, RightSidebar };

// Types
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

// Header Component
const Header: React.FC = () => (
  <div className="flex items-center gap-3 mb-8">
    <div className="text-3xl">🍦</div>
    <div>
      <h1 className="text-lg font-bold leading-tight">
        is the mcdonald's<br />
        ice cream<br />
        machine broken?
      </h1>
    </div>
  </div>
);

// Location Item Component
interface LocationItemProps {
  location: Location;
  isSelected: boolean;
  onClick: (location: Location) => void;
}

const LocationItem: React.FC<LocationItemProps> = ({ location, isSelected, onClick }) => {
  const statusColors = {
    working: 'bg-green-500',
    broken: 'bg-red-500',
    inoperative: 'bg-gray-400',
  };

  return (
    <div
      onClick={() => onClick(location)}
      className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
        isSelected ? 'bg-blue-50 ring-2 ring-blue-400' : 'hover:bg-gray-50'
      }`}
    >
      <div className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${statusColors[location.status]}`} />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-gray-900">{location.address}</div>
        <div className="text-xs text-gray-500">{location.city}</div>
      </div>
    </div>
  );
};

// Legend Component
const Legend: React.FC = () => (
  <div className="mt-8 pt-6 border-t border-gray-200">
    <div className="space-y-2 text-sm">
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-red-500" />
        <span className="text-gray-700">broken</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-green-500" />
        <span className="text-gray-700">working</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-gray-400" />
        <span className="text-gray-700">inoperative</span>
      </div>
    </div>
  </div>
);

// Left Sidebar Component
interface LeftSidebarProps {
  locations: Location[];
  selectedLocation: Location | null;
  onLocationClick: (location: Location) => void;
}

const LeftSidebar: React.FC<LeftSidebarProps> = ({ locations, selectedLocation, onLocationClick }) => (
  <div className="w-80 bg-white shadow-lg overflow-y-auto">
    <div className="p-6">
      <Header />
      <div className="space-y-3">
        {locations.map((location) => (
          <LocationItem
            key={location.id}
            location={location}
            isSelected={selectedLocation?.id === location.id}
            onClick={onLocationClick}
          />
        ))}
      </div>
      <Legend />
    </div>
  </div>
);

// Statistics Component
interface StatisticsProps {
  statistics: Statistic[];
}

const Statistics: React.FC<StatisticsProps> = ({ statistics }) => (
  <div className="space-y-6">
    {statistics.map((item, index) => (
      <div key={index} className="text-center">
        <div className="text-2xl font-bold text-gray-900 mb-1">{item.value}</div>
        {item.label && <div className="text-xs text-gray-600 leading-tight">{item.label}</div>}
      </div>
    ))}
  </div>
);

// Footer Component
const Footer: React.FC = () => (
  <div className="mt-12 pt-6 border-t border-gray-200">
    <p className="text-xs text-gray-500 text-center leading-relaxed">
      <strong>Disclaimer:</strong> We do not guarantee the accuracy of the data presented on
      mcbroken.com.
    </p>
    <div className="flex justify-center gap-3 mt-4 text-xs text-gray-600">
      <a href="#" className="hover:underline">About</a>
      <span>|</span>
      <a href="#" className="hover:underline">Terms</a>
      <span>|</span>
      <a href="#" className="hover:underline">Privacy</a>
    </div>
  </div>
);

// Right Sidebar Component
interface RightSidebarProps {
  statistics: Statistic[];
}

const RightSidebar: React.FC<RightSidebarProps> = ({ statistics }) => (
  <div className="w-64 bg-white shadow-lg overflow-y-auto">
    <div className="p-6">
      <Statistics statistics={statistics} />
      <Footer />
    </div>
  </div>
);

// Map Component (Placeholder)
interface MapComponentProps {
  locations: Location[];
  selectedLocation: Location | null;
  onLocationClick: (location: Location) => void;
}

const MapComponent: React.FC<MapComponentProps> = ({ locations, selectedLocation }) => (
  <div className="w-full h-full bg-gray-100 flex items-center justify-center relative">
    <div className="text-center text-gray-500">
      <div className="text-6xl mb-4">🗺️</div>
      <p className="text-lg">Your map component goes here</p>
      <p className="text-sm mt-2">(Leaflet, Mapbox, Google Maps, etc.)</p>
      {selectedLocation && (
        <p className="text-sm mt-4 text-blue-600 font-medium">
          Selected: {selectedLocation.address}
        </p>
      )}
    </div>
    
    {/* Map Controls */}
    <div className="absolute top-4 right-4 bg-white rounded-lg shadow-md p-2">
      <button className="p-2 hover:bg-gray-100 rounded" aria-label="Search">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </button>
    </div>
  </div>
);

// Main App Component
const App: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);

  const locations: Location[] = [
    { id: 1, address: '1006 S Main St', city: 'South Hutchinson', status: 'working' },
    { id: 2, address: '20 E 4th St', city: 'Hutchinson', status: 'working' },
    { id: 3, address: '603 E 30th St', city: 'Hutchinson', status: 'working' },
    { id: 4, address: '1407 E 11th Ave', city: 'Hutchinson', status: 'working' },
    { id: 5, address: '3825 N Maize Rd', city: 'Wichita', status: 'working' },
    { id: 6, address: '10321 W 21st', city: 'Wichita', status: 'broken' },
    { id: 7, address: '7311 W 21st St', city: 'Wichita', status: 'inoperative' },
    { id: 8, address: '2616 W 53rd St', city: 'Wichita', status: 'working' },
  ];

  const statistics: Statistic[] = [
    { label: 'Currently Broken', value: '8.59%' },
    { label: 'in Columbia, SC', value: '37.5%' },
    { label: 'in Pensacola, FL', value: '35.71%' },
    { label: 'in Colorado Springs...', value: '30%' },
    { label: 'in Laredo, TX', value: '26.67%' },
    { label: 'in Denver, CO', value: '25.93%' },
    { label: 'in Shreveport, LA', value: '25%' },
    { label: 'in Mobile, AL', value: '23.53%' },
    { label: '', value: '23.08%' },
  ];

  const handleLocationClick = (location: Location) => {
    setSelectedLocation(location);
    // Here you would also update the map center/zoom
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <LeftSidebar
        locations={locations}
        selectedLocation={selectedLocation}
        onLocationClick={handleLocationClick}
      />
      
      <div className="flex-1 relative">
        <MapComponent
          locations={locations}
          selectedLocation={selectedLocation}
          onLocationClick={handleLocationClick}
        />
      </div>
      
      <RightSidebar statistics={statistics} />
    </div>
  );
};

export default App;