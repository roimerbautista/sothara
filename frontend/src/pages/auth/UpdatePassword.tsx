import React, { useState, useEffect } from 'react';
import { KeyRound } from 'lucide-react';
import Button from '../../components/Button';
import Input from '../../components/Input';

interface UpdatePasswordProps {
  setCurrentView: (view: 'login' | 'register' | 'recover' | 'update-password') => void;
  setMessage: (message: string) => void;
  setToastType: (type: 'success' | 'error' | 'info' | 'warning') => void;
}

const UpdatePassword: React.FC<UpdatePasswordProps> = ({ setCurrentView, setMessage, setToastType }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  useEffect(() => {
    const hash = window.location.hash;
    const params = new URLSearchParams(hash.substring(1)); // Eliminar el # inicial
    const token = params.get('access_token');
    if (token) {
      setAccessToken(token);
    } else {
      setMessage('Token de recuperación no encontrado. Por favor, intenta de nuevo.');
      setToastType('error');
      setCurrentView('recover');
    }
  }, [setMessage, setToastType, setCurrentView]);

  const handleUpdatePassword = async () => {
    if (password !== confirmPassword) {
      setMessage('Las contraseñas no coinciden.');
      setToastType('error');
      return;
    }

    if (!accessToken) {
      setMessage('No se encontró el token de acceso. Por favor, intenta de nuevo.');
      setToastType('error');
      return;
    }

    setLoading(true);
    setMessage('');
    setToastType('info');

    try {
      const response = await fetch('http://localhost:3000/api/auth/update-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('¡Contraseña actualizada exitosamente! Ya puedes iniciar sesión.');
        setToastType('success');
        setCurrentView('login');
      } else {
        setMessage(data.error || 'Error al actualizar la contraseña. Por favor, inténtalo de nuevo.');
        setToastType('error');
      }
    } catch (error) {
      setMessage('Error de red. Por favor, inténtalo de nuevo más tarde.');
      setToastType('error');
      console.error('Error de red durante la actualización de contraseña:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg z-10">
      <h2 className="text-2xl font-semibold text-text-dark mb-8 text-center">Actualizar Contraseña</h2>

      <Input
        label="Nueva Contraseña"
        id="new-password"
        type="password"
        icon={<KeyRound className="w-5 h-5" />}
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <Input
        label="Confirmar Nueva Contraseña"
        id="confirm-new-password"
        type="password"
        icon={<KeyRound className="w-5 h-5" />}
        autoComplete="new-password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
      />

      <Button className="w-full mb-4" onClick={handleUpdatePassword} disabled={loading || !accessToken}>
        {loading ? 'Actualizando...' : 'Actualizar Contraseña'}
      </Button>

      <div className="text-center text-sm text-gray-600">
        <button
          onClick={() => setCurrentView('login')}
          className="text-primary-DEFAULT hover:underline focus:outline-none"
        >
          Volver al Inicio de Sesión
        </button>
      </div>
    </div>
  );
};

export default UpdatePassword;