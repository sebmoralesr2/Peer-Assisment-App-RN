import { CoursesRepository } from '../repositories/CoursesRepository';

export class GetTeacherCoursesUseCase {
  constructor(private repository: CoursesRepository) {}

  execute(accessToken: string, teacherEmail: string) {
    return this.repository.getTeacherCourses(accessToken, teacherEmail);
  }
}