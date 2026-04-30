import { Group } from '../../domain/entities/Group';
import { GroupMember } from '../../domain/entities/GroupMember';
import { GroupsRepository } from '../../domain/repositories/GroupsRepository';
import { GroupsRemoteDataSource } from '../datasources/GroupsRemoteDataSource';

export class GroupsRepositoryImpl implements GroupsRepository {
  constructor(private remote: GroupsRemoteDataSource) {}

  async getGroupsByCourse(
    accessToken: string,
    courseCode: string,
  ): Promise<Group[]> {
    const data = await this.remote.getGroupsByCourse(accessToken, courseCode);
    const list = Array.isArray(data) ? data : [];

    const unique = new Map<string, Group>();

    for (const item of list) {
      const groupCode = item.GroupCode?.toString() ?? '';
      if (!groupCode) continue;

      if (!unique.has(groupCode)) {
        unique.set(groupCode, {
          id: item._id?.toString() ?? groupCode,
          courseCode: item.CourseCode?.toString() ?? courseCode,
          groupCode,
          groupName: item.GroupName?.toString() ?? 'Sin nombre',
          teacherEmail: item.TeacherEmail?.toString() ?? '',
          createdAt: item.CreatedAt?.toString() ?? '',
        });
      }
    }

    return Array.from(unique.values());
  }

  async getStudentsByGroup(
    accessToken: string,
    groupCode: string,
  ): Promise<GroupMember[]> {
    const data = await this.remote.getStudentsByGroup(accessToken, groupCode);
    const list = Array.isArray(data) ? data : [];

    const unique = new Map<string, GroupMember>();

    for (const item of list) {
      const studentEmail = item.StudentEmail?.toString() ?? '';
      if (!studentEmail) continue;

      if (!unique.has(studentEmail)) {
        unique.set(studentEmail, {
          id: item._id?.toString() ?? studentEmail,
          courseCode: item.CourseCode?.toString() ?? '',
          groupCode: item.GroupCode?.toString() ?? groupCode,
          groupName: item.GroupName?.toString() ?? '',
          studentEmail,
          studentName: item.StudentName?.toString() ?? 'Sin nombre',
          teacherEmail: item.TeacherEmail?.toString() ?? '',
          createdAt: item.CreatedAt?.toString() ?? '',
        });
      }
    }

    return Array.from(unique.values());
  }
}