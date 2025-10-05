import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, TrendingUp, TrendingDown, Cloud, Sun, CloudRain, Wind, Thermometer, Eye, LayoutGrid, Droplets, AlertTriangle, CheckCircle, Info, X, Activity, Umbrella, TreePine, Leaf, Home, Car, Clock, Shield } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';

const colors = {
  // Background colors
  cardBg: '#1c1c1e',        // bg-[#1c1c1e] - Main card background
  cardBgSecondary: '#2c2c2e', // bg-[#2c2c2e] - Secondary card background
  borderColor: '#3a3a3c',     // border-gray-800 equivalent
  
  // Text colors
  textPrimary: '#ffffff',     // text-white
  textSecondary: '#8e8e93',   // text-[#8e8e93] - Secondary text
  textMuted: '#6b7280',     // text-gray-400 equivalent
  
  // AQI colors
  good: '#10b981',            // green-500
  moderate: '#f59e0b',        // yellow-500 (amber)
  unhealthySensitive: '#f97316', // orange-500
  unhealthy: '#ef4444',       // red-500
  veryUnhealthy: '#a855f7', // purple-500
  hazardous: '#7c2d12',     // red-900
  
  // Chart colors from DashboardPage
  pm25Color: '#ff453a',     // PM2.5 - Red
  no2Color: '#ffd60a',      // NO2 - Yellow
  o3Color: '#0a84ff',       // O3 - Blue
  
  // Status background colors with opacity
  goodBg: 'rgba(16, 185, 129, 0.2)',      // bg-green-900/30 equivalent
  moderateBg: 'rgba(245, 158, 11, 0.2)',   // bg-yellow-900/30 equivalent
  unhealthySensitiveBg: 'rgba(249, 115, 22, 0.2)', // bg-orange-900/30 equivalent
  unhealthyBg: 'rgba(239, 68, 68, 0.2)',   // bg-red-900/30 equivalent
  veryUnhealthyBg: 'rgba(168, 85, 247, 0.2)', // bg-purple-900/30 equivalent
  hazardousBg: 'rgba(124, 45, 18, 0.2)'     // bg-red-900/30 equivalent
};

// Document the color palette
console.log('DashboardPage Color Palette Applied:');
console.log('Card Background:', colors.cardBg);
console.log('Secondary Card Background:', colors.cardBgSecondary);
console.log('Border Color:', colors.borderColor);
console.log('Text Primary:', colors.textPrimary);
console.log('Text Secondary:', colors.textSecondary);
console.log('AQI Good:', colors.good, 'Background:', colors.goodBg);
console.log('AQI Moderate:', colors.moderate, 'Background:', colors.moderateBg);
console.log('AQI Unhealthy for Sensitive:', colors.unhealthySensitive, 'Background:', colors.unhealthySensitiveBg);
console.log('AQI Unhealthy:', colors.unhealthy, 'Background:', colors.unhealthyBg);
console.log('AQI Very Unhealthy:', colors.veryUnhealthy, 'Background:', colors.veryUnhealthyBg);
console.log('PM2.5 Chart Color:', colors.pm25Color);
console.log('NO2 Chart Color:', colors.no2Color);
console.log('O3 Chart Color:', colors.o3Color);

const ForecastsPage: React.FC = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('7days');
  const [selectedLocation, setSelectedLocation] = useState('Centro');
  const [selectedDay, setSelectedDay] = useState(0); // 0 represents today
  const [viewMode, setViewMode] = useState<'single' | 'all'>('single'); // 'single' for individual day, 'all' for all days view
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(() => {
    const savedLocation = localStorage.getItem('userLocation');
    return savedLocation ? JSON.parse(savedLocation) : null;
  });
  const [forecastsData, setForecastsData] = useState<any[]>([]);
  const [loadingForecasts, setLoadingForecasts] = useState<boolean>(false);
  const [forecastsError, setForecastsError] = useState<string | null>(null);

  const defaultLat = -12.046374;
  const defaultLon = -77.042793;

  const getUserLocation = () => {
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
          setForecastsError("No se pudo obtener la ubicación actual. Usando ubicación predeterminada.");
          const defaultLocation = { lat: defaultLat, lon: defaultLon };
          setUserLocation(defaultLocation);
          localStorage.setItem('userLocation', JSON.stringify(defaultLocation));
        }
      );
    } else {
      setForecastsError("Geolocalización no soportada por este navegador. Usando ubicación predeterminada.");
      const defaultLocation = { lat: defaultLat, lon: defaultLon };
      setUserLocation(defaultLocation);
      localStorage.setItem('userLocation', JSON.stringify(defaultLocation));
    }
  };

  const fetchForecastsData = async () => {
    if (!userLocation) return;
    setLoadingForecasts(true);
    try {
      const response = await fetch(`/api/tempo/forecast?lat=${userLocation.lat}&lon=${userLocation.lon}`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setForecastsData(data.forecast || []);
    } catch (error: any) {
      setForecastsError(error.message);
    } finally {
      setLoadingForecasts(false);
    }
  };

  // Function to get current day index based on system date
  const getCurrentDayIndex = () => {
    const daysOfWeek = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const currentDay = new Date().getDay(); // 0 = Domingo, 1 = Lunes, etc.
    
    // Map forecastData days with real days
    const forecastDays = forecastsData.map(day => day.day);
    return forecastDays.indexOf(daysOfWeek[currentDay]);
  };

  useEffect(() => {
    if (userLocation) {
      fetchForecastsData();
    } else {
      getUserLocation();
    }
  }, [userLocation]);

  // Set initial selected day to current system day
  useEffect(() => {
    const currentDayIndex = getCurrentDayIndex();
    if (currentDayIndex !== -1) {
      setSelectedDay(currentDayIndex);
    }
  }, [forecastsData]); // Only execute once when component mounts

  // Datos de pronóstico para 7 días
  const forecastData = forecastsData.length > 0 ? forecastsData : [
    { date: 'Hoy', day: 'Lun', aqi: 45, category: 'Buena', weather: 'Soleado', temp: 22, wind: 8, pm25: 12, no2: 15, o3: 35 },
    { date: 'Mañana', day: 'Mar', aqi: 52, category: 'Moderada', weather: 'Nublado', temp: 20, wind: 12, pm25: 18, no2: 22, o3: 28 },
    { date: 'Miércoles', day: 'Mié', aqi: 38, category: 'Buena', weather: 'Lluvia ligera', temp: 18, wind: 15, pm25: 8, no2: 12, o3: 25 },
    { date: 'Jueves', day: 'Jue', aqi: 41, category: 'Buena', weather: 'Parcialmente nublado', temp: 21, wind: 10, pm25: 10, no2: 14, o3: 30 },
    { date: 'Viernes', day: 'Vie', aqi: 68, category: 'Moderada', weather: 'Soleado', temp: 24, wind: 6, pm25: 25, no2: 28, o3: 45 },
    { date: 'Sábado', day: 'Sáb', aqi: 72, category: 'Moderada', weather: 'Caluroso', temp: 27, wind: 4, pm25: 30, no2: 32, o3: 52 },
    { date: 'Domingo', day: 'Dom', aqi: 55, category: 'Moderada', weather: 'Tormenta', temp: 23, wind: 20, pm25: 20, no2: 25, o3: 35 }
  ];

  // Función para generar datos horarios basados en el día seleccionado
  const generateHourlyData = (dayIndex: number) => {
    if (forecastData.length === 0) return [];
    const baseAQI = forecastData[dayIndex].aqi;
    const weather = forecastData[dayIndex].weather;
    
    // Generar variaciones horarias basadas en el clima y AQI base
    const hourlyVariation = () => {
      if (weather.includes('Lluvia') || weather.includes('Tormenta')) {
        return Math.random() * 10 - 5; // Menos variación con lluvia
      } else if (weather.includes('Soleado')) {
        return Math.random() * 20 - 10; // Más variación con sol
      } else {
        return Math.random() * 15 - 7.5; // Variación media
      }
    };

    return [
      { hour: '06:00', aqi: Math.max(0, Math.round(baseAQI + hourlyVariation())), pm25: 28, no2: 22, o3: 45, temp: 18, wind: 8 },
      { hour: '09:00', aqi: Math.max(0, Math.round(baseAQI + hourlyVariation())), pm25: 35, no2: 28, o3: 48, temp: 20, wind: 10 },
      { hour: '12:00', aqi: Math.max(0, Math.round(baseAQI + hourlyVariation())), pm25: 42, no2: 35, o3: 52, temp: 22, wind: 12 },
      { hour: '15:00', aqi: Math.max(0, Math.round(baseAQI + hourlyVariation())), pm25: 48, no2: 38, o3: 55, temp: 24, wind: 14 },
      { hour: '18:00', aqi: Math.max(0, Math.round(baseAQI + hourlyVariation())), pm25: 38, no2: 30, o3: 50, temp: 21, wind: 16 },
      { hour: '21:00', aqi: Math.max(0, Math.round(baseAQI + hourlyVariation())), pm25: 28, no2: 22, o3: 42, temp: 19, wind: 12 }
    ];
  };

  // Datos horarios para el gráfico - dinámico según el día seleccionado
  const hourlyData = generateHourlyData(selectedDay);

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return { color: colors.good, bg: colors.goodBg };
    if (aqi <= 100) return { color: colors.moderate, bg: colors.moderateBg };
    if (aqi <= 150) return { color: colors.unhealthySensitive, bg: colors.unhealthySensitiveBg };
    if (aqi <= 200) return { color: colors.unhealthy, bg: colors.unhealthyBg };
    return { color: colors.veryUnhealthy, bg: colors.veryUnhealthyBg };
  };

  const getWeatherIcon = (weather: string, size: 'small' | 'large' | 'xlarge' = 'small') => {
    const iconSize = size === 'xlarge' ? 'h-12 w-12' : size === 'large' ? 'h-8 w-8' : 'h-5 w-5';
    if (weather.includes('Soleado')) return <Sun className={`${iconSize} text-yellow-500`} />;
    if (weather.includes('Lluvia')) return <CloudRain className={`${iconSize} text-blue-500`} />;
    if (weather.includes('Nublado')) return <Cloud className={`${iconSize} text-gray-500`} />;
    return <Sun className={`${iconSize} text-yellow-500`} />;
  };

  const getTrendIcon = (current: number, next: number) => {
    if (next > current + 5) return <TrendingUp className="h-4 w-4 text-red-500" />;
    if (next < current - 5) return <TrendingDown className="h-4 w-4 text-green-500" />;
    return <div className="h-4 w-4 bg-gray-400 rounded-full"></div>;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600';
    if (confidence >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen p-4 md:p-6" style={{ backgroundColor: colors.cardBg }}>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: colors.textPrimary }}>Pronóstico</h1>
            <p className="text-sm" style={{ color: colors.textSecondary }}>Santiago, Chile</p>
          </div>
          <div className="flex items-center space-x-2 text-sm" style={{ color: colors.textSecondary }}>
            <MapPin className="h-4 w-4" />
            <span>Santiago Centro</span>
          </div>
        </div>

        {/* Navigation buttons */}
        <div className="flex flex-wrap gap-2 justify-center">
          {forecastData.map((day, index) => {
            const isToday = index === getCurrentDayIndex();
            const isSelected = viewMode === 'single' && selectedDay === index;
            const aqiColors = getAQIColor(day.aqi);
            
            return (
              <button
                key={index}
                onClick={() => {
                  setSelectedDay(index);
                  setViewMode('single');
                }}
                className={`flex flex-col items-center space-y-2 px-4 py-3 rounded-xl transition-all duration-200 min-w-[90px] justify-center ${
                  isSelected 
                    ? 'ring-2' 
                    : 'hover:opacity-80'
                }`}
                style={{
                  backgroundColor: isSelected ? colors.cardBgSecondary : colors.cardBg,
                  color: colors.textPrimary,
                  borderColor: isSelected ? aqiColors.color : colors.borderColor,
                  border: `1px solid ${isSelected ? aqiColors.color : colors.borderColor}`
                }}
              >
                <div className="flex items-center justify-center space-x-2">
                  {getWeatherIcon(day.weather, 'small')}
                  <span className="text-sm font-medium">{day.day}</span>
                </div>
                <div className="text-center">
                  <span className="text-lg font-bold" style={{ color: aqiColors.color }}>{day.aqi}</span>
                  {isToday && <span className="text-xs font-medium block" style={{ color: aqiColors.color }}>Hoy</span>}
                </div>
              </button>
            );
          })}
          
          <button
            onClick={() => {
              setSelectedDay(0);
              setViewMode('all');
            }}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-200 min-w-[120px] justify-center ${
              viewMode === 'all' 
                ? 'ring-2' 
                : 'hover:opacity-80'
            }`}
            style={{
              backgroundColor: viewMode === 'all' ? colors.cardBgSecondary : colors.cardBg,
              color: colors.textPrimary,
              borderColor: viewMode === 'all' ? colors.o3Color : colors.borderColor,
              border: `1px solid ${viewMode === 'all' ? colors.o3Color : colors.borderColor}`
            }}
          >
            <LayoutGrid className="h-4 w-4" />
            <span>Todos los días</span>
          </button>
        </div>

      {/* Main forecast section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Current day forecast - 2/3 width */}
        <div className="lg:col-span-2">
          <div className="p-6 rounded-2xl shadow-lg border backdrop-blur-lg h-[450px] flex flex-col" 
               style={{ backgroundColor: colors.cardBg, borderColor: colors.borderColor }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold" style={{ color: colors.textPrimary }}>
                {viewMode === 'single' ? 'Pronóstico de hoy' : 'Pronóstico de 7 días'}
              </h2>
              <div className="p-2 rounded-full" style={{ backgroundColor: colors.cardBgSecondary }}>
                <Calendar className="h-5 w-5" style={{ color: colors.textSecondary }} />
              </div>
            </div>
            
            {/* Interactive Chart */}
            <div className="flex-1 flex items-center justify-center">
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {viewMode === 'single' ? (
                    <LineChart data={hourlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={colors.borderColor} />
                      <XAxis dataKey="hour" stroke={colors.textSecondary} />
                      <YAxis stroke={colors.textSecondary} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: colors.cardBgSecondary, 
                          border: `1px solid ${colors.borderColor}`,
                          borderRadius: '8px',
                          color: colors.textPrimary
                        }}
                      />
                      <Legend 
                        verticalAlign="bottom" 
                        height={36}
                        wrapperStyle={{ color: colors.textPrimary, fontSize: '12px' }}
                      />
                      <Line type="monotone" dataKey="aqi" stroke={getAQIColor(forecastData[selectedDay].aqi).color} strokeWidth={3} name="AQI" />
                    </LineChart>
                  ) : (
                    <LineChart data={forecastData}>
                      <CartesianGrid strokeDasharray="3 3" stroke={colors.borderColor} />
                      <XAxis dataKey="day" stroke={colors.textSecondary} />
                      <YAxis stroke={colors.textSecondary} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: colors.cardBgSecondary, 
                          border: `1px solid ${colors.borderColor}`,
                          borderRadius: '8px',
                          color: colors.textPrimary
                        }}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="aqi" stroke={colors.pm25Color} strokeWidth={3} name="AQI" />
                      <Line type="monotone" dataKey="pm25" stroke={colors.no2Color} strokeWidth={2} name="PM2.5" />
                      <Line type="monotone" dataKey="o3" stroke={colors.o3Color} strokeWidth={2} name="O3" />
                    </LineChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* 7-day forecast summary card */}
          <div className="p-3 rounded-2xl shadow-lg border backdrop-blur-lg h-[450px] flex flex-col mx-3.5"
               style={{ backgroundColor: colors.cardBg, borderColor: colors.borderColor }}>
          <h3 className="text-base font-semibold mb-3 flex-shrink-0 text-center" style={{ color: colors.textPrimary }}>
             {viewMode === 'single' ? 'Resumen del día' : 'Resumen semanal'}
           </h3>
           
           {/* Content container */}
           <div className="flex-1 flex items-center justify-center">
          
          {viewMode === 'single' ? (
            <div className="w-full">
              {/* Large centered weather icon */}
              <div className="flex items-center justify-center mb-4">
                <div className="text-center">
                  <div className="mb-3 flex justify-center" style={{ color: getAQIColor(forecastData[selectedDay].aqi).color }}>
                    {getWeatherIcon(forecastData[selectedDay].weather, 'large')}
                  </div>
                  <p className="text-xl font-bold mb-1" style={{ color: colors.textPrimary }}>{forecastData[selectedDay].temp}°C</p>
                  <p className="text-sm" style={{ color: colors.textSecondary }}>{forecastData[selectedDay].weather}</p>
                </div>
              </div>
              
              {/* AQI Information */}
              <div className="text-center mb-4">
                <p className="text-lg font-bold mb-1" style={{ color: getAQIColor(forecastData[selectedDay].aqi).color }}>
                  {forecastData[selectedDay].aqi}
                </p>
                <p className="text-sm font-medium" style={{ color: getAQIColor(forecastData[selectedDay].aqi).color }}>
                  {forecastData[selectedDay].category}
                </p>
                <p className="text-sm" style={{ color: colors.textSecondary }}>AQI</p>
              </div>
              
              {/* Weather details grid - Two columns with reduced size */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex flex-col items-center p-2 rounded-md text-center" style={{ backgroundColor: colors.cardBgSecondary }}>
                  <Wind className="h-4 w-4 mb-1" style={{ color: colors.textSecondary }} />
                  <p className="text-xs" style={{ color: colors.textSecondary }}>Viento</p>
                  <p className="font-medium text-xs" style={{ color: colors.textPrimary }}>{forecastData[selectedDay].wind} km/h</p>
                </div>
                <div className="flex flex-col items-center p-2 rounded-md text-center" style={{ backgroundColor: colors.cardBgSecondary }}>
                  <Thermometer className="h-4 w-4 mb-1" style={{ color: colors.textSecondary }} />
                  <p className="text-xs" style={{ color: colors.textSecondary }}>PM2.5</p>
                  <p className="font-medium text-xs" style={{ color: colors.textPrimary }}>{forecastData[selectedDay].pm25} μg/m³</p>
                </div>
                <div className="flex flex-col items-center p-2 rounded-md text-center" style={{ backgroundColor: colors.cardBgSecondary }}>
                  <Droplets className="h-4 w-4 mb-1" style={{ color: colors.textSecondary }} />
                  <p className="text-xs" style={{ color: colors.textSecondary }}>NO2</p>
                  <p className="font-medium text-xs" style={{ color: colors.textPrimary }}>{forecastData[selectedDay].no2} ppb</p>
                </div>
                <div className="flex flex-col items-center p-2 rounded-md text-center" style={{ backgroundColor: colors.cardBgSecondary }}>
                  <Leaf className="h-4 w-4 mb-1" style={{ color: colors.textSecondary }} />
                  <p className="text-xs" style={{ color: colors.textSecondary }}>O3</p>
                  <p className="font-medium text-xs" style={{ color: colors.textPrimary }}>{forecastData[selectedDay].o3} ppb</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col w-full">
              {/* Vertical scrollable container with optimized design */}
              <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent" style={{ maxHeight: '300px', width: '100%' }}>
                {forecastData.map((day, index) => {
                  const aqiColors = getAQIColor(day.aqi);
                  return (
                    <div key={index} className="p-2 rounded-md mb-1.5 mx-1"
                         style={{ backgroundColor: colors.cardBgSecondary }}>
                      {/* Day header and main info - Single line layout */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div style={{ color: aqiColors.color }}>
                            {getWeatherIcon(day.weather, 'small')}
                          </div>
                          <div>
                            <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                              {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'][index]}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <p className="text-sm" style={{ color: colors.textPrimary }}>{day.temp}°C</p>
                          <p className="text-base font-bold" style={{ color: aqiColors.color }}>{day.aqi}</p>
                        </div>
                      </div>
                      
                      {/* Detailed stats - Compact single line */}
                      <div className="flex justify-between text-xs mt-1">
                        <span style={{ color: colors.textSecondary }}>Viento: <span className="font-medium" style={{ color: colors.textPrimary }}>{day.wind} km/h</span></span>
                        <span style={{ color: colors.textSecondary }}>PM2.5: <span className="font-medium" style={{ color: colors.textPrimary }}>{day.pm25} μg/m³</span></span>
                      </div>
                      <div className="flex justify-between text-xs mt-0.5">
                        <span style={{ color: colors.textSecondary }}>NO2: <span className="font-medium" style={{ color: colors.textPrimary }}>{day.no2} ppb</span></span>
                        <span style={{ color: colors.textSecondary }}>O3: <span className="font-medium" style={{ color: colors.textPrimary }}>{day.o3} ppb</span></span>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Weekly average - Compact */}
              <div className="text-center p-2 rounded-md mt-2 mx-1 flex-shrink-0" style={{ backgroundColor: colors.cardBgSecondary }}>
                <p className="text-sm" style={{ color: colors.textSecondary }}>Promedio AQI</p>
                <p className="text-lg font-bold" style={{ color: getAQIColor(Math.round(forecastData.reduce((sum, day) => sum + day.aqi, 0) / forecastData.length)).color }}>
                  {Math.round(forecastData.reduce((sum, day) => sum + day.aqi, 0) / forecastData.length)}
                </p>
              </div>
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Actividades a la izquierda y Factores meteorológicos a la derecha */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Actividades Recomendadas (izquierda) */}
        <div className="p-6 rounded-2xl shadow-lg border backdrop-blur-lg" 
             style={{ backgroundColor: colors.cardBg, borderColor: colors.borderColor }}>
          <h3 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>Actividades Recomendadas</h3>
          <div className="space-y-3">
            {forecastData[selectedDay].aqi <= 50 ? (
              <div>
                <div className="flex items-center space-x-3 p-3 rounded-lg" style={{ backgroundColor: colors.goodBg }}>
                  <TreePine className="h-5 w-5" style={{ color: colors.good }} />
                  <div className="flex-1">
                    <div className="font-medium" style={{ color: colors.textPrimary }}>Perfecto para actividades al aire libre</div>
                    <div className="text-xs" style={{ color: colors.textSecondary }}>AQI: {forecastData[selectedDay].aqi} - Condiciones óptimas</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg mt-2" style={{ backgroundColor: colors.cardBgSecondary }}>
                  <Sun className="h-5 w-5" style={{ color: colors.textSecondary }} />
                  <div className="flex-1">
                    <div className="font-medium" style={{ color: colors.textPrimary }}>Mejores horarios: 7-9 AM y 5-7 PM</div>
                    <div className="text-xs" style={{ color: colors.textSecondary }}>Temperatura ideal: {forecastData[selectedDay].temp}°C - {forecastData[selectedDay].weather}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg mt-2" style={{ backgroundColor: colors.cardBgSecondary }}>
                  <Activity className="h-5 w-5" style={{ color: colors.textSecondary }} />
                  <div className="flex-1">
                    <div className="font-medium" style={{ color: colors.textPrimary }}>Recomendado: Caminatas y ejercicio</div>
                    <div className="text-xs" style={{ color: colors.textSecondary }}>Viento suave: {forecastData[selectedDay].wind} km/h</div>
                  </div>
                </div>
              </div>
            ) : forecastData[selectedDay].aqi <= 100 ? (
              <div>
                <div className="flex items-center space-x-3 p-3 rounded-lg" style={{ backgroundColor: colors.moderateBg }}>
                  <Home className="h-5 w-5" style={{ color: colors.moderate }} />
                  <div className="flex-1">
                    <div className="font-medium" style={{ color: colors.textPrimary }}>Actividades ligeras al aire libre</div>
                    <div className="text-xs" style={{ color: colors.textSecondary }}>AQI: {forecastData[selectedDay].aqi} - Aire moderado</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg mt-2" style={{ backgroundColor: colors.cardBgSecondary }}>
                  <Clock className="h-5 w-5" style={{ color: colors.textSecondary }} />
                  <div className="flex-1">
                    <div className="font-medium" style={{ color: colors.textPrimary }}>Evita horas pico: 10 AM - 4 PM</div>
                    <div className="text-xs" style={{ color: colors.textSecondary }}>Mejor calidad del aire: Madrugada y noche</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg mt-2" style={{ backgroundColor: colors.cardBgSecondary }}>
                  <Shield className="h-5 w-5" style={{ color: colors.textSecondary }} />
                  <div className="flex-1">
                    <div className="font-medium" style={{ color: colors.textPrimary }}>Usa mascarilla en exteriores</div>
                    <div className="text-xs" style={{ color: colors.textSecondary }}>PM2.5: {forecastData[selectedDay].pm25} μg/m³</div>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center space-x-3 p-3 rounded-lg" style={{ backgroundColor: colors.unhealthyBg }}>
                  <AlertTriangle className="h-5 w-5" style={{ color: colors.unhealthy }} />
                  <div className="flex-1">
                    <div className="font-medium" style={{ color: colors.textPrimary }}>Permanece en interiores</div>
                    <div className="text-xs" style={{ color: colors.textSecondary }}>AQI: {forecastData[selectedDay].aqi} - Aire insalubre</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg mt-2" style={{ backgroundColor: colors.cardBgSecondary }}>
                  <Clock className="h-5 w-5" style={{ color: colors.textSecondary }} />
                  <div className="flex-1">
                    <div className="font-medium" style={{ color: colors.textPrimary }}>Evita salir: 8 AM - 6 PM</div>
                    <div className="text-xs" style={{ color: colors.textSecondary }}>Peor calidad del aire: Mediodía y tarde</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg mt-2" style={{ backgroundColor: colors.cardBgSecondary }}>
                  <Home className="h-5 w-5" style={{ color: colors.textSecondary }} />
                  <div className="flex-1">
                    <div className="font-medium" style={{ color: colors.textPrimary }}>Ventila temprano: 6-8 AM</div>
                    <div className="text-xs" style={{ color: colors.textSecondary }}>NO2: {forecastData[selectedDay].no2} ppb - Mejor en la madrugada</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Factores Meteorológicos (derecha) */}
        <div className="p-6 rounded-2xl shadow-lg border backdrop-blur-lg" 
             style={{ backgroundColor: colors.cardBg, borderColor: colors.borderColor }}>
          <h3 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>Factores Meteorológicos</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={forecastData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="temp" fill={colors.moderate} name="Temperatura (°C)" />
              <Bar dataKey="wind" fill={colors.o3Color} name="Viento (km/h)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Información del modelo */}
      <div className="p-6 rounded-2xl shadow-lg border backdrop-blur-lg" 
           style={{ backgroundColor: colors.cardBgSecondary, borderColor: colors.borderColor }}>
        <h3 className="text-lg font-semibold mb-4" style={{ color: colors.textPrimary }}>Información del Modelo de Pronóstico</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-3" style={{ color: colors.textPrimary }}>Fuentes de Datos</h4>
            <ul className="text-sm space-y-2" style={{ color: colors.textSecondary }}>
              <li>• NASA TEMPO - Datos satelitales horarios</li>
              <li>• OpenAQ - Mediciones terrestres</li>
              <li>• Datos meteorológicos - Pronósticos climáticos</li>
              <li>• Modelos de dispersión atmosférica</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-3" style={{ color: colors.textPrimary }}>Metodología</h4>
            <ul className="text-sm space-y-2" style={{ color: colors.textSecondary }}>
              <li>• Machine Learning con datos históricos</li>
              <li>• Validación cruzada con estaciones terrestres</li>
              <li>• Análisis de patrones meteorológicos</li>
              <li>• Actualización cada hora</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};

export default ForecastsPage;