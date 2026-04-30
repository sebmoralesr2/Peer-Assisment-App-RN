import { Course } from '../entities/Course';

export interface CoursesRepository {
  getTeacherCourses(
    accessToken: string,
    teacherEmail: string,
  ): Promise<Course[]>;
}