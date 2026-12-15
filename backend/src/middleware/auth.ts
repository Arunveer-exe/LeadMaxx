import { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { AppError } from './errorHandler';
import { verifyAccessToken } from '../utils/jwt';
import { RoleName } from '../types/auth';

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication token is required', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new AppError('Authentication token is required', 401, 'UNAUTHORIZED');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new AppError('Invalid or expired authentication token', 401, 'INVALID_TOKEN');
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        userRoles: {
          include: { role: true },
        },
      },
    });

    if (!user || !user.isActive || user.deletedAt) {
      throw new AppError('User account is inactive or unavailable', 401, 'ACCOUNT_INACTIVE');
    }

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      title: user.title,
      roles: user.userRoles.map((ur) => ur.role.name as RoleName),
    };

    next();
  } catch (err) {
    next(err);
  }
}

export function requireRoles(...allowedRoles: RoleName[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
      return;
    }

    const hasAllowedRole = req.user.roles.some((role) => allowedRoles.includes(role));
    if (!hasAllowedRole) {
      next(
        new AppError(
          `Access denied. Required role: ${allowedRoles.join(' or ')}`,
          403,
          'FORBIDDEN',
        ),
      );
      return;
    }

    next();
  };
}
