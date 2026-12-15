import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { RoleName } from '../types/auth';
import { signAccessToken } from '../utils/jwt';
import { hashPassword, verifyPassword } from '../utils/password';

function formatUserResponse(user: {
  id: string;
  email: string;
  fullName: string;
  title: string | null;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  userRoles: { role: { name: string } }[];
}) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    title: user.title,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    roles: user.userRoles.map((ur) => ur.role.name as RoleName),
  };
}

export async function loginWithEmail(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: {
      userRoles: {
        include: { role: true },
      },
    },
  });

  if (!user || user.deletedAt || !user.isActive) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const passwordValid = await verifyPassword(password, user.passwordHash);
  if (!passwordValid) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
    include: {
      userRoles: {
        include: { role: true },
      },
    },
  });

  const roles = updated.userRoles.map((ur) => ur.role.name as RoleName);
  const token = signAccessToken({
    sub: updated.id,
    email: updated.email,
    roles,
  });

  return {
    token,
    user: formatUserResponse(updated),
  };
}

export async function getUserProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      userRoles: {
        include: { role: true },
      },
    },
  });

  if (!user || user.deletedAt) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  return formatUserResponse(user);
}

export async function listUsers() {
  const users = await prisma.user.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: 'asc' },
    include: {
      userRoles: {
        include: { role: true },
      },
    },
  });

  return users.map(formatUserResponse);
}

export async function createUser(input: {
  email: string;
  password: string;
  fullName: string;
  title?: string;
  roles: RoleName[];
}) {
  const normalizedEmail = input.email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });
  if (existing && !existing.deletedAt) {
    throw new AppError('A user with this email already exists', 409, 'EMAIL_EXISTS');
  }

  const roleRecords = await prisma.role.findMany({
    where: { name: { in: input.roles } },
  });
  if (roleRecords.length !== input.roles.length) {
    throw new AppError('One or more specified roles do not exist', 400, 'INVALID_ROLES');
  }

  const passwordHash = await hashPassword(input.password);

  const created = await prisma.user.create({
    data: {
      email: normalizedEmail,
      passwordHash,
      fullName: input.fullName.trim(),
      title: input.title?.trim() || null,
      userRoles: {
        create: roleRecords.map((role) => ({
          roleId: role.id,
        })),
      },
    },
    include: {
      userRoles: {
        include: { role: true },
      },
    },
  });

  return formatUserResponse(created);
}

export async function updateUser(
  userId: string,
  input: {
    fullName?: string;
    title?: string | null;
    isActive?: boolean;
    roles?: RoleName[];
  },
) {
  const existing = await prisma.user.findUnique({ where: { id: userId } });
  if (!existing || existing.deletedAt) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  if (input.roles) {
    const roleRecords = await prisma.role.findMany({
      where: { name: { in: input.roles } },
    });
    if (roleRecords.length !== input.roles.length) {
      throw new AppError('One or more specified roles do not exist', 400, 'INVALID_ROLES');
    }

    await prisma.userRole.deleteMany({ where: { userId } });
    await prisma.userRole.createMany({
      data: roleRecords.map((r) => ({ userId, roleId: r.id })),
    });
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(input.fullName !== undefined ? { fullName: input.fullName.trim() } : {}),
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
    include: {
      userRoles: {
        include: { role: true },
      },
    },
  });

  return formatUserResponse(updated);
}
