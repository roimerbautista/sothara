import React from 'react';

const CloudBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Large blue background shape - Main atmosphere */}
      <div className="absolute -left-20 -top-20 w-96 h-96 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full opacity-20 blur-3xl animate-pulse"></div>
      
      {/* Medium blue shape - Secondary atmosphere */}
      <div className="absolute left-1/3 top-1/4 w-64 h-64 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full opacity-15 blur-2xl"></div>
      
      {/* Smaller white/light blue shape on the right - Cloud effect */}
      <div className="absolute -right-10 -bottom-10 w-80 h-80 bg-gradient-to-br from-white to-cyan-200 rounded-full opacity-10 blur-3xl"></div>
      
      {/* Additional atmospheric elements */}
      <div className="absolute right-1/4 top-1/3 w-32 h-32 bg-gradient-to-br from-purple-300 to-blue-400 rounded-full opacity-20 blur-xl"></div>
      
      {/* Moving cloud elements */}
      <div className="absolute left-1/4 bottom-1/4 w-48 h-48 bg-gradient-to-br from-indigo-300 to-blue-400 rounded-full opacity-10 blur-2xl animate-pulse" style={{animationDelay: '2s'}}></div>
      
      {/* Subtle starfield effect */}
      <div className="absolute top-1/5 right-1/5 w-2 h-2 bg-white rounded-full opacity-60 animate-pulse"></div>
      <div className="absolute top-2/5 right-1/3 w-1 h-1 bg-blue-200 rounded-full opacity-40 animate-pulse" style={{animationDelay: '1s'}}></div>
      <div className="absolute top-3/5 left-1/5 w-1.5 h-1.5 bg-cyan-200 rounded-full opacity-50 animate-pulse" style={{animationDelay: '3s'}}></div>
    </div>
  );
};

export default CloudBackground;