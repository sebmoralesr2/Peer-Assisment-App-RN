import { AuthRepository } from '../repositories/AuthRepository';

export class VerifyEmailAndCompleteProfileUseCase {
  constructor(private repo: AuthRepository) {}

  execute(
    email: string,
    password: string,
    name: string,
    role: 'student' | 'teacher',
    code: string,
  ) {
    return this.repo.verifyEmailAndCompleteProfile(
      email,
      password,
      name,
      role,
      code,
    );
  }
}