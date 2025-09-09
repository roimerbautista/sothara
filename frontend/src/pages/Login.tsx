import React from 'react';
import CloudBackground from '../components/CloudBackground';

const LoginPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <CloudBackground />
      <div className="absolute top-8 left-8 z-10">
        <img src="/nasa-logo.svg" alt="NASA Logo" className="h-16" />
      </div>
      <div className="flex w-full max-w-4xl h-[600px] mx-4 z-10">
        {/* Left side - Logo and Title */}
        <div className="flex-1 flex flex-col items-start justify-center p-8 text-black">
          <div className="flex flex-col items-start gap-2">
            <h1 className="text-7xl font-bold tracking-tight">tempo</h1>
            <h2 className="text-5xl font-bold text-gray-700">NASA</h2>
            <h3 className="text-3xl font-bold text-gray-600 -rotate-90 origin-left translate-y-24 translate-x-4">PACE</h3>
          </div>

        </div>
        
        {/* Right side - Login Form */}
        <div className="flex-1 bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl p-12 flex flex-col justify-center">
          <h2 className="text-2xl font-bold mb-10 text-gray-800">iniciar sesion</h2>
          <form className="space-y-8">
            <div className="relative">
              <input
                type="text"
                id="username"
                name="username"
                className="w-full bg-[#7dd3fc]/10 rounded-full py-4 px-8 text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7dd3fc]/50 transition-all duration-200"
                placeholder="Usuario o Email"
              />
              <div className="absolute right-6 top-1/2 -translate-y-1/2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>
            <div className="relative">
              <input
                type="password"
                id="password"
                name="password"
                className="w-full bg-[#7dd3fc]/10 rounded-full py-4 px-8 text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7dd3fc]/50 transition-all duration-200"
                placeholder="Contraseña"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#7dd3fc] hover:bg-[#38bdf8] text-white font-semibold py-4 px-8 rounded-full transition-all duration-200 transform hover:scale-[1.02] hover:shadow-lg"
            >
              iniciar
            </button>
          </form>
        </div>
      </div>
      {/* Astronaut animation */}
      <div className="absolute bottom-0 right-0 w-48 h-48 z-10 animate-float-astronaut">
        <img src="/astronaut.svg" alt="Astronaut" className="w-full h-full" />
      </div>
    </div>
  );
};

export default LoginPage;