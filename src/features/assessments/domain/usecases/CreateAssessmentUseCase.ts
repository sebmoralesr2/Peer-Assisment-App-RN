import { AssessmentsRepository } from '../repositories/AssessmentsRepository';

export class CreateAssessmentUseCase {
  constructor(private repository: AssessmentsRepository) {}

  execute(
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
    return this.repository.createAssessment(accessToken, data);
  }
}