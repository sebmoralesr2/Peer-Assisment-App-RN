import { ROBLE_DB_URL } from '../../../../core/constants/env';
import { authorizedGet, authorizedPost } from '../../../../core/network/authenticatedClient';

export class HomeRemoteDataSource {
  async readGroupMembersByStudentEmail(studentEmail: string, token: string) {
    const response = await authorizedGet(
      `${ROBLE_DB_URL}/read`,
      token,
      {
        tableName: 'GroupMembers',
        StudentEmail: studentEmail,
      },
    );

    return response.data;
  }

  async readGroupMembersByGroupCode(groupCode: string, token: string) {
    const response = await authorizedGet(
      `${ROBLE_DB_URL}/read`,
      token,
      {
        tableName: 'GroupMembers',
        GroupCode: groupCode,
      },
    );

    return response.data;
  }

  async readAssessmentsByCourseCode(courseCode: string, token: string) {
    const response = await authorizedGet(
      `${ROBLE_DB_URL}/read`,
      token,
      {
        tableName: 'Assessments',
        CourseCode: courseCode,
        Status: true,
      },
    );

    return response.data;
  }

  async readPublishedResultsByStudentEmail(studentEmail: string, token: string) {
    const response = await authorizedGet(
      `${ROBLE_DB_URL}/read`,
      token,
      {
        tableName: 'AssessmentResults',
        StudentEmail: studentEmail,
        Published: true,
      },
    );

    return response.data;
  }

  async insertCourse(courseRecord: Record<string, any>, token: string) {
    const response = await authorizedPost(
      `${ROBLE_DB_URL}/insert`,
      token,
      {
        tableName: 'Courses',
        records: [courseRecord],
      },
    );

    return response.data;
  }

  async insertGroup(groupRecord: Record<string, any>, token: string) {
    const response = await authorizedPost(
      `${ROBLE_DB_URL}/insert`,
      token,
      {
        tableName: 'Groups',
        records: [groupRecord],
      },
    );

    return response.data;
  }

  async insertCourseStudent(courseStudentRecord: Record<string, any>, token: string) {
    const response = await authorizedPost(
      `${ROBLE_DB_URL}/insert`,
      token,
      {
        tableName: 'CourseStudents',
        records: [courseStudentRecord],
      },
    );

    return response.data;
  }

  async insertGroupMember(groupMemberRecord: Record<string, any>, token: string) {
    const response = await authorizedPost(
      `${ROBLE_DB_URL}/insert`,
      token,
      {
        tableName: 'GroupMembers',
        records: [groupMemberRecord],
      },
    );

    return response.data;
  }
}