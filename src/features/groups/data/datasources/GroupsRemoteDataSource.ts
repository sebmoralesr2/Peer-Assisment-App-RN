import { ROBLE_DB_URL } from '../../../../core/constants/env';
import { authorizedGet } from '../../../../core/network/authenticatedClient';

export class GroupsRemoteDataSource {
  async getGroupsByCourse(accessToken: string, courseCode: string) {
    const response = await authorizedGet(`${ROBLE_DB_URL}/read`, accessToken, {
      tableName: 'Groups',
      CourseCode: Number.isNaN(Number(courseCode)) ? courseCode : Number(courseCode),
    });

    return response.data;
  }

  async getStudentsByGroup(accessToken: string, groupCode: string) {
    const response = await authorizedGet(`${ROBLE_DB_URL}/read`, accessToken, {
      tableName: 'GroupMembers',
      GroupCode: groupCode,
    });

    return response.data;
  }
}