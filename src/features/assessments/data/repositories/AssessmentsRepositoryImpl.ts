import { Assessment } from '../../domain/entities/Assessment';
import {
  AssessmentsRepository,
  CreateAssessmentData,
} from '../../domain/repositories/AssessmentsRepository';
import { AssessmentsRemoteDataSource } from '../datasources/AssessmentsRemoteDataSource';

export class AssessmentsRepositoryImpl implements AssessmentsRepository {
  constructor(private remote: AssessmentsRemoteDataSource) {}

  async createAssessment(
    accessToken: string,
    data: CreateAssessmentData,
  ): Promise<void> {
    const response = await this.remote.createAssessment(accessToken, data);

    const inserted = Array.isArray(response?.inserted) ? response.inserted : [];
    const skipped = Array.isArray(response?.skipped) ? response.skipped : [];

    if (inserted.length === 0 && skipped.length > 0) {
      throw new Error(`ROBLE omitió la inserción: ${JSON.stringify(skipped)}`);
    }

    if (inserted.length === 0) {
      throw new Error('ROBLE no devolvió registros insertados');
    }
  }

  async getTeacherAssessments(
    accessToken: string,
    teacherEmail: string,
  ): Promise<Assessment[]> {
    const data = await this.remote.getTeacherAssessments(
      accessToken,
      teacherEmail,
    );

    const list = Array.isArray(data) ? data : [];

    return list.map((item: any) => ({
      id: item._id?.toString() ?? '',
      assessmentName: item.AssessmentName?.toString() ?? 'Evaluación',
      category: item.Categoria?.toString() ?? '',
      courseCode: item.CourseCode?.toString() ?? '',
      courseName: item.CourseName?.toString() ?? '',
      teacherEmail: item.TeacherEmail?.toString() ?? '',
      visibility: item.Visibility === true,
      startAt: item.StartAt?.toString() ?? '',
      endAt: item.EndAt?.toString() ?? '',
      status: item.Status === true,
    }));
  }

  async submitAssessmentResponses(
    accessToken: string,
    records: Record<string, any>[],
  ): Promise<void> {
    const response = await this.remote.submitAssessmentResponses(
      accessToken,
      records,
    );

    const inserted = Array.isArray(response?.inserted) ? response.inserted : [];
    const skipped = Array.isArray(response?.skipped) ? response.skipped : [];

    if (inserted.length === 0 && skipped.length > 0) {
      throw new Error(`ROBLE omitió respuestas: ${JSON.stringify(skipped)}`);
    }

    if (inserted.length === 0) {
      throw new Error('ROBLE no devolvió respuestas insertadas');
    }
  }

  async hasStudentSubmittedAssessment(
    accessToken: string,
    assessmentId: string,
    evaluatorEmail: string,
  ): Promise<boolean> {
    return this.remote.hasStudentSubmittedAssessment(
      accessToken,
      assessmentId,
      evaluatorEmail,
    );
  }

  async getAssessmentResponses(
    accessToken: string,
    assessmentId: string,
  ): Promise<any[]> {
    const data = await this.remote.getAssessmentResponses(
      accessToken,
      assessmentId,
    );

    const list = Array.isArray(data) ? data : [];
    const grouped: Record<string, any> = {};

    list.forEach((item: any) => {
      const email = item.EvaluatedEmail?.toString() ?? '';
      if (!email) return;

      if (!grouped[email]) {
        grouped[email] = {
          email,
          name: item.EvaluatedName?.toString() ?? 'Sin nombre',
          assessmentId: item.AssessmentId?.toString() ?? assessmentId,
          assessmentName: item.AssessmentName?.toString() ?? '',
          groupCode: item.GroupCode?.toString() ?? '',
          courseCode: item.CourseCode?.toString() ?? '',
          scores: [],
        };
      }

      grouped[email].scores.push({
        p: Number(item.p_score ?? 0),
        c: Number(item.c_score ?? 0),
        cm: Number(item.cm_score ?? 0),
        a: Number(item.a_score ?? 0),
      });
    });

    return Object.values(grouped).map((student: any) => {
      const total = student.scores.length || 1;

      const pAvg =
        student.scores.reduce((acc: number, s: any) => acc + Number(s.p ?? 0), 0) /
        total;

      const cAvg =
        student.scores.reduce((acc: number, s: any) => acc + Number(s.c ?? 0), 0) /
        total;

      const cmAvg =
        student.scores.reduce(
          (acc: number, s: any) => acc + Number(s.cm ?? 0),
          0,
        ) / total;

      const aAvg =
        student.scores.reduce((acc: number, s: any) => acc + Number(s.a ?? 0), 0) /
        total;

      const average = (pAvg + cAvg + cmAvg + aAvg) / 4;

      return {
        email: student.email,
        name: student.name,
        assessmentId: student.assessmentId,
        assessmentName: student.assessmentName,
        groupCode: student.groupCode,
        courseCode: student.courseCode,
        pAvg: Number(pAvg.toFixed(2)),
        cAvg: Number(cAvg.toFixed(2)),
        cmAvg: Number(cmAvg.toFixed(2)),
        aAvg: Number(aAvg.toFixed(2)),
        average: Number(average.toFixed(2)),
      };
    });
  }

  async publishAssessmentResults(
    accessToken: string,
    records: any[],
  ): Promise<void> {
    const response = await this.remote.publishAssessmentResults(
      accessToken,
      records,
    );

    const inserted = Array.isArray(response?.inserted) ? response.inserted : [];
    const skipped = Array.isArray(response?.skipped) ? response.skipped : [];

    if (inserted.length === 0 && skipped.length > 0) {
      throw new Error(`ROBLE omitió resultados: ${JSON.stringify(skipped)}`);
    }

    if (inserted.length === 0) {
      throw new Error('No se publicaron resultados');
    }
  }
}