const express = require('express');
const { z } = require('zod');
const usersController = require('../controllers/users.controller');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');
const { validate } = require('../middleware/validate');

const router = express.Router();

const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  password: z.string().min(8, 'Password must be at least 8 characters long.').max(128),
  role: z.enum(['admin', 'verifier']),
});

const updateUserSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    role: z.enum(['admin', 'verifier']).optional(),
    isActive: z.boolean().optional(),
    password: z.string().min(8, 'Password must be at least 8 characters long.').max(128).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update.',
  });

router.use(requireAuth, requireRole('admin'));

router.get('/', usersController.listUsers);
router.post('/', validate({ body: createUserSchema }), usersController.createUser);
router.patch(
  '/:id',
  validate({ params: idParamSchema, body: updateUserSchema }),
  usersController.updateUser
);

module.exports = router;
