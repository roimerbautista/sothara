import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

interface ApiStatus {
  configured: boolean;
  available: boolean;
  message: string;
  dataType: 'real' | 'simulated';
  lastCheck?: string;
}

interface ConfigInfo {
  app: {
    name: string;
    version: string;
    challenge: string;
    description: string;
  };
  apis: {
    tempo: ApiStatus;
    openaq: ApiStatus;
    weather: ApiStatus;
    overall: 'all_real' | 'mixed' | 'simulated' | 'unknown';
    summary: {
      configured: number;
      available: number;
      total: number;
      dataMode: 'all_real' | 'mixed' | 'simulated' | 'unknown';
    };
  };
  features: {
    realTimeData: boolean;
    forecasting: boolean;
    alerts: boolean;
    healthAnalysis: boolean;
    multiSource: boolean;
  };
  instructions: {
    activateRealData: string[];
  };
}

const Layout: React.FC = () => {
  const [config, setConfig] = useState<ConfigInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await fetch('/api/config');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data: ConfigInfo = await response.json();
        setConfig(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0c0c0e] text-gray-300">
        <div className="p-6 bg-[#1c1c1e] rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
          <div className="flex items-center space-x-3">
            <div className="animate-spin h-6 w-6 border-2 border-t-blue-400 border-blue-400/30 rounded-full"></div>
            <p>Cargando configuración...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0c0c0e]">
        <div className="p-6 bg-[#1c1c1e] rounded-2xl shadow-lg backdrop-blur-lg border border-gray-800">
          <div className="flex items-center space-x-3">
            <div className="h-6 w-6 bg-red-900/30 rounded-full flex items-center justify-center">
              <span className="text-red-400 text-lg">!</span>
            </div>
            <p className="text-red-400">Error al cargar la configuración: {error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0c0c0e]">
      <Sidebar config={config} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between p-4 bg-[#1c1c1e] border-b border-gray-800">
          <h1 className="text-2xl font-semibold text-white tracking-tight"></h1>
          {/* Aquí puedes añadir elementos de la barra superior, como el perfil de usuario */}
          {config && (
            <div className="text-sm">
              Modo de datos: <span className={`font-medium ${
                config.apis.summary.dataMode === 'all_real' ? 'text-green-400' : 
                config.apis.summary.dataMode === 'mixed' ? 'text-yellow-400' : 
                'text-red-400'
              }`}>
                {config.apis.summary.dataMode === 'all_real' ? 'Real (Todas las APIs)' : 
                 config.apis.summary.dataMode === 'mixed' ? 'Mixto (Algunas APIs reales)' : 
                 'Simulado'}
              </span>
            </div>
          )}
        </header>
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[#0c0c0e] p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;