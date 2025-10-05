import React from 'react';
import { useLocation } from '../context/LocationContext';

const LocationDisplay: React.FC = () => {
  const { location } = useLocation();

  return (
    <div className="p-4 bg-gray-700 text-white rounded-lg shadow-md mt-4">
      <h2 className="text-xl font-semibold mb-2">Ubicación Actual</h2>
      <p>{location ? `Tu ubicación es: ${location}` : 'Ubicación no establecida.'}</p>
    </div>
  );
};

export default LocationDisplay;