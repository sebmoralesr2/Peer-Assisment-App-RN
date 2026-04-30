import { HomeRepository } from '../repositories/HomeRepository';

export class GetStudentPublishedResultsUseCase {
  constructor(private repository: HomeRepository) {}

  execute(studentEmail: string, token: string) {
    return this.repository.getStudentPublishedResults(studentEmail, token);
  }
}