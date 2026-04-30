export type Role = 'student' | 'teacher';

export interface User {
  email: string;
  name: string;
  role: Role;
  token?: string;
  refreshToken?: string;
}