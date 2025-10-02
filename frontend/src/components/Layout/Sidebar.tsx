import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Gauge, 
  TrendingUp, 
  Bell, 
  MapPin, 
  Cloud, 
  UserCog, 
  Users, 
  Settings, 
  FileText, 
  Beaker, 
  Package,
  LogOut,
  Satellite,
  Wind,
  Heart,
  BarChart3
} from 'lucide-react';

interface SidebarProps {
  userRole?: string; // Prop para simular el rol del usuario
  config?: any; // Añadir la prop de configuración
}

const Sidebar: React.FC<SidebarProps> = ({ userRole = 'public_user', config }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const navItems = [
    {
      name: 'Dashboard',
      icon: Gauge,
      path: '/app/dashboard',
      roles: ['public_user', 'researcher', 'environmental_operator', 'data_analyst', 'admin'],
    },
    {
      name: 'Datos TEMPO',
      icon: Satellite,
      path: '/app/tempo-data',
      roles: ['public_user', 'researcher', 'environmental_operator', 'data_analyst', 'admin'],
    },
    {
      name: 'Calidad del Aire',
      icon: Wind,
      path: '/app/air-quality',
      roles: ['public_user', 'researcher', 'environmental_operator', 'data_analyst', 'admin'],
    },
    {
      name: 'Pronósticos',
      icon: TrendingUp,
      path: '/app/forecasts',
      roles: ['public_user', 'data_analyst', 'admin'],
    },
    {
      name: 'Alertas',
      icon: Bell,
      path: '/app/alerts',
      roles: ['public_user', 'environmental_operator', 'admin'],
    },
    {
      name: 'Analytics',
      icon: BarChart3,
      path: '/app/analytics',
      roles: ['researcher', 'data_analyst', 'admin'],
    },
    {
      name: 'Impacto en Salud',
      icon: Heart,
      path: '/app/health-impact',
      roles: ['public_user', 'researcher', 'environmental_operator', 'admin'],
    }
  ];

  const handleLogout = () => {
    // Clear any authentication data (localStorage, sessionStorage, cookies, etc.)
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');
    
    // Redirect to login page
    navigate('/');
  };

  return (
    <div className="flex flex-col w-64 bg-[#20232A] text-white shadow-lg">
      <div className="flex items-center justify-center h-20 border-b border-[#282C34]">
        <div className="flex items-center space-x-2">
          <Satellite className="h-8 w-8 text-blue-400" />
          <h1 className="text-2xl font-bold">AeroSense</h1>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          item.roles.includes(userRole) && (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center p-3 rounded-lg ${location.pathname === item.path ? 'bg-[#61DAFB] text-white' : 'text-gray-300 hover:bg-[#282C34] hover:text-white'} transition-colors duration-200`}
            >
              <span className="w-5 h-5 mr-3">
                <item.icon />
              </span>
              <span className="text-lg">{item.name}</span>
            </Link>
          )
        ))}
      </nav>
      
      {/* Logout Section */}
      <div className="p-4 border-t border-[#282C34]">
        <button
          onClick={handleLogout}
          className="flex items-center w-full p-3 rounded-lg text-gray-300 hover:bg-[#282C34] hover:text-white transition-colors duration-200"
        >
          <span className="w-5 h-5 mr-3">
            <LogOut />
          </span>
          <span className="text-lg">Cerrar Sesión</span>
        </button>
      </div>
      
      <div className="p-4 border-t border-[#282C34] text-sm text-gray-400">
        {config && config.apis && (
          <>
            <div className="flex items-center mb-2">
              <span className={`w-3 h-3 rounded-full mr-2 ${config.apis.summary.dataMode === 'all_real' ? 'bg-green-500' : config.apis.summary.dataMode === 'mixed' ? 'bg-yellow-500' : 'bg-red-500'}`}></span>
              <span>Modo de Datos: {config.apis.summary.dataMode === 'all_real' ? 'Real' : config.apis.summary.dataMode === 'mixed' ? 'Mixto' : 'Simulado'}</span>
            </div>
            <p>TEMPO: {config.apis.tempo.available ? 'Conectado' : 'Simulado'} {config.apis.tempo.configured ? '' : '(No Configurado)'}</p>
            <p>OpenAQ: {config.apis.openaq.available ? 'Conectado' : 'Simulado'} {config.apis.openaq.configured ? '' : '(No Configurado)'}</p>
            <p>Weather: {config.apis.weather.available ? 'Conectado' : 'Simulado'} {config.apis.weather.configured ? '' : '(No Configurado)'}</p>
            {config.apis.summary.dataMode !== 'all_real' && (
              <p className="mt-2 text-xs text-yellow-300">Algunas APIs no están configuradas o disponibles.</p>
            )}
          </>
        )}
        {!config && (
          <div className="flex items-center mb-2">
            <span className="w-3 h-3 bg-gray-500 rounded-full mr-2"></span>
            <span>Cargando estado de APIs...</span>
          </div>
        )}
      </div>
      <div className="p-4 text-xs text-gray-500">
        <p>NASA Space Apps 2025</p>
        <p>AeroSense - Air Quality Forecasting</p>
      </div>
    </div>
  );
};

export default Sidebar;