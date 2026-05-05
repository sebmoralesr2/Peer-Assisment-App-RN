import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../../../app/navigation/AppNavigator';
import { useAuthStore } from '../../../auth/presentation/store/authStore';
import { HomeRemoteDataSource } from '../../data/datasources/HomeRemoteDataSource';
import { HomeRepositoryImpl } from '../../data/repositories/HomeRepositoryImpl';
import { GetStudentGroupsWithPeersUseCase } from '../../domain/usecases/GetStudentGroupsWithPeersUseCase';
import { GetStudentActiveAssessmentsUseCase } from '../../domain/usecases/GetStudentActiveAssessmentsUseCase';
import { GetStudentPublishedResultsUseCase } from '../../domain/usecases/GetStudentPublishedResultsUseCase';
import SectionTag from '../components/SectionTag';
import StudentEvaluationCard from '../components/StudentEvaluationCard';
import PublishedResultCard from '../components/PublishedResultCard';
import ExpandableGroupCard from '../components/ExpandableGroupCard';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function StudentHomeScreen({ navigation }: Props) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [groups, setGroups] = useState<Record<string, any>[]>([]);
  const [assessments, setAssessments] = useState<Record<string, any>[]>([]);
  const [results, setResults] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState(true);

  const repository = useMemo(() => {
    const datasource = new HomeRemoteDataSource();
    return new HomeRepositoryImpl(datasource);
  }, []);

  const getGroupsUseCase = useMemo(
    () => new GetStudentGroupsWithPeersUseCase(repository),
    [repository],
  );

  const getAssessmentsUseCase = useMemo(
    () => new GetStudentActiveAssessmentsUseCase(repository),
    [repository],
  );

  const getResultsUseCase = useMemo(
    () => new GetStudentPublishedResultsUseCase(repository),
    [repository],
  );

  useEffect(() => {
    const loadData = async () => {
      try {
        if (!user?.email || !user?.token) {
          setLoading(false);
          return;
        }

        const [groupsData, assessmentsData, resultsData] = await Promise.all([
          getGroupsUseCase.execute(user.email, user.token),
          getAssessmentsUseCase.execute(user.email, user.token),
          getResultsUseCase.execute(user.email, user.token),
        ]);
        
        console.log('GROUPS DATA:', JSON.stringify(groupsData, null, 2));
        
        setGroups(groupsData);
        setAssessments(assessmentsData);
        setResults(resultsData);
      } catch (error) {
        console.log('Error loading student home:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [
    user?.email,
    user?.token,
    getGroupsUseCase,
    getAssessmentsUseCase,
    getResultsUseCase,
  ]);

  const handleLogout = async () => {
    await logout();
  };

  const userName = user?.name ?? 'Estudiante';

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#517A46" size="large" />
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
      >
        <SectionTag text="Evaluaciones activas" />
        <View style={styles.sectionSpace} />

        {assessments.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              No tienes evaluaciones activas en este momento
            </Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {assessments.map((assessment, index) => {
              const title =
                assessment?.AssessmentName?.toString() ?? 'Sin nombre';

              const courseName =
                assessment?.CourseName?.toString() ?? 'Sin curso';

              const category =
              assessment?.Categoria?.toString() ?? 'Sin categoría';

              const endAtRaw = assessment?.EndAt?.toString() ?? '';
              const endAt = endAtRaw.includes('T')
                ? endAtRaw.split('T')[0]
                : endAtRaw;

              return (
                <StudentEvaluationCard
                  key={`${assessment?._id ?? title}-${index}`}
                  title={title}
                  subtitle={`${courseName} • ${category} • Hasta ${endAt}`}
                  onPress={() =>
                    navigation.navigate('StudentAssessment', {
                      assessmentId: assessment._id,
                      assessmentName: title,
                      courseCode: assessment.CourseCode?.toString() ?? '',
                      groupCode: assessment.GroupCode?.toString() ?? '',
                      peers:
                        groups.find(
                          (group) =>
                            group?.CourseCode?.toString() === assessment.CourseCode?.toString(),
                        )?.Peers ?? [],
                    })
                  }
                />
              );
            })}
          </ScrollView>
        )}

        <View style={styles.blockSpace} />

        <SectionTag text="Calificaciones Publicadas" />
        <View style={styles.sectionSpace} />

        {results.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              No tienes calificaciones publicadas todavía
            </Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {results.map((result, index) => (
              <PublishedResultCard

              key={`${result?._id ?? result?.AssessmentName ?? index}-${index}`}
            
              title={result?.AssessmentName?.toString() ?? 'Evaluación'}
            
              subtitle={`Curso ${result?.CourseCode?.toString() ?? 'Sin curso'}`}
            
              average={Number(result?.g_avg ?? 0)}
            
              isFinal={result?.Published === true}
            
              message={
            
                result?.Published === true
            
                  ? 'Resultado publicado por el profesor'
            
                  : 'Resultado provisional sujeto a cambios hasta que todos respondan.'
            
              }
            
            />
            ))}
          </ScrollView>
        )}

        <View style={styles.blockSpace} />

        <SectionTag text="Mis Grupos" />
        <View style={styles.sectionSpace} />

        {groups.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              No perteneces a ningún grupo todavía
            </Text>
          </View>
        ) : (
          groups.map((group, index) => (
            <ExpandableGroupCard
              key={`${group?.GroupCode ?? index}-${index}`}
              title={group?.GroupName?.toString() ?? 'Sin nombre'}
              subtitle={`Código: ${group?.GroupCode?.toString() ?? 'Sin código'} • ${group?.PeerCount ?? 0} compañeros`}
              peers={Array.isArray(group?.Peers) ? group.Peers : []}
            />
          ))
        )}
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
    backgroundColor: '#517A46',
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 24,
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
});