export type RoleName = 'CRO' | 'MARKETING_OPS' | 'SALES_REP';

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  title: string | null;
  roles: RoleName[];
}

export interface AccessTokenPayload {
  sub: string;
  email: string;
  roles: RoleName[];
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
