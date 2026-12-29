const prisma = require('../config/prisma');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { parsePagination } = require('../utils/pagination');
const { serializeUser } = require('../utils/serializers');
const { hashPassword } = require('../services/auth.service');

const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: 'asc' },
      skip,
      take: limit,
    }),
    prisma.user.count(),
  ]);

  res.json({
    data: users.map(serializeUser),
    page,
    limit,
    total,
  });
});

const createUser = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'A user with this email already exists.', {
      email: 'Email already registered',
    });
  }

  const passwordHash = await hashPassword(req.body.password);
  const user = await prisma.user.create({
    data: {
      name: req.body.name.trim(),
      email,
      passwordHash,
      role: req.body.role,
      isActive: true,
    },
  });

  res.status(201).json({ data: serializeUser(user) });
});

const updateUser = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, 'User not found.');
  }

  // Admin cannot deactivate or demote themselves
  if (id === req.user.id) {
    if (req.body.isActive === false) {
      throw new ApiError(400, 'You cannot deactivate your own account.', {
        isActive: 'Cannot deactivate yourself',
      });
    }
    if (req.body.role && req.body.role !== req.user.role) {
      throw new ApiError(400, 'You cannot demote your own account.', {
        role: 'Cannot change your own role',
      });
    }
  }

  const data = {};
  if (req.body.name !== undefined) data.name = req.body.name.trim();
  if (req.body.role !== undefined) data.role = req.body.role;
  if (req.body.isActive !== undefined) data.isActive = req.body.isActive;
  if (req.body.password !== undefined) {
    data.passwordHash = await hashPassword(req.body.password);
  }

  const updated = await prisma.user.update({
    where: { id },
    data,
  });

  res.json({ data: serializeUser(updated) });
});

module.exports = {
  listUsers,
  createUser,
  updateUser,
};
