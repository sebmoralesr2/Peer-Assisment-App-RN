import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootStackParamList } from '../../../../app/navigation/AppNavigator';
import { useAuthStore } from '../../../auth/presentation/store/authStore';
import { GroupMember } from '../../domain/entities/GroupMember';
import { GroupsRemoteDataSource } from '../../data/datasources/GroupsRemoteDataSource';
import { GroupsRepositoryImpl } from '../../data/repositories/GroupsRepositoryImpl';
import { GetStudentsByGroupUseCase } from '../../domain/usecases/GetStudentsByGroupUseCase';

type Props = NativeStackScreenProps<RootStackParamList, 'TeacherGroupMembers'>;

export default function TeacherGroupMembersScreen({ route, navigation }: Props) {
  const { groupCode, groupName } = route.params;
  const user = useAuthStore((state) => state.user);

  const [students, setStudents] = useState<GroupMember[]>([]);
  const [loading, setLoading] = useState(true);

  const getStudentsUseCase = useMemo(() => {
    const datasource = new GroupsRemoteDataSource();
    const repository = new GroupsRepositoryImpl(datasource);
    return new GetStudentsByGroupUseCase(repository);
  }, []);

  useEffect(() => {
    const loadStudents = async () => {
      try {
        if (!user?.token) return;

        const data = await getStudentsUseCase.execute(user.token, groupCode);
        setStudents(data);
      } catch (error) {
        console.log('Error loading group students:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStudents();
  }, [user?.token, groupCode, getStudentsUseCase]);

  const renderStudent = ({ item }: { item: GroupMember }) => (
    <View style={styles.studentCard}>
      <View style={styles.avatar}>
        <Icon name="account" size={30} color="#517A46" />
      </View>

      <View style={styles.studentInfo}>
        <Text style={styles.studentName}>{item.studentName}</Text>
        <Text style={styles.studentEmail}>{item.studentEmail}</Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#517A46" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
          style={styles.backButton}
        >
          <Icon name="chevron-left" size={38} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={2}>
          {groupName}
        </Text>
      </View>

      {students.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No hay estudiantes en este grupo</Text>
        </View>
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => item.id}
          renderItem={renderStudent}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  },
  header: {
    minHeight: 200,
    backgroundColor: '#517A46',
    paddingTop: 54,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 54,
    left: 16,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '700',
    textAlign: 'center',
    paddingHorizontal: 44,
  },
  listContent: {
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 28,
  },
  studentCard: {
    marginBottom: 18,
    paddingHorizontal: 20,
    paddingVertical: 18,
    backgroundColor: '#CAEDC0',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FFFFFFDD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    color: '#517A46',
    fontSize: 20,
    fontWeight: '700',
  },
  studentEmail: {
    color: '#5E738B',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 8,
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