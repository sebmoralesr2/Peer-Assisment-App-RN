import { HomeRepository } from '../../domain/repositories/HomeRepository';
import { HomeRemoteDataSource } from '../datasources/HomeRemoteDataSource';

export class HomeRepositoryImpl implements HomeRepository {
  constructor(private remote: HomeRemoteDataSource) {}

  private safeList(data: any): any[] {
    return Array.isArray(data) ? data : [];
  }

  async getStudentGroupsWithPeers(
    studentEmail: string,
    token: string,
  ): Promise<Record<string, any>[]> {
    const myMemberships = this.safeList(
      await this.remote.readGroupMembersByStudentEmail(studentEmail, token),
    );
  
    if (myMemberships.length === 0) {
      return [];
    }
  
    const groupedByCode = new Map<string, Record<string, any>>();
  
    for (const membership of myMemberships) {
      const groupCode = membership?.GroupCode?.toString?.().trim() ?? '';
      const groupName = membership?.GroupName?.toString?.().trim() ?? '';
      const courseCode = membership?.CourseCode?.toString?.().trim() ?? '';
      const teacherEmail = membership?.TeacherEmail?.toString?.().trim() ?? '';
  
      if (!groupCode) continue;
  
      if (!groupedByCode.has(groupCode)) {
        groupedByCode.set(groupCode, {
          CourseCode: courseCode,
          GroupCode: groupCode,
          GroupName: groupName,
          TeacherEmail: teacherEmail,
          PeerCount: 0,
          Peers: [],
        });
      }
    }
  
    const result: Record<string, any>[] = [];
  
    for (const [, group] of groupedByCode) {
      const allMembers = this.safeList(
        await this.remote.readGroupMembersByGroupCode(group.GroupCode, token),
      );
  
      const uniquePeersMap = new Map<string, Record<string, any>>();
  
      for (const member of allMembers) {
        const email = member?.StudentEmail?.toString?.().trim().toLowerCase() ?? '';
  
        if (!email) continue;
        if (email === studentEmail.trim().toLowerCase()) continue;
  
        if (!uniquePeersMap.has(email)) {
          uniquePeersMap.set(email, { ...member });
        }
      }
  
      const uniquePeers = Array.from(uniquePeersMap.values());
  
      result.push({
        ...group,
        PeerCount: uniquePeers.length,
        Peers: uniquePeers,
      });
    }
    
    result.sort((a, b) =>
      String(a.GroupName ?? '').localeCompare(String(b.GroupName ?? '')),
    );

    return result;
  }

  async getStudentActiveAssessments(
    studentEmail: string,
    token: string,
  ): Promise<Record<string, any>[]> {
    const groups = await this.getStudentGroupsWithPeers(studentEmail, token);

    if (groups.length === 0) {
      return [];
    }

    const assessments: Record<string, any>[] = [];

    for (const group of groups) {
      const courseCode = group?.CourseCode?.toString?.() ?? '';
      if (!courseCode) continue;

      const data = this.safeList(
        await this.remote.readAssessmentsByCourseCode(courseCode, token),
      );

      for (const assessment of data) {
        const now = new Date();
        const start = assessment?.StartAt ? new Date(assessment.StartAt) : null;
        const end = assessment?.EndAt ? new Date(assessment.EndAt) : null;

        if (!start || !end) continue;

        if (now > start && now < end) {
          assessments.push(assessment);
        }
      }
    }

    return assessments;
  }

  async getStudentPublishedResults(
    studentEmail: string,
    token: string,
  ): Promise<Record<string, any>[]> {
    const data = this.safeList(
      await this.remote.readPublishedResultsByStudentEmail(studentEmail, token),
    );

    return data.map((item) => ({ ...item }));
  }

  async uploadCsvAndCreateGroups(
    csvText: string,
    teacherEmail: string,
    token: string,
  ): Promise<void> {
    const lines = csvText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (lines.length <= 1) {
      throw new Error('El CSV está vacío o no tiene filas válidas');
    }

    const dataRows = lines.slice(1);

    const createdCourses = new Set<string>();
    const createdGroups = new Set<string>();
    const createdCourseStudents = new Set<string>();
    const createdGroupMembers = new Set<string>();

    for (const row of dataRows) {
      const cols = row.split(',').map((value) => value.trim());

      if (cols.length < 8) continue;

      const groupName = cols[1];
      const groupCode = cols[2];
      const firstName = cols[5];
      const lastName = cols[6];
      const studentEmail = cols[7];

      const parts = groupCode.split('_');
      const courseCode = parts.length >= 3 ? parts[2].trim() : '';

      if (!courseCode || !groupName || !groupCode || !studentEmail) {
        continue;
      }

      const studentName = `${firstName} ${lastName}`.trim();
      const courseName = `Curso ${courseCode}`;
      const now = new Date().toISOString();

      if (!createdCourses.has(courseCode)) {
        await this.remote.insertCourse(
          {
            CourseCode: courseCode,
            CourseName: courseName,
            TeacherEmail: teacherEmail,
            CreatedAt: now,
          },
          token,
        );

        createdCourses.add(courseCode);
      }

      if (!createdGroups.has(groupCode)) {
        await this.remote.insertGroup(
          {
            CourseCode: courseCode,
            GroupName: groupName,
            GroupCode: groupCode,
            TeacherEmail: teacherEmail,
            CreatedAt: now,
          },
          token,
        );

        createdGroups.add(groupCode);
      }

      const courseStudentKey = `${courseCode}|${studentEmail}`;
      if (!createdCourseStudents.has(courseStudentKey)) {
        await this.remote.insertCourseStudent(
          {
            CourseCode: courseCode,
            StudentEmail: studentEmail,
            StudentName: studentName,
            TeacherEmail: teacherEmail,
            CreatedAt: now,
          },
          token,
        );

        createdCourseStudents.add(courseStudentKey);
      }

      const groupMemberKey = `${groupCode}|${studentEmail}`;
      if (!createdGroupMembers.has(groupMemberKey)) {
        await this.remote.insertGroupMember(
          {
            CourseCode: courseCode,
            GroupCode: groupCode,
            GroupName: groupName,
            StudentEmail: studentEmail,
            StudentName: studentName,
            TeacherEmail: teacherEmail,
            CreatedAt: now,
          },
          token,
        );

        createdGroupMembers.add(groupMemberKey);
      }
    }
  }
}