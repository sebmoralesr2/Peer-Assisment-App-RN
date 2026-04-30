import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuthStore } from '../../../auth/presentation/store/authStore';
import { AppColors } from '../../../../app/theme/colors';
import { getRoleLabel } from '../../../../core/utils/roleMapper';

export default function HomeScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Home</Text>
      <Text style={styles.subtitle}>Bienvenido {user?.name ?? 'Usuario'}</Text>
      <Text style={styles.subtitle}>Correo: {user?.email ?? '-'}</Text>
      <Text style={styles.subtitle}>
       | Role raw: {String(user?.role ?? '-')}
      </Text>

      <TouchableOpacity style={styles.button} onPress={handleLogout}>
        <Text style={styles.buttonText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: AppColors.textPrimary,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: AppColors.textPrimary,
    marginBottom: 8,
  },
  button: {
    marginTop: 28,
    backgroundColor: AppColors.greenDark,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 10,
  },
  buttonText: {
    color: AppColors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});