import { Assessment } from '../entities/Assessment';

export type CreateAssessmentData = {
  assessmentName: string;
  category: string;
  courseCode: string;
  courseName: string;
  teacherEmail: string;
  visibility: boolean;
  startAt: string;
  endAt: string;
  status: boolean;
};

export interface AssessmentsRepository {
  createAssessment(
    accessToken: string,
    data: CreateAssessmentData,
  ): Promise<void>;

  getTeacherAssessments(
    accessToken: string,
    teacherEmail: string,
  ): Promise<Assessment[]>;

  submitAssessmentResponses(
    accessToken: string,
    records: Record<string, any>[],
  ): Promise<void>;

  hasStudentSubmittedAssessment(
    accessToken: string,
    assessmentId: string,
    evaluatorEmail: string,
  ): Promise<boolean>;

  getAssessmentResponses(
    accessToken: string,
    assessmentId: string,
  ): Promise<any[]>;
  
  publishAssessmentResults(
    accessToken: string,
    records: any[],
  ): Promise<void>;
}