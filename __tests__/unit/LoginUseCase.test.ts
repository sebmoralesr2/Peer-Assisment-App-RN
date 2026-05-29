import { LoginUseCase } from '../../src/features/auth/domain/usecases/LoginUseCase';
import { AuthRepository } from '../../src/features/auth/domain/repositories/AuthRepository';

describe('LoginUseCase', () => {
  it('delega el inicio de sesion al repositorio con las credenciales recibidas', async () => {
    const user = {
      email: 'ana@example.com',
      name: 'Ana',
      role: 'student' as const,
      token: 'token-123',
    };

    const repo: AuthRepository = {
      login: jest.fn().mockResolvedValue(user),
      signup: jest.fn(),
      verifyEmailAndCompleteProfile: jest.fn(),
      logout: jest.fn(),
    };

    await expect(
      new LoginUseCase(repo).execute('ana@example.com', '123456'),
    ).resolves.toEqual(user);

    expect(repo.login).toHaveBeenCalledWith('ana@example.com', '123456');
  });
});
