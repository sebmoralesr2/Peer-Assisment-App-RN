import { Course } from '../../domain/entities/Course';
import { CoursesRepository } from '../../domain/repositories/CoursesRepository';
import { CoursesRemoteDataSource } from '../datasources/CoursesRemoteDataSource';

export class CoursesRepositoryImpl implements CoursesRepository {
  constructor(private remote: CoursesRemoteDataSource) {}

  async getTeacherCourses(
    accessToken: string,
    teacherEmail: string,
  ): Promise<Course[]> {
    const data = await this.remote.getTeacherCourses(accessToken, teacherEmail);
    const list = Array.isArray(data) ? data : [];

    const unique = new Map<string, Course>();

    for (const item of list) {
      const courseCode = item.CourseCode?.toString() ?? '';
      if (!courseCode) continue;

      if (!unique.has(courseCode)) {
        unique.set(courseCode, {
          id: item._id?.toString() ?? courseCode,
          courseCode,
          courseName: item.CourseName?.toString() ?? `Curso ${courseCode}`,
          teacherEmail: item.TeacherEmail?.toString() ?? teacherEmail,
          createdAt: item.CreatedAt?.toString() ?? '',
        });
      }
    }

    return Array.from(unique.values());
  }
}