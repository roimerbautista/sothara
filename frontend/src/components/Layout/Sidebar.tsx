import React, { useState, useRef } from 'react';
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
  const [isCollapsed, setIsCollapsed] = useState(false);
  const collapseTimeoutRef = useRef<number | null>(null);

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
    },
    {
      name: 'Perfil',
      icon: UserCog,
      path: '/app/profile',
      roles: ['public_user', 'researcher', 'environmental_operator', 'data_analyst', 'admin'],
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
    <div 
      className={`flex flex-col ${isCollapsed ? 'w-20' : 'w-58'} bg-[#1c1c1e] text-white shadow-lg border-r border-gray-800 transition-all duration-300 ease-in-out`}
      onMouseEnter={() => {
        if (collapseTimeoutRef.current) {
          clearTimeout(collapseTimeoutRef.current);
          collapseTimeoutRef.current = null;
        }
        setIsCollapsed(false);
      }}
      onMouseLeave={() => {
        setIsCollapsed(true);
      }}
    >
      <div className="flex items-center justify-center h-20 border-b border-gray-800">
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-2'} transition-all duration-300 ease-in-out`}>
          <Satellite className="h-8 w-8 text-blue-500" />
          {!isCollapsed && <h1 className="text-2xl font-bold tracking-tight">AeroSense</h1>}
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          item.roles.includes(userRole) && (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center h-10 p-3 rounded-sm ${location.pathname === item.path ? 'bg-blue-500/20 text-blue-400 font-medium' : 'text-gray-400 hover:bg-[#2c2c2e] hover:text-white'} transition-colors duration-200 ${isCollapsed ? 'justify-center' : ''}`}
            >
              <item.icon className={`h-5 w-5 ${!isCollapsed ? 'mr-3' : ''}`} />
              {!isCollapsed && <span className="text-lg">{item.name}</span>}
            </Link>
          )
        ))}
      </nav>
      
      {/* Logout Section */}
      <div className="p-4 border-t border-gray-800">
        <button
          onClick={handleLogout}
          className={`flex items-center h-10 w-full p-3 rounded-xl text-gray-400 hover:bg-[#2c2c2e] hover:text-white transition-colors duration-200 ${isCollapsed ? 'justify-center' : ''}`}
        >
            <LogOut className={`h-5 w-5 ${!isCollapsed ? 'mr-3' : ''}`} />
            {!isCollapsed && <span className="text-lg">Cerrar Sesión</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;