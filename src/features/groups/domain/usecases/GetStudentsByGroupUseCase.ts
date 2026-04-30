import { GroupsRepository } from '../repositories/GroupsRepository';

export class GetStudentsByGroupUseCase {
  constructor(private repository: GroupsRepository) {}

  execute(accessToken: string, groupCode: string) {
    return this.repository.getStudentsByGroup(accessToken, groupCode);
  }
}