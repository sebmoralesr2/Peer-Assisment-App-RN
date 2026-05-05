import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import DateTimePicker from '@react-native-community/datetimepicker';

import { RootStackParamList } from '../../../../app/navigation/AppNavigator';
import { useAuthStore } from '../../../auth/presentation/store/authStore';
import { AssessmentsRemoteDataSource } from '../../data/datasources/AssessmentsRemoteDataSource';
import { AssessmentsRepositoryImpl } from '../../data/repositories/AssessmentsRepositoryImpl';
import { CreateAssessmentUseCase } from '../../domain/usecases/CreateAssessmentUseCase';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateAssessment'>;
type PickerTarget = 'start' | 'end';

export default function CreateAssessmentScreen({ route, navigation }: Props) {
  const { courseCode, courseName } = route.params;
  const user = useAuthStore((state) => state.user);

  const [assessmentName, setAssessmentName] = useState('');
  const [category, setCategory] = useState('');
  const [startDateTime, setStartDateTime] = useState<Date | null>(null);
  const [endDateTime, setEndDateTime] = useState<Date | null>(null);
  const [visibility, setVisibility] = useState(true);
  const [loading, setLoading] = useState(false);

  const [showPicker, setShowPicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<'date' | 'time'>('date');
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>('start');
  const [tempDate, setTempDate] = useState<Date>(new Date());

  const createAssessmentUseCase = useMemo(() => {
    const datasource = new AssessmentsRemoteDataSource();
    const repository = new AssessmentsRepositoryImpl(datasource);
    return new CreateAssessmentUseCase(repository);
  }, []);

  const formatDateTime = (date: Date | null) => {
    if (!date) return 'Seleccionar';

    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hour = date.getHours().toString().padStart(2, '0');
    const minute = date.getMinutes().toString().padStart(2, '0');

    return `${day}/${month}/${year} - ${hour}:${minute}`;
  };

  const formatLocalDateTimeForApi = (date: Date) => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hour = date.getHours().toString().padStart(2, '0');
    const minute = date.getMinutes().toString().padStart(2, '0');

    return `${year}-${month}-${day}T${hour}:${minute}:00`;
  };

  const openPicker = (target: PickerTarget) => {
    setPickerTarget(target);
    setPickerMode('date');

    const currentValue = target === 'start' ? startDateTime : endDateTime;
    setTempDate(currentValue ?? new Date());

    setShowPicker(true);
  };

  const handlePickerChange = (_event: any, selectedDate?: Date) => {
    if (!selectedDate) return;

    setTempDate(selectedDate);

    if (Platform.OS === 'android') {
      if (pickerMode === 'date') {
        setPickerMode('time');
        setShowPicker(true);
        return;
      }

      if (pickerTarget === 'start') {
        setStartDateTime(selectedDate);
      } else {
        setEndDateTime(selectedDate);
      }

      setShowPicker(false);
      setPickerMode('date');
    }
  };

  const handleConfirmIOSPicker = () => {
    if (pickerMode === 'date') {
      setPickerMode('time');
      return;
    }

    if (pickerTarget === 'start') {
      setStartDateTime(tempDate);
    } else {
      setEndDateTime(tempDate);
    }

    setShowPicker(false);
    setPickerMode('date');
  };

  const handleCancelPicker = () => {
    setShowPicker(false);
    setPickerMode('date');
  };

  const handleCreateAssessment = async () => {
    try {
      if (!user?.token || !user?.email) {
        Alert.alert('Error', 'Usuario no autenticado');
        return;
      }

      if (
        !assessmentName.trim() ||
        !category.trim() ||
        !startDateTime ||
        !endDateTime
      ) {
        Alert.alert('Error', 'Completa todos los campos');
        return;
      }

      if (endDateTime < startDateTime) {
        Alert.alert('Error', 'La fecha final debe ser posterior a la inicial');
        return;
      }

      setLoading(true);

      await createAssessmentUseCase.execute(user.token, {
        assessmentName: assessmentName.trim(),
        category: category.trim(),
        courseCode,
        courseName,
        teacherEmail: user.email,
        visibility,
        startAt: formatLocalDateTimeForApi(startDateTime),
        endAt: formatLocalDateTimeForApi(endDateTime),
        status: true,
      });

      Alert.alert('Éxito', 'Evaluación creada correctamente', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error?.message ?? 'Error creando evaluación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <SafeAreaView edges={['top']} style={styles.safeHeader}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
            style={styles.backButton}
          >
            <Icon name="chevron-left" size={40} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Crear Evaluación</Text>
        </SafeAreaView>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.label}>Nombre de la evaluación</Text>

          <TextInput
            value={assessmentName}
            onChangeText={setAssessmentName}
            placeholder="Escribe el nombre de la evaluación"
            placeholderTextColor="#517A4688"
            style={styles.input}
          />

          <View style={styles.space} />

          <Text style={styles.label}>Categoría</Text>

          <TextInput
            value={category}
            onChangeText={setCategory}
            placeholder="Ej: Trabajo en equipo, Laboratorio, Proyecto final"
            placeholderTextColor="#517A4688"
            style={styles.input}
          />

          <View style={styles.space} />

          <Text style={styles.label}>Fecha inicio</Text>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.dateButton}
            onPress={() => openPicker('start')}
          >
            <Text
              style={[
                styles.dateText,
                !startDateTime && styles.placeholderText,
              ]}
            >
              {formatDateTime(startDateTime)}
            </Text>
            <Icon name="calendar-clock" size={24} color="#517A46" />
          </TouchableOpacity>

          <View style={styles.space} />

          <Text style={styles.label}>Fecha fin</Text>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.dateButton}
            onPress={() => openPicker('end')}
          >
            <Text
              style={[styles.dateText, !endDateTime && styles.placeholderText]}
            >
              {formatDateTime(endDateTime)}
            </Text>
            <Icon name="calendar-clock" size={24} color="#517A46" />
          </TouchableOpacity>

          {showPicker && (
            <View style={styles.pickerBox}>
              <DateTimePicker
                value={tempDate}
                mode={pickerMode}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handlePickerChange}
                themeVariant="light"
              />

              {Platform.OS === 'ios' && (
                <View style={styles.pickerActions}>
                  <TouchableOpacity onPress={handleCancelPicker}>
                    <Text style={styles.cancelText}>Cancelar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={handleConfirmIOSPicker}>
                    <Text style={styles.confirmText}>
                      {pickerMode === 'date' ? 'Siguiente' : 'Aceptar'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          <View style={styles.space} />

          <Text style={styles.label}>Visibilidad</Text>

          <View style={styles.visibilityBox}>
            <Text style={styles.visibilityText}>Visible para estudiantes</Text>

            <Switch
              value={visibility}
              onValueChange={setVisibility}
              trackColor={{
                false: '#CAEDC0',
                true: '#517A46',
              }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.createButton, loading && styles.disabledButton]}
          activeOpacity={0.9}
          onPress={handleCreateAssessment}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.createButtonText}>Crear evaluación</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FBF7',
  },
  header: {
    width: '100%',
    backgroundColor: '#517A46',
  },
  safeHeader: {
    minHeight: 150,
    backgroundColor: '#517A46',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 18,
    left: 16,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 18,
    paddingBottom: 32,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.4,
    borderColor: '#CAEDC0',
    padding: 18,
  },
  label: {
    color: '#517A46',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    width: '100%',
    borderWidth: 1.5,
    borderColor: '#CAEDC0',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#517A46',
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  dateButton: {
    width: '100%',
    borderWidth: 1.5,
    borderColor: '#CAEDC0',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    flex: 1,
    color: '#517A46',
    fontSize: 16,
    fontWeight: '500',
  },
  placeholderText: {
    color: '#517A4688',
  },
  pickerBox: {
    marginTop: 12,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  pickerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#CAEDC0',
  },
  cancelText: {
    color: '#C96A4A',
    fontSize: 16,
    fontWeight: '700',
  },
  confirmText: {
    color: '#517A46',
    fontSize: 16,
    fontWeight: '700',
  },
  space: {
    height: 20,
  },
  visibilityBox: {
    backgroundColor: '#CAEDC055',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CAEDC0',
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  visibilityText: {
    flex: 1,
    color: '#517A46',
    fontSize: 16,
    fontWeight: '600',
  },
  createButton: {
    width: '100%',
    backgroundColor: '#517A46',
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 24,
  },
  disabledButton: {
    opacity: 0.7,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});