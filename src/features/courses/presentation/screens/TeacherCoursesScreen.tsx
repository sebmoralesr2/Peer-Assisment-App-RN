import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../../../app/navigation/AppNavigator';
import { useAuthStore } from '../../../auth/presentation/store/authStore';
import { Course } from '../../domain/entities/Course';
import { CoursesRemoteDataSource } from '../../data/datasources/CoursesRemoteDataSource';
import { CoursesRepositoryImpl } from '../../data/repositories/CoursesRepositoryImpl';
import { GetTeacherCoursesUseCase } from '../../domain/usecases/GetTeacherCoursesUseCase';

type Props = NativeStackScreenProps<RootStackParamList, 'TeacherCourses'>;

export default function TeacherCoursesScreen({ navigation }: Props) {
  const user = useAuthStore((state) => state.user);

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const getTeacherCoursesUseCase = useMemo(() => {
    const datasource = new CoursesRemoteDataSource();
    const repository = new CoursesRepositoryImpl(datasource);
    return new GetTeacherCoursesUseCase(repository);
  }, []);

  const loadCourses = useCallback(async () => {
    try {
      setErrorMessage('');

      if (!user?.token || !user?.email) {
        setCourses([]);
        return;
      }

      const data = await getTeacherCoursesUseCase.execute(
        user.token,
        user.email,
      );

      setCourses(data);
    } catch (error: any) {
      setErrorMessage(error?.message ?? 'Error cargando cursos');
    } finally {
      setLoading(false);
    }
  }, [user?.token, user?.email, getTeacherCoursesUseCase]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const renderCourse = ({ item }: { item: Course }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.courseCard}
      onPress={() => {
        navigation.navigate('TeacherCourseGroups', {
          courseCode: item.courseCode,
          courseName: item.courseName,
        });
      }}
    >
      <View style={styles.courseInfo}>
        <Text style={styles.courseName}>{item.courseName}</Text>
        <Text style={styles.courseCode}>Código: {item.courseCode}</Text>
      </View>
  
      <Icon name="arrow-right" size={38} color="#517A46" />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#517A46" size="large" />
      </View>
    );
  }

  if (errorMessage) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{errorMessage}</Text>
      </View>
    );
  }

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

          <Text style={styles.headerTitle}>Mi cursos</Text>
        </SafeAreaView>
      </View>

      <View style={styles.body}>
        {courses.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              No tienes cursos registrados todavía
            </Text>
          </View>
        ) : (
          <FlatList
            data={courses}
            keyExtractor={(item) => item.id}
            renderItem={renderCourse}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F3F3F3',
  },
  center: {
    flex: 1,
    backgroundColor: '#F3F3F3',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    fontSize: 15,
  },
  header: {
    width: '100%',
    backgroundColor: '#517A46',
  },
  safeHeader: {
    height: 210,
    backgroundColor: '#517A46',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 55,
    left: 16,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '700',
  },
  body: {
    flex: 1,
    paddingTop: 30,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 30,
  },
  courseCard: {
    marginBottom: 26,
    paddingHorizontal: 26,
    paddingVertical: 24,
    backgroundColor: '#CAEDC0',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  courseInfo: {
    flex: 1,
  },
  courseName: {
    color: '#517A46',
    fontSize: 20,
    fontWeight: '700',
  },
  courseCode: {
    color: '#5E738B',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  emptyText: {
    color: '#517A46',
    fontSize: 17,
    fontWeight: '500',
    textAlign: 'center',
  },
});