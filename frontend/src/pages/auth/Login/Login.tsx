import React from 'react';
import { User, Lock } from 'lucide-react';
import Button from '../../../components/Button';
import Input from '../../../components/Input';

interface LoginProps {
  email: string;
  password?: string;
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
  handleLogin: () => Promise<void>;
  setCurrentView: (view: 'login' | 'register' | 'recover') => void;
  isLoading?: boolean;
}

const Login: React.FC<LoginProps> = ({
  email,
  password,
  setEmail,
  setPassword,
  handleLogin,
  setCurrentView,
  isLoading = false,
}) => {
  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg z-10">
      <h2 className="text-2xl font-semibold text-text-dark mb-8 text-center">Iniciar Sesión</h2>
      <p className="text-gray-600 mb-8 text-center text-sm">Has encontrado, el clima en tiempo real!</p>

      <Input
        label="Correo"
        id="email"
        type="email"
        icon={<User className="w-5 h-5" />}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="username"
      />

      <Input
        label="Contraseña"
        id="password"
        type="password"
        icon={<Lock className="w-5 h-5" />}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        showPasswordToggle
        autoComplete="current-password"
      />

      <Button onClick={handleLogin} className="w-full mb-4" variant="primary" disabled={isLoading}>
        {isLoading ? 'Cargando...' : 'Iniciar Sesión'}
      </Button>

      <div className="text-center text-sm text-gray-600">
        ¿No tienes una cuenta?{' '}
        <button
          onClick={() => setCurrentView('register')}
          className="text-primary-DEFAULT hover:underline focus:outline-none"
        >
          Regístrate
        </button>
      </div>

      <div className="text-center text-sm text-gray-600">
        ¿Olvidaste tu contraseña?{' '}
        <button
          onClick={() => setCurrentView('recover')}
          className="text-primary-DEFAULT hover:underline focus:outline-none"
        >
          Recuperar
        </button>
      </div>
    </div>
  );
};

export default Login;