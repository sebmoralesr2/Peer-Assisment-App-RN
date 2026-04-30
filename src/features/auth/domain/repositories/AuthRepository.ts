import { User } from '../entities/User';

export interface AuthRepository {
  login(email: string, password: string): Promise<User>;
  signup(email: string, password: string, name: string): Promise<void>;
  verifyEmailAndCompleteProfile(
    email: string,
    password: string,
    name: string,
    role: 'student' | 'teacher',
    code: string,
  ): Promise<User>;
  logout(): Promise<void>;
}