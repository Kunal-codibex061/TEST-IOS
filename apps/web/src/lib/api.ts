import { getAccessToken } from './storage';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export type ApiRequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
};

export class ApiClientError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const apiRequest = async <T>(path: string, options: ApiRequestOptions = {}): Promise<T> => {
  const token = options.token ?? getAccessToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const raw = await response.text();
  const parsed = raw ? (JSON.parse(raw) as T & { message?: string }) : ({} as T & { message?: string });

  if (!response.ok) {
    throw new ApiClientError(response.status, parsed?.message ?? 'Request failed');
  }

  return parsed as T;
};
