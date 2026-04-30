import { GroupsRepository } from '../repositories/GroupsRepository';

export class GetGroupsByCourseUseCase {
  constructor(private repository: GroupsRepository) {}

  execute(accessToken: string, courseCode: string) {
    return this.repository.getGroupsByCourse(accessToken, courseCode);
  }
}