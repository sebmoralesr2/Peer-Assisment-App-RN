import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from '../../features/auth/presentation/screens/LoginScreen';
import RegisterScreen from '../../features/auth/presentation/screens/RegisterScreen';
import VerifyEmailScreen from '../../features/auth/presentation/screens/VerifyEmailScreen';

import StudentHomeScreen from '../../features/home/presentation/screens/StudentHomeScreen';
import TeacherHomeScreen from '../../features/home/presentation/screens/TeacherHomeScreen';
import UploadCsvScreen from '../../features/home/presentation/screens/UploadCsvScreen';

import TeacherCoursesScreen from '../../features/courses/presentation/screens/TeacherCoursesScreen';
import TeacherCourseGroupsScreen from '../../features/groups/presentation/screens/TeacherCourseGroupsScreen';
import TeacherGroupMembersScreen from '../../features/groups/presentation/screens/TeacherGroupMembersScreen';
import TeacherAssessmentResultsScreen from '../../features/assessments/presentation/screens/TeacherAssessmentResultsScreen';

import CreateAssessmentScreen from '../../features/assessments/presentation/screens/CreateAssessmentScreen';
import StudentAssessmentScreen from '../../features/assessments/presentation/screens/StudentAssessmentScreen';

import { useAuthStore } from '../../features/auth/presentation/store/authStore';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  VerifyEmail: {
    email: string;
    password: string;
    name: string;
    role: 'student' | 'teacher';
  };

  Home: undefined;

  UploadCsv: undefined;

  TeacherCourses: undefined;

  TeacherCourseGroups: {
    courseCode: string;
    courseName: string;
  };

  TeacherGroupMembers: {
    groupCode: string;
    groupName: string;
  };

  CreateAssessment: {
    courseCode: string;
    courseName: string;
  };

  StudentAssessment: {
    assessmentId: string;
    assessmentName: string;
    courseCode: string;
    groupCode: string;
    peers: Record<string, any>[];
  };
  TeacherAssessmentResults: {
    assessmentId: string;
    assessmentName: string;
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const user = useAuthStore((state) => state.user);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          user.role === 'teacher' ? (
            <>
              <Stack.Screen name="Home" component={TeacherHomeScreen} />
              <Stack.Screen name="UploadCsv" component={UploadCsvScreen} />
              <Stack.Screen
                name="TeacherCourses"
                component={TeacherCoursesScreen}
              />
              <Stack.Screen
                name="TeacherCourseGroups"
                component={TeacherCourseGroupsScreen}
              />
              <Stack.Screen
                name="TeacherGroupMembers"
                component={TeacherGroupMembersScreen}
              />
              <Stack.Screen
                name="CreateAssessment"
                component={CreateAssessmentScreen}
              />
              <Stack.Screen
                name="TeacherAssessmentResults"
                component={TeacherAssessmentResultsScreen}
              />
            </>
          ) : (
            <>
              <Stack.Screen name="Home" component={StudentHomeScreen} />
              <Stack.Screen
                name="StudentAssessment"
                component={StudentAssessmentScreen}
              />
            </>
          )
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}