import React, { useState } from 'react';
import { AlertTriangle, Bell, CheckCircle, Clock, MapPin, Users, Settings, BellRing } from 'lucide-react';

const AlertsPage: React.FC = () => {
  const [alertFilter, setAlertFilter] = useState('all');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const alerts = [
    {
      id: 1,
      type: 'health',
      severity: 'high',
      title: 'Calidad del aire insalubre',
      message: 'AQI de 110 en zona Este. Grupos sensibles deben limitar actividades al aire libre.',
      location: 'Zona Este',
      timestamp: '2025-01-02T20:15:00Z',
      isActive: true,
      affectedPopulation: 12450,
      recommendations: [
        'Evitar ejercicio intenso al aire libre',
        'Usar mascarillas N95 si es necesario salir',
        'Mantener ventanas cerradas'
      ]
    },
    {
      id: 2,
      type: 'weather',
      severity: 'medium',
      title: 'Condiciones meteorológicas adversas',
      message: 'Inversión térmica detectada. Posible acumulación de contaminantes.',
      location: 'Región Metropolitana',
      timestamp: '2025-01-02T19:30:00Z',
      isActive: true,
      affectedPopulation: 25000,
      recommendations: [
        'Monitorear calidad del aire frecuentemente',
        'Prepararse para posibles alertas de salud'
      ]
    },
    {
      id: 3,
      type: 'data',
      severity: 'low',
      title: 'Actualización de datos TEMPO',
      message: 'Nuevos datos satelitales disponibles con resolución mejorada.',
      location: 'América del Norte',
      timestamp: '2025-01-02T19:00:00Z',
      isActive: false,
      affectedPopulation: null,
      recommendations: []
    },
    {
      id: 4,
      type: 'health',
      severity: 'medium',
      title: 'Incremento en PM2.5',
      message: 'Se observa tendencia al alza en partículas finas en las últimas 4 horas.',
      location: 'Centro',
      timestamp: '2025-01-02T18:45:00Z',
      isActive: true,
      affectedPopulation: 8200,
      recommendations: [
        'Personas con asma deben tener inhalador disponible',
        'Considerar posponer actividades al aire libre'
      ]
    },
    {
      id: 5,
      type: 'system',
      severity: 'low',
      title: 'Mantenimiento programado',
      message: 'Mantenimiento de estación de monitoreo Norte programado para mañana.',
      location: 'Zona Norte',
      timestamp: '2025-01-02T17:00:00Z',
      isActive: false,
      affectedPopulation: null,
      recommendations: []
    }
  ];

  const alertTypes = [
    { id: 'all', name: 'Todas', count: alerts.length },
    { id: 'health', name: 'Salud', count: alerts.filter(a => a.type === 'health').length },
    { id: 'weather', name: 'Meteorológicas', count: alerts.filter(a => a.type === 'weather').length },
    { id: 'data', name: 'Datos', count: alerts.filter(a => a.type === 'data').length },
    { id: 'system', name: 'Sistema', count: alerts.filter(a => a.type === 'system').length }
  ];

  const filteredAlerts = alertFilter === 'all' 
    ? alerts 
    : alerts.filter(alert => alert.type === alertFilter);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'border-red-500 bg-red-50';
      case 'medium': return 'border-orange-500 bg-orange-50';
      case 'low': return 'border-blue-500 bg-blue-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high': return <AlertTriangle className="h-5 w-5 text-red-600" />;
      case 'medium': return <AlertTriangle className="h-5 w-5 text-orange-600" />;
      case 'low': return <Bell className="h-5 w-5 text-blue-600" />;
      default: return <Bell className="h-5 w-5 text-gray-600" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'health': return <Users className="h-4 w-4" />;
      case 'weather': return <MapPin className="h-4 w-4" />;
      case 'data': return <CheckCircle className="h-4 w-4" />;
      case 'system': return <Settings className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (diffHours > 0) {
      return `Hace ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
    } else {
      return `Hace ${diffMinutes} minuto${diffMinutes > 1 ? 's' : ''}`;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color--title)]">Centro de Alertas</h1>
          <p className="text-gray-600">Notificaciones y alertas de calidad del aire en tiempo real</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <BellRing className={`h-5 w-5 ${notificationsEnabled ? 'text-green-600' : 'text-gray-400'}`} />
            <span className="text-sm text-gray-600">Notificaciones</span>
            <button
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                notificationsEnabled ? 'bg-green-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Configurar Alertas
          </button>
        </div>
      </div>

      {/* Estadísticas de alertas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Alertas Activas</p>
              <p className="text-3xl font-bold text-red-600">
                {alerts.filter(a => a.isActive).length}
              </p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Alertas de Salud</p>
              <p className="text-3xl font-bold text-orange-600">
                {alerts.filter(a => a.type === 'health' && a.isActive).length}
              </p>
            </div>
            <Users className="h-8 w-8 text-orange-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Población Afectada</p>
              <p className="text-3xl font-bold text-blue-600">
                {alerts.filter(a => a.isActive && a.affectedPopulation)
                      .reduce((sum, a) => sum + (a.affectedPopulation || 0), 0)
                      .toLocaleString()}
              </p>
            </div>
            <MapPin className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Última Alerta</p>
              <p className="text-lg font-bold text-gray-900">
                {formatTimestamp(alerts[0].timestamp)}
              </p>
            </div>
            <Clock className="h-8 w-8 text-gray-600" />
          </div>
        </div>
      </div>

      {/* Filtros de alertas */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Filtrar Alertas</h3>
        <div className="flex flex-wrap gap-2">
          {alertTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setAlertFilter(type.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-all ${
                alertFilter === type.id
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
              }`}
            >
              {getTypeIcon(type.id)}
              <span>{type.name}</span>
              <span className="bg-gray-200 text-gray-700 px-2 py-1 rounded-full text-xs">
                {type.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Lista de alertas */}
      <div className="space-y-4">
        {filteredAlerts.map((alert) => (
          <div
            key={alert.id}
            className={`bg-white p-6 rounded-lg shadow-md border-l-4 ${getSeverityColor(alert.severity)}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3">
                {getSeverityIcon(alert.severity)}
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="text-lg font-semibold text-gray-900">{alert.title}</h4>
                    {alert.isActive && (
                      <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">
                        Activa
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700 mb-3">{alert.message}</p>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-4 w-4" />
                      <span>{alert.location}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4" />
                      <span>{formatTimestamp(alert.timestamp)}</span>
                    </div>
                    {alert.affectedPopulation && (
                      <div className="flex items-center space-x-1">
                        <Users className="h-4 w-4" />
                        <span>{alert.affectedPopulation.toLocaleString()} personas</span>
                      </div>
                    )}
                  </div>

                  {alert.recommendations.length > 0 && (
                    <div className="mt-3">
                      <h5 className="font-medium text-gray-900 mb-2">Recomendaciones:</h5>
                      <ul className="space-y-1">
                        {alert.recommendations.map((rec, index) => (
                          <li key={index} className="flex items-start space-x-2 text-sm text-gray-700">
                            <span className="text-blue-500 mt-1">•</span>
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex flex-col items-end space-y-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  alert.severity === 'high' ? 'bg-red-100 text-red-700' :
                  alert.severity === 'medium' ? 'bg-orange-100 text-orange-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {alert.severity === 'high' ? 'Alta' : 
                   alert.severity === 'medium' ? 'Media' : 'Baja'}
                </span>
                
                {alert.isActive && (
                  <button className="text-sm text-blue-600 hover:text-blue-800">
                    Marcar como leída
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Configuración de notificaciones */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold mb-4">Configuración de Notificaciones</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Tipos de Alertas</h4>
            
            <div className="space-y-3">
              <label className="flex items-center space-x-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm text-gray-700">Alertas de salud críticas</span>
              </label>
              
              <label className="flex items-center space-x-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm text-gray-700">Cambios significativos en AQI</span>
              </label>
              
              <label className="flex items-center space-x-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm text-gray-700">Condiciones meteorológicas adversas</span>
              </label>
              
              <label className="flex items-center space-x-3">
                <input type="checkbox" className="rounded" />
                <span className="text-sm text-gray-700">Actualizaciones de datos</span>
              </label>
              
              <label className="flex items-center space-x-3">
                <input type="checkbox" className="rounded" />
                <span className="text-sm text-gray-700">Mantenimiento del sistema</span>
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Métodos de Notificación</h4>
            
            <div className="space-y-3">
              <label className="flex items-center space-x-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm text-gray-700">Notificaciones web</span>
              </label>
              
              <label className="flex items-center space-x-3">
                <input type="checkbox" className="rounded" />
                <span className="text-sm text-gray-700">Notificaciones por email</span>
              </label>
              
              <label className="flex items-center space-x-3">
                <input type="checkbox" className="rounded" />
                <span className="text-sm text-gray-700">SMS para alertas críticas</span>
              </label>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ubicaciones de interés
              </label>
              <select className="w-full p-2 border border-gray-300 rounded-lg">
                <option>Ubicación actual</option>
                <option>Centro</option>
                <option>Norte</option>
                <option>Sur</option>
                <option>Este</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end space-x-3">
          <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            Cancelar
          </button>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Guardar Configuración
          </button>
        </div>
      </div>

      {/* Información de emergencia */}
      <div className="bg-red-50 border border-red-200 p-6 rounded-lg">
        <div className="flex items-center mb-3">
          <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
          <h3 className="text-lg font-semibold text-red-800">Contactos de Emergencia</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <h4 className="font-medium text-red-800 mb-2">Emergencias Médicas</h4>
            <p className="text-sm text-red-700">911 - Emergencias</p>
            <p className="text-sm text-red-700">(555) 123-4567 - Salud Ambiental</p>
          </div>
          <div>
            <h4 className="font-medium text-red-800 mb-2">Autoridades Ambientales</h4>
            <p className="text-sm text-red-700">(555) 987-6543 - EPA Local</p>
            <p className="text-sm text-red-700">(555) 456-7890 - Calidad del Aire</p>
          </div>
          <div>
            <h4 className="font-medium text-red-800 mb-2">Centro de Información</h4>
            <p className="text-sm text-red-700">(555) 111-2222 - Info General</p>
            <p className="text-sm text-red-700">info@aerosense.app</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsPage;