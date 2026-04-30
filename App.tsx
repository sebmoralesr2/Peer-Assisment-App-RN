import React, { useEffect } from 'react';
import AppNavigator from './src/app/navigation/AppNavigator';
import { useAuthStore } from './src/features/auth/presentation/store/authStore';

export default function App() {
  const loadUserFromStorage = useAuthStore((state) => state.loadUserFromStorage);

  useEffect(() => {
    loadUserFromStorage();
  }, [loadUserFromStorage]);

  return <AppNavigator />;
}