export type RoleName = 'CRO' | 'MARKETING_OPS' | 'SALES_REP';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  title: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  roles: RoleName[];
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}
