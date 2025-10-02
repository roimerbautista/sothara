import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from 'lucide-react';

const AnalyticsPage: React.FC = () => {
  // Datos de ejemplo para las visualizaciones
  const airQualityTrends = [
    { month: 'Ene', pm25: 35, no2: 28, o3: 45 },
    { month: 'Feb', pm25: 32, no2: 25, o3: 42 },
    { month: 'Mar', pm25: 28, no2: 22, o3: 38 },
    { month: 'Abr', pm25: 25, no2: 20, o3: 35 },
    { month: 'May', pm25: 30, no2: 24, o3: 40 },
    { month: 'Jun', pm25: 38, no2: 30, o3: 48 },
  ];

  const pollutantDistribution = [
    { name: 'PM2.5', value: 35, color: '#8884d8' },
    { name: 'NO2', value: 25, color: '#82ca9d' },
    { name: 'O3', value: 40, color: '#ffc658' },
  ];

  const healthImpactData = [
    { category: 'Respiratorio', cases: 120, trend: 'up' },
    { category: 'Cardiovascular', cases: 85, trend: 'down' },
    { category: 'Asma', cases: 95, trend: 'up' },
    { category: 'Alergias', cases: 70, trend: 'stable' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-[var(--color--title)]">Analytics Avanzados</h1>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Exportar Reporte
          </button>
          <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300">
            Configurar Alertas
          </button>
        </div>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Calidad del Aire Promedio</p>
              <p className="text-2xl font-bold text-green-600">Buena</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <p className="text-xs text-gray-500 mt-2">↑ 12% vs mes anterior</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Alertas Activas</p>
              <p className="text-2xl font-bold text-orange-600">3</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-orange-600" />
          </div>
          <p className="text-xs text-gray-500 mt-2">↓ 2 vs semana anterior</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tendencia PM2.5</p>
              <p className="text-2xl font-bold text-red-600">↑ 8%</p>
            </div>
            <TrendingUp className="h-8 w-8 text-red-600" />
          </div>
          <p className="text-xs text-gray-500 mt-2">Últimos 7 días</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Estaciones Activas</p>
              <p className="text-2xl font-bold text-blue-600">24</p>
            </div>
            <CheckCircle className="h-8 w-8 text-blue-600" />
          </div>
          <p className="text-xs text-gray-500 mt-2">100% operativas</p>
        </div>
      </div>

      {/* Gráficos principales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tendencias de contaminantes */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Tendencias de Contaminantes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={airQualityTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="pm25" stroke="#8884d8" name="PM2.5" />
              <Line type="monotone" dataKey="no2" stroke="#82ca9d" name="NO2" />
              <Line type="monotone" dataKey="o3" stroke="#ffc658" name="O3" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Distribución de contaminantes */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold mb-4">Distribución de Contaminantes</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pollutantDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pollutantDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Impacto en la salud */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Impacto en la Salud</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {healthImpactData.map((item, index) => (
            <div key={index} className="p-4 border rounded-lg">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-gray-900">{item.category}</h4>
                {item.trend === 'up' && <TrendingUp className="h-4 w-4 text-red-500" />}
                {item.trend === 'down' && <TrendingDown className="h-4 w-4 text-green-500" />}
                {item.trend === 'stable' && <div className="h-4 w-4 bg-gray-400 rounded-full" />}
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-2">{item.cases}</p>
              <p className="text-sm text-gray-500">casos reportados</p>
            </div>
          ))}
        </div>
      </div>

      {/* Análisis TEMPO */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Análisis de Datos TEMPO</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">98.5%</div>
            <div className="text-sm text-gray-600">Disponibilidad de datos</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">2.1 km</div>
            <div className="text-sm text-gray-600">Resolución espacial</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">1 hora</div>
            <div className="text-sm text-gray-600">Frecuencia de actualización</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;