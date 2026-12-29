const jwt = require('jsonwebtoken');
const env = require('../config/env');
const prisma = require('../config/prisma');
const ApiError = require('../utils/apiError');

const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!match) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    const token = match[1].trim();
    let payload;
    try {
      payload = jwt.verify(token, env.JWT_SECRET);
    } catch {
      return next(new ApiError(401, 'Invalid or expired authentication token.'));
    }

    const userId = Number(payload.sub);
    if (!Number.isInteger(userId)) {
      return next(new ApiError(401, 'Invalid authentication token payload.'));
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user || !user.isActive) {
      return next(new ApiError(401, 'Account is inactive or no longer exists.'));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
};

module.exports = { requireAuth };
