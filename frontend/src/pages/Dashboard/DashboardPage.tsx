import React from 'react';

const DashboardPage: React.FC = () => {
  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold text-gray-800">Bienvenido al Dashboard</h2>
      <p className="mt-2 text-gray-600">Aquí se mostrará la información general de la calidad del aire y los datos de TEMPO.</p>
    </div>
  );
};

export default DashboardPage;