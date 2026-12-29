const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');
const { serializeUser } = require('../utils/serializers');

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login(email, password);
  res.json({ data: result });
});

const me = asyncHandler(async (req, res) => {
  res.json({ data: serializeUser(req.user) });
});

const logout = asyncHandler(async (req, res) => {
  res.status(204).send();
});

module.exports = {
  login,
  me,
  logout,
};
