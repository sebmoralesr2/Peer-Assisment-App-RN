import { ROBLE_DB_URL } from '../../../../core/constants/env';
import { authorizedGet, authorizedPost } from '../../../../core/network/authenticatedClient';

export class AssessmentsRemoteDataSource {
  async getTeacherAssessments(accessToken: string, teacherEmail: string) {
    const response = await authorizedGet(`${ROBLE_DB_URL}/read`, accessToken, {
      tableName: 'Assessments',
      TeacherEmail: teacherEmail,
    });

    return response.data;
  }

  async createAssessment(
    accessToken: string,
    data: {
      assessmentName: string;
      courseCode: string;
      courseName: string;
      teacherEmail: string;
      visibility: boolean;
      startAt: string;
      endAt: string;
      status: boolean;
    },
  ) {
    const parsedCourseCode = Number.isNaN(Number(data.courseCode))
      ? data.courseCode
      : Number(data.courseCode);

    const response = await authorizedPost(`${ROBLE_DB_URL}/insert`, accessToken, {
      tableName: 'Assessments',
      records: [
        {
          AssessmentName: data.assessmentName,
          CourseCode: parsedCourseCode,
          CourseName: data.courseName,
          TeacherEmail: data.teacherEmail,
          Visibility: data.visibility,
          StartAt: data.startAt,
          EndAt: data.endAt,
          Status: data.status,
          CreatedAt: new Date().toISOString(),
        },
      ],
    });

    return response.data;
  }
}