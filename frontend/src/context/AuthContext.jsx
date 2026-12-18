import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, invalidateSwrCache } from '../api/client';

const AuthContext = createContext();

// Generate or retrieve persistent browser device fingerprint
const getDeviceFingerprint = () => {
  let fp = localStorage.getItem('prepvault_device_fp');
  if (!fp) {
    const raw = `${navigator.userAgent}_${screen.width}x${screen.height}_${new Date().getTimezoneOffset()}_${Math.random().toString(36).substring(2, 9)}`;
    fp = 'fp-' + btoa(raw).replace(/[^a-zA-Z0-9]/g, '').substring(0, 24);
    localStorage.setItem('prepvault_device_fp', fp);
  }
  return fp;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('prepvault_token'));
  const [activeTrack, setActiveTrack] = useState(() => localStorage.getItem('prepvault_track') || 'BSN');
  const [isLoading, setIsLoading] = useState(true);
  const [sessionAlert, setSessionAlert] = useState(null);

  // Initialize or fetch current user if token exists
  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const res = await authAPI.getMe();
          setUser(res.data);
          if (res.data.track) {
            setActiveTrack(res.data.track);
            localStorage.setItem('prepvault_track', res.data.track);
          }
        } catch (err) {
          if (err.response?.status === 401) {
            invalidateSwrCache();
      localStorage.removeItem('prepvault_token');
            setToken(null); 
            setUser(null);
          }
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, [token]);

  // Listen for Anti-Piracy Session Replaced Event
  useEffect(() => {
    const handleSessionReplaced = (e) => {
      setSessionAlert(
        e.detail?.message ||
          'Security Notice: Your account was accessed from another device. For piracy protection, this session was terminated.'
      );
      // Clear token immediately
      invalidateSwrCache();
      localStorage.removeItem('prepvault_token');
      setToken(null);
      setUser(null);
    };

    window.addEventListener('prepvault:session-replaced', handleSessionReplaced);
    return () => {
      window.removeEventListener('prepvault:session-replaced', handleSessionReplaced);
    };
  }, []);

  const login = async (phoneNumber, password) => {
    const deviceFp = getDeviceFingerprint();
    const res = await authAPI.login({
      phone_number: phoneNumber,
      password,
      device_fingerprint: deviceFp,
    });

    const data = res.data;
    localStorage.setItem('prepvault_token', data.access_token);
    setToken(data.access_token);
    setActiveTrack(data.track);
    localStorage.setItem('prepvault_track', data.track);

    // Fetch full profile
    const profileRes = await authAPI.getMe();
    setUser(profileRes.data);
    setSessionAlert(null);
    return profileRes.data;
  };

  const register = async (formData) => {
    const deviceFp = getDeviceFingerprint();
    const res = await authAPI.register({
      ...formData,
      device_fingerprint: deviceFp,
    });

    const data = res.data;
    localStorage.setItem('prepvault_token', data.access_token);
    setToken(data.access_token);
    setActiveTrack(data.track);
    localStorage.setItem('prepvault_track', data.track);

    const profileRes = await authAPI.getMe();
    setUser(profileRes.data);
    setSessionAlert(null);
    return profileRes.data;
  };

  const logout = async () => {
    try {
      if (token) {
        await authAPI.logout();
      }
    } catch {
      // ignore
    } finally {
      invalidateSwrCache();
      localStorage.removeItem('prepvault_token');
      setToken(null);
      setUser(null);
    }
  };

  const refreshUser = async () => {
    if (token) {
      try {
        const res = await authAPI.getMe();
        setUser(res.data);
      } catch {
        // ignore
      }
    }
  };

  const switchTrack = (track) => {
    setActiveTrack(track);
    localStorage.setItem('prepvault_track', track);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        activeTrack,
        switchTrack,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        sessionAlert,
        clearSessionAlert: () => setSessionAlert(null),
        deviceFingerprint: getDeviceFingerprint(),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

