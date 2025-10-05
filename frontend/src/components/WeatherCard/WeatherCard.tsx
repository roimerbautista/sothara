import React from 'react';
import { MapPin, Cloud, Thermometer, Droplet, Wind, Eye, Loader2 } from 'lucide-react';
import Button from '../Button'; // Assuming Button component is in '../Button'

interface WeatherCardProps {
  weatherData: any;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  className?: string;
}

const WeatherCard: React.FC<WeatherCardProps> = ({ weatherData, loading, error, onRefresh, className }) => {
  return (
    <div className={`bg-[#1c1c1e] p-5 rounded-2xl shadow-lg h-full backdrop-blur-lg border border-gray-800 ${className || ''}`}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-sm font-medium text-gray-300">Condiciones Climáticas Actuales</h2>
        <button 
          onClick={onRefresh} 
          disabled={loading} 
          className="flex items-center space-x-1 bg-blue-900/30 px-2 py-1.5 rounded-full"
        >
          <MapPin className="w-3 h-3 text-blue-400" />
          <span className="text-xs font-medium text-blue-400">{loading ? 'Cargando...' : 'Ubicación'}</span>
        </button>
      </div>

      {loading && (
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-6 w-6 text-blue-400 animate-spin" />
          <p className="ml-2 text-sm text-gray-400">Cargando datos del clima...</p>
        </div>
      )}
      
      {error && (
        <div className="p-4 bg-red-900/20 rounded-xl">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {!loading && !error && weatherData && weatherData.data && (
        <div>
          <div className="flex items-center mb-5">
            <div className="p-3 bg-blue-900/20 rounded-2xl">
              <Cloud className="w-10 h-10 text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-xl font-semibold text-white">{weatherData.data.name}, {weatherData.data.sys.country}</p>
              <p className="text-sm text-gray-400">{weatherData.data.weather[0].description}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-[#2c2c2e] p-3 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400">Temperatura</span>
                <Thermometer className="w-4 h-4 text-red-400" />
              </div>
              <p className="text-lg font-medium text-white">{weatherData.data.main.temp}°C</p>
            </div>
            
            <div className="bg-[#2c2c2e] p-3 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400">Humedad</span>
                <Droplet className="w-4 h-4 text-blue-400" />
              </div>
              <p className="text-lg font-medium text-white">{weatherData.data.main.humidity}%</p>
            </div>
            
            <div className="bg-[#2c2c2e] p-3 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400">Viento</span>
                <Wind className="w-4 h-4 text-teal-400" />
              </div>
              <p className="text-lg font-medium text-white">{weatherData.data.wind.speed} m/s</p>
            </div>
            
            <div className="bg-[#2c2c2e] p-3 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400">Visibilidad</span>
                <Eye className="w-4 h-4 text-purple-400" />
              </div>
              <p className="text-lg font-medium text-white">{weatherData.data.visibility / 1000} km</p>
            </div>
          </div>
        </div>
      )}
      
      {!loading && !error && !weatherData && (
        <div className="flex flex-col items-center justify-center h-32 bg-[#2c2c2e] rounded-xl p-4">
          <MapPin className="h-8 w-8 text-blue-400 mb-2" />
          <p className="text-sm text-gray-400 text-center">Haz clic en "Ubicación" para obtener los datos del clima.</p>
        </div>
      )}
    </div>
  );
};

export default WeatherCard;