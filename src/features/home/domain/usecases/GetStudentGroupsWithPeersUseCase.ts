import { HomeRepository } from '../repositories/HomeRepository';

export class GetStudentGroupsWithPeersUseCase {
  constructor(private repository: HomeRepository) {}

  execute(studentEmail: string, token: string) {
    return this.repository.getStudentGroupsWithPeers(studentEmail, token);
  }
}