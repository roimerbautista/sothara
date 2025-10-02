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
    return <div className="flex items-center justify-center h-screen">Cargando configuración...</div>;
  }

  if (error) {
    return <div className="flex items-center justify-center h-screen text-red-500">Error al cargar la configuración: {error}</div>;
  }

  return (
    <div className="flex h-screen bg-gray-100">
            <Sidebar config={config} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between p-4 bg-[var(--color--header)] border-b border-gray-200 ">
          <h1 className="text-2xl font-semibold text-gray-800"></h1>
          {/* Aquí puedes añadir elementos de la barra superior, como el perfil de usuario */}
          {config && (
            <div className="text-sm text-gray-600">
              Modo de datos: <span className={`font-bold ${config.apis.summary.dataMode === 'all_real' ? 'text-green-600' : config.apis.summary.dataMode === 'mixed' ? 'text-yellow-600' : 'text-red-600'}`}>
                {config.apis.summary.dataMode === 'all_real' ? 'Real (Todas las APIs)' : config.apis.summary.dataMode === 'mixed' ? 'Mixto (Algunas APIs reales)' : 'Simulado'}
              </span>
            </div>
          )}
        </header>
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-[var(--color--fondo)] p-4">

          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;