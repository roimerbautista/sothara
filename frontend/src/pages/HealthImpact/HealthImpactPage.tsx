import React, { useState, useEffect } from 'react';
import { Heart, AlertTriangle, Users, Shield, Activity, Wind, Satellite, MapPin, Home } from 'lucide-react';

type IconCompType = React.ComponentType<any>;

const HealthImpactPage: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [highlightedAqi, setHighlightedAqi] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const healthMetrics: {
    title: string;
    value: string;
    icon: IconCompType;
    color: string;
    bgColor: string;
    description: string;
  }[] = [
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

  const healthTips = [
    {
      icon: Shield as IconCompType,
      title: 'Protección Personal',
      tips: [
        'Usar mascarillas N95 en días de alta contaminación',
        'Mantener ventanas cerradas durante alertas',
        'Usar purificadores de aire en interiores'
      ]
    },
    {
      icon: Activity as IconCompType,
      title: 'Actividad Física',
      tips: [
        'Ejercitarse en interiores durante alertas',
        'Evitar actividades intensas al aire libre',
        'Preferir horarios de menor contaminación'
      ]
    },
    {
      icon: Satellite as IconCompType,
      title: 'Ubicación',
      tips: [
        'Evitar áreas de alto tráfico vehicular',
        'Alejarse de zonas industriales',
        'Buscar espacios verdes para actividades'
      ]
    }
  ];

  // Medidas de protección correlacionadas con niveles AQI
  const protectionMeasures: {
    icon: IconCompType;
    title: string;
    description: string;
    levels: string[];
  }[] = [
    {
      icon: Shield,
      title: 'Usar mascarilla N95',
      description: 'Especialmente en exteriores cuando el aire es insalubre.',
      levels: ['Insalubre', 'Muy Insalubre', 'Peligroso']
    },
    {
      icon: Home,
      title: 'Cerrar ventanas y purificar el aire',
      description: 'Utiliza purificadores con filtro HEPA y reduce la entrada de aire exterior.',
      levels: ['Insalubre', 'Muy Insalubre', 'Peligroso']
    },
    {
      icon: Activity,
      title: 'Limitar ejercicio al aire libre',
      description: 'Reduce intensidad y duración según el nivel de AQI.',
      levels: ['Moderado', 'Insalubre', 'Muy Insalubre']
    },
    {
      icon: Wind,
      title: 'Elegir horarios de menor contaminación',
      description: 'Prefiere temprano en la mañana y evita horas pico de tráfico.',
      levels: ['Bueno', 'Moderado']
    },
    {
      icon: MapPin,
      title: 'Evitar zonas de alto tráfico',
      description: 'Aléjate de vías principales e industrias durante alertas.',
      levels: ['Bueno', 'Moderado', 'Insalubre']
    },
    {
      icon: Satellite,
      title: 'Monitorear AQI y activar alertas',
      description: 'Consulta el AQI frecuentemente y usa notificaciones TEMPO para actuar a tiempo.',
      levels: ['Excelente', 'Bueno', 'Moderado', 'Insalubre', 'Muy Insalubre', 'Peligroso']
    },
    {
      icon: AlertTriangle,
      title: 'Plan familiar de emergencia',
      description: 'Define puntos de encuentro, suministros y protocolos para días de alta contaminación.',
      levels: ['Insalubre', 'Muy Insalubre', 'Peligroso']
    },
    {
      icon: Users,
      title: 'Priorizar grupos vulnerables',
      description: 'Niños, adultos mayores y personas con asma requieren medidas adicionales y supervisión.',
      levels: ['Moderado', 'Insalubre', 'Muy Insalubre', 'Peligroso']
    }
  ];

  // Efectos en la salud por nivel de AQI (secciones de referencia)
  const aqiHealthLevels = [
    {
      label: 'Excelente',
      badge: 'AQI 0-50',
      value: '0',
      ringColor: 'border-green-400',
      ringBg: 'bg-green-900/30',
      emoji: '😊',
      general: 'La calidad del aire es satisfactoria y presenta poco o ningún riesgo.',
      sensitive: 'Ninguna precaución necesaria.',
      population: 'Excelente día para actividades al aire libre.'
    },
    {
      label: 'Bueno',
      badge: 'AQI 51-100',
      value: '51',
      ringColor: 'border-yellow-400',
      ringBg: 'bg-yellow-900/30',
      emoji: '🙂',
      general: 'Calidad del aire aceptable. Riesgo moderado para grupos muy sensibles.',
      sensitive: 'Personas extremadamente sensibles deben considerar reducir esfuerzo prolongado al aire libre.',
      population: 'Actividades normales son seguras.'
    },
    {
      label: 'Moderado',
      badge: 'AQI 101-150',
      value: '101',
      ringColor: 'border-orange-400',
      ringBg: 'bg-orange-900/30',
      emoji: '😐',
      general: 'Grupos sensibles pueden experimentar efectos en la salud.',
      sensitive: 'Niños, adultos mayores y personas con problemas respiratorios deben reducir ejercicio prolongado.',
      population: 'La población general puede realizar actividades normales.'
    },
    {
      label: 'Insalubre',
      badge: 'AQI 151-200',
      value: '151',
      ringColor: 'border-red-400',
      ringBg: 'bg-red-900/30',
      emoji: '😷',
      general: 'Todos pueden comenzar a experimentar efectos en la salud.',
      sensitive: 'Evitar esfuerzo prolongado al aire libre. Permanecer en interiores si es posible.',
      population: 'Reducir ejercicio intenso y prolongado. Considerar actividades bajo techo.'
    },
    {
      label: 'Muy Insalubre',
      badge: 'AQI 201-300',
      value: '201',
      ringColor: 'border-purple-400',
      ringBg: 'bg-purple-900/30',
      emoji: '😰',
      general: 'Alerta de salud: todos pueden experimentar efectos graves.',
      sensitive: 'Permanecer en interiores. Evitar toda actividad al aire libre.',
      population: 'Evitar actividades al aire libre. Usar mascarilla si debe salir.'
    },
    {
      label: 'Peligroso',
      badge: 'AQI 301+',
      value: '301+',
      ringColor: 'border-gray-400',
      ringBg: 'bg-gray-800/60',
      emoji: '☠️',
      general: 'Alerta de emergencia sanitaria. Todos en riesgo de efectos graves.',
      sensitive: 'Emergencia médica. Permanecer en interiores con purificadores de aire.',
      population: 'Evitar toda actividad al aire libre. Permanecer en interiores.'
    }
  ];

  const getBorderColorClass = (label: string) => {
    const found = aqiHealthLevels.find((l) => l.label === label);
    return found ? found.ringColor : 'border-gray-700';
  };

  const getBgColorClass = (label: string) => {
    const found = aqiHealthLevels.find((l) => l.label === label);
    return found ? found.ringBg : 'bg-gray-800/60';
  };

  // Ubicación geográfica y datos demográficos (coherentes con Dashboard)
  const geoLocation = {
    city: 'Lima',
    country: 'Perú',
    lat: -12.046374,
    lon: -77.042793
  };

  const demographics = {
    populationTotal: 9750000, // aproximado Lima Metropolitana
    childrenPercent: 24,
    elderlyPercent: 9,
    sensitiveRespPercent: 12,
    density: '≈ 3,000 hab/km²'
  };

  return (
    <div className="p-4 space-y-4 bg-[#0c0c0e] min-h-screen">
      {/* Header estilo iOS como en Dashboard */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Impacto en la Salud</h1>
          <p className="text-xs text-gray-400 font-light">Actualizado: {currentTime.toLocaleTimeString('es-ES')}</p>
        </div>
        <div className="flex items-center space-x-1 bg-blue-500/20 px-3 py-1.5 rounded-full">
          <Satellite className="h-4 w-4 text-blue-400" />
          <span className="text-xs font-medium text-blue-400">TEMPO</span>
        </div>
      </div>

      {/* Ubicación geográfica */}
      <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <MapPin className="h-4 w-4 text-gray-400" />
            <h3 className="text-sm font-semibold text-gray-300">Ubicación Relevante</h3>
          </div>
          <span className="text-xs text-gray-400">Lat: {geoLocation.lat.toFixed(6)} · Lon: {geoLocation.lon.toFixed(6)}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-[#2c2c2e] p-4 rounded-xl border border-gray-800">
            <p className="text-xs font-medium text-gray-400">Ciudad</p>
            <p className="text-lg font-bold text-white">{geoLocation.city}</p>
            <p className="text-xs text-gray-500">{geoLocation.country}</p>
          </div>
          <div className="bg-[#2c2c2e] p-4 rounded-xl border border-gray-800">
            <p className="text-xs font-medium text-gray-400">Coordenadas</p>
            <p className="text-lg font-bold text-white">{geoLocation.lat}, {geoLocation.lon}</p>
            <p className="text-xs text-gray-500">Referencia usada en Dashboard</p>
          </div>
          <div className="bg-[#2c2c2e] p-4 rounded-xl border border-gray-800">
            <p className="text-xs font-medium text-gray-400">Población Total</p>
            <p className="text-lg font-bold text-orange-400">{demographics.populationTotal.toLocaleString()} hab.</p>
            <p className="text-xs text-gray-500">Aproximado Lima Metropolitana</p>
          </div>
        </div>
      </div>

      {/* Métricas de salud - contenedor al estilo Dashboard */}
      <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
        <h3 className="text-sm font-semibold mb-4 text-gray-300">Métricas de Salud</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
      </div>

      {/* Nueva sección: Medidas de Protección vs Impactos por AQI (dos columnas) */}
      <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Columna izquierda: Medidas de Protección */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-300">Medidas de Protección</h3>
              {highlightedAqi && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-900/30 text-blue-300 border border-blue-800/40">Nivel: {highlightedAqi}</span>
              )}
            </div>
            <ol className="space-y-3">
              {protectionMeasures.map((m, idx) => {
                const IconComp = m.icon;
                const isHighlighted = highlightedAqi !== null && m.levels.includes(highlightedAqi);
                return (
                  <li
                    key={idx}
                    className={`flex items-start gap-3 p-3 rounded-xl border transition-colors bg-[#2c2c2e] ${isHighlighted ? `border-2 ${getBorderColorClass(highlightedAqi as string)}` : 'border-gray-800 hover:border-gray-700'}`}
                  >
                    <div className="p-2 rounded-lg bg-gray-900/40 border border-gray-800">
                      <IconComp className="h-4 w-4 text-gray-300" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">{m.title}</p>
                      <p className="text-xs text-gray-400">{m.description}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {m.levels.map((lvl) => (
                          <span key={lvl} className={`text-[11px] px-2 py-0.5 rounded-full border ${getBorderColorClass(lvl)} ${getBgColorClass(lvl)} text-gray-200`}>{lvl}</span>
                        ))}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Columna derecha: Impactos en la Salud por Nivel AQI */}
          <div>
            <h3 className="text-sm font-semibold mb-3 text-gray-300">Impactos en la Salud por Nivel AQI</h3>
            <div className="space-y-3">
              {aqiHealthLevels.map((lvl, idx) => (
                <div
                  key={idx}
                  onMouseEnter={() => setHighlightedAqi(lvl.label)}
                  onMouseLeave={() => setHighlightedAqi(null)}
                  className={`p-3 rounded-xl border bg-[#2c2c2e] transition-colors ${highlightedAqi === lvl.label ? 'border-2 ' + lvl.ringColor : 'border-gray-800 hover:border-gray-700'}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`h-6 w-6 rounded-full border-2 ${lvl.ringColor} ${lvl.ringBg}`} />
                      <div>
                        <p className="text-sm font-semibold text-white">{lvl.label} <span className="text-[11px] ml-2 px-2 py-0.5 rounded-full bg-[#0a1a2a] text-green-300">{lvl.badge}</span></p>
                        <p className="text-xs text-gray-400 mt-1">{lvl.general}</p>
                      </div>
                    </div>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${lvl.ringBg} ${lvl.ringColor} border-2`}>
                      <span className="text-xs font-bold text-gray-200">{lvl.value}</span>
                    </div>
                  </div>
                  <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <p className="text-[11px] font-medium text-gray-300">Grupos Sensibles</p>
                      <p className="text-xs text-gray-400">{lvl.sensitive}</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium text-gray-300">Población General</p>
                      <p className="text-xs text-gray-400">{lvl.population}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Consejos de salud */}
      <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
        <div className="flex items-center justify-center mb-4">
          <Shield className="h-5 w-5 text-blue-400 mr-2" />
          <h3 className="text-sm font-semibold text-gray-300">Cómo Protegerte</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* En Casa */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <span>🏠</span>
              <p className="text-sm font-semibold text-gray-300">En Casa</p>
            </div>
            <div className="space-y-3">
              {['Usa purificadores de aire con filtros HEPA','Mantén ventanas cerradas en días de alta contaminación','Ventila temprano en la mañana cuando el aire está más limpio','Crea zonas limpias para grupos vulnerables'].map((tip, idx) => (
                <div key={idx} className="p-3 bg-[#12312c] rounded-xl border border-gray-800/40">
                  <p className="text-sm text-gray-300">✓ {tip}</p>
                </div>
              ))}
            </div>
          </div>
          {/* Al Aire Libre */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <span>🌍</span>
              <p className="text-sm font-semibold text-gray-300">Al Aire Libre</p>
            </div>
            <div className="space-y-3">
              {['Programa actividades en horarios de menor contaminación','Evita zonas de alto tráfico vehicular','Considera mascarillas N95 cuando AQI > 150','Reduce intensidad y duración del ejercicio según AQI'].map((tip, idx) => (
                <div key={idx} className="p-3 bg-[#102a3a] rounded-xl border border-gray-800/40">
                  <p className="text-sm text-gray-300">✓ {tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Beneficios a largo plazo */}
        <div className="mt-6 p-5 rounded-2xl bg-gradient-to-r from-purple-900/40 to-pink-900/30 border border-purple-800/40">
          <p className="text-sm font-semibold text-gray-200 mb-2">📈 Beneficios a Largo Plazo</p>
          <p className="text-sm text-gray-300">
            Reducir la exposición a la contaminación del aire puede disminuir significativamente el riesgo de enfermedades respiratorias crónicas, problemas cardiovasculares y mejorar la calidad de vida general. Pequeños cambios en tus hábitos diarios pueden tener un gran impacto en tu salud a largo plazo.
          </p>
        </div>
      </div>

      {/* Datos demográficos detallados */}
      <div className="bg-[#1c1c1e] p-5 rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
        <h3 className="text-sm font-semibold mb-4 text-gray-300">Datos Demográficos</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3 bg-[#2c2c2e] rounded-xl">
            <p className="text-xs font-medium text-gray-400">Niños (0-14)</p>
            <p className="text-lg font-bold text-green-400">{demographics.childrenPercent}%</p>
          </div>
          <div className="p-3 bg-[#2c2c2e] rounded-xl">
            <p className="text-xs font-medium text-gray-400">Adultos Mayores (65+)</p>
            <p className="text-lg font-bold text-yellow-400">{demographics.elderlyPercent}%</p>
          </div>
          <div className="p-3 bg-[#2c2c2e] rounded-xl">
            <p className="text-xs font-medium text-gray-400">Respiratorios Sensibles</p>
            <p className="text-lg font-bold text-orange-400">{demographics.sensitiveRespPercent}%</p>
          </div>
          <div className="p-3 bg-[#2c2c2e] rounded-xl">
            <p className="text-xs font-medium text-gray-400">Densidad Poblacional</p>
            <p className="text-lg font-bold text-blue-400">{demographics.density}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthImpactPage;