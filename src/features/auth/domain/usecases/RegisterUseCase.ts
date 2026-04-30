import { AuthRepository } from '../repositories/AuthRepository';

export class RegisterUseCase {
  constructor(private repo: AuthRepository) {}

  execute(name: string, email: string, password: string) {
    return this.repo.register(name, email, password);
  }
}