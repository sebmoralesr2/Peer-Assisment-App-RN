import { ROBLE_DB_URL } from '../../../../core/constants/env';
import { authorizedGet } from '../../../../core/network/authenticatedClient';

export class CoursesRemoteDataSource {
  async getTeacherCourses(accessToken: string, teacherEmail: string) {
    const response = await authorizedGet(`${ROBLE_DB_URL}/read`, accessToken, {
      tableName: 'Courses',
      TeacherEmail: teacherEmail,
    });

    return response.data;
  }
}