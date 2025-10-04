import React, { useState, useEffect } from 'react';
import { MapPin, Wind, Eye, Thermometer, Droplets, AlertTriangle, TrendingUp, Satellite, Cloud, Sun, CloudRain } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import WeatherCard from '../../components/WeatherCard/WeatherCard';

const DashboardPage: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loadingWeather, setLoadingWeather] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(() => {
    const savedLocation = localStorage.getItem('userLocation');
    return savedLocation ? JSON.parse(savedLocation) : null;
  });

  const defaultLat = -12.046374;
  const defaultLon = -77.042793;

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getUserLocation = () => {
    setLoadingWeather(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          };
          setUserLocation(newLocation);
          localStorage.setItem('userLocation', JSON.stringify(newLocation));
        },
        (error) => {
          console.error("Error getting user location:", error);
          setWeatherError("No se pudo obtener la ubicación actual. Usando ubicación predeterminada.");
          const defaultLocation = { lat: defaultLat, lon: defaultLon };
          setUserLocation(defaultLocation);
          localStorage.setItem('userLocation', JSON.stringify(defaultLocation));
        }
      );
    } else {
      setWeatherError("Geolocalización no soportada por este navegador. Usando ubicación predeterminada.");
      const defaultLocation = { lat: defaultLat, lon: defaultLon };
      setUserLocation(defaultLocation);
      localStorage.setItem('userLocation', JSON.stringify(defaultLocation));
    }
  };

  const fetchWeatherData = async () => {
    if (!userLocation) return; // Don't fetch if location is not yet determined

    try {
      const response = await fetch(`/api/weather/current?lat=${userLocation.lat}&lon=${userLocation.lon}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setWeatherData(data);
    } catch (error: any) {
      setWeatherError(error.message);
    } finally {
      setLoadingWeather(false);
    }
  };

  useEffect(() => {
    if (userLocation) {
      fetchWeatherData();
    } else {
      // If no saved location, try to get current location on initial load
      getUserLocation();
    }
  }, [userLocation]);

  // Datos simulados para las visualizaciones
  const airQualityData = [
    { time: '00:00', pm25: 25, no2: 20, o3: 35 },
    { time: '04:00', pm25: 22, no2: 18, o3: 32 },
    { time: '08:00', pm25: 35, no2: 28, o3: 45 },
    { time: '12:00', pm25: 42, no2: 35, o3: 52 },
    { time: '16:00', pm25: 38, no2: 30, o3: 48 },
    { time: '20:00', pm25: 28, no2: 22, o3: 38 },
  ];

  const forecastData = [
    { day: 'Hoy', aqi: 85, condition: 'Moderado' },
    { day: 'Mañana', aqi: 72, condition: 'Bueno' },
    { day: 'Miércoles', aqi: 95, condition: 'Insalubre para grupos sensibles' },
    { day: 'Jueves', aqi: 68, condition: 'Bueno' },
    { day: 'Viernes', aqi: 78, condition: 'Moderado' },
  ];

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return 'text-green-600 bg-green-100';
    if (aqi <= 100) return 'text-yellow-600 bg-yellow-100';
    if (aqi <= 150) return 'text-orange-600 bg-orange-100';
    if (aqi <= 200) return 'text-red-600 bg-red-100';
    return 'text-purple-600 bg-purple-100';
  };

  const getAQIStatus = (aqi: number) => {
    if (aqi <= 50) return 'Bueno';
    if (aqi <= 100) return 'Moderado';
    if (aqi <= 150) return 'Insalubre para grupos sensibles';
    if (aqi <= 200) return 'Insalubre';
    return 'Muy insalubre';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color--title)]">AeroSense Dashboard</h1>
          <p className="text-gray-600">Monitoreo de calidad del aire en tiempo real</p>
          <p className="text-sm text-gray-500">
            Última actualización: {currentTime.toLocaleString('es-ES')}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Satellite className="h-5 w-5 text-blue-600" />
          <span className="text-sm font-medium text-blue-600">TEMPO Activo</span>
        </div>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Índice de Calidad del Aire</p>
              <p className="text-3xl font-bold text-orange-600">85</p>
              <p className="text-sm text-orange-600">Moderado</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <Wind className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">PM2.5</p>
              <p className="text-3xl font-bold text-red-600">42</p>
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
              <p className="text-3xl font-bold text-yellow-600">35</p>
              <p className="text-sm text-gray-500">μg/m³</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <Thermometer className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">O3</p>
              <p className="text-3xl font-bold text-blue-600">52</p>
              <p className="text-sm text-gray-500">μg/m³</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Droplets className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Sección de Clima */}
      <WeatherCard
        weatherData={weatherData}
        loading={loadingWeather}
        error={weatherError}
        onRefresh={getUserLocation}
      />

      {/* Gráfico de tendencias */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Tendencias de Calidad del Aire (Últimas 24 horas)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={airQualityData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Area type="monotone" dataKey="pm25" stackId="1" stroke="#ef4444" fill="#fecaca" name="PM2.5" />
            <Area type="monotone" dataKey="no2" stackId="1" stroke="#f59e0b" fill="#fed7aa" name="NO2" />
            <Area type="monotone" dataKey="o3" stackId="1" stroke="#3b82f6" fill="#bfdbfe" name="O3" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Pronóstico y alertas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pronóstico de 5 días */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Pronóstico de Calidad del Aire</h3>
          <div className="space-y-3">
            {forecastData.map((day, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="text-sm font-medium text-gray-900">{day.day}</div>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${getAQIColor(day.aqi)}`}>
                    AQI {day.aqi}
                  </div>
                </div>
                <div className="text-sm text-gray-600">{day.condition}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Alertas activas */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Alertas Activas</h3>
          <div className="space-y-3">
            <div className="flex items-start space-x-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-orange-800">Calidad del aire moderada</p>
                <p className="text-xs text-orange-600">Grupos sensibles deben limitar actividades al aire libre</p>
                <p className="text-xs text-gray-500 mt-1">Hace 2 horas</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <TrendingUp className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-800">Incremento en PM2.5</p>
                <p className="text-xs text-yellow-600">Se observa tendencia al alza en las últimas 4 horas</p>
                <p className="text-xs text-gray-500 mt-1">Hace 1 hora</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <Satellite className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-800">Datos TEMPO actualizados</p>
                <p className="text-xs text-blue-600">Nueva información satelital disponible</p>
                <p className="text-xs text-gray-500 mt-1">Hace 30 minutos</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mapa de estaciones */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Estaciones de Monitoreo</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-gray-600" />
                <span className="text-sm font-medium">Centro</span>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAQIColor(95)}`}>
                95
              </span>
            </div>
            <p className="text-xs text-gray-600">PM2.5: 45 μg/m³</p>
            <p className="text-xs text-gray-600">Estado: Activa</p>
          </div>
          
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-gray-600" />
                <span className="text-sm font-medium">Norte</span>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAQIColor(72)}`}>
                72
              </span>
            </div>
            <p className="text-xs text-gray-600">PM2.5: 28 μg/m³</p>
            <p className="text-xs text-gray-600">Estado: Activa</p>
          </div>
          
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-gray-600" />
                <span className="text-sm font-medium">Sur</span>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAQIColor(58)}`}>
                58
              </span>
            </div>
            <p className="text-xs text-gray-600">PM2.5: 22 μg/m³</p>
            <p className="text-xs text-gray-600">Estado: Activa</p>
          </div>
          
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-gray-600" />
                <span className="text-sm font-medium">Este</span>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAQIColor(110)}`}>
                110
              </span>
            </div>
            <p className="text-xs text-gray-600">PM2.5: 52 μg/m³</p>
            <p className="text-xs text-gray-600">Estado: Activa</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;