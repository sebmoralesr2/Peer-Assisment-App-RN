import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import {
    pick,
    types,
    isErrorWithCode,
    errorCodes,
  } from '@react-native-documents/picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../../../app/navigation/AppNavigator';
import { useAuthStore } from '../../../auth/presentation/store/authStore';
import { HomeRemoteDataSource } from '../../data/datasources/HomeRemoteDataSource';
import { HomeRepositoryImpl } from '../../data/repositories/HomeRepositoryImpl';
import { UploadCsvAndCreateGroupsUseCase } from '../../domain/usecases/UploadCsvAndCreateGroupsUseCase';
import PrimaryButton from '../../../../shared/components/PrimaryButton';
import { AppColors } from '../../../../app/theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'UploadCsv'>;

export default function UploadCsvScreen({ navigation }: Props) {
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(false);

  const uploadCsvUseCase = useMemo(() => {
    const datasource = new HomeRemoteDataSource();
    const repository = new HomeRepositoryImpl(datasource);
    return new UploadCsvAndCreateGroupsUseCase(repository);
  }, []);

  const handlePickCsv = async () => {
    try {
      console.log('UPLOAD CSV USER:', user);
      console.log('UPLOAD CSV USER EMAIL:', user?.email);
      console.log('UPLOAD CSV USER TOKEN:', user?.token);
  
      if (!user?.email || !user?.token) {
        Alert.alert(
          'Error',
          `Usuario no autenticado.\nEmail: ${user?.email ?? 'vacío'}\nToken: ${
            user?.token ? 'sí existe' : 'no existe'
          }`,
        );
        return;
      }
  
      setLoading(true);
  
      const [file] = await pick({
        type: [types.csv],
      });
  
      console.log('UPLOAD CSV FILE URI:', file.uri);
  
      const response = await fetch(file.uri);
      const csvText = await response.text();
  
      console.log('UPLOAD CSV LENGTH:', csvText.length);
      console.log('UPLOAD CSV FIRST 200 CHARS:', csvText.slice(0, 200));
  
      await uploadCsvUseCase.execute(csvText, user.email, user.token);
  
      Alert.alert('CSV', 'Grupos y estudiantes cargados correctamente', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: unknown) {
      console.log('UPLOAD CSV ERROR:', error);
  
      if (isErrorWithCode(error)) {
        if (error.code === errorCodes.OPERATION_CANCELED) {
          return;
        }
      }
  
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Error subiendo CSV',
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Subir CSV</Text>
      <Text style={styles.subtitle}>
        Selecciona el archivo CSV para crear grupos y estudiantes.
      </Text>

      <View style={{ height: 24 }} />

      <PrimaryButton
        title="Seleccionar archivo CSV"
        onPress={handlePickCsv}
        loading={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
    justifyContent: 'center',
    padding: 24,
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
  },
});