import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AuthRemoteDataSource } from '../../data/datasources/AuthRemoteDataSource';
import { AuthRepositoryImpl } from '../../data/repositories/AuthRepositoryImpl';
import { LoginUseCase } from '../../domain/usecases/LoginUseCase';
import { useAuthStore } from '../store/authStore';
import { AppColors } from '../../../../app/theme/colors';
import AuthInput from '../components/AuthInput';
import PrimaryButton from '../../../../shared/components/PrimaryButton';
import { RootStackParamList } from '../../../../app/navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const setUser = useAuthStore((state) => state.setUser);

  const loginUseCase = useMemo(() => {
    const datasource = new AuthRemoteDataSource();
    const repo = new AuthRepositoryImpl(datasource);
    return new LoginUseCase(repo);
  }, []);

  const validateForm = () => {
    if (!email.trim()) {
      Alert.alert('Login', 'Ingresa tu correo');
      return false;
    }

    if (!email.includes('@')) {
      Alert.alert('Login', 'Correo inválido');
      return false;
    }

    if (!password.trim()) {
      Alert.alert('Login', 'Ingresa tu contraseña');
      return false;
    }

    return true;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;
    try {
      setLoading(true);
      const user = await loginUseCase.execute(email.trim(), password);
      await setUser(user);
      Alert.alert('Login', 'Inicio de sesión exitoso');
    } catch (error: any) {
      Alert.alert('Login', error?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.topSection}>
          <Text style={styles.welcomeText}>Bienvenido</Text>
        </View>
      </SafeAreaView>

      <View style={styles.formCard}>
        <Text style={styles.title}>Inicio de Sesión</Text>

        <View style={{ height: 34 }} />

        <AuthInput
          label="Correo"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <AuthInput
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <View style={{ height: 14 }} />

        <PrimaryButton
          title="Inicio de Sesión"
          onPress={handleLogin}
          loading={loading}
        />

        <View style={styles.registerRow}>
          <Text style={styles.registerText}>No tienes cuenta? </Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.registerLink}>Regístrate</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  topSafeArea: {
    backgroundColor: AppColors.greenDark,
  },
  topSection: {
    width: '100%',
    height: 360,
    backgroundColor: AppColors.greenDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeText: {
    color: AppColors.white,
    fontSize: 28,
    fontWeight: '700',
  },
  formCard: {
    flex: 1,
    width: '100%',
    backgroundColor: AppColors.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -25,
    paddingTop: 28,
    paddingBottom: 32,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  registerRow: {
    marginTop: 26,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    fontSize: 16,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  registerLink: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.greenDark,
  },
});