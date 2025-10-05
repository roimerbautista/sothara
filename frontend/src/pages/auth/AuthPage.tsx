import React, { useState, useEffect } from 'react';
import { Rocket, Satellite, Zap, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import Login from './Login';
import Register from './Register';
import Recover from './Recover';
import UpdatePassword from './UpdatePassword';
import Toast from '../../components/Toast';
import astronauta from '../../assets/astronauta.png';
import astronautaFinal from '../../assets/astronuautaFinal.png';
import astronautaqueseva from '../../assets/astronautaqueseva.png';

// 1. IMPORTA TU IMAGEN DE FONDO AQUÍ
const NASA_BG_IMAGE_URL = '/nasa-space-bg.jpg'; 
// 2. IMPORTA TU IMAGEN DEL ASTRONAUTA AQUÍ
const ASTRONAUT_IMAGE_URL = astronauta; // Usando la imagen importada

// Definición de tipos
type AuthView = 'login' | 'register' | 'recover' | 'update-password';
type ToastType = 'success' | 'error' | 'info' | 'warning';


const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // VARIABLES DE ESTADO: MANTENIDAS EXACTAMENTE IGUAL
  const [currentView, setCurrentView] = useState<AuthView>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState(''); 
  const [toastType, setToastType] = useState<ToastType>('info'); 
  const [isFlying, setIsFlying] = useState(false);
  const [isTransformed, setIsTransformed] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const viewParam = params.get('view');
    if (viewParam && (viewParam === 'login' || viewParam === 'register' || viewParam === 'recover' || viewParam === 'update-password')) {
      setCurrentView(viewParam);
    }

    // Inicia la animación de vuelo después de un breve retraso
    const flyTimer = setTimeout(() => {
      setIsFlying(true);
    }, 250); // Retraso de 0.25 segundos antes de empezar a volar

    // Transforma el astronauta después de un tiempo, coincidiendo con el final de la animación de vuelo
    const transformTimer = setTimeout(() => {
      setIsTransformed(true);
    }, 3500); // Transforma después de 3.5 segundos (un poco después del final de la animación de vuelo de 3s)

    return () => {
      clearTimeout(flyTimer);
      clearTimeout(transformTimer);
    };
  }, [location.search]);

  // Constantes de Branding
  const APP_NAME = "AeroSense"; // Usando AeroSense como en tu imagen
  const APP_TAGLINE = "Tu aire, tu salud. Datos de la NASA.";


  const handleLogin = async () => {
    setMessage('Iniciando sesión...');
    setToastType('info');
    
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
        setMessage('¡Inicio de sesión exitoso! Redirigiendo...');
        setToastType('success');
        setTimeout(() => navigate('/app/dashboard'), 800);
        console.log('Login successful:', data);
      } else {
        setMessage(data.error || 'Login failed. Please try again.');
        setToastType('error');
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

  const handleGuestLogin = () => {
    setMessage('Acceso directo concedido. Redirigiendo...');
    setToastType('success');
    setTimeout(() => navigate('/app/dashboard'), 800);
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
        return <Register setCurrentView={setCurrentView} setMessage={setMessage} setToastType={setToastType} />;
      case 'recover':
        return <Recover setCurrentView={setCurrentView} setMessage={setMessage} setToastType={setToastType} />;
      case 'update-password':
        return <UpdatePassword setCurrentView={setCurrentView} setMessage={setMessage} setToastType={setToastType} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-gray-100 font-sans">
      
      {/* PANEL IZQUIERDO - DISEÑO MEJORADO Y CON ASTRONAUTA */}
      <div 
        className={`hidden lg:flex lg:w-1/2 flex-col justify-between p-12 text-white relative overflow-hidden shadow-2xl 
                   bg-cover bg-center 
                   bg-[url('${NASA_BG_IMAGE_URL}')]`}
      >
        {/* Capa de Superposición (Overlay) con Degradado */}
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-blue-900/80 to-indigo-700/80"></div>
        
        {/* Patrón Decorativo de Datos/Estrellas */}
        <div className="absolute inset-0 opacity-15 pointer-events-none z-10">
          <svg className="w-full h-full" fill="none" viewBox="0 0 100 100">
            <circle cx="20" cy="20" r="1" fill="currentColor" />
            <circle cx="80" cy="50" r="1" fill="currentColor" />
            <circle cx="50" cy="85" r="1" fill="currentColor" />
            <line x1="20" y1="20" x2="80" y2="50" stroke="currentColor" strokeWidth="0.3" />
          </svg>
        </div>

        {/* 3. IMAGEN DEL ASTRONAUTA AÑADIDA AQUÍ */}
        <img 
            src={astronauta}
            alt="Astronauta volando" 
            className={`absolute z-20 w-1/3 md:w-1/4 lg:w-1/3 xl:w-1/4 transition-opacity duration-2000 ease-in-out ${isFlying && !isTransformed ? 'astronaut-fly opacity-100' : 'opacity-0'}`}
            style={{ 
                 bottom: '30%', // Sube la imagen un poco más del borde inferior (ajusta este valor)
                left: '40%', 
                transform: 'translateX(-50%)'
            }}
        />
        <img 
            src={astronautaFinal}
            alt="Astronauta final" 
            className={`absolute z-20 w-1/3 md:w-1/4 lg:w-1/3 xl:w-1/4 transition-opacity duration-2000 ease-in-out ${isTransformed ? 'opacity-100' : 'opacity-0'}`}
            style={{
                 bottom: '30%', // Sube la imagen un poco más del borde inferior (ajusta este valor)
                left: '40%', 
                transform: 'translateX(-50%) scale(1.1)'
            }}
        />
        <img 
            src={astronautaqueseva}
            alt="Astronauta que se va" 
            className={`absolute z-10 w-1/3 md:w-1/4 lg:w-1/3 xl:w-1/4 transition-opacity duration-2000 ease-in-out ${isTransformed ? 'opacity-100 astronaut-fly-away' : 'opacity-0'}`}
            style={{
                 bottom: '30%', // Sube la imagen un poco más del borde inferior (ajusta este valor)
                left: '40%', 
            }}
        />
        
        {/* Contenido Superior: Logo y Título */}
        <div className="flex flex-col items-start z-20">
          <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center mb-4 shadow-lg">
            <Satellite className="w-9 h-9 text-indigo-700" /> 
          </div>
          <h1 className="text-6xl font-extrabold tracking-tight drop-shadow-lg">{APP_NAME}</h1>
          <div className="flex items-center mt-3">
            <Rocket className="w-6 h-6 mr-3 text-white/90" />
            <span className="text-xl font-light opacity-90">{APP_TAGLINE}</span>
          </div>
        </div>
        
        {/* Contenido Inferior: Misión/Valor */}
        <div className="z-20">
          <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mb-6 border border-white/30">
            <Zap className="w-8 h-8 text-white" /> 
          </div>
          <h2 className="text-3xl font-semibold mb-3 drop-shadow-md">Monitorizando Nuestro Mundo</h2>
          <p className="text-lg max-w-sm leading-relaxed opacity-90">
            Acceso a datos cruciales de calidad del aire directamente desde los satélites de la NASA, protegiendo la salud de todos.
          </p>
        </div>
      </div>
      
      {/* PANEL DERECHO - FORMULARIO */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-8 lg:p-16 relative min-h-screen">
        <div className="w-full max-w-md mx-auto bg-white p-8 rounded-xl shadow-lg border border-gray-200"> 
            
            <h1 className="lg:hidden text-4xl font-bold mb-8 text-blue-800 text-center flex items-center justify-center">
              <User className='w-6 h-6 mr-2' /> {APP_NAME}
            </h1> 
            
            {renderContent()}
            
            {currentView === 'login' && (
              <button
                onClick={handleGuestLogin}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 mt-4"
              >
                Iniciar
              </button>
            )}
            
            <p className="mt-8 text-center text-sm text-gray-500">
                &copy; Sothara R. Derechos reservados
            </p>
        </div>
      </div>
      
      {message && <Toast message={message} type={toastType} onClose={handleCloseToast} />}
    </div>
  );
};
export default AuthPage;