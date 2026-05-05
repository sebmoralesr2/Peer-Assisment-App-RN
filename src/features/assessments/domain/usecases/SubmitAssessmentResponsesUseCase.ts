import { AssessmentsRepository } from '../repositories/AssessmentsRepository';

export class SubmitAssessmentResponsesUseCase {
  constructor(private repository: AssessmentsRepository) {}

  async execute(
    accessToken: string,
    records: Record<string, any>[],
  ): Promise<void> {
    return this.repository.submitAssessmentResponses(accessToken, records);
  }
}