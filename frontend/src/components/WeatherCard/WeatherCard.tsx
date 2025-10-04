import React from 'react';
import { MapPin, Cloud, Thermometer, Droplet, Wind, Eye } from 'lucide-react';
import Button from '../Button'; // Assuming Button component is in '../Button'

interface WeatherCardProps {
  weatherData: any;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

const WeatherCard: React.FC<WeatherCardProps> = ({ weatherData, loading, error, onRefresh }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Condiciones Climáticas Actuales</h2>
        <Button onClick={onRefresh} disabled={loading} variant="outline" size="sm">
          <MapPin className="w-4 h-4 mr-2" />
          {loading ? 'Cargando...' : 'Ubicación Actual'}
        </Button>
      </div>

      {loading && <p className="text-gray-600">Cargando datos del clima...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {!loading && !error && weatherData && weatherData.data && (
        <div>
          <div className="flex items-center text-gray-700 mb-2">
            <MapPin className="w-5 h-5 mr-2" />
            <p className="text-lg font-medium">{weatherData.data.name}, {weatherData.data.sys.country}</p>
          </div>
          <div className="flex items-center text-gray-700 mb-2">
            <Cloud className="w-5 h-5 mr-2" />
            <p className="text-lg">{weatherData.data.weather[0].description}</p>
          </div>
          <div className="flex items-center text-gray-700 mb-2">
            <Thermometer className="w-5 h-5 mr-2" />
            <p className="text-lg">{weatherData.data.main.temp}°C</p>
          </div>
          <div className="flex items-center text-gray-700 mb-2">
            <Droplet className="w-5 h-5 mr-2" />
            <p className="text-lg">Humedad: {weatherData.data.main.humidity}%</p>
          </div>
          <div className="flex items-center text-gray-700 mb-2">
            <Wind className="w-5 h-5 mr-2" />
            <p className="text-lg">Viento: {weatherData.data.wind.speed} m/s</p>
          </div>
          <div className="flex items-center text-gray-700">
            <Eye className="w-5 h-5 mr-2" />
            <p className="text-lg">Visibilidad: {weatherData.data.visibility / 1000} km</p>
          </div>
        </div>
      )}
      {!loading && !error && !weatherData && (
        <p className="text-gray-600">Haz clic en "Ubicación Actual" para obtener los datos del clima.</p>
      )}
    </div>
  );
};

export default WeatherCard;