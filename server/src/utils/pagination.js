function parsePagination(query = {}, defaults = { page: 1, limit: 20, maxLimit: 100 }) {
  const rawPage = Number(query.page);
  const rawLimit = Number(query.limit);

  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : defaults.page;
  const requestedLimit =
    Number.isInteger(rawLimit) && rawLimit >= 1 ? rawLimit : defaults.limit;
  const limit = Math.min(requestedLimit, defaults.maxLimit);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

module.exports = { parsePagination };
