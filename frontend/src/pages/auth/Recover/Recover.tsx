import React, { useState } from 'react';
import { User } from 'lucide-react';
import Button from '../../../components/Button';
import Input from '../../../components/Input';

interface RecoverProps {
  setCurrentView: (view: 'login' | 'register' | 'recover') => void;
  setMessage: (message: string) => void;
  setToastType: (type: 'success' | 'error' | 'info' | 'warning') => void;
}

const Recover: React.FC<RecoverProps> = ({ setCurrentView, setMessage, setToastType }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRecover = async () => {
    setLoading(true);
    setMessage('');
    setToastType('info');

    try {
      const response = await fetch('http://localhost:3000/api/auth/recover', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Se ha enviado un enlace de recuperación a tu correo electrónico.');
        setToastType('success');
        setCurrentView('login'); // Redirigir al login después de enviar el correo
      } else {
        setMessage(data.error || 'Error al enviar el enlace de recuperación.');
        setToastType('error');
      }
    } catch (error) {
      setMessage('Error de red. Por favor, inténtalo de nuevo más tarde.');
      setToastType('error');
      console.error('Network error during password recovery:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg z-10">
      <h2 className="text-2xl font-semibold text-text-dark mb-8 text-center">Recuperar Contraseña</h2>

      <Input
        label="Correo"
        id="recover-email"
        type="email"
        icon={<User className="w-5 h-5" />}
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <Button className="w-full mb-4" onClick={handleRecover} disabled={loading}>
        {loading ? 'Enviando...' : 'Enviar Enlace de Recuperación'}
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