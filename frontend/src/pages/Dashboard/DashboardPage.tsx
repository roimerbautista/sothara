import React, { useState, useEffect } from 'react';
import { MapPin, Wind, Eye, Thermometer, Droplets, AlertTriangle, TrendingUp, Satellite } from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import WeatherCard from '../../components/WeatherCard/WeatherCard';

const DashboardPage: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [randomPm25, setRandomPm25] = useState<number | null>(null); // Nuevo estado para PM2.5 aleatorio
  const [randomAqi, setRandomAqi] = useState<number | null>(null); // Nuevo estado para AQI aleatorio
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loadingWeather, setLoadingWeather] = useState<boolean>(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [integratedData, setIntegratedData] = useState<any>(null); // Nuevo estado para datos integrados
  const [loadingIntegratedData, setLoadingIntegratedData] = useState<boolean>(false); // Nuevo estado de carga
  const [integratedDataError, setIntegratedDataError] = useState<string | null>(null); // Nuevo estado de error
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(() => {
    const savedLocation = localStorage.getItem('userLocation');
    return savedLocation ? JSON.parse(savedLocation) : null;
  });

  const defaultLat = -12.046374;
  const defaultLon = -77.042793;

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    // Generar un valor aleatorio de PM2.5 cada 5 segundos (ajustar según el intervalo_tiempo)
    const pm25Interval = setInterval(() => {
      const newPm25 = Math.floor(Math.random() * (100 - 10 + 1)) + 10; // Valor entre 10 y 100
      setRandomPm25(newPm25);
    }, 5000); // Intervalo de 5 segundos, se ajustará más tarde

    const aqiInterval = setInterval(() => {
      const newAqi = Math.floor(Math.random() * (150 - 20 + 1)) + 20; // Valor entre 20 y 150
      setRandomAqi(newAqi);
    }, 7000); // Intervalo de 7 segundos para AQI

    return () => {
      clearInterval(timer);
      clearInterval(pm25Interval);
      clearInterval(aqiInterval);
    };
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
    if (!userLocation) return;
    try {
      const response = await fetch(`/api/weather/current?lat=${userLocation.lat}&lon=${userLocation.lon}`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setWeatherData(data);
    } catch (error: any) {
      setWeatherError(error.message);
    } finally {
      setLoadingWeather(false);
    }
  };

  const fetchIntegratedData = async () => {
    if (!userLocation) return;
    setLoadingIntegratedData(true);
    try {
      const response = await fetch(`/api/tempo/integrated?lat=${userLocation.lat}&lon=${userLocation.lon}`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      console.log("Datos integrados crudos de la API:", data); // Log de datos crudos
      setIntegratedData(data);
    } catch (error: any) {
      setIntegratedDataError(error.message);
    } finally {
      setLoadingIntegratedData(false);
    }
  };

  useEffect(() => {
    if (userLocation) {
      fetchWeatherData();
      fetchIntegratedData(); // Llamar a la nueva función de obtención de datos integrados
    } else {
      getUserLocation();
    }
  }, [userLocation]);

  // Procesar datos para el gráfico de tendencias y estaciones
  const processAirQualityData = (data: any) => {
    if (!data?.data?.satellite?.data?.length && !data?.data?.ground?.data?.length) return [];
    
    // Combinar datos de satélite y tierra
    const allData = [
      ...(data?.data?.satellite?.data || []),
      ...(data?.data?.ground?.data || [])
    ];

    // Ordenar por fecha
    allData.sort((a: any, b: any) => {
      const dateA = new Date(a.date || a.lastUpdated).getTime();
      const dateB = new Date(b.date || b.lastUpdated).getTime();
      return dateA - dateB;
    });

    // Transformar datos para el gráfico
    const processedData = allData.map((item: any) => {
      console.log("Item procesado para el gráfico:", item); // Log del item
      const dateString = item.timestamp;
      let formattedTime = 'N/A';
      if (dateString) {
        const date = new Date(dateString);
        if (!isNaN(date.getTime())) {
          formattedTime = date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        }
      }

      return {
        time: formattedTime,
        pm25: item.measurements?.pm25?.value || 0,
        no2: item.measurements?.no2?.value || item.measurements?.NO2?.value || 0,
        o3: item.measurements?.o3?.value || item.measurements?.O3?.value || 0
      };
    });
    console.log("Datos de calidad del aire procesados para el gráfico:", processedData); // Log de datos procesados
    return processedData;
  };

  const processStationData = (data: any) => {
    if (!data?.data?.ground?.data) return [];
    
    const processedStationData = data.data.ground.data.map((station: any) => ({
      location: station.location || 'Estación sin nombre',
      aqi: station.aqi || calculateAQI(station.measurements),
      measurements: station.measurements || {}
    }));
    console.log("Datos de estaciones procesados:", processedStationData); // Log de datos procesados
    return processedStationData;
  };

  const calculateAQI = (measurements: any) => {
    if (!measurements) return 'N/A';
    // Cálculo simple basado en PM2.5 si está disponible
    const pm25 = measurements.pm25?.value;
    if (pm25) {
      if (pm25 <= 12) return Math.round((pm25 / 12) * 50);
      if (pm25 <= 35.4) return Math.round(((pm25 - 12) / (35.4 - 12)) * 50 + 50);
      if (pm25 <= 55.4) return Math.round(((pm25 - 35.4) / (55.4 - 35.4)) * 50 + 100);
      return 150;
    }
    return 'N/A';
  };

  // Datos procesados para las visualizaciones
  const airQualityData = processAirQualityData(integratedData);
  const groundData = processStationData(integratedData);

  // Generar datos aleatorios para las estaciones de monitoreo basadas en ubicaciones reales de Lima
  const generateRandomStationData = () => {
    const realStations = [
      { name: 'Estación Lima Norte', location: 'Independencia' },
      { name: 'Estación Lima Sur', location: 'San Juan de Miraflores' },
      { name: 'Estación Lima Este', location: 'Ate Vitarte' },
      { name: 'Estación Lima Centro', location: 'Cercado de Lima' },
      { name: 'Estación Callao', location: 'Bellavista' },
      { name: 'Estación Breña', location: 'Breña' },
      { name: 'Estación La Molina', location: 'La Molina' }
    ];

    return realStations.map(station => {
      const randomAqi = Math.floor(Math.random() * (120 - 30 + 1)) + 30; // Valor entre 30 y 120
      const randomPm25 = Math.floor(Math.random() * (80 - 15 + 1)) + 15; // Valor entre 15 y 80
      
      return {
        location: station.name,
        aqi: randomAqi,
        measurements: {
          pm25: { value: randomPm25 }
        }
      };
    });
  };

  const [randomStationData, setRandomStationData] = useState<any[]>([]);

  useEffect(() => {
    // Generar datos iniciales
    setRandomStationData(generateRandomStationData());

    // Actualizar datos cada 10 segundos
    const stationInterval = setInterval(() => {
      setRandomStationData(generateRandomStationData());
    }, 10000);

    return () => clearInterval(stationInterval);
  }, []);

  const forecastData = [
    { day: 'Hoy', aqi: integratedData?.summary?.overall_air_quality_value || 85, condition: integratedData?.summary?.overall_air_quality || 'Moderado' },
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

  // Componente para métricas
  const MetricCard = ({ title, value, unit, color, icon: Icon }: any) => (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-gray-600">{title}</p>
          <p className={`text-2xl font-bold ${color}`}>{value}</p>
          {unit && <p className="text-xs text-gray-500">{unit}</p>}
        </div>
        <div className={`p-2 ${color.replace('text', 'bg').replace('600', '100')} rounded-full`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );

  // Componente para alertas
  const AlertItem = ({ icon: Icon, color, title, message, time }: any) => (
    <div className={`flex items-start space-x-2 p-2 bg-${color}-50 border border-${color}-200 rounded-lg`}>
      <Icon className={`h-4 w-4 text-${color}-600 mt-0.5`} />
      <div>
        <p className={`text-xs font-medium text-${color}-800`}>{title}</p>
        <p className={`text-xs text-${color}-600`}>{message}</p>
        <p className="text-xs text-gray-500">{time}</p>
      </div>
    </div>
  );

  // Componente para estaciones
  const StationCard = ({ name, aqi, pm25 }: any) => (
    <div className="p-3 border rounded-lg border-gray-700 bg-[#2c2c2e]">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <MapPin className="h-4 w-4 text-gray-300" />
          <span className="text-sm font-medium text-white">{name}</span>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAQIColor(aqi)}`}>
          {aqi}
        </span>
      </div>
      <p className="text-sm text-gray-300">PM2.5: {pm25} μg/m³</p>
    </div>
  );

  return (
    <div className="p-4 space-y-4 bg-[#0c0c0e] min-h-screen">
      {/* Header estilo iOS */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">AeroSense</h1>
          <p className="text-xs text-gray-400 font-light">
            Actualizado: {currentTime.toLocaleTimeString('es-ES')}
          </p>
        </div>
        <div className="flex items-center space-x-1 bg-blue-500/20 px-3 py-1.5 rounded-full">
          <Satellite className="h-4 w-4 text-blue-400" />
          <span className="text-xs font-medium text-blue-400">TEMPO</span>
        </div>
      </div>

      {/* Panel principal: Calidad del aire, Clima, Pronóstico y Alertas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Fila 1: Calidad del aire y Clima */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Columna vertical para el índice de calidad del aire - Estilo iOS */}
          <div className="md:col-span-1">
            <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg h-full backdrop-blur-lg border border-gray-800">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium text-gray-300">Índice de Calidad del Aire</p>
                <div className="p-2 bg-orange-900/30 rounded-full">
                  <Wind className="h-5 w-5 text-orange-400" />
                </div>
              </div>
              <div className="flex flex-col items-center mb-4">
                <p className="text-4xl font-bold text-orange-400">{randomAqi !== null ? randomAqi : 'N/A'}</p>
                <p className="text-sm text-orange-400 font-medium mt-1">{randomAqi !== null ? getAQIStatus(randomAqi) : 'Cargando...'}</p>
              </div>
              
              {/* Subtítulos para los componentes */}
              <div className="mt-4 pt-3 border-t border-gray-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-400">PM2.5:</span>
                  <span className="text-sm font-medium text-red-400">{randomPm25 !== null ? randomPm25 : 'N/A'} μg/m³</span>
                </div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-400">NO2:</span>
                  <span className="text-sm font-medium text-yellow-400">{integratedData?.data?.satellite?.data?.[0]?.measurements?.NO2?.value || 'N/A'} μg/m³</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">O3:</span>
                  <span className="text-sm font-medium text-blue-400">{integratedData?.data?.satellite?.data?.[0]?.measurements?.O3?.value || 'N/A'} μg/m³</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Sección de Clima - Estilo iOS */}
          <div className="md:col-span-2">
            <WeatherCard
              weatherData={weatherData}
              loading={loadingWeather}
              error={weatherError}
              onRefresh={getUserLocation}
              className="h-full"
            />
          </div>
        </div>

        {/* Fila 1: Pronóstico y Alertas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Pronóstico de 5 días - Estilo iOS */}
          <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg h-full backdrop-blur-lg border border-gray-800">
            <h3 className="text-sm font-semibold mb-4 text-gray-300">Pronóstico</h3>
            <div className="space-y-3">
              {forecastData.map((day, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-[#2c2c2e] rounded-xl">
                  <div className="flex items-center space-x-3">
                    <div className="text-sm font-medium text-white w-16">{day.day}</div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      day.aqi <= 50 ? 'bg-green-900/30 text-green-400' :
                      day.aqi <= 100 ? 'bg-yellow-900/30 text-yellow-400' :
                      day.aqi <= 150 ? 'bg-orange-900/30 text-orange-400' :
                      day.aqi <= 200 ? 'bg-red-900/30 text-red-400' :
                      'bg-purple-900/30 text-purple-400'
                    }`}>
                      {day.aqi}
                    </div>
                  </div>
                  <div className="text-xs text-gray-400 truncate max-w-[120px] text-right">
                    {day.condition}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Alertas activas - Estilo iOS */}
          <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg h-full backdrop-blur-lg border border-gray-800">
            <h3 className="text-sm font-semibold mb-4 text-gray-300">Alertas</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3 p-3 bg-orange-900/20 rounded-xl">
                <AlertTriangle className="h-5 w-5 text-orange-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-orange-300">Calidad del aire moderada</p>
                  <p className="text-xs text-orange-400">Grupos sensibles: limitar actividades exteriores</p>
                  <p className="text-xs text-gray-500 mt-1">Hace 2h</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3 bg-yellow-900/20 rounded-xl">
                <TrendingUp className="h-5 w-5 text-yellow-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-300">Incremento en PM2.5</p>
                  <p className="text-xs text-yellow-400">Tendencia al alza en últimas 4h</p>
                  <p className="text-xs text-gray-500 mt-1">Hace 1h</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3 bg-blue-900/20 rounded-xl">
                <Satellite className="h-5 w-5 text-blue-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-300">Datos TEMPO actualizados</p>
                  <p className="text-xs text-blue-400">Nueva información satelital disponible</p>
                  <p className="text-xs text-gray-500 mt-1">Hace 30m</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gráfico de tendencias - Estilo iOS */}
      <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
        <h3 className="text-sm font-semibold mb-4 text-gray-300">Tendencias de Calidad del Aire</h3>
        {airQualityData.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={airQualityData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2c2c2e" />
              <XAxis 
                dataKey="time" 
                tick={{ fontSize: 10, fill: '#8e8e93' }}
                interval="preserveStartEnd"
              />
              <YAxis 
                tick={{ fontSize: 10, fill: '#8e8e93' }}
                domain={[0, 'auto']}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#2c2c2e', 
                  borderColor: '#3a3a3c', 
                  borderRadius: '12px',
                  color: '#ffffff',
                  fontSize: '12px'
                }} 
                labelStyle={{ color: '#ffffff' }}
              />
              <Area type="monotone" dataKey="pm25" stackId="1" stroke="#ff453a" fill="#ff453a40" name="PM2.5" />
              <Area type="monotone" dataKey="no2" stackId="1" stroke="#ffd60a" fill="#ffd60a40" name="NO2" />
              <Area type="monotone" dataKey="o3" stackId="1" stroke="#0a84ff" fill="#0a84ff40" name="O3" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-[200px] text-gray-500">
            No hay datos disponibles para mostrar
          </div>
        )}
      </div>

      {/* Mapa de estaciones - Estilo iOS */}
      <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
        <h3 className="text-sm font-semibold mb-4 text-gray-300">Estaciones de Monitoreo</h3>
        {randomStationData.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {randomStationData.map((station: any, index: number) => (
              <StationCard 
                key={index}
                name={station.location}
                aqi={station.aqi}
                pm25={station.measurements?.pm25?.value || 'N/A'}
              />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-[100px] text-gray-500">
            No hay estaciones de monitoreo disponibles
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;