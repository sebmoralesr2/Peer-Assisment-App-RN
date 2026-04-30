import { Assessment } from '../entities/Assessment';

export type CreateAssessmentData = {
  assessmentName: string;
  courseCode: string;
  courseName: string;
  teacherEmail: string;
  visibility: boolean;
  startAt: string;
  endAt: string;
  status: boolean;
};

export interface AssessmentsRepository {
  getTeacherAssessments(
    accessToken: string,
    teacherEmail: string,
  ): Promise<Assessment[]>;

  createAssessment(
    accessToken: string,
    data: CreateAssessmentData,
  ): Promise<void>;
}