import { HomeRepository } from '../repositories/HomeRepository';

export class GetStudentActiveAssessmentsUseCase {
  constructor(private repository: HomeRepository) {}

  execute(studentEmail: string, token: string) {
    return this.repository.getStudentActiveAssessments(studentEmail, token);
  }
}