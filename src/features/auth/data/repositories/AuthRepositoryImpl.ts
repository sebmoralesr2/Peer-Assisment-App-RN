import { AuthRepository } from '../../domain/repositories/AuthRepository';
import { User } from '../../domain/entities/User';
import { AuthRemoteDataSource } from '../datasources/AuthRemoteDataSource';
import { mapBackendRole } from '../../../../core/utils/roleMapper';

export class AuthRepositoryImpl implements AuthRepository {
  constructor(private datasource: AuthRemoteDataSource) {}

  async login(email: string, password: string): Promise<User> {
    const loginData = await this.datasource.login(email, password);

    const accessToken =
      loginData?.accessToken ??
      loginData?.token;

    const refreshToken = loginData?.refreshToken;

    if (!accessToken) {
      throw new Error('No se obtuvo accessToken');
    }

    const users = await this.datasource.readUserProfile(email, accessToken);

    if (!Array.isArray(users) || users.length === 0) {
      throw new Error('No existe perfil para este usuario en la tabla Users');
    }

    const userData = users[0];

    return {
      email: userData.Email?.toString()?.trim() || email.trim(),
      name: userData.Name?.toString()?.trim() || '',
      role: mapBackendRole(userData.Role?.toString() || ''),
      token: accessToken,
      refreshToken,
    };
  }

  async signup(email: string, password: string, name: string): Promise<void> {
    await this.datasource.signup(email, password, name);
  }

  async verifyEmailAndCompleteProfile(
    email: string,
    password: string,
    name: string,
    role: 'student' | 'teacher',
    code: string,
  ): Promise<User> {
    await this.datasource.verifyEmail(email, code);

    const loginData = await this.datasource.login(email, password);

    const accessToken =
      loginData?.accessToken ??
      loginData?.token;

    const refreshToken = loginData?.refreshToken;

    if (!accessToken) {
      throw new Error('No se obtuvo accessToken');
    }

    await this.datasource.insertUserProfile(email, name, role, accessToken);

    return {
      email: email.trim(),
      name: name.trim(),
      role,
      token: accessToken,
      refreshToken,
    };
  }

  async logout(): Promise<void> {
    return;
  }
}