import { apiClient } from '../../../../core/network/apiClient';
import { ROBLE_AUTH_URL, ROBLE_DB_URL } from '../../../../core/constants/env';

export class AuthRemoteDataSource {
  async login(email: string, password: string) {
    const response = await apiClient.post(`${ROBLE_AUTH_URL}/login`, {
      email: email.trim(),
      password,
    });

    return response.data;
  }

  async signup(email: string, password: string, name: string) {
    const response = await apiClient.post(`${ROBLE_AUTH_URL}/signup`, {
      email: email.trim(),
      password,
      name: name.trim(),
    });

    return response.data;
  }

  async verifyEmail(email: string, code: string) {
    const response = await apiClient.post(`${ROBLE_AUTH_URL}/verify-email`, {
      email: email.trim(),
      code: code.trim(),
    });

    return response.data;
  }

  async readUserProfile(email: string, accessToken: string) {
    const response = await apiClient.get(`${ROBLE_DB_URL}/read`, {
      params: {
        tableName: 'Users',
        Email: email.trim(),
      },
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return response.data;
  }

  async insertUserProfile(
    email: string,
    name: string,
    role: 'student' | 'teacher',
    accessToken: string,
  ) {
    const response = await apiClient.post(
      `${ROBLE_DB_URL}/insert`,
      {
        tableName: 'Users',
        records: [
          {
            Email: email.trim(),
            Name: name.trim(),
            Role: role,
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    );

    return response.data;
  }
}