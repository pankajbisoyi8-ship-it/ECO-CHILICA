const asyncHandler = require('../utils/asyncHandler');
const { parsePagination } = require('../utils/pagination');
const reportService = require('../services/report.service');

const getCategories = asyncHandler(async (req, res) => {
  const categories = await reportService.getCategories();
  res.json({ data: categories });
});

const createReport = asyncHandler(async (req, res) => {
  const result = await reportService.createPublicReport(req.body, req.files || []);
  res.status(201).json({
    data: {
      id: result.id,
      referenceCode: result.referenceCode,
    },
  });
});

const listPublicReports = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, {
    page: 1,
    limit: 100,
    maxLimit: 500,
  });

  const result = await reportService.listPublicReports({
    categoryId: req.query.categoryId,
    status: req.query.status,
    from: req.query.from,
    to: req.query.to,
    bbox: req.query.bbox,
    page,
    limit,
    skip,
  });

  res.json(result);
});

const trackReport = asyncHandler(async (req, res) => {
  const data = await reportService.trackByReferenceCode(req.params.referenceCode);
  res.json({ data });
});

const getPublicStats = asyncHandler(async (req, res) => {
  const stats = await reportService.getPublicStats();
  // Returned flat to match HomePage.jsx directly (stats.totalVerified, stats.totalResolved, stats.stations)
  res.json(stats);
});

const listAdminReports = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, {
    page: 1,
    limit: 20,
    maxLimit: 100,
  });

  const result = await reportService.listAdminReports({
    status: req.query.status,
    categoryId: req.query.categoryId,
    severity: req.query.severity,
    search: req.query.search,
    from: req.query.from,
    to: req.query.to,
    sort: req.query.sort,
    page,
    limit,
    skip,
  });

  res.json(result);
});

const getAdminReportById = asyncHandler(async (req, res) => {
  const data = await reportService.getAdminReportById(Number(req.params.id));
  res.json({ data });
});

const updateReportStatus = asyncHandler(async (req, res) => {
  const data = await reportService.updateReportStatus(
    Number(req.params.id),
    req.body,
    req.user
  );
  res.json({ data });
});

const deleteReport = asyncHandler(async (req, res) => {
  await reportService.deleteReport(Number(req.params.id));
  res.status(204).send();
});

const getAdminStats = asyncHandler(async (req, res) => {
  const data = await reportService.getAdminStats();
  res.json({ data });
});

const exportReportsCsv = asyncHandler(async (req, res) => {
  const csv = await reportService.exportReportsCsv({
    status: req.query.status,
    categoryId: req.query.categoryId,
    severity: req.query.severity,
    search: req.query.search,
    from: req.query.from,
    to: req.query.to,
  });

  const filename = `chilika_reports_${new Date().toISOString().slice(0, 10)}.csv`;
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(csv);
});

module.exports = {
  getCategories,
  createReport,
  listPublicReports,
  trackReport,
  getPublicStats,
  listAdminReports,
  getAdminReportById,
  updateReportStatus,
  deleteReport,
  getAdminStats,
  exportReportsCsv,
};
