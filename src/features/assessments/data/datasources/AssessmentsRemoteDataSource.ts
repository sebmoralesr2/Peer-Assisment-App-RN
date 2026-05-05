import { ROBLE_DB_URL } from '../../../../core/constants/env';
import {
  authorizedGet,
  authorizedPost,
} from '../../../../core/network/authenticatedClient';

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
      category: string;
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
          Categoria: data.category,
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

  async submitAssessmentResponses(
    accessToken: string,
    records: Record<string, any>[],
  ) {
    const response = await authorizedPost(`${ROBLE_DB_URL}/insert`, accessToken, {
      tableName: 'AssessmentResponses',
      records,
    });

    return response.data;
  }

  async hasStudentSubmittedAssessment(
    accessToken: string,
    assessmentId: string,
    evaluatorEmail: string,
  ) {
    const response = await authorizedGet(`${ROBLE_DB_URL}/read`, accessToken, {
      tableName: 'AssessmentResponses',
      AssessmentId: assessmentId,
      EvaluatorEmail: evaluatorEmail,
    });

    const data = Array.isArray(response.data) ? response.data : [];
    return data.length > 0;
  }
  async getAssessmentResponses(
    accessToken: string,
    assessmentId: string,
  ) {
    const response = await authorizedGet(
      `${ROBLE_DB_URL}/read`,
      accessToken,
      {
        tableName: 'AssessmentResponses',
        AssessmentId: assessmentId,
      },
    );
  
    return response.data;
  }
  async publishAssessmentResults(accessToken: string, records: any[]) {
    const response = await authorizedPost(`${ROBLE_DB_URL}/insert`, accessToken, {
      tableName: 'AssessmentResults',
      records: records.map((r) => ({
        AssessmentId: r.assessmentId,
        AssessmentName: r.assessmentName,
        StudentEmail: r.email,
        GroupCode: r.groupCode,
        CourseCode: Number.isNaN(Number(r.courseCode))
          ? r.courseCode
          : Number(r.courseCode),
        p_avg: Number(r.pAvg ?? 0),
        c_avg: Number(r.cAvg ?? 0),
        cm_avg: Number(r.cmAvg ?? 0),
        a_avg: Number(r.aAvg ?? 0),
        g_avg: Number(r.average ?? 0),
        Published: true,
        CreatedAt: new Date().toISOString(),
      })),
    });
  
    return response.data;
  }
}