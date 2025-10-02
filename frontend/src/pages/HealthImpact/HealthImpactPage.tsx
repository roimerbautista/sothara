import React, { useState } from 'react';
import { Heart, AlertTriangle, Users, TrendingUp, Shield, Activity, MapPin, Wind } from 'lucide-react';

const HealthImpactPage: React.FC = () => {
  const [selectedGroup, setSelectedGroup] = useState('general');

  const healthMetrics = [
    {
      title: 'Riesgo Respiratorio',
      value: 'Moderado',
      icon: Wind,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      description: 'Personas sensibles pueden experimentar síntomas menores'
    },
    {
      title: 'Riesgo Cardiovascular',
      value: 'Bajo',
      icon: Heart,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      description: 'Riesgo mínimo para la población general'
    },
    {
      title: 'Población en Riesgo',
      value: '12,450',
      icon: Users,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      description: 'Personas en grupos vulnerables'
    },
    {
      title: 'Alertas Activas',
      value: '3',
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      description: 'Alertas de salud por calidad del aire'
    }
  ];

  const vulnerableGroups = [
    {
      id: 'children',
      name: 'Niños (0-12 años)',
      population: 3200,
      riskLevel: 'Alto',
      recommendations: [
        'Limitar actividades al aire libre durante alertas',
        'Usar mascarillas en días de alta contaminación',
        'Mantener ventanas cerradas en casa y escuela'
      ]
    },
    {
      id: 'elderly',
      name: 'Adultos Mayores (65+)',
      population: 2800,
      riskLevel: 'Alto',
      recommendations: [
        'Evitar ejercicio al aire libre en días contaminados',
        'Consultar médico ante síntomas respiratorios',
        'Usar purificadores de aire en interiores'
      ]
    },
    {
      id: 'respiratory',
      name: 'Enfermedades Respiratorias',
      population: 4200,
      riskLevel: 'Muy Alto',
      recommendations: [
        'Seguir estrictamente el plan de medicación',
        'Tener inhalador de rescate siempre disponible',
        'Monitorear síntomas diariamente'
      ]
    },
    {
      id: 'cardiovascular',
      name: 'Enfermedades Cardiovasculares',
      population: 2250,
      riskLevel: 'Alto',
      recommendations: [
        'Evitar esfuerzo físico en exteriores',
        'Monitorear presión arterial regularmente',
        'Consultar cardiólogo ante cambios'
      ]
    }
  ];

  const healthTips = [
    {
      icon: Shield,
      title: 'Protección Personal',
      tips: [
        'Usar mascarillas N95 en días de alta contaminación',
        'Mantener ventanas cerradas durante alertas',
        'Usar purificadores de aire en interiores'
      ]
    },
    {
      icon: Activity,
      title: 'Actividad Física',
      tips: [
        'Ejercitarse en interiores durante alertas',
        'Evitar actividades intensas al aire libre',
        'Preferir horarios de menor contaminación'
      ]
    },
    {
      icon: MapPin,
      title: 'Ubicación',
      tips: [
        'Evitar áreas de alto tráfico vehicular',
        'Alejarse de zonas industriales',
        'Buscar espacios verdes para actividades'
      ]
    }
  ];

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Muy Alto': return 'text-red-700 bg-red-100';
      case 'Alto': return 'text-orange-700 bg-orange-100';
      case 'Moderado': return 'text-yellow-700 bg-yellow-100';
      case 'Bajo': return 'text-green-700 bg-green-100';
      default: return 'text-gray-700 bg-gray-100';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Impacto en la Salud</h1>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Descargar Reporte
          </button>
          <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            Configurar Alertas
          </button>
        </div>
      </div>

      {/* Métricas de salud */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {healthMetrics.map((metric, index) => {
          const IconComponent = metric.icon;
          return (
            <div key={index} className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                  <p className={`text-2xl font-bold ${metric.color}`}>{metric.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{metric.description}</p>
                </div>
                <div className={`p-3 rounded-full ${metric.bgColor}`}>
                  <IconComponent className={`h-6 w-6 ${metric.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Grupos vulnerables */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Grupos Vulnerables</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {vulnerableGroups.map((group) => (
            <div key={group.id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{group.name}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(group.riskLevel)}`}>
                  {group.riskLevel}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Población: <span className="font-medium">{group.population.toLocaleString()}</span> personas
              </p>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Recomendaciones:</p>
                <ul className="text-xs text-gray-600 space-y-1">
                  {group.recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Consejos de salud */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Consejos de Protección</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {healthTips.map((category, index) => {
            const IconComponent = category.icon;
            return (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-center mb-3">
                  <IconComponent className="h-5 w-5 text-blue-600 mr-2" />
                  <h4 className="font-medium text-gray-900">{category.title}</h4>
                </div>
                <ul className="text-sm text-gray-600 space-y-2">
                  {category.tips.map((tip, tipIndex) => (
                    <li key={tipIndex} className="flex items-start">
                      <span className="text-green-500 mr-2">✓</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mapa de riesgo por zonas */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Mapa de Riesgo por Zonas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">Centro</h4>
              <span className="px-2 py-1 rounded-full text-xs font-medium text-red-700 bg-red-100">
                Alto
              </span>
            </div>
            <p className="text-sm text-gray-600">PM2.5: 45 μg/m³</p>
            <p className="text-sm text-gray-600">NO2: 38 μg/m³</p>
          </div>
          
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">Norte</h4>
              <span className="px-2 py-1 rounded-full text-xs font-medium text-yellow-700 bg-yellow-100">
                Moderado
              </span>
            </div>
            <p className="text-sm text-gray-600">PM2.5: 28 μg/m³</p>
            <p className="text-sm text-gray-600">NO2: 22 μg/m³</p>
          </div>
          
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">Sur</h4>
              <span className="px-2 py-1 rounded-full text-xs font-medium text-green-700 bg-green-100">
                Bueno
              </span>
            </div>
            <p className="text-sm text-gray-600">PM2.5: 18 μg/m³</p>
            <p className="text-sm text-gray-600">NO2: 15 μg/m³</p>
          </div>
          
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">Este</h4>
              <span className="px-2 py-1 rounded-full text-xs font-medium text-orange-700 bg-orange-100">
                Insalubre
              </span>
            </div>
            <p className="text-sm text-gray-600">PM2.5: 52 μg/m³</p>
            <p className="text-sm text-gray-600">NO2: 41 μg/m³</p>
          </div>
        </div>
      </div>

      {/* Información de emergencia */}
      <div className="bg-red-50 border border-red-200 p-6 rounded-lg">
        <div className="flex items-center mb-3">
          <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
          <h3 className="text-lg font-semibold text-red-800">Información de Emergencia</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-medium text-red-800 mb-2">Síntomas de Alerta</h4>
            <ul className="text-sm text-red-700 space-y-1">
              <li>• Dificultad para respirar</li>
              <li>• Dolor en el pecho</li>
              <li>• Tos persistente</li>
              <li>• Irritación en ojos y garganta</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-red-800 mb-2">Contactos de Emergencia</h4>
            <ul className="text-sm text-red-700 space-y-1">
              <li>• Emergencias: 911</li>
              <li>• Salud Ambiental: (555) 123-4567</li>
              <li>• Centro de Toxicología: (555) 987-6543</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthImpactPage;