import { AssessmentsRepository } from '../repositories/AssessmentsRepository';

export type CreateAssessmentData = {
  assessmentName: string;
  category: string;
  courseCode: string;
  courseName: string;
  teacherEmail: string;
  visibility: boolean;
  startAt: string;
  endAt: string;
  status: boolean;
};

export class CreateAssessmentUseCase {
  constructor(private repository: AssessmentsRepository) {}

  execute(accessToken: string, data: CreateAssessmentData) {
    return this.repository.createAssessment(accessToken, data);
  }
}