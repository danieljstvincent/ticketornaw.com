import MapView from './components/MapView';

const App: React.FC = () => {
  // NYC coordinates
  const defaultCenter: [number, number] = [40.7128, -74.0060];
  const defaultZoom = 12;

  return (
    <div className="App">
      <MapView center={defaultCenter} zoom={defaultZoom} />
    </div>
  );
};

export default App;