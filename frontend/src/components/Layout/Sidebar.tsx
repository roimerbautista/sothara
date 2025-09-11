import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaChartLine, 
  FaBell, 
  FaMapMarkedAlt, 
  FaCloudSun, 
  FaUserCog, 
  FaUsers, 
  FaCogs, 
  FaFileAlt, 
  FaFlask, 
  FaCubes 
} from 'react-icons/fa';

interface SidebarProps {
  userRole?: string; // Prop para simular el rol del usuario
}

const Sidebar: React.FC<SidebarProps> = ({ userRole = 'public_user' }) => {
  const location = useLocation();
  const navItems = [
    {
      name: 'Dashboard',
      icon: FaTachometerAlt,
      path: '/app/dashboard',
      roles: ['public_user', 'researcher', 'environmental_operator', 'data_analyst', 'admin'],
    },
    {
      name: 'Datos TEMPO',
      icon: FaChartLine,
      path: '/app/tempo-data',
      roles: ['public_user', 'researcher', 'environmental_operator', 'data_analyst', 'admin'],
    },
    {
      name: 'Calidad del Aire',
      icon: FaCloudSun,
      path: '/app/air-quality',
      roles: ['public_user', 'researcher', 'environmental_operator', 'data_analyst', 'admin'],
    },
    {
      name: 'Calidad del Agua',
      icon: FaCloudSun, // Cambia el icono si es necesario
      path: '/app/water-quality',
      roles: ['public_user', 'researcher', 'environmental_operator', 'data_analyst', 'admin'],
    },
    {
      name: 'Datos del Suelo',
      icon: FaFlask,
      path: '/app/soil-data',
      roles: ['public_user', 'researcher', 'environmental_operator', 'data_analyst', 'admin'],
    },
    {
      name: 'Imágenes Satelitales',
      icon: FaMapMarkedAlt,
      path: '/app/satellite-imagery',
      roles: ['public_user', 'researcher', 'environmental_operator', 'data_analyst', 'admin'],
    },
    {
      name: 'Forestería',
      icon: FaCubes,
      path: '/app/forestry',
      roles: ['public_user', 'researcher', 'environmental_operator', 'data_analyst', 'admin'],
    },
    {
      name: 'Cambio Climático',
      icon: FaCloudSun,
      path: '/app/climate-change',
      roles: ['public_user', 'researcher', 'environmental_operator', 'data_analyst', 'admin'],
    },
    {
      name: 'Alertas',
      icon: FaBell,
      path: '/app/alerts',
      roles: ['public_user', 'environmental_operator', 'admin'],
    },
    {
      name: 'Estaciones',
      icon: FaMapMarkedAlt,
      path: '/app/stations',
      roles: ['public_user', 'environmental_operator', 'admin'],
    },
    {
      name: 'Pronósticos',
      icon: FaFileAlt,
      path: '/app/forecasts',
      roles: ['public_user', 'data_analyst', 'admin'],
    },
    {
      name: 'Análisis',
      icon: FaFlask,
      path: '/app/analysis',
      roles: ['researcher', 'data_analyst', 'admin'],
    },
    {
      name: 'Módulos',
      icon: FaCubes,
      path: '/app/modules',
      roles: ['admin'],
    }, // Remove this block
    {
      name: 'Usuarios',
      icon: FaUsers,
      path: '/app/users',
      roles: ['admin'],
    },
    {
      name: 'Roles',
      icon: FaUserCog,
      path: '/app/roles',
      roles: ['admin'],
    },
    {
      name: 'Configuración',
      icon: FaCogs,
      path: '/app/settings',
      roles: ['admin'],
    },
  ];

  return (
    <div className="flex flex-col w-64 bg-[#20232A] text-white shadow-lg">
      <div className="flex items-center justify-center h-20 border-b border-[#282C34]">
        <h1 className="text-3xl font-bold">TEMPO Monitor</h1>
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
      <div className="p-4 border-t border-[#282C34] text-sm text-gray-400">
        <div className="flex items-center mb-2">
          <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
          <span>Sistema Activo</span>
        </div>
        <p>TEMPO: Conectado</p>
        <p>Estaciones: 42/45 activas</p>
        <p>Última actualización: hace 2 min</p>
      </div>
      <div className="p-4 text-xs text-gray-500">
        <p>NASA TEMPO Challenge 2025</p>
        <p>Monitoreo de Calidad del Aire</p>
      </div>
    </div>
  );
};

export default Sidebar;