import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../../../app/navigation/AppNavigator';
import { useAuthStore } from '../../../auth/presentation/store/authStore';
import { AssessmentsRemoteDataSource } from '../../data/datasources/AssessmentsRemoteDataSource';
import { AssessmentsRepositoryImpl } from '../../data/repositories/AssessmentsRepositoryImpl';
import { GetAssessmentResponsesUseCase } from '../../domain/usecases/GetAssessmentResponsesUseCase';
import { PublishAssessmentResultsUseCase } from '../../domain/usecases/PublishAssessmentResultsUseCase';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'TeacherAssessmentResults'
>;

export default function TeacherAssessmentResultsScreen({
  route,
  navigation,
}: Props) {
  const { assessmentId, assessmentName } = route.params;
  const user = useAuthStore((state) => state.user);

  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);

  const repository = useMemo(() => {
    const ds = new AssessmentsRemoteDataSource();
    return new AssessmentsRepositoryImpl(ds);
  }, []);

  const getResultsUseCase = useMemo(
    () => new GetAssessmentResponsesUseCase(repository),
    [repository],
  );

  const publishUseCase = useMemo(
    () => new PublishAssessmentResultsUseCase(repository),
    [repository],
  );

  useEffect(() => {
    const load = async () => {
      try {
        if (!user?.token) return;

        const data = await getResultsUseCase.execute(user.token, assessmentId);
        setResults(data);
      } catch (e) {
        console.log('Error loading results:', e);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user?.token, assessmentId, getResultsUseCase]);

  const handlePublish = async () => {
    try {
      if (!user?.token) {
        Alert.alert('Error', 'Usuario no autenticado');
        return;
      }

      if (results.length === 0) {
        Alert.alert('Aviso', 'No hay resultados para publicar');
        return;
      }

      setPublishing(true);

      const publishableResults = results.map((result) => ({
        ...result,
        assessmentName,
      }));
      
      await publishUseCase.execute(user.token, publishableResults);

      Alert.alert('Éxito', 'Resultados publicados');
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo publicar');
    } finally {
      setPublishing(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#517A46" size="large" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={36} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{assessmentName}</Text>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {results.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Aún no hay respuestas para esta evaluación
            </Text>
          </View>
        ) : (
          results.map((student, index) => (
            <View key={`${student.email ?? student.name}-${index}`} style={styles.card}>
              <Text style={styles.name}>{student.name}</Text>

              <Text style={styles.average}>
                Promedio: {student.average}
              </Text>
            </View>
          ))
        )}

        <TouchableOpacity
          style={[
            styles.publishButton,
            (publishing || results.length === 0) && styles.disabledButton,
          ]}
          onPress={handlePublish}
          disabled={publishing || results.length === 0}
        >
          {publishing ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.publishText}>Publicar resultados</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F3F3' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: '#517A46',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginTop: 10,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: '#CAEDC0',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  name: {
    fontWeight: '700',
    fontSize: 16,
    color: '#517A46',
  },
  average: {
    marginTop: 5,
    color: '#333',
    fontWeight: '600',
  },
  emptyBox: {
    backgroundColor: '#DCEFD3',
    borderRadius: 16,
    padding: 18,
  },
  emptyText: {
    color: '#517A46',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  publishButton: {
    marginTop: 20,
    backgroundColor: '#517A46',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  publishText: {
    color: '#fff',
    fontWeight: '700',
  },
});