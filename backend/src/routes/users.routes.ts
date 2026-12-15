import { NextFunction, Request, Response, Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRoles } from '../middleware/auth';
import { createUser, listUsers, updateUser } from '../services/auth.service';

const router = Router();

const roleEnum = z.enum(['CRO', 'MARKETING_OPS', 'SALES_REP']);

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2).max(150),
  title: z.string().max(120).optional(),
  roles: z.array(roleEnum).min(1, 'At least one role is required'),
});

const updateUserSchema = z.object({
  fullName: z.string().min(2).max(150).optional(),
  title: z.string().max(120).nullable().optional(),
  isActive: z.boolean().optional(),
  roles: z.array(roleEnum).min(1).optional(),
});

router.use(authenticate, requireRoles('CRO'));

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await listUsers();
    res.json({
      success: true,
      data: users,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = createUserSchema.parse(req.body);
    const created = await createUser(input);
    res.status(201).json({
      success: true,
      data: created,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = z.string().uuid().parse(req.params.id);
    const input = updateUserSchema.parse(req.body);
    const updated = await updateUser(id, input);
    res.json({
      success: true,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
