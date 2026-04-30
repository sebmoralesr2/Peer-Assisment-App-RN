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

import { RootStackParamList } from '../../../../app/navigation/AppNavigator';
import { AppColors } from '../../../../app/theme/colors';
import AuthInput from '../components/AuthInput';
import PrimaryButton from '../../../../shared/components/PrimaryButton';
import { AuthRemoteDataSource } from '../../data/datasources/AuthRemoteDataSource';
import { AuthRepositoryImpl } from '../../data/repositories/AuthRepositoryImpl';
import { SignupUseCase } from '../../domain/usecases/SignupUseCase';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher' | null>(null);
  const [loading, setLoading] = useState(false);

  const signupUseCase = useMemo(() => {
    const datasource = new AuthRemoteDataSource();
    const repo = new AuthRepositoryImpl(datasource);
    return new SignupUseCase(repo);
  }, []);

  const validateForm = () => {
    if (!email.trim()) {
      Alert.alert('Registro', 'Ingresa tu correo');
      return false;
    }

    if (!email.includes('@')) {
      Alert.alert('Registro', 'Correo inválido');
      return false;
    }

    if (!name.trim()) {
      Alert.alert('Registro', 'Ingresa tu nombre');
      return false;
    }

    if (!password.trim()) {
      Alert.alert('Registro', 'Ingresa tu contraseña');
      return false;
    }

    const normalizedPassword = password.trim();

    const validPassword =
      normalizedPassword.length >= 8 &&
      /[A-Z]/.test(normalizedPassword) &&
      /[a-z]/.test(normalizedPassword) &&
      /[0-9]/.test(normalizedPassword) &&
      /[!@#$_-]/.test(normalizedPassword);

    if (!validPassword) {
      Alert.alert(
        'Registro',
        'La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula, un número y un símbolo (! @ # $ _ -)',
      );
      return false;
    }

    if (!selectedRole) {
      Alert.alert(
        'Registro',
        'Debes seleccionar si eres estudiante o docente',
      );
      return false;
    }

    return true;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);

      await signupUseCase.execute(
        email.trim(),
        password,
        name.trim(),
      );

      Alert.alert('Registro', 'Revisa tu correo para verificar la cuenta');

      navigation.navigate('VerifyEmail', {
        email: email.trim(),
        password,
        name: name.trim(),
        role: selectedRole!,
      });
    } catch (error: any) {
      Alert.alert('Registro', error?.message || 'Error en registro');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.topSection}>
          <Text style={styles.welcomeText}>Regístrate</Text>
        </View>
      </SafeAreaView>

      <View style={styles.formCard}>
        <Text style={styles.title}>Registrarse</Text>

        <View style={{ height: 34 }} />

        <AuthInput
          label="Correo"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <AuthInput
          label="Nombre"
          value={name}
          onChangeText={setName}
        />

        <AuthInput
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <View style={{ height: 18 }} />

        <View style={styles.roleRow}>
          <TouchableOpacity
            style={styles.roleOption}
            onPress={() => setSelectedRole('student')}
            activeOpacity={0.8}
          >
            <Text style={styles.roleText}>Estudiante</Text>
            <View style={[styles.checkbox, selectedRole === 'student' && styles.checkboxSelected]} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.roleOption}
            onPress={() => setSelectedRole('teacher')}
            activeOpacity={0.8}
          >
            <Text style={styles.roleText}>Docente</Text>
            <View style={[styles.checkbox, selectedRole === 'teacher' && styles.checkboxSelected]} />
          </TouchableOpacity>
        </View>

        <View style={{ height: 26 }} />

        <PrimaryButton
          title="Registrarse"
          onPress={handleSignup}
          loading={loading}
        />

        <View style={styles.registerRow}>
          <Text style={styles.registerText}>Ya tienes cuenta? </Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.registerLink}>Inicia Sesión</Text>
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
  roleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleText: {
    color: AppColors.greenDark,
    fontWeight: '600',
    fontSize: 15,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: AppColors.greenDark,
    backgroundColor: 'transparent',
  },
  checkboxSelected: {
    backgroundColor: AppColors.greenDark,
  },
  registerRow: {
    marginTop: 26,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    fontSize: 16,
    fontWeight: '500',
    color: AppColors.textPrimary,
  },
  registerLink: {
    fontSize: 16,
    fontWeight: '700',
    color: AppColors.greenDark,
  },
});