import { AuthUser, LoginResponse, RoleName } from '../types/auth';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? '';
const TOKEN_STORAGE_KEY = 'leadmaxx_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number, code = 'API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.message ?? `Request failed (${response.status})`;
    const code = payload?.error?.code ?? 'API_ERROR';
    throw new ApiError(message, response.status, code);
  }

  return (payload.data !== undefined ? payload.data : payload) as T;
}

export interface HealthResponse {
  success: boolean;
  service: string;
  version: string;
  environment: string;
  currency: string;
  timestamp: string;
  uptimeSeconds: number;
  database: {
    connected: boolean;
    latencyMs: number | null;
    message: string;
  };
}

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/api/health`);
  return (await response.json()) as HealthResponse;
}

export function loginRequest(email: string, password: string): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function fetchMe(): Promise<AuthUser> {
  return apiRequest<AuthUser>('/api/v1/auth/me');
}

export function fetchUsers(): Promise<AuthUser[]> {
  return apiRequest<AuthUser[]>('/api/v1/users');
}

export function createUserRequest(input: {
  email: string;
  password: string;
  fullName: string;
  title?: string;
  roles: RoleName[];
}): Promise<AuthUser> {
  return apiRequest<AuthUser>('/api/v1/users', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateUserRequest(
  userId: string,
  input: { isActive?: boolean; roles?: RoleName[]; fullName?: string; title?: string | null },
): Promise<AuthUser> {
  return apiRequest<AuthUser>(`/api/v1/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}
