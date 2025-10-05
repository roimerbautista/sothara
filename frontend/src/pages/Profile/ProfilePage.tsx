import React, { useState, useEffect } from 'react';
import axios from 'axios';

import Input from '../../components/Input';
import Button from '../../components/Button';
import Toast from '../../components/Toast';
import { useLocation } from '../../context/LocationContext';
import { useCallback } from 'react';


interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  location?: {
    latitude: number;
    longitude: number;
  } | null;
}

const ProfilePage: React.FC = () => {
  const { setLocation } = useLocation();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [formData, setFormData] = useState<Partial<UserProfile>>({});
  const [locationError, setLocationError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info' | 'warning'>('info');

  const handleCloseToast = () => {
    setMessage(null);
  };

  const API_BASE_URL = import.meta.env.VITE_API_URL; // Obtener la URL base de la API

  const fetchProfile = useCallback(async () => {
    try {
      const token = localStorage.getItem('authToken'); // Cambiado de 'supabase.auth.token'
      if (!token) {
        setMessage('No authentication token found.');
        setToastType('error');
        setLoading(false);
        return;
      }
      const response = await axios.get(`${API_BASE_URL}/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      // Check if response.data is valid before setting profile and formData
      if (response.data && response.data.id) { // Assuming 'id' is always present for a valid profile
          setProfile(response.data);
          setFormData(response.data);
          if (response.data.location) {
            setLocation(response.data.location); // Actualizar el contexto de ubicación
          }
      } else {
        // If response.data is null, undefined, or an empty object, treat as profile not found
        setProfile(null);
        setMessage('No se encontró el perfil.');
        setToastType('error');
      }
    } catch (err: any) {
          if (axios.isAxiosError(err) && err.response && err.response.status === 404) {
            setMessage('No se encontró el perfil.');
            setToastType('error');
            setProfile(null); // Explicitly set profile to null on 404
          } else {
            setMessage('Failed to fetch profile.');
            setToastType('error');
            setProfile(null); // Explicitly set profile to null on other errors
          }
          console.error(err);
        } finally {
          setLoading(false);
        }
  }, [API_BASE_URL, setLocation]); // Add dependencies for useCallback

  useEffect(() => {
    if (!profile) { // Only fetch if profile is not already loaded
      fetchProfile();
    }
  }, [fetchProfile, profile]); // Add profile to dependencies

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser, or it is blocked. Please ensure your browser supports and allows location services.');
      return;
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            location: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            },
          }));
          setProfile((prevProfile) => ({
            ...prevProfile!,
            location: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            },
          }));
          setLocationError(null);
        },
        (err) => {
          console.warn('Geolocation access denied or unavailable:', err.message);
          if (err.code === err.PERMISSION_DENIED) {
            setLocationError('Location access denied. Please enable location services in your browser settings to use this feature.');
          } else {
            setLocationError('Unable to retrieve your location. Please enable location services.');
          }
          setProfile((prevProfile) => ({
            ...prevProfile!,
            location: null,
          }));
        }
      );
    } else {
      setLocationError('Geolocation is not supported by your browser.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('authToken'); // Cambiado de 'supabase.auth.token'
      if (!token) {
        setMessage('No authentication token found.');
        setToastType('error');
        return;
      }
      await axios.put(`${API_BASE_URL}/profile`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      // Instead of setProfile(response.data), re-fetch the profile to ensure consistency
      fetchProfile();
      setIsEditing(false);
      // The location context will be updated by fetchProfile if location data is present
      setMessage('Profile updated successfully!');
      setToastType('success');
    } catch (err) {
      setMessage('Failed to update profile.');
      setToastType('error');
      console.error('Error updating profile in handleSubmit:', err);
    }
  };


  if (loading) return <div className="text-center text-white">Cargando perfil...</div>;


  return (
    <>
      <div className="container mx-auto p-4 text-white">
        <h1 className="text-3xl font-bold mb-6">Mi Perfil</h1>

        {!isEditing ? (
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg">

            <p className="mb-2"><strong className="text-blue-400">Email:</strong> {profile?.email}</p>
            <p className="mb-2"><strong className="text-blue-400">Nombre Completo:</strong> {profile?.full_name || 'N/A'}</p>
            <p className="mb-2"><strong className="text-blue-400">Avatar:</strong> {profile?.avatar_url ? <img src={profile.avatar_url} alt="Avatar" className="w-10 h-10 rounded-full inline-block ml-2" /> : 'N/A'}</p>
            <p className="mb-4">
              <strong className="text-blue-400">Ubicación:</strong>{' '}
              {profile?.location ? `Lat: ${profile.location.latitude}, Lon: ${profile.location.longitude}` : 'N/A'}
            </p>
            <Button onClick={() => setIsEditing(true)}>Editar Perfil</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="mb-4">
              <label htmlFor="full_name" className="block text-blue-400 text-sm font-bold mb-2">Nombre Completo:</label>
              <Input
                id="full_name"
                name="full_name"
                type="text"
                value={formData.full_name || ''}
                onChange={handleChange}
                placeholder="Tu nombre completo"
              />
            </div>
            <div className="mb-4">
              <label htmlFor="avatar_url" className="block text-blue-400 text-sm font-bold mb-2">URL del Avatar:</label>
              <Input
                id="avatar_url"
                name="avatar_url"
                type="text"
                value={formData.avatar_url || ''}
                onChange={handleChange}
                placeholder="URL de tu avatar"
              />
            </div>
            <div className="mb-4">
              <label className="block text-blue-400 text-sm font-bold mb-2">Ubicación:</label>
            <div className="flex items-center space-x-2">
                <Button type="button" onClick={handleGetLocation}>Obtener Ubicación Actual</Button>
                {formData.location && (
                  <span style={{ color: 'green' }}>Ubicación obtenida</span>
                )}
              </div>
              {locationError && <p className="text-red-500 text-xs mt-1">{locationError}</p>}
            </div>
            <div className="flex justify-end space-x-4">
              <Button type="button" onClick={() => setIsEditing(false)} variant="secondary">Cancelar</Button>
              <Button type="submit">Guardar Cambios</Button>
            </div>
          </form>
        )}
      </div>
      {message && <Toast message={message} type={toastType} onClose={handleCloseToast} />}
    </>
  );
};

export default ProfilePage;