import React from 'react';
import { User } from 'lucide-react';
import Button from '../../../components/Button';
import Input from '../../../components/Input';

interface RecoverProps {
  setCurrentView: (view: 'login' | 'register' | 'recover') => void;
}

const Recover: React.FC<RecoverProps> = ({ setCurrentView }) => {
  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg z-10">
      <h2 className="text-2xl font-semibold text-text-dark mb-8 text-center">Recuperar Contraseña</h2>

      <Input
        label="Correo"
        id="recover-email"
        type="email"
        icon={<User className="w-5 h-5" />}
        autoComplete="email"
      />

      <Button className="w-full mb-4">
        Enviar Enlace de Recuperación
      </Button>

      <div className="text-center text-sm text-gray-600">
        ¿Recordaste tu contraseña?{' '}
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

export default Recover;