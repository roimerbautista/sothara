import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CloudBackground from '../CloudBackground/CloudBackground';
import Button from '../Button/Button';


interface AuthModalProps {
  initialMode: 'login' | 'register';
}

const AuthModal: React.FC<AuthModalProps> = ({ initialMode }) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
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
        console.log('Login successful:', data);
        navigate('/dashboard');
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Network error or server is unreachable');
      console.error('Login error:', err);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const response = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        console.log('Registration successful:', data);
        setMode('login'); // Switch to login after successful registration
        setEmail('');
        setPassword('');
        setError(null);
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (err) {
      setError('Network error or server is unreachable');
      console.error('Registration error:', err);
    }
  };

  const toggleMode = () => {
    setMode((prevMode) => (prevMode === 'login' ? 'register' : 'login'));
    setError(null); // Clear errors when switching modes
    setEmail('');
    setPassword('');
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 to-purple-900 overflow-hidden">
      <CloudBackground />
      <div className="relative z-10 flex w-full max-w-4xl bg-white bg-opacity-10 rounded-xl shadow-lg overflow-hidden backdrop-filter backdrop-blur-lg">
        {/* Left Section - Logo and Title */}
        <div className="w-1/2 p-8 flex flex-col justify-center items-center text-white">
          <img src="/nasa-logo.svg" alt="NASA Logo" className="h-24 mb-4" />
          <h1 className="text-4xl font-bold mb-2">Sothara</h1>
          <p className="text-lg text-center mb-6">Explora el universo con nosotros</p>
          <img src="/astronaut.svg" alt="Astronaut" className="h-48 animate-float" />
        </div>

        {/* Right Section - Form */}
        <div className="w-1/2 p-8 bg-white bg-opacity-20 backdrop-filter backdrop-blur-sm flex flex-col justify-center items-center">
          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="w-full max-w-md p-8 bg-white bg-opacity-10 rounded-lg shadow-xl backdrop-filter backdrop-blur-sm">
              <h2 className="text-3xl font-bold text-white mb-6 text-center">Iniciar Sesión</h2>
              <div className="mb-4">
                <label htmlFor="email" className="block text-white text-sm font-bold mb-2">Correo Electrónico:</label>
                <input
                  type="email"
                  id="email"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-white bg-opacity-80"
                  placeholder="tu@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="mb-6">
                <label htmlFor="password" className="block text-white text-sm font-bold mb-2">Contraseña:</label>
                <input
                  type="password"
                  id="password"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline bg-white bg-opacity-80"
                  placeholder="********"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>
              {error && <p className="text-red-400 text-sm italic mb-4 text-center">{error}</p>}
              <div className="flex items-center justify-between">
                <Button type="submit">Iniciar Sesión</Button>
              </div>
              <div className="text-center mt-4">
                <a href="#" className="inline-block align-baseline font-bold text-sm text-blue-300 hover:text-blue-500">
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="w-full max-w-md p-8 bg-white bg-opacity-10 rounded-lg shadow-xl backdrop-filter backdrop-blur-sm">
              <h2 className="text-3xl font-bold text-white mb-6 text-center">Registrarse</h2>
              <div className="mb-4">
                <label htmlFor="email" className="block text-white text-sm font-bold mb-2">Correo Electrónico:</label>
                <input
                  type="email"
                  id="email"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-white bg-opacity-80"
                  placeholder="tu@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="mb-6">
                <label htmlFor="password" className="block text-white text-sm font-bold mb-2">Contraseña:</label>
                <input
                  type="password"
                  id="password"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline bg-white bg-opacity-80"
                  placeholder="********"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />
              </div>
              {error && <p className="text-red-400 text-sm italic mb-4 text-center">{error}</p>}
              <div className="flex items-center justify-between">
                <Button type="submit">Registrarse</Button>
              </div>
            </form>
          )}
          <p className="mt-4 text-white">
            {mode === 'login' ? '¿No tienes una cuenta?' : '¿Ya tienes una cuenta?'}
            <button onClick={toggleMode} className="ml-2 text-blue-300 hover:underline focus:outline-none">
              {mode === 'login' ? 'Regístrate aquí' : 'Inicia sesión aquí'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;