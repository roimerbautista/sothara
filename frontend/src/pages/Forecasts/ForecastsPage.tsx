import React, { useState } from 'react';
import { Calendar, MapPin, TrendingUp, TrendingDown, Cloud, Sun, CloudRain, Wind, Thermometer, Eye } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';

const ForecastsPage: React.FC = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('7days');
  const [selectedLocation, setSelectedLocation] = useState('Centro');

  // Datos de pronóstico para 7 días
  const forecastData = [
    {
      date: 'Hoy',
      day: 'Jueves',
      aqi: 85,
      category: 'Moderado',
      pm25: 42,
      no2: 35,
      o3: 52,
      weather: 'Soleado',
      temp: 22,
      wind: 12,
      humidity: 65,
      confidence: 95
    },
    {
      date: 'Mañana',
      day: 'Viernes',
      aqi: 72,
      category: 'Moderado',
      pm25: 28,
      no2: 22,
      o3: 48,
      weather: 'Parcialmente nublado',
      temp: 20,
      wind: 15,
      humidity: 70,
      confidence: 88
    },
    {
      date: 'Sábado',
      day: 'Sábado',
      aqi: 95,
      category: 'Insalubre para grupos sensibles',
      pm25: 48,
      no2: 38,
      o3: 55,
      weather: 'Nublado',
      temp: 18,
      wind: 8,
      humidity: 80,
      confidence: 82
    },
    {
      date: 'Domingo',
      day: 'Domingo',
      aqi: 68,
      category: 'Moderado',
      pm25: 25,
      no2: 20,
      o3: 45,
      weather: 'Lluvia ligera',
      temp: 16,
      wind: 18,
      humidity: 85,
      confidence: 75
    },
    {
      date: 'Lunes',
      day: 'Lunes',
      aqi: 78,
      category: 'Moderado',
      pm25: 32,
      no2: 28,
      o3: 50,
      weather: 'Soleado',
      temp: 24,
      wind: 10,
      humidity: 60,
      confidence: 70
    },
    {
      date: 'Martes',
      day: 'Martes',
      aqi: 89,
      category: 'Moderado',
      pm25: 38,
      no2: 32,
      o3: 58,
      weather: 'Parcialmente nublado',
      temp: 26,
      wind: 14,
      humidity: 55,
      confidence: 65
    },
    {
      date: 'Miércoles',
      day: 'Miércoles',
      aqi: 105,
      category: 'Insalubre para grupos sensibles',
      pm25: 52,
      no2: 42,
      o3: 62,
      weather: 'Soleado',
      temp: 28,
      wind: 6,
      humidity: 50,
      confidence: 60
    }
  ];

  // Datos horarios para hoy
  const hourlyData = [
    { hour: '06:00', aqi: 65, pm25: 28, no2: 22, o3: 45, temp: 18, wind: 8 },
    { hour: '09:00', aqi: 78, pm25: 35, no2: 28, o3: 48, temp: 20, wind: 10 },
    { hour: '12:00', aqi: 89, pm25: 42, no2: 35, o3: 52, temp: 22, wind: 12 },
    { hour: '15:00', aqi: 95, pm25: 48, no2: 38, o3: 55, temp: 24, wind: 14 },
    { hour: '18:00', aqi: 85, pm25: 38, no2: 30, o3: 50, temp: 21, wind: 16 },
    { hour: '21:00', aqi: 72, pm25: 28, no2: 22, o3: 42, temp: 19, wind: 12 }
  ];

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return 'text-green-600 bg-green-100';
    if (aqi <= 100) return 'text-yellow-600 bg-yellow-100';
    if (aqi <= 150) return 'text-orange-600 bg-orange-100';
    if (aqi <= 200) return 'text-red-600 bg-red-100';
    return 'text-purple-600 bg-purple-100';
  };

  const getWeatherIcon = (weather: string) => {
    if (weather.includes('Soleado')) return <Sun className="h-5 w-5 text-yellow-500" />;
    if (weather.includes('Lluvia')) return <CloudRain className="h-5 w-5 text-blue-500" />;
    if (weather.includes('Nublado')) return <Cloud className="h-5 w-5 text-gray-500" />;
    return <Sun className="h-5 w-5 text-yellow-500" />;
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
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color--title)]">Pronósticos de Calidad del Aire</h1>
          <p className="text-gray-600">Predicciones basadas en datos TEMPO y modelos meteorológicos</p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg"
          >
            <option value="Centro">Centro</option>
            <option value="Norte">Norte</option>
            <option value="Sur">Sur</option>
            <option value="Este">Este</option>
          </select>
        </div>
      </div>

      {/* Pronóstico de hoy - detallado */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Pronóstico de Hoy - {selectedLocation}</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={hourlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="aqi" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} name="AQI" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Pronóstico de 7 días */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Pronóstico de 7 Días</h3>
        <div className="space-y-4">
          {forecastData.map((day, index) => {
            const nextDay = forecastData[index + 1];
            return (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-4">
                  <div className="text-center min-w-[80px]">
                    <p className="font-medium text-gray-900">{day.date}</p>
                    <p className="text-sm text-gray-600">{day.day}</p>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {getWeatherIcon(day.weather)}
                    <div>
                      <p className="text-sm font-medium text-gray-900">{day.weather}</p>
                      <p className="text-xs text-gray-600">{day.temp}°C</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-6">
                  <div className="text-center">
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${getAQIColor(day.aqi)}`}>
                      AQI {day.aqi}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{day.category}</p>
                  </div>

                  <div className="flex items-center space-x-4 text-sm">
                    <div className="text-center">
                      <p className="font-medium text-gray-900">{day.pm25}</p>
                      <p className="text-xs text-gray-600">PM2.5</p>
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-gray-900">{day.no2}</p>
                      <p className="text-xs text-gray-600">NO2</p>
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-gray-900">{day.o3}</p>
                      <p className="text-xs text-gray-600">O3</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {nextDay && getTrendIcon(day.aqi, nextDay.aqi)}
                    <span className={`text-sm font-medium ${getConfidenceColor(day.confidence)}`}>
                      {day.confidence}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gráfico de tendencias */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Tendencias de Pronóstico</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={forecastData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="aqi" stroke="#3b82f6" strokeWidth={3} name="AQI" />
            <Line type="monotone" dataKey="pm25" stroke="#ef4444" strokeWidth={2} name="PM2.5" />
            <Line type="monotone" dataKey="no2" stroke="#f59e0b" strokeWidth={2} name="NO2" />
            <Line type="monotone" dataKey="o3" stroke="#8b5cf6" strokeWidth={2} name="O3" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Factores meteorológicos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Factores Meteorológicos</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={forecastData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="temp" fill="#f59e0b" name="Temperatura (°C)" />
              <Bar dataKey="wind" fill="#3b82f6" name="Viento (km/h)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Confianza del Pronóstico</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={forecastData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <Tooltip formatter={(value) => [`${value}%`, 'Confianza']} />
              <Area
                type="monotone"
                dataKey="confidence"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.3}
                name="Confianza (%)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Alertas de pronóstico */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Alertas de Pronóstico</h3>
        <div className="space-y-3">
          <div className="flex items-start space-x-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <TrendingUp className="h-5 w-5 text-orange-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-orange-800">Deterioro esperado el Sábado</p>
              <p className="text-xs text-orange-600">AQI podría alcanzar 95 debido a condiciones de viento débil</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg">
            <TrendingDown className="h-5 w-5 text-green-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-green-800">Mejora esperada el Domingo</p>
              <p className="text-xs text-green-600">Lluvia ligera ayudará a limpiar el aire de partículas</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <Wind className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-800">Condiciones de viento favorables</p>
              <p className="text-xs text-blue-600">Vientos del oeste ayudarán a dispersar contaminantes</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recomendaciones por día */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Recomendaciones por Día</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {forecastData.slice(0, 6).map((day, index) => (
            <div key={index} className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{day.date}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAQIColor(day.aqi)}`}>
                  {day.category}
                </span>
              </div>
              
              <div className="space-y-2 text-sm">
                {day.aqi <= 100 ? (
                  <p className="text-green-700">✓ Actividades al aire libre recomendadas</p>
                ) : (
                  <p className="text-orange-700">⚠ Limitar actividades prolongadas al aire libre</p>
                )}
                
                {day.weather.includes('Lluvia') && (
                  <p className="text-blue-700">🌧 Lluvia mejorará la calidad del aire</p>
                )}
                
                {day.wind < 10 && (
                  <p className="text-red-700">💨 Vientos débiles - menor dispersión</p>
                )}
                
                {day.temp > 25 && (
                  <p className="text-orange-700">🌡 Temperaturas altas favorecen formación de ozono</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Información del modelo */}
      <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-800 mb-3">Información del Modelo de Pronóstico</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-blue-800 mb-2">Fuentes de Datos</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• NASA TEMPO - Datos satelitales horarios</li>
              <li>• OpenAQ - Mediciones terrestres</li>
              <li>• Datos meteorológicos - Pronósticos climáticos</li>
              <li>• Modelos de dispersión atmosférica</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-blue-800 mb-2">Metodología</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Machine Learning con datos históricos</li>
              <li>• Validación cruzada con estaciones terrestres</li>
              <li>• Análisis de patrones meteorológicos</li>
              <li>• Actualización cada hora</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForecastsPage;