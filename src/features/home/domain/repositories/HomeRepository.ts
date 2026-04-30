export interface HomeRepository {
    getStudentGroupsWithPeers(
      studentEmail: string,
      token: string,
    ): Promise<Record<string, any>[]>;
  
    getStudentActiveAssessments(
      studentEmail: string,
      token: string,
    ): Promise<Record<string, any>[]>;
  
    getStudentPublishedResults(
      studentEmail: string,
      token: string,
    ): Promise<Record<string, any>[]>;
  
    uploadCsvAndCreateGroups(
      csvText: string,
      teacherEmail: string,
      token: string,
    ): Promise<void>;
  }