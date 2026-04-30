import { AuthRepository } from '../repositories/AuthRepository';

export class LoginUseCase {

  constructor(private repo: AuthRepository) {}

  execute(email: string, password: string) {

    return this.repo.login(email, password);

  }

}