import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../../../app/navigation/AppNavigator';
import { AppColors } from '../../../../app/theme/colors';
import PrimaryButton from '../../../../shared/components/PrimaryButton';
import { AuthRemoteDataSource } from '../../data/datasources/AuthRemoteDataSource';
import { AuthRepositoryImpl } from '../../data/repositories/AuthRepositoryImpl';
import { VerifyEmailAndCompleteProfileUseCase } from '../../domain/usecases/VerifyEmailAndCompleteProfileUseCase';
import { useAuthStore } from '../store/authStore';

type Props = NativeStackScreenProps<RootStackParamList, 'VerifyEmail'>;

export default function VerifyEmailScreen({ route }: Props) {
  const { email, password, name, role } = route.params;

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const setUser = useAuthStore((state) => state.setUser);

  const verifyUseCase = useMemo(() => {
    const datasource = new AuthRemoteDataSource();
    const repo = new AuthRepositoryImpl(datasource);
    return new VerifyEmailAndCompleteProfileUseCase(repo);
  }, []);

  const handleVerify = async () => {
    if (!code.trim()) {
      Alert.alert('Verificación', 'Ingresa el código que llegó a tu correo');
      return;
    }

    try {
      setLoading(true);

      const user = await verifyUseCase.execute(
        email,
        password,
        name,
        role,
        code.trim(),
      );

      await setUser(user);

      Alert.alert('Verificación', 'Cuenta verificada correctamente');
    } catch (error: any) {
      Alert.alert(
        'Verificación',
        error?.message || 'Error al verificar correo',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verificar correo</Text>
      <Text style={styles.subtitle}>
        Ingresa el código que llegó a tu correo
      </Text>

      <TextInput
        value={code}
        onChangeText={setCode}
        placeholder="Código"
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <View style={{ height: 20 }} />

      <PrimaryButton
        title="Verificar"
        onPress={handleVerify}
        loading={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: AppColors.textPrimary,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: AppColors.textPrimary,
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    paddingHorizontal: 14,
    height: 50,
    backgroundColor: '#FFFFFF',
    color: AppColors.textPrimary,
  },
});