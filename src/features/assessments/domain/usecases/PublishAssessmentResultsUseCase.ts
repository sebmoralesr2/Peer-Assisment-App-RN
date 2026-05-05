import { AssessmentsRepository } from '../repositories/AssessmentsRepository';

export class PublishAssessmentResultsUseCase {
  constructor(private repository: AssessmentsRepository) {}

  execute(accessToken: string, records: Record<string, any>[]) {
    return this.repository.publishAssessmentResults(accessToken, records);
  }
}