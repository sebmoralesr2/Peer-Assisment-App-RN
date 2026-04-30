import { HomeRepository } from '../repositories/HomeRepository';

export class UploadCsvAndCreateGroupsUseCase {
  constructor(private repository: HomeRepository) {}

  execute(csvText: string, teacherEmail: string, token: string) {
    return this.repository.uploadCsvAndCreateGroups(csvText, teacherEmail, token);
  }
}