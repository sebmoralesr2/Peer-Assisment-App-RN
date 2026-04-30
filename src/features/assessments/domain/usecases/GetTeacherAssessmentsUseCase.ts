import { AssessmentsRepository } from '../repositories/AssessmentsRepository';

export class GetTeacherAssessmentsUseCase {
  constructor(private repository: AssessmentsRepository) {}

  execute(accessToken: string, teacherEmail: string) {
    return this.repository.getTeacherAssessments(accessToken, teacherEmail);
  }
}