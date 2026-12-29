const ApiError = require('../utils/apiError');

const formatZodIssues = (error) => {
  const details = {};
  for (const issue of error.issues || []) {
    const key = issue.path && issue.path.length > 0 ? issue.path.join('.') : 'root';
    if (!details[key]) {
      details[key] = issue.message;
    }
  }
  return details;
};

/**
 * Validates req.body, req.query, and/or req.params using Zod schemas.
 * Parsed values replace the originals (coercion & stripping unknown fields).
 */
const validate = ({ body, query, params } = {}) => (req, res, next) => {
  try {
    if (body) {
      const result = body.safeParse(req.body);
      if (!result.success) {
        return next(new ApiError(400, 'Validation failed', formatZodIssues(result.error)));
      }
      req.body = result.data;
    }
    if (query) {
      const result = query.safeParse(req.query);
      if (!result.success) {
        return next(new ApiError(400, 'Invalid query parameters', formatZodIssues(result.error)));
      }
      req.query = result.data;
    }
    if (params) {
      const result = params.safeParse(req.params);
      if (!result.success) {
        return next(new ApiError(400, 'Invalid route parameters', formatZodIssues(result.error)));
      }
      req.params = result.data;
    }
    return next();
  } catch (err) {
    return next(err);
  }
};

module.exports = { validate };
