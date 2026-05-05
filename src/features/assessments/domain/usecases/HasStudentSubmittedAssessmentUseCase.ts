import { AssessmentsRepository } from '../repositories/AssessmentsRepository';

export class HasStudentSubmittedAssessmentUseCase {
  constructor(private repository: AssessmentsRepository) {}

  async execute(
    accessToken: string,
    assessmentId: string,
    evaluatorEmail: string,
  ): Promise<boolean> {
    return this.repository.hasStudentSubmittedAssessment(
      accessToken,
      assessmentId,
      evaluatorEmail,
    );
  }
}