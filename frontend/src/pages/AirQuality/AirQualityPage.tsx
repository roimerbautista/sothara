import React, { useState, useEffect } from 'react';
import { MapPin, Wind, Thermometer, Droplets, Eye, AlertTriangle, TrendingUp, RefreshCw } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const AirQualityPage: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = useState('Centro');
  const [timeRange, setTimeRange] = useState('24h');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPollutant, setSelectedPollutant] = useState('PM2.5');

  // Datos de calidad del aire por ubicación
  const locationData = {
    'Centro': {
      aqi: 95,
      status: 'Insalubre para grupos sensibles',
      color: 'text-orange-400 bg-orange-900/30',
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
      color: 'text-yellow-400 bg-yellow-900/30',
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
      color: 'text-green-400 bg-green-900/30',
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
      color: 'text-red-400 bg-red-900/30',
      pm25: 52.4,
      pm10: 78.9,
      no2: 41.2,
      o3: 48.7,
      so2: 18.6,
      co: 3.2,
      coordinates: { lat: 40.7282, lon: -73.7949 }
    }
  };

  // Función para obtener datos de contaminantes basados en currentData
  const getPollutantData = (data: typeof locationData[keyof typeof locationData]) => ({
    'PM2.5': {
      name: 'PM2.5',
      value: data.pm25,
      unit: 'μg/m³',
      status: data.pm25 > 35 ? 'Alto' : data.pm25 > 15 ? 'Moderado' : 'Bajo',
      color: data.pm25 > 35 ? 'text-red-400 bg-red-900/30' : data.pm25 > 15 ? 'text-yellow-400 bg-yellow-900/30' : 'text-green-400 bg-green-900/30',
      icon: '🌫️',
      description: 'Partículas finas que pueden penetrar profundamente en los pulmones',
      whatIs: 'Partículas suspendidas de 2.5 micrómetros o menos de diámetro',
      whereFrom: 'Vehículos, industria, quema de biomasa, polvo',
      howAffects: 'Puede causar problemas respiratorios y cardiovasculares',
      howProtect: 'Usa mascarillas N95, ventila en horas de menor tráfico'
    },
    'NO2': {
      name: 'NO2',
      value: data.no2,
      unit: 'μg/m³',
      status: data.no2 > 40 ? 'Alto' : data.no2 > 25 ? 'Moderado' : 'Bajo',
      color: data.no2 > 40 ? 'text-red-400 bg-red-900/30' : data.no2 > 25 ? 'text-yellow-400 bg-yellow-900/30' : 'text-green-400 bg-green-900/30',
      icon: '🚗',
      description: 'Dióxido de nitrógeno de fuentes vehiculares e industriales',
      whatIs: 'Gas tóxico de color marrón rojizo',
      whereFrom: 'Emisiones vehiculares, plantas eléctricas, industria',
      howAffects: 'Irrita vías respiratorias, empeora asma y bronquitis',
      howProtect: 'Evita ejercicio cerca de carreteras, usa rutas alternativas'
    },
    'O3': {
      name: 'O3',
      value: data.o3,
      unit: 'μg/m³',
      status: data.o3 > 60 ? 'Alto' : data.o3 > 50 ? 'Moderado' : 'Bajo',
      color: data.o3 > 60 ? 'text-red-400 bg-red-900/30' : data.o3 > 50 ? 'text-yellow-400 bg-yellow-900/30' : 'text-green-400 bg-green-900/30',
      icon: '☀️',
      description: 'Ozono troposférico formado por reacciones fotoquímicas',
      whatIs: 'Gas formado por reacción de luz solar con otros contaminantes',
      whereFrom: 'Reacción de NOx y VOCs con luz solar',
      howAffects: 'Daña pulmones, reduce capacidad respiratoria',
      howProtect: 'Evita ejercicio al aire libre en horas de mayor radiación'
    },
    'SO2': {
      name: 'SO2',
      value: data.so2,
      unit: 'μg/m³',
      status: data.so2 > 20 ? 'Alto' : data.so2 > 10 ? 'Moderado' : 'Bajo',
      color: data.so2 > 20 ? 'text-red-400 bg-red-900/30' : data.so2 > 10 ? 'text-yellow-400 bg-yellow-900/30' : 'text-green-400 bg-green-900/30',
      icon: '🏭',
      description: 'Dióxido de azufre de combustibles fósiles',
      whatIs: 'Gas incoloro con olor penetrante',
      whereFrom: 'Combustión de carbón y petróleo, procesos industriales',
      howAffects: 'Irrita ojos y vías respiratorias, empeora enfermedades pulmonares',
      howProtect: 'Mantén ventanas cerradas cerca de fuentes industriales'
    },
    'CO': {
      name: 'CO',
      value: data.co,
      unit: 'mg/m³',
      status: data.co > 10 ? 'Alto' : data.co > 6 ? 'Moderado' : 'Bajo',
      color: data.co > 10 ? 'text-red-400 bg-red-900/30' : data.co > 6 ? 'text-yellow-400 bg-yellow-900-30' : 'text-green-400 bg-green-900/30',
      icon: '💨',
      description: 'Monóxido de carbono de combustión incompleta',
      whatIs: 'Gas incoloro, inodoro y tóxico producido por combustión incompleta',
      whereFrom: 'Vehículos, calefacción, cocinas de gas, cigarrillos',
      howAffects: 'Reduce capacidad de sangre para transportar oxígeno',
      howProtect: 'Ventila espacios cerrados, revisa instalaciones de gas'
    }
  });

  // Datos históricos para gráficos - Todos los contaminantes
  const historicalData = [
    { time: '00:00', pm25: 25, pm10: 40, no2: 20, o3: 35, so2: 12, co: 1.8, aqi: 65 },
    { time: '04:00', pm25: 22, pm10: 35, no2: 18, o3: 32, so2: 10, co: 1.5, aqi: 58 },
    { time: '08:00', pm25: 35, pm10: 55, no2: 28, o3: 45, so2: 15, co: 2.2, aqi: 78 },
    { time: '12:00', pm25: 42, pm10: 68, no2: 35, o3: 52, so2: 18, co: 2.8, aqi: 89 },
    { time: '16:00', pm25: 38, pm10: 62, no2: 30, o3: 48, so2: 16, co: 2.5, aqi: 82 },
    { time: '20:00', pm25: 28, pm10: 45, no2: 22, o3: 38, so2: 13, co: 2.0, aqi: 68 },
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
      color: 'text-green-400 bg-green-900/30 border-green-800'
    };
    if (aqi <= 100) return {
      text: 'Calidad del aire aceptable. Personas sensibles pueden experimentar síntomas menores.',
      color: 'text-yellow-400 bg-yellow-900/30 border-yellow-800'
    };
    if (aqi <= 150) return {
      text: 'Insalubre para grupos sensibles. Limitar actividades prolongadas al aire libre.',
      color: 'text-orange-400 bg-orange-900/30 border-orange-800'
    };
    if (aqi <= 200) return {
      text: 'Insalubre. Todos pueden experimentar efectos en la salud.',
      color: 'text-red-400 bg-red-900/30 border-red-800'
    };
    return {
      text: 'Muy insalubre. Evitar actividades al aire libre.',
      color: 'text-purple-400 bg-purple-900/30 border-purple-800'
    };
  };

  const recommendation = getHealthRecommendation(currentData.aqi);

  return (
    <div className="p-6 space-y-6 bg-[#0c0c0e] min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Calidad del Aire</h1>
          <p className="text-gray-400">Monitoreo en tiempo real y análisis de contaminantes</p>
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

      {/* Main Air Quality Status Card - Simplified and Reduced Height */}
      <div className="bg-[#1c1c1e] p-6 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
        <div className="text-center mb-4">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <MapPin className="h-6 w-6 text-blue-400" />
            <h2 className="text-2xl font-bold text-white">Santiago Centro</h2>
          </div>
          <p className="text-sm text-gray-400">Última actualización: {new Date().toLocaleString('es-CL')}</p>
        </div>

        <div className="text-center">
          <div className={`inline-flex items-center space-x-3 px-6 py-3 rounded-full ${currentData.color}`}>
            <Wind className="h-8 w-8" />
            <div>
              <p className="text-4xl font-bold">{currentData.aqi}</p>
              <p className="text-sm font-medium">{currentData.status}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Layout - Equal Height Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Pollutant Selector */}
        <div className="lg:col-span-1">
          <div className="bg-[#1c1c1e] p-6 rounded-xl shadow-md border border-gray-800 h-full">
            <h3 className="text-lg font-semibold mb-4 text-white">Contaminantes de hoy</h3>
            <div className="space-y-3">
              {Object.entries(getPollutantData(currentData)).map(([key, pollutant]) => (
                <button
                  key={key}
                  onClick={() => setSelectedPollutant(key)}
                  className={`w-full p-4 rounded-lg border-2 transition-all duration-200 ${
                    selectedPollutant === key
                      ? 'border-blue-500 bg-blue-600/30 shadow-md'
                      : 'border-gray-800 hover:border-gray-700 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    {/* Icon on left */}
                    <span className="text-2xl">{pollutant.icon}</span>
                    
                    {/* Name and value in center */}
                    <div className="text-center flex-1">
                      <h4 className="font-medium text-white">{pollutant.name}</h4>
                      <p className="text-sm text-gray-400">{pollutant.value} {pollutant.unit}</p>
                    </div>
                    
                    {/* Status on right */}
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${pollutant.color}`}>
                      {pollutant.status}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Selected Pollutant Details */}
        <div className="lg:col-span-2 flex items-center">
          <div className="bg-[#1c1c1e] p-6 rounded-xl shadow-md border border-gray-800 w-full">
            <div className="flex items-center space-x-4 mb-6">
              <span className="text-4xl">{getPollutantData(currentData)[selectedPollutant as keyof ReturnType<typeof getPollutantData>].icon}</span>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {getPollutantData(currentData)[selectedPollutant as keyof ReturnType<typeof getPollutantData>].name}
                </h2>
                <p className="text-lg text-gray-400">
                  Nivel actual: <span className="font-semibold text-white">{getPollutantData(currentData)[selectedPollutant as keyof ReturnType<typeof getPollutantData>].value} {getPollutantData(currentData)[selectedPollutant as keyof ReturnType<typeof getPollutantData>].unit}</span>
                </p>
                <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium mt-2 ${getPollutantData(currentData)[selectedPollutant as keyof ReturnType<typeof getPollutantData>].color}`}>
                  {getPollutantData(currentData)[selectedPollutant as keyof ReturnType<typeof getPollutantData>].status}
                </span>
              </div>
            </div>

            <p className="text-gray-300 mb-6">
              {getPollutantData(currentData)[selectedPollutant as keyof ReturnType<typeof getPollutantData>].description}
            </p>

            {/* Information Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#2c2c2e] p-4 rounded-lg border border-gray-800">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-purple-400">❓</span>
                  <h3 className="font-semibold text-purple-400">¿Qué es exactamente?</h3>
                </div>
                <p className="text-sm text-gray-300">
                  {getPollutantData(currentData)[selectedPollutant as keyof ReturnType<typeof getPollutantData>].whatIs}
                </p>
              </div>

              <div className="bg-[#2c2c2e] p-4 rounded-lg border border-gray-800">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-orange-400">📍</span>
                  <h3 className="font-semibold text-orange-400">¿De dónde viene?</h3>
                </div>
                <p className="text-sm text-gray-300">
                  {getPollutantData(currentData)[selectedPollutant as keyof ReturnType<typeof getPollutantData>].whereFrom}
                </p>
              </div>

              <div className="bg-[#2c2c2e] p-4 rounded-lg border border-gray-800">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-red-400">⚠️</span>
                  <h3 className="font-semibold text-red-400">¿Cómo te afecta?</h3>
                </div>
                <p className="text-sm text-gray-300">
                  {getPollutantData(currentData)[selectedPollutant as keyof ReturnType<typeof getPollutantData>].howAffects}
                </p>
              </div>

              <div className="bg-[#2c2c2e] p-4 rounded-lg border border-gray-800">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-green-400">🛡️</span>
                  <h3 className="font-semibold text-green-400">¿Cómo protegerte?</h3>
                </div>
                <p className="text-sm text-gray-300">
                  {getPollutantData(currentData)[selectedPollutant as keyof ReturnType<typeof getPollutantData>].howProtect}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section - Moved to end of page */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* Temporal Trends Chart */}
        <div className="bg-[#1c1c1e] p-6 rounded-xl shadow-md border border-gray-800">
          <h3 className="text-lg font-semibold mb-4 text-white">Tendencia de contaminantes hoy</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="time" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} />
              <Legend />
              <Line type="monotone" dataKey="pm25" stroke="#8884d8" name="PM2.5" />
              <Line type="monotone" dataKey="pm10" stroke="#82ca9d" name="PM10" />
              <Line type="monotone" dataKey="no2" stroke="#ffc658" name="NO2" />
              <Line type="monotone" dataKey="o3" stroke="#ff7300" name="O3" />
              <Line type="monotone" dataKey="so2" stroke="#8dd1e1" name="SO2" />
              <Line type="monotone" dataKey="co" stroke="#d084d0" name="CO" />
              <Line type="monotone" dataKey="aqi" stroke="#FFFFFF" name="AQI" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Pollutant Radar Chart */}
        <div className="bg-[#1c1c1e] p-6 rounded-xl shadow-md border border-gray-800">
          <h3 className="text-lg font-semibold mb-4 text-white">Comparación de contaminantes hoy</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#374151" />
              <PolarAngleAxis dataKey="pollutant" stroke="#9CA3AF" />
              <PolarRadiusAxis angle={90} domain={[0, 'dataMax']} stroke="#9CA3AF" />
              <Radar name="Actual" dataKey="current" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
              <Radar name="Límite" dataKey="limit" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.3} />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Fuentes de datos */}
      <div className="text-center text-sm text-gray-400 mt-8">
        <p>Datos actualizados: {new Date().toLocaleString('es-ES')}</p>
        <p>Fuentes: Red de monitoreo ambiental municipal</p>
      </div>
    </div>
  );
};

export default AirQualityPage;