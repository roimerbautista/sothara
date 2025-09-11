import React, { useState } from 'react';
import {  Rocket, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Login from './Login';
import Register from './Register';
import Recover from './Recover';
import Toast from '../../components/Toast';

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState<'login' | 'register' | 'recover'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info' | 'warning'>('info');

  const handleLogin = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        navigate('/app/dashboard');
        // Further logic for successful login, e.g., store token, redirect
        console.log('Login successful:', data);
      } else {
        setMessage(data.error || 'Login failed. Please try again.');
      setToastType('error');
        console.error('Login failed:', data.error);
      }
    } catch (error) {
      setMessage('Network error. Please try again later.');
      setToastType('error');
      console.error('Network error during login:', error);
    }
  };

  const handleCloseToast = () => {
    setMessage('');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'login':
        return (
          <Login
            setCurrentView={setCurrentView}
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            handleLogin={handleLogin}
          />
        );
      case 'register':
        return <Register setCurrentView={setCurrentView} />;
      case 'recover':
        return <Recover setCurrentView={setCurrentView} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-gradient-to-br from-gray-50 to-blue-100">
      {/* Panel Izquierdo */}
      <div className="w-1/2 bg-gradient-to-br from-primary to-secondary flex flex-col justify-between p-10 text-text-light relative overflow-hidden">
        {/* Elemento decorativo */}
        <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-white/10 to-transparent transform skew-x-12 translate-x-8"></div>
        
        {/* Logo Section */}
        <div className="flex flex-col items-start z-10">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-content-center text-2xl mb-4">
            <Rocket className="w-6 h-6 text-primary-DEFAULT" />
          </div>
          <h1 className="text-5xl font-bold mb-2">tempo</h1>
          <div className="flex items-center">
            <span className="text-xl font-light opacity-80">NASA</span>
            <div className="ml-4 transform -rotate-90 origin-left">
              <span className="text-lg font-light opacity-70">PACE</span>
            </div>
          </div>
        </div>
        
        {/* Astronaut Section */}
        <div className="flex flex-col items-start z-10">
          <div className="w-20 h-20 bg-black bg-opacity-20 rounded-full flex items-center justify-center mb-6">
            <MapPin className="w-10 h-10 text-white" />
          </div>
          <p className="text-lg max-w-xs leading-relaxed">
            Astronauta volador y se vea el logo pa arriba ????
          </p>
        </div>
      </div>
      
      {/* Panel Derecho */}
      <div className="w-1/2 flex flex-col justify-center items-center p-10 relative min-h-screen">
        {renderContent()}
        <p className="absolute bottom-8 text-xs text-text-dark">
          Sothara R. Derechos reservados
        </p>
      </div>
      {message && <Toast message={message} type={toastType} onClose={handleCloseToast} />}
    </div>
  );
};
export default AuthPage;