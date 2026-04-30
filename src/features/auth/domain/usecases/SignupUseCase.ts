import { AuthRepository } from '../repositories/AuthRepository';

export class SignupUseCase {
  constructor(private repo: AuthRepository) {}

  execute(email: string, password: string, name: string) {
    return this.repo.signup(email, password, name);
  }
}