import React, { useState } from 'react';
import { User, Lock } from 'lucide-react';
import Button from '../../../components/Button';
import Input from '../../../components/Input';

interface RegisterProps {
  setCurrentView: (view: 'login' | 'register' | 'recover') => void;
  setMessage: (message: string) => void;
  setToastType: (type: 'success' | 'error' | 'info' | 'warning') => void;
}

const Register: React.FC<RegisterProps> = ({ setCurrentView, setMessage, setToastType }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    setIsLoading(true);
    setMessage('Registrando usuario...');
    setToastType('info');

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
        setMessage('¡Registro exitoso! Por favor, inicia sesión.');
        setToastType('success');
        setCurrentView('login');
      } else {
        setMessage(data.error || 'Fallo el registro. Por favor, intenta de nuevo.');
        setToastType('error');
      }
    } catch (error) {
      setMessage('Error de red. Por favor, intenta de nuevo más tarde.');
      setToastType('error');
      console.error('Error de red durante el registro:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg z-10">
      <h2 className="text-2xl font-semibold text-text-dark mb-8 text-center">Registrarse</h2>

      <Input
        label="Correo"
        id="new-email"
        type="email"
        icon={<User className="w-5 h-5" />}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
      />

      <Input
        label="Contraseña"
        id="new-password"
        type="password"
        icon={<Lock className="w-5 h-5" />}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        showPasswordToggle
        autoComplete="new-password"
      />

      <Button onClick={handleRegister} className="w-full mb-4" disabled={isLoading}>
        {isLoading ? 'Registrando...' : 'Registrarse'}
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