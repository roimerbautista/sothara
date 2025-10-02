import React, { useState, useEffect } from 'react';
import { Satellite, Download, RefreshCw, MapPin, Clock, Database, Signal } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';

const TempoDataPage: React.FC = () => {
  const [selectedParameter, setSelectedParameter] = useState('NO2');
  const [selectedLocation, setSelectedLocation] = useState({ lat: 40.7128, lon: -74.0060, name: 'New York' });
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Datos simulados de TEMPO
  const tempoData = [
    { time: '06:00', NO2: 28.5, O3: 45.2, HCHO: 8.1, SO2: 12.3, quality: 'excellent' },
    { time: '07:00', NO2: 35.8, O3: 42.8, HCHO: 9.5, SO2: 14.1, quality: 'good' },
    { time: '08:00', NO2: 42.1, O3: 38.9, HCHO: 11.2, SO2: 15.8, quality: 'good' },
    { time: '09:00', NO2: 48.3, O3: 35.1, HCHO: 12.8, SO2: 17.2, quality: 'fair' },
    { time: '10:00', NO2: 45.7, O3: 52.4, HCHO: 11.9, SO2: 16.5, quality: 'good' },
    { time: '11:00', NO2: 41.2, O3: 58.7, HCHO: 10.8, SO2: 15.1, quality: 'good' },
    { time: '12:00', NO2: 38.9, O3: 62.3, HCHO: 9.7, SO2: 13.8, quality: 'excellent' },
    { time: '13:00', NO2: 36.4, O3: 65.1, HCHO: 8.9, SO2: 12.9, quality: 'excellent' },
    { time: '14:00', NO2: 34.1, O3: 67.8, HCHO: 8.2, SO2: 11.7, quality: 'excellent' },
    { time: '15:00', NO2: 32.8, O3: 69.2, HCHO: 7.8, SO2: 10.9, quality: 'excellent' },
    { time: '16:00', NO2: 35.2, O3: 66.5, HCHO: 8.5, SO2: 12.1, quality: 'excellent' },
    { time: '17:00', NO2: 41.7, O3: 58.9, HCHO: 10.3, SO2: 14.6, quality: 'good' },
    { time: '18:00', NO2: 47.9, O3: 51.2, HCHO: 12.1, SO2: 16.8, quality: 'fair' }
  ];

  const satelliteInfo = {
    name: 'TEMPO',
    platform: 'Intelsat 40e',
    orbit: 'Geostationary',
    altitude: '35,786 km',
    coverage: 'North America',
    resolution: '2.1 km x 4.5 km',
    frequency: 'Hourly (daylight)',
    launched: 'April 2023',
    status: 'Operational'
  };

  const dataQuality = {
    overall: 98.5,
    NO2: 99.2,
    O3: 98.8,
    HCHO: 97.9,
    SO2: 98.1,
    cloudCover: 15,
    solarAngle: 45.2
  };

  const locations = [
    { lat: 40.7128, lon: -74.0060, name: 'New York' },
    { lat: 34.0522, lon: -118.2437, name: 'Los Angeles' },
    { lat: 41.8781, lon: -87.6298, name: 'Chicago' },
    { lat: 29.7604, lon: -95.3698, name: 'Houston' },
    { lat: 39.9526, lon: -75.1652, name: 'Philadelphia' }
  ];

  const parameters = [
    { code: 'NO2', name: 'Dióxido de Nitrógeno', unit: 'μg/m³', color: '#ef4444' },
    { code: 'O3', name: 'Ozono', unit: 'μg/m³', color: '#3b82f6' },
    { code: 'HCHO', name: 'Formaldehído', unit: 'μg/m³', color: '#f59e0b' },
    { code: 'SO2', name: 'Dióxido de Azufre', unit: 'μg/m³', color: '#8b5cf6' }
  ];

  const refreshData = () => {
    setIsLoading(true);
    setTimeout(() => {
      setLastUpdate(new Date());
      setIsLoading(false);
    }, 2000);
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return 'text-green-600 bg-green-100';
      case 'good': return 'text-blue-600 bg-blue-100';
      case 'fair': return 'text-yellow-600 bg-yellow-100';
      case 'poor': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCurrentValue = () => {
    const latest = tempoData[tempoData.length - 1];
    return latest[selectedParameter as keyof typeof latest] as number;
  };

  const getParameterInfo = () => {
    return parameters.find(p => p.code === selectedParameter);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Satellite className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold text-[var(--color--title)]">Datos TEMPO</h1>
            <p className="text-gray-600">Monitoreo satelital de contaminantes atmosféricos</p>
          </div>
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
          <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            <Download className="h-4 w-4" />
            <span>Descargar</span>
          </button>
        </div>
      </div>

      {/* Información del satélite */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Información del Satélite TEMPO</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Plataforma</p>
            <p className="font-medium">{satelliteInfo.platform}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Órbita</p>
            <p className="font-medium">{satelliteInfo.orbit}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Resolución</p>
            <p className="font-medium">{satelliteInfo.resolution}</p>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Frecuencia</p>
            <p className="font-medium">{satelliteInfo.frequency}</p>
          </div>
        </div>
      </div>

      {/* Controles de selección */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Seleccionar Parámetro</h3>
          <div className="grid grid-cols-2 gap-3">
            {parameters.map((param) => (
              <button
                key={param.code}
                onClick={() => setSelectedParameter(param.code)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  selectedParameter === param.code
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-left">
                  <p className="font-medium text-gray-900">{param.code}</p>
                  <p className="text-sm text-gray-600">{param.name}</p>
                  <p className="text-xs text-gray-500">{param.unit}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Seleccionar Ubicación</h3>
          <div className="space-y-2">
            {locations.map((location, index) => (
              <button
                key={index}
                onClick={() => setSelectedLocation(location)}
                className={`w-full p-3 rounded-lg border text-left transition-all ${
                  selectedLocation.name === location.name
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-gray-600" />
                  <span className="font-medium">{location.name}</span>
                  <span className="text-sm text-gray-500">
                    ({location.lat.toFixed(2)}, {location.lon.toFixed(2)})
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Valor actual y estado */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Valor Actual</p>
              <p className="text-3xl font-bold text-blue-600">
                {getCurrentValue()?.toFixed(1)}
              </p>
              <p className="text-sm text-gray-500">{getParameterInfo()?.unit}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Database className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Calidad de Datos</p>
              <p className="text-3xl font-bold text-green-600">
                {dataQuality[selectedParameter as keyof typeof dataQuality]}%
              </p>
              <p className="text-sm text-gray-500">Disponibilidad</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Signal className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Última Actualización</p>
              <p className="text-lg font-bold text-gray-900">
                {lastUpdate.toLocaleTimeString('es-ES')}
              </p>
              <p className="text-sm text-gray-500">{lastUpdate.toLocaleDateString('es-ES')}</p>
            </div>
            <div className="p-3 bg-gray-100 rounded-full">
              <Clock className="h-6 w-6 text-gray-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Gráfico principal */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">
          Tendencia de {getParameterInfo()?.name} - {selectedLocation.name}
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={tempoData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip 
              formatter={(value, name) => [
                `${value} ${getParameterInfo()?.unit}`,
                getParameterInfo()?.name
              ]}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey={selectedParameter}
              stroke={getParameterInfo()?.color}
              fill={getParameterInfo()?.color}
              fillOpacity={0.3}
              name={getParameterInfo()?.name}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Comparación de parámetros */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Comparación de Todos los Parámetros</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={tempoData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Legend />
            {parameters.map((param) => (
              <Line
                key={param.code}
                type="monotone"
                dataKey={param.code}
                stroke={param.color}
                strokeWidth={2}
                name={param.name}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Calidad de datos por hora */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Calidad de Datos por Hora</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={tempoData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis domain={[0, 100]} />
              <Tooltip 
                formatter={(value, name) => [
                  `${value}%`,
                  'Calidad de Datos'
                ]}
              />
              <Bar 
                dataKey={(entry) => {
                  const qualityMap = { excellent: 95, good: 85, fair: 70, poor: 50 };
                  return qualityMap[entry.quality as keyof typeof qualityMap] || 50;
                }}
                fill="#3b82f6"
                name="Calidad"
              />
            </BarChart>
          </ResponsiveContainer>

          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Estadísticas de Calidad</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Cobertura de nubes</span>
                <span className="font-medium">{dataQuality.cloudCover}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Ángulo solar</span>
                <span className="font-medium">{dataQuality.solarAngle}°</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Disponibilidad general</span>
                <span className="font-medium">{dataQuality.overall}%</span>
              </div>
            </div>
            
            <div className="mt-4">
              <h5 className="text-sm font-medium text-gray-700 mb-2">Leyenda de Calidad</h5>
              <div className="space-y-1">
                 <div className="flex items-center space-x-2">
                   <div className="w-3 h-3 bg-green-500 rounded"></div>
                   <span className="text-xs text-gray-600">Excelente (&gt;90%)</span>
                 </div>
                 <div className="flex items-center space-x-2">
                   <div className="w-3 h-3 bg-blue-500 rounded"></div>
                   <span className="text-xs text-gray-600">Buena (70-90%)</span>
                 </div>
                 <div className="flex items-center space-x-2">
                   <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                   <span className="text-xs text-gray-600">Regular (50-70%)</span>
                 </div>
                 <div className="flex items-center space-x-2">
                   <div className="w-3 h-3 bg-red-500 rounded"></div>
                   <span className="text-xs text-gray-600">Pobre (&lt;50%)</span>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TempoDataPage;