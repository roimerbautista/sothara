import React, { useState, useEffect } from 'react';
import { Heart, AlertTriangle, Users, TrendingUp, Shield, Activity, MapPin, Wind, Satellite } from 'lucide-react';
import Button from "../../components/Button/index.js"

const HealthImpactPage: React.FC = () => {
  const [selectedGroup, setSelectedGroup] = useState('general');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const healthMetrics = [
    {
      title: 'Riesgo Respiratorio',
      value: 'Moderado',
      icon: Wind,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-900/30',
      description: 'Personas sensibles pueden experimentar síntomas menores'
    },
    {
      title: 'Riesgo Cardiovascular',
      value: 'Bajo',
      icon: Heart,
      color: 'text-green-400',
      bgColor: 'bg-green-900/30',
      description: 'Riesgo mínimo para la población general'
    },
    {
      title: 'Población en Riesgo',
      value: '12,450',
      icon: Users,
      color: 'text-orange-400',
      bgColor: 'bg-orange-900/30',
      description: 'Personas en grupos vulnerables'
    },
    {
      title: 'Alertas Activas',
      value: '3',
      icon: AlertTriangle,
      color: 'text-red-400',
      bgColor: 'bg-red-900/30',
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
      case 'Muy Alto': return 'text-red-400 bg-red-900/30';
      case 'Alto': return 'text-orange-400 bg-orange-900/30';
      case 'Moderado': return 'text-yellow-400 bg-yellow-900/30';
      case 'Bajo': return 'text-green-400 bg-green-900/30';
      default: return 'text-gray-400 bg-gray-900/30';
    }
  };

  return (
    <div className="p-4 space-y-4 bg-[#0c0c0e] min-h-screen">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white tracking-tight">Impacto en la Salud</h1>
        <p className="text-xs text-gray-400 font-light">Actualizado: {currentTime.toLocaleTimeString('es-ES')}</p>
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1 bg-blue-500/20 px-3 py-1.5 rounded-full">
            <Satellite className="h-4 w-4 text-blue-400" />
            <span className="text-xs font-medium text-blue-400">TEMPO</span>
          </div>
          <Button variant='primary'>
            Descargar Reporte
          </Button>
          <Button variant='secondary'>
            Configurar Alertas
          </Button>
        </div>
      </div>

      {/* Métricas de salud */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {healthMetrics.map((metric, index) => {
          const IconComponent = metric.icon;
          return (
            <div key={index} className="bg-[#2c2c2e] p-4 rounded-xl border border-gray-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-400">{metric.title}</p>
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
      <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
        <h3 className="text-sm font-semibold mb-4 text-gray-300">Grupos Vulnerables</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {vulnerableGroups.map((group) => (
            <div key={group.id} className="bg-[#2c2c2e] border border-gray-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-white">{group.name}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(group.riskLevel)}`}>
                  {group.riskLevel}
                </span>
              </div>
              <p className="text-sm text-gray-400 mb-3">
                Población: <span className="font-medium text-white">{group.population.toLocaleString()}</span> personas
              </p>
              <div>
                <p className="text-sm font-medium text-gray-300 mb-2">Recomendaciones:</p>
                <ul className="text-xs text-gray-400 space-y-1">
                  {group.recommendations.map((rec, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-blue-400 mr-2">•</span>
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
      <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
        <h3 className="text-sm font-semibold mb-4 text-gray-300">Consejos de Protección</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {healthTips.map((category, index) => {
            const IconComponent = category.icon;
            return (
              <div key={index} className="bg-[#2c2c2e] border border-gray-800 rounded-xl p-4">
                <div className="flex items-center mb-3">
                  <IconComponent className="h-5 w-5 text-blue-400 mr-2" />
                  <h4 className="font-medium text-white">{category.title}</h4>
                </div>
                <ul className="text-sm text-gray-400 space-y-2">
                  {category.tips.map((tip, tipIndex) => (
                    <li key={tipIndex} className="flex items-start">
                      <span className="text-green-400 mr-2">✓</span>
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
      <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
        <h3 className="text-sm font-semibold mb-4 text-gray-300">Mapa de Riesgo por Zonas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-[#2c2c2e] rounded-xl border border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-white">Centro</h4>
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-900/30 text-red-400">Alto</span>
            </div>
            <p className="text-xs text-gray-400">PM2.5: 45 μg/m³</p>
            <p className="text-xs text-gray-400">NO2: 38 μg/m³</p>
          </div>
          
          <div className="p-4 bg-[#2c2c2e] rounded-xl border border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-white">Norte</h4>
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-900/30 text-yellow-400">Moderado</span>
            </div>
            <p className="text-xs text-gray-400">PM2.5: 28 μg/m³</p>
            <p className="text-xs text-gray-400">NO2: 22 μg/m³</p>
          </div>
          
          <div className="p-4 bg-[#2c2c2e] rounded-xl border border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-white">Sur</h4>
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-900/30 text-green-400">Bueno</span>
            </div>
            <p className="text-xs text-gray-400">PM2.5: 18 μg/m³</p>
            <p className="text-xs text-gray-400">NO2: 15 μg/m³</p>
          </div>
          
          <div className="p-4 bg-[#2c2c2e] rounded-xl border border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-white">Este</h4>
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-900/30 text-orange-400">Insalubre</span>
            </div>
            <p className="text-xs text-gray-400">PM2.5: 52 μg/m³</p>
            <p className="text-xs text-gray-400">NO2: 41 μg/m³</p>
          </div>
        </div>
      </div>

      {/* Información de emergencia */}
      <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
        <div className="flex items-center mb-3">
          <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
          <h3 className="text-sm font-semibold text-gray-300">Información de Emergencia</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-red-900/20 border border-red-800 p-4 rounded-xl">
            <h4 className="font-medium text-red-300 mb-2">Síntomas de Alerta</h4>
            <ul className="text-xs text-red-300 space-y-1">
              <li>• Dificultad para respirar</li>
              <li>• Dolor en el pecho</li>
              <li>• Tos persistente</li>
              <li>• Irritación en ojos y garganta</li>
            </ul>
          </div>
          <div className="bg-red-900/20 border border-red-800 p-4 rounded-xl">
            <h4 className="font-medium text-red-300 mb-2">Contactos de Emergencia</h4>
            <ul className="text-xs text-red-300 space-y-1">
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