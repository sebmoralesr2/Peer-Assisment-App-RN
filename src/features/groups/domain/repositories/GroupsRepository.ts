import { Group } from '../entities/Group';
import { GroupMember } from '../entities/GroupMember';

export interface GroupsRepository {
  getGroupsByCourse(accessToken: string, courseCode: string): Promise<Group[]>;

  getStudentsByGroup(
    accessToken: string,
    groupCode: string,
  ): Promise<GroupMember[]>;
}