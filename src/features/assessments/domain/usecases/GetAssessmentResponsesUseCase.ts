import { AssessmentsRepository } from '../repositories/AssessmentsRepository';

export class GetAssessmentResponsesUseCase {
  constructor(private repository: AssessmentsRepository) {}

  execute(accessToken: string, assessmentId: string) {
    return this.repository.getAssessmentResponses(accessToken, assessmentId);
  }
}