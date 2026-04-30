import { Assessment } from '../../domain/entities/Assessment';
import { AssessmentsRepository } from '../../domain/repositories/AssessmentsRepository';
import { AssessmentsRemoteDataSource } from '../datasources/AssessmentsRemoteDataSource';
import { CreateAssessmentData } from '../../domain/repositories/AssessmentsRepository';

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
      courseCode: item.CourseCode?.toString() ?? '',
      courseName: item.CourseName?.toString() ?? '',
      teacherEmail: item.TeacherEmail?.toString() ?? '',
      visibility: item.Visibility === true,
      startAt: item.StartAt?.toString() ?? '',
      endAt: item.EndAt?.toString() ?? '',
      status: item.Status === true,
    }));
  }
}