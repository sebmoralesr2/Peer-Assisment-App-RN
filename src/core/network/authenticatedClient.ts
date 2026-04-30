import { apiClient } from './apiClient';

export async function authorizedGet(
  url: string,
  token: string,
  params?: Record<string, any>,
) {
  return apiClient.get(url, {
    params,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export async function authorizedPost(
  url: string,
  token: string,
  data?: any,
  params?: Record<string, any>,
) {
  return apiClient.post(url, data, {
    params,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}