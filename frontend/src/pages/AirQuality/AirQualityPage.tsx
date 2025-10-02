import React, { useState, useEffect } from 'react';
import { MapPin, Wind, Thermometer, Droplets, Eye, AlertTriangle, TrendingUp, RefreshCw } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const AirQualityPage: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = useState('Centro');
  const [timeRange, setTimeRange] = useState('24h');
  const [isLoading, setIsLoading] = useState(false);

  // Datos de calidad del aire por ubicación
  const locationData = {
    'Centro': {
      aqi: 95,
      status: 'Insalubre para grupos sensibles',
      color: 'text-orange-600 bg-orange-100',
      pm25: 45.2,
      pm10: 68.5,
      no2: 38.7,
      o3: 52.1,
      so2: 15.3,
      co: 2.8,
      coordinates: { lat: 40.7128, lon: -74.0060 }
    },
    'Norte': {
      aqi: 72,
      status: 'Moderado',
      color: 'text-yellow-600 bg-yellow-100',
      pm25: 28.1,
      pm10: 42.3,
      no2: 22.4,
      o3: 48.9,
      so2: 8.7,
      co: 1.9,
      coordinates: { lat: 40.8176, lon: -73.9782 }
    },
    'Sur': {
      aqi: 58,
      status: 'Moderado',
      color: 'text-green-600 bg-green-100',
      pm25: 22.8,
      pm10: 35.2,
      no2: 18.1,
      o3: 42.3,
      so2: 6.9,
      co: 1.5,
      coordinates: { lat: 40.6782, lon: -73.9442 }
    },
    'Este': {
      aqi: 110,
      status: 'Insalubre para grupos sensibles',
      color: 'text-red-600 bg-red-100',
      pm25: 52.4,
      pm10: 78.9,
      no2: 41.2,
      o3: 48.7,
      so2: 18.6,
      co: 3.2,
      coordinates: { lat: 40.7282, lon: -73.7949 }
    }
  };

  // Datos históricos para gráficos
  const historicalData = [
    { time: '00:00', pm25: 25, no2: 20, o3: 35, aqi: 65 },
    { time: '04:00', pm25: 22, no2: 18, o3: 32, aqi: 58 },
    { time: '08:00', pm25: 35, no2: 28, o3: 45, aqi: 78 },
    { time: '12:00', pm25: 42, no2: 35, o3: 52, aqi: 89 },
    { time: '16:00', pm25: 38, no2: 30, o3: 48, aqi: 82 },
    { time: '20:00', pm25: 28, no2: 22, o3: 38, aqi: 68 },
  ];

  // Datos para radar chart
  const radarData = [
    {
      pollutant: 'PM2.5',
      current: locationData[selectedLocation as keyof typeof locationData].pm25,
      limit: 35,
      fullMark: 75
    },
    {
      pollutant: 'PM10',
      current: locationData[selectedLocation as keyof typeof locationData].pm10,
      limit: 50,
      fullMark: 100
    },
    {
      pollutant: 'NO2',
      current: locationData[selectedLocation as keyof typeof locationData].no2,
      limit: 40,
      fullMark: 80
    },
    {
      pollutant: 'O3',
      current: locationData[selectedLocation as keyof typeof locationData].o3,
      limit: 60,
      fullMark: 120
    },
    {
      pollutant: 'SO2',
      current: locationData[selectedLocation as keyof typeof locationData].so2,
      limit: 20,
      fullMark: 40
    },
    {
      pollutant: 'CO',
      current: locationData[selectedLocation as keyof typeof locationData].co,
      limit: 10,
      fullMark: 20
    }
  ];

  const currentData = locationData[selectedLocation as keyof typeof locationData];

  const refreshData = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 2000);
  };

  const getHealthRecommendation = (aqi: number) => {
    if (aqi <= 50) return {
      text: 'Calidad del aire satisfactoria. Ideal para actividades al aire libre.',
      color: 'text-green-700 bg-green-50 border-green-200'
    };
    if (aqi <= 100) return {
      text: 'Calidad del aire aceptable. Personas sensibles pueden experimentar síntomas menores.',
      color: 'text-yellow-700 bg-yellow-50 border-yellow-200'
    };
    if (aqi <= 150) return {
      text: 'Insalubre para grupos sensibles. Limitar actividades prolongadas al aire libre.',
      color: 'text-orange-700 bg-orange-50 border-orange-200'
    };
    if (aqi <= 200) return {
      text: 'Insalubre. Todos pueden experimentar efectos en la salud.',
      color: 'text-red-700 bg-red-50 border-red-200'
    };
    return {
      text: 'Muy insalubre. Evitar actividades al aire libre.',
      color: 'text-purple-700 bg-purple-50 border-purple-200'
    };
  };

  const recommendation = getHealthRecommendation(currentData.aqi);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color--title)]">Calidad del Aire</h1>
          <p className="text-gray-600">Monitoreo en tiempo real y análisis de contaminantes</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={refreshData}
            disabled={isLoading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* Selector de ubicación */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Seleccionar Ubicación</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.keys(locationData).map((location) => (
            <button
              key={location}
              onClick={() => setSelectedLocation(location)}
              className={`p-3 rounded-lg border-2 transition-all ${
                selectedLocation === location
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-left">
                <p className="font-medium text-gray-900">{location}</p>
                <p className={`text-sm px-2 py-1 rounded-full ${locationData[location as keyof typeof locationData].color}`}>
                  AQI {locationData[location as keyof typeof locationData].aqi}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Índice AQI</p>
              <p className="text-3xl font-bold text-gray-900">{currentData.aqi}</p>
              <p className={`text-sm px-2 py-1 rounded-full ${currentData.color}`}>
                {currentData.status}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Wind className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">PM2.5</p>
              <p className="text-3xl font-bold text-red-600">{currentData.pm25}</p>
              <p className="text-sm text-gray-500">μg/m³</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <Eye className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">NO2</p>
              <p className="text-3xl font-bold text-yellow-600">{currentData.no2}</p>
              <p className="text-sm text-gray-500">μg/m³</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <Thermometer className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Recomendación de salud */}
      <div className={`p-4 rounded-lg border ${recommendation.color}`}>
        <div className="flex items-start space-x-3">
          <AlertTriangle className="h-5 w-5 mt-0.5" />
          <div>
            <h4 className="font-medium mb-1">Recomendación de Salud</h4>
            <p className="text-sm">{recommendation.text}</p>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tendencias temporales */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Tendencias de Contaminantes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="pm25" stroke="#ef4444" name="PM2.5" strokeWidth={2} />
              <Line type="monotone" dataKey="no2" stroke="#f59e0b" name="NO2" strokeWidth={2} />
              <Line type="monotone" dataKey="o3" stroke="#3b82f6" name="O3" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Radar de contaminantes */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Perfil de Contaminantes - {selectedLocation}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="pollutant" />
              <PolarRadiusAxis angle={90} domain={[0, 'dataMax']} />
              <Radar
                name="Actual"
                dataKey="current"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.3}
                strokeWidth={2}
              />
              <Radar
                name="Límite OMS"
                dataKey="limit"
                stroke="#ef4444"
                fill="transparent"
                strokeWidth={2}
                strokeDasharray="5 5"
              />
              <Tooltip />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detalles de contaminantes */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Detalles de Contaminantes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900">PM2.5</h4>
              <span className={`px-2 py-1 rounded text-xs ${currentData.pm25 > 35 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {currentData.pm25 > 35 ? 'Alto' : 'Normal'}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{currentData.pm25}</p>
            <p className="text-sm text-gray-500">μg/m³ (Límite OMS: 15)</p>
            <p className="text-xs text-gray-600 mt-2">Partículas finas que penetran profundamente en los pulmones</p>
          </div>

          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900">PM10</h4>
              <span className={`px-2 py-1 rounded text-xs ${currentData.pm10 > 50 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {currentData.pm10 > 50 ? 'Alto' : 'Normal'}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{currentData.pm10}</p>
            <p className="text-sm text-gray-500">μg/m³ (Límite OMS: 45)</p>
            <p className="text-xs text-gray-600 mt-2">Partículas inhalables gruesas</p>
          </div>

          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900">NO2</h4>
              <span className={`px-2 py-1 rounded text-xs ${currentData.no2 > 40 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {currentData.no2 > 40 ? 'Alto' : 'Normal'}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{currentData.no2}</p>
            <p className="text-sm text-gray-500">μg/m³ (Límite OMS: 25)</p>
            <p className="text-xs text-gray-600 mt-2">Dióxido de nitrógeno de vehículos e industria</p>
          </div>

          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900">O3</h4>
              <span className={`px-2 py-1 rounded text-xs ${currentData.o3 > 60 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {currentData.o3 > 60 ? 'Alto' : 'Normal'}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{currentData.o3}</p>
            <p className="text-sm text-gray-500">μg/m³ (Límite OMS: 100)</p>
            <p className="text-xs text-gray-600 mt-2">Ozono troposférico formado por reacciones fotoquímicas</p>
          </div>

          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900">SO2</h4>
              <span className={`px-2 py-1 rounded text-xs ${currentData.so2 > 20 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {currentData.so2 > 20 ? 'Alto' : 'Normal'}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{currentData.so2}</p>
            <p className="text-sm text-gray-500">μg/m³ (Límite OMS: 40)</p>
            <p className="text-xs text-gray-600 mt-2">Dióxido de azufre de combustibles fósiles</p>
          </div>

          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-900">CO</h4>
              <span className={`px-2 py-1 rounded text-xs ${currentData.co > 10 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {currentData.co > 10 ? 'Alto' : 'Normal'}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{currentData.co}</p>
            <p className="text-sm text-gray-500">mg/m³ (Límite OMS: 30)</p>
            <p className="text-xs text-gray-600 mt-2">Monóxido de carbono de combustión incompleta</p>
          </div>
        </div>
      </div>

      {/* Fuentes de datos */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Fuentes de Datos</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-3 p-3 border rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <div>
              <p className="font-medium text-gray-900">NASA TEMPO</p>
              <p className="text-sm text-gray-600">Datos satelitales horarios</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 border rounded-lg">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <div>
              <p className="font-medium text-gray-900">OpenAQ</p>
              <p className="text-sm text-gray-600">Estaciones terrestres</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 p-3 border rounded-lg">
            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            <div>
              <p className="font-medium text-gray-900">Pandora</p>
              <p className="text-sm text-gray-600">Red de validación</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AirQualityPage;