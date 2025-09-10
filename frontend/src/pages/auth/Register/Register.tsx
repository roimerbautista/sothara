import React from 'react';
import { User, Lock } from 'lucide-react';
import Button from '../../../components/Button';
import Input from '../../../components/Input';

interface RegisterProps {
  setCurrentView: (view: 'login' | 'register' | 'recover') => void;
}

const Register: React.FC<RegisterProps> = ({ setCurrentView }) => {
  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg z-10">
      <h2 className="text-2xl font-semibold text-text-dark mb-8 text-center">Registrarse</h2>

      <Input
        label="Correo"
        id="new-email"
        type="email"
        icon={<User className="w-5 h-5" />}
        autoComplete="email"
      />

      <Input
        label="Contraseña"
        id="new-password"
        type="password"
        icon={<Lock className="w-5 h-5" />}
        showPasswordToggle

      />

      <Button className="w-full mb-4">
        Registrarse
      </Button>

      <div className="text-center text-sm text-gray-600">
        ¿Ya tienes una cuenta?{' '}
        <button
          onClick={() => setCurrentView('login')}
          className="text-primary-DEFAULT hover:underline focus:outline-none"
        >
          Iniciar Sesión
        </button>
      </div>
    </div>
  );
};

export default Register;