import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootStackParamList } from '../../../../app/navigation/AppNavigator';
import { useAuthStore } from '../../../auth/presentation/store/authStore';

import { GroupsRemoteDataSource } from '../../data/datasources/GroupsRemoteDataSource';
import { GroupsRepositoryImpl } from '../../data/repositories/GroupsRepositoryImpl';
import { GetGroupsByCourseUseCase } from '../../domain/usecases/GetGroupsByCourseUseCase';

import { Assessment } from '../../../assessments/domain/entities/Assessment';
import { AssessmentsRemoteDataSource } from '../../../assessments/data/datasources/AssessmentsRemoteDataSource';
import { AssessmentsRepositoryImpl } from '../../../assessments/data/repositories/AssessmentsRepositoryImpl';
import { GetTeacherAssessmentsUseCase } from '../../../assessments/domain/usecases/GetTeacherAssessmentsUseCase';

type Props = NativeStackScreenProps<RootStackParamList, 'TeacherCourseGroups'>;

export default function TeacherCourseGroupsScreen({ route, navigation }: Props) {
  const { courseCode, courseName } = route.params;
  const user = useAuthStore((state) => state.user);

  const [groups, setGroups] = useState<any[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'evaluations' | 'groups'>(
    'evaluations',
  );

  const getGroupsUseCase = useMemo(() => {
    const ds = new GroupsRemoteDataSource();
    const repo = new GroupsRepositoryImpl(ds);
    return new GetGroupsByCourseUseCase(repo);
  }, []);

  const getTeacherAssessmentsUseCase = useMemo(() => {
    const ds = new AssessmentsRemoteDataSource();
    const repo = new AssessmentsRepositoryImpl(ds);
    return new GetTeacherAssessmentsUseCase(repo);
  }, []);

  const loadData = useCallback(async () => {
    try {
      if (!user?.token) {
        setGroups([]);
        setAssessments([]);
        return;
      }

      setLoading(true);

      const [groupsData, assessmentsData] = await Promise.all([
        getGroupsUseCase.execute(user.token, courseCode),
        user.email
          ? getTeacherAssessmentsUseCase.execute(user.token, user.email)
          : Promise.resolve([]),
      ]);

      setGroups(groupsData);

      const normalizedCourseCode = courseCode.trim().replaceAll('.0', '');

      const courseAssessments = assessmentsData.filter((assessment) => {
        const assessmentCourseCode = assessment.courseCode
          .trim()
          .replaceAll('.0', '');

        return assessmentCourseCode === normalizedCourseCode;
      });

      setAssessments(courseAssessments);
    } catch (e) {
      console.log('Error loading course groups screen:', e);
    } finally {
      setLoading(false);
    }
  }, [
    courseCode,
    user?.token,
    user?.email,
    getGroupsUseCase,
    getTeacherAssessmentsUseCase,
  ]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const formatAssessmentStatus = (assessment: Assessment) => {
    if (!assessment.status) return 'Cerrada';

    const now = new Date();
    const start = new Date(assessment.startAt);
    const end = new Date(assessment.endAt);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return 'Activa';
    }

    if (now < start) return 'Programada';
    if (now > end) return 'Finalizada';

    return 'Activa';
  };

  return loading ? (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#517A46" />
    </View>
  ) : (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-left" size={36} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{courseName}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity
          style={styles.createButton}
          activeOpacity={0.9}
          onPress={() =>
            navigation.navigate('CreateAssessment', {
              courseCode,
              courseName,
            })
          }
        >
          <Text style={styles.createButtonText}>
            Crear evaluación para este curso
          </Text>
        </TouchableOpacity>

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[
              styles.tab,
              selectedTab === 'evaluations' && styles.tabActive,
            ]}
            onPress={() => setSelectedTab('evaluations')}
          >
            <Text
              style={
                selectedTab === 'evaluations'
                  ? styles.tabTextActive
                  : styles.tabText
              }
            >
              Evaluaciones
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, selectedTab === 'groups' && styles.tabActive]}
            onPress={() => setSelectedTab('groups')}
          >
            <Text
              style={
                selectedTab === 'groups'
                  ? styles.tabTextActive
                  : styles.tabText
              }
            >
              Grupos
            </Text>
          </TouchableOpacity>
        </View>

        {selectedTab === 'evaluations' ? (
          assessments.length === 0 ? (
            <Text style={styles.emptyText}>No hay evaluaciones aún</Text>
          ) : (
            assessments.map((assessment) => {
              const statusText = formatAssessmentStatus(assessment);
              const isActive = statusText === 'Activa';

              return (
                <TouchableOpacity
                  key={assessment.id}
                  style={styles.card}
                  onPress={() =>
                    navigation.navigate('TeacherAssessmentResults', {
                      assessmentId: assessment.id,
                      assessmentName: assessment.assessmentName,
                    })
                  }
                >
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardTitle}>
                      {assessment.assessmentName}
                    </Text>

                    <Text style={styles.categoryText}>
                      Categoría: {assessment.category || 'Sin categoría'}
                    </Text>

                    <Text
                      style={[
                        styles.cardSubtitle,
                        !isActive && styles.closedText,
                      ]}
                    >
                      {statusText}
                    </Text>
                  </View>

                  <Icon name="chevron-right" size={28} color="#517A46" />
                </TouchableOpacity>
              );
            })
          )
        ) : groups.length === 0 ? (
          <Text style={styles.emptyText}>No hay grupos en este curso</Text>
        ) : (
          groups.map((group) => (
            <TouchableOpacity
              key={group.groupCode}
              style={styles.card}
              onPress={() =>
                navigation.navigate('TeacherGroupMembers', {
                  groupCode: group.groupCode,
                  groupName: group.groupName,
                })
              }
            >
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>{group.groupName}</Text>
                <Text style={styles.cardSubtitle}>
                  Código: {group.groupCode}
                </Text>
              </View>

              <Icon name="chevron-right" size={28} color="#517A46" />
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F3F3F3' },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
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
    textAlign: 'center',
  },
  content: {
    padding: 20,
  },
  createButton: {
    borderWidth: 2,
    borderColor: '#517A46',
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
  },
  createButtonText: {
    textAlign: 'center',
    color: '#517A46',
    fontWeight: '700',
  },
  tabs: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    padding: 12,
    backgroundColor: '#CAEDC0',
    borderRadius: 12,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#517A46',
  },
  tabText: {
    color: '#517A46',
    fontWeight: '700',
  },
  tabTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#CAEDC0',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardInfo: {
    flex: 1,
    paddingRight: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#517A46',
  },
  categoryText: {
    color: '#5E738B',
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
  },
  cardSubtitle: {
    color: '#5E738B',
    marginTop: 4,
    fontWeight: '500',
  },
  closedText: {
    color: '#C96A4A',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 30,
    color: '#517A46',
  },
});