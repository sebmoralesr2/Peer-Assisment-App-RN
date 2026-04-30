import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../../../app/navigation/AppNavigator';
import { useAuthStore } from '../../../auth/presentation/store/authStore';
import { Assessment } from '../../../assessments/domain/entities/Assessment';
import { AssessmentsRemoteDataSource } from '../../../assessments/data/datasources/AssessmentsRemoteDataSource';
import { AssessmentsRepositoryImpl } from '../../../assessments/data/repositories/AssessmentsRepositoryImpl';
import { GetTeacherAssessmentsUseCase } from '../../../assessments/domain/usecases/GetTeacherAssessmentsUseCase';
import SectionTag from '../components/SectionTag';
import TeacherEvaluationCard from '../components/TeacherEvaluationCard';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function TeacherHomeScreen({ navigation }: Props) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const getTeacherAssessmentsUseCase = useMemo(() => {
    const datasource = new AssessmentsRemoteDataSource();
    const repository = new AssessmentsRepositoryImpl(datasource);
    return new GetTeacherAssessmentsUseCase(repository);
  }, []);

  const loadAssessments = useCallback(async () => {
    try {
      if (!user?.token || !user?.email) {
        setAssessments([]);
        return;
      }

      const data = await getTeacherAssessmentsUseCase.execute(
        user.token,
        user.email,
      );

      setAssessments(data);
    } catch (error) {
      console.log('Error loading teacher assessments:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.token, user?.email, getTeacherAssessmentsUseCase]);

  useEffect(() => {
    loadAssessments();
  }, [loadAssessments]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAssessments();
  };

  const handleLogout = async () => {
    await logout();
  };

  const isAssessmentActive = (assessment: Assessment) => {
    const now = new Date();
    const start = new Date(assessment.startAt);
    const end = new Date(assessment.endAt);

    if (!assessment.status) return false;
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return false;
    }

    return now > start && now < end;
  };

  const formatDate = (value: string) => {
    if (!value) return '';
    return value.includes('T') ? value.split('T')[0] : value;
  };

  const activeAssessments = assessments.filter(isAssessmentActive);
  const inactiveAssessments = assessments.filter((a) => !isAssessmentActive(a));

  const userName = user?.name ?? 'Profesor';

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#517A46" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.headerSafeArea}>
        <View style={styles.header}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerGreeting}>Hola,</Text>
            <Text style={styles.headerName} numberOfLines={2}>
              {userName}
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleLogout}
            activeOpacity={0.8}
            style={styles.logoutButton}
          >
            <Icon name="logout" size={34} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#517A46"
          />
        }
      >
        <SectionTag text="Acciones del docente" />
        <View style={styles.sectionSpace} />

        <TouchableOpacity
          style={styles.softButton}
          activeOpacity={0.9}
          onPress={() => navigation.navigate('UploadCsv')}
        >
          <Icon name="file-upload-outline" size={22} color="#517A46" />
          <Text style={styles.softButtonText}>Subir CSV de grupos</Text>
        </TouchableOpacity>

        <View style={{ height: 16 }} />

        <TouchableOpacity
          style={styles.darkButton}
          activeOpacity={0.9}
          onPress={() => navigation.navigate('TeacherCourses')}
        >
          <Icon name="book-open-page-variant" size={22} color="#FFFFFF" />
          <Text style={styles.darkButtonText}>Mis Cursos</Text>
        </TouchableOpacity>

        <View style={styles.blockSpace} />

        <SectionTag text="Evaluaciones activas" />
        <View style={styles.sectionSpace} />

        {activeAssessments.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No hay evaluaciones activas</Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {activeAssessments.map((assessment) => (
              <TeacherEvaluationCard
                key={assessment.id}
                title={assessment.assessmentName}
                subtitle={`Curso ${assessment.courseCode} • Activa\n${formatDate(
                  assessment.startAt,
                )} - ${formatDate(assessment.endAt)}`}
                isActive
                onPress={() => {}}
              />
            ))}
          </ScrollView>
        )}

        <View style={styles.blockSpace} />

        <SectionTag text="Evaluaciones inactivas" />
        <View style={styles.sectionSpace} />

        {inactiveAssessments.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No hay evaluaciones inactivas</Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {inactiveAssessments.map((assessment) => (
              <TeacherEvaluationCard
                key={assessment.id}
                title={assessment.assessmentName}
                subtitle={`Curso ${assessment.courseCode} • Inactiva\n${formatDate(
                  assessment.startAt,
                )} - ${formatDate(assessment.endAt)}`}
                isActive={false}
                onPress={() => {}}
              />
            ))}
          </ScrollView>
        )}

        <View style={styles.blockSpace} />

        <SectionTag text="Calificaciones Publicadas" />
        <View style={styles.sectionSpace} />

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.reportCard}>
            <Text style={styles.reportText}>Programación Móvil</Text>
          </View>
        </ScrollView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3F3F3',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F3F3F3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerSafeArea: {
    backgroundColor: '#517A46',
  },
  header: {
    minHeight: 170,
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 24,
    backgroundColor: '#517A46',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTextContainer: {
    flex: 1,
    paddingRight: 16,
  },
  headerGreeting: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
  },
  headerName: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
  },
  logoutButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  container: {
    flex: 1,
    backgroundColor: '#F3F3F3',
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 26,
    paddingBottom: 28,
  },
  sectionSpace: {
    height: 18,
  },
  blockSpace: {
    height: 30,
  },
  softButton: {
    width: '100%',
    height: 52,
    backgroundColor: '#DCEFD3',
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  softButtonText: {
    color: '#517A46',
    fontSize: 16,
    fontWeight: '700',
  },
  darkButton: {
    width: '100%',
    height: 52,
    backgroundColor: '#517A46',
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  darkButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  emptyBox: {
    width: '100%',
    backgroundColor: '#DCEFD3',
    borderRadius: 16,
    padding: 18,
  },
  emptyText: {
    color: '#517A46',
    fontSize: 15,
    fontWeight: '600',
  },
  reportCard: {
    width: 185,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 18,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  reportText: {
    color: '#517A46',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
});