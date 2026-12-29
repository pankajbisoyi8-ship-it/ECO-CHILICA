const prisma = require('../config/prisma');
const ApiError = require('../utils/apiError');
const { isInChilikaBounds, parseBbox } = require('../utils/geo');
const { formatReferenceCode } = require('../utils/referenceCode');
const {
  serializeCategory,
  serializePublicReport,
  serializeAdminReport,
  serializeTrackingReport,
} = require('../utils/serializers');
const { uploadImage, deleteImage } = require('./storage.service');

const PUBLIC_STATUSES = ['verified', 'in_progress', 'resolved'];

const ALLOWED_TRANSITIONS = {
  pending: ['verified', 'rejected'],
  verified: ['in_progress', 'resolved'],
  in_progress: ['resolved'],
  rejected: ['pending'], // admin only
  resolved: [],
};

const REPORT_PUBLIC_INCLUDE = {
  category: true,
  photos: true,
};

const REPORT_ADMIN_INCLUDE = {
  category: true,
  photos: true,
  handledBy: { select: { id: true, name: true } },
  statusLog: {
    orderBy: { changedAt: 'desc' },
    include: {
      changedBy: { select: { id: true, name: true } },
    },
  },
};

function isTransitionAllowed(fromStatus, toStatus, userRole) {
  const allowed = ALLOWED_TRANSITIONS[fromStatus] || [];
  if (!allowed.includes(toStatus)) return false;
  if (fromStatus === 'rejected' && toStatus === 'pending' && userRole !== 'admin') {
    return false;
  }
  return true;
}

async function getCategories() {
  const categories = await prisma.reportCategory.findMany({
    orderBy: { id: 'asc' },
  });
  return categories.map(serializeCategory);
}

async function createPublicReport(payload, files = []) {
  // Honeypot anti-spam check: pretend success without saving
  if (payload.website && String(payload.website).trim() !== '') {
    return {
      id: 0,
      referenceCode: formatReferenceCode(0),
      honeypot: true,
    };
  }

  // Validate Chilika bounding box
  if (!isInChilikaBounds(payload.latitude, payload.longitude)) {
    throw new ApiError(
      400,
      'Selected coordinates are outside the Chilika Lake region (lat 19.35–20.00, lng 84.95–85.70).',
      { latitude: 'Outside Chilika bounding box' }
    );
  }

  // Confirm category exists
  const category = await prisma.reportCategory.findUnique({
    where: { id: payload.categoryId },
  });
  if (!category) {
    throw new ApiError(400, 'Selected report category does not exist.', {
      categoryId: 'Invalid category',
    });
  }

  // Upload photos BEFORE DB write so failed upload never leaves a half-saved report
  const uploadedPhotos = [];
  if (Array.isArray(files) && files.length > 0) {
    try {
      for (const file of files) {
        const result = await uploadImage(file, 'chilika/reports');
        uploadedPhotos.push(result);
      }
    } catch (err) {
      // Clean up any already-uploaded files
      await Promise.all(uploadedPhotos.map((p) => deleteImage(p.publicId)));
      throw new ApiError(500, 'Failed to upload attached photos. Please try again.');
    }
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const tempCode = `TMP-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
      const report = await tx.report.create({
        data: {
          referenceCode: tempCode,
          categoryId: payload.categoryId,
          description: payload.description,
          latitude: payload.latitude,
          longitude: payload.longitude,
          locationName: payload.locationName || null,
          reporterName: payload.reporterName || null,
          reporterContact: payload.reporterContact || null,
          status: 'pending',
          photos: {
            create: uploadedPhotos.map((p) => ({
              url: p.url,
              publicId: p.publicId || null,
            })),
          },
        },
      });

      const referenceCode = formatReferenceCode(report.id, report.createdAt);
      const updated = await tx.report.update({
        where: { id: report.id },
        data: { referenceCode },
        select: { id: true, referenceCode: true },
      });

      return updated;
    }, { maxWait: 10000, timeout: 15000 });

    return created;
  } catch (err) {
    await Promise.all(uploadedPhotos.map((p) => deleteImage(p.publicId)));
    throw err;
  }
}

async function listPublicReports({ categoryId, status, from, to, bbox, page, limit, skip }) {
  const where = {
    status: { in: PUBLIC_STATUSES },
  };

  if (status && PUBLIC_STATUSES.includes(status)) {
    where.status = status;
  }
  if (categoryId && categoryId !== 'all') {
    const parsedCatId = Number(categoryId);
    if (!Number.isInteger(parsedCatId) || parsedCatId <= 0) {
      throw new ApiError(400, 'Invalid categoryId parameter.', {
        categoryId: 'Must be a positive integer',
      });
    }
    where.categoryId = parsedCatId;
  }
  if (from || to) {
    where.createdAt = {};
    if (from) {
      const dFrom = new Date(from);
      if (Number.isNaN(dFrom.getTime())) {
        throw new ApiError(400, 'Invalid "from" date parameter.');
      }
      where.createdAt.gte = dFrom;
    }
    if (to) {
      const dTo = new Date(to);
      if (Number.isNaN(dTo.getTime())) {
        throw new ApiError(400, 'Invalid "to" date parameter.');
      }
      where.createdAt.lte = dTo;
    }
  }
  if (bbox) {
    const parsed = parseBbox(bbox);
    if (!parsed) {
      throw new ApiError(400, 'Invalid bbox format. Use minLng,minLat,maxLng,maxLat.', {
        bbox: 'Invalid bounding box',
      });
    }
    where.latitude = { gte: parsed.minLat, lte: parsed.maxLat };
    where.longitude = { gte: parsed.minLng, lte: parsed.maxLng };
  }

  const [rows, total] = await Promise.all([
    prisma.report.findMany({
      where,
      include: REPORT_PUBLIC_INCLUDE,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.report.count({ where }),
  ]);

  return {
    data: rows.map(serializePublicReport),
    page,
    limit,
    total,
  };
}

async function trackByReferenceCode(referenceCode) {
  const normalized = String(referenceCode || '').trim().toUpperCase();
  const report = await prisma.report.findUnique({
    where: { referenceCode: normalized },
    include: { category: true },
  });

  if (!report) {
    throw new ApiError(404, 'We could not find this reference code. Please verify and try again.');
  }

  return serializeTrackingReport(report);
}

function buildAdminReportWhere({ status, categoryId, severity, search, from, to }) {
  const where = {};
  if (status && status !== 'all') where.status = status;
  if (categoryId && categoryId !== 'all') where.categoryId = Number(categoryId);
  if (severity && severity !== 'all') where.severity = severity;
  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = new Date(from);
    if (to) where.createdAt.lte = new Date(to);
  }
  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { referenceCode: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { locationName: { contains: q, mode: 'insensitive' } },
    ];
  }
  return where;
}

function parseSort(sortStr) {
  const allowedFields = new Set(['createdAt', 'updatedAt', 'status', 'severity']);
  if (!sortStr || typeof sortStr !== 'string') return { createdAt: 'desc' };
  const [field, dir] = sortStr.split(':');
  if (!allowedFields.has(field)) return { createdAt: 'desc' };
  return { [field]: dir === 'asc' ? 'asc' : 'desc' };
}

async function listAdminReports({ status, categoryId, severity, search, from, to, sort, page, limit, skip }) {
  const where = buildAdminReportWhere({ status, categoryId, severity, search, from, to });
  const orderBy = parseSort(sort);

  const [rows, total] = await Promise.all([
    prisma.report.findMany({
      where,
      include: REPORT_ADMIN_INCLUDE,
      orderBy,
      skip,
      take: limit,
    }),
    prisma.report.count({ where }),
  ]);

  return {
    data: rows.map(serializeAdminReport),
    page,
    limit,
    total,
  };
}

async function getAdminReportById(id) {
  const report = await prisma.report.findUnique({
    where: { id },
    include: REPORT_ADMIN_INCLUDE,
  });
  if (!report) {
    throw new ApiError(404, 'Report not found.');
  }
  return serializeAdminReport(report);
}

async function updateReportStatus(id, { status, severity, note, adminNote }, actor) {
  const existing = await prisma.report.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, 'Report not found.');
  }

  const nextStatus = status || existing.status;
  const isStatusChanging = nextStatus !== existing.status;

  if (isStatusChanging && !isTransitionAllowed(existing.status, nextStatus, actor.role)) {
    throw new ApiError(
      400,
      `Invalid status transition from "${existing.status}" to "${nextStatus}".`,
      { status: 'Transition not permitted for current status or role' }
    );
  }

  const updated = await prisma.report.update({
    where: { id },
    data: {
      status: nextStatus,
      severity: severity !== undefined ? severity : existing.severity,
      adminNote: adminNote !== undefined ? adminNote : existing.adminNote,
      handledById: actor.id,
      ...(isStatusChanging || note
        ? {
            statusLog: {
              create: {
                oldStatus: existing.status,
                newStatus: nextStatus,
                changedById: actor.id,
                note: note || null,
              },
            },
          }
        : {}),
    },
    include: REPORT_ADMIN_INCLUDE,
  });

  return serializeAdminReport(updated);
}

async function deleteReport(id) {
  const existing = await prisma.report.findUnique({
    where: { id },
    include: { photos: true },
  });
  if (!existing) {
    throw new ApiError(404, 'Report not found.');
  }

  await prisma.report.delete({ where: { id } });

  // Clean up stored media asynchronously after deletion
  await Promise.all(
    (existing.photos || []).map((photo) => deleteImage(photo.publicId))
  );
}

async function getPublicStats() {
  const [totalVerified, totalResolved, stations] = await Promise.all([
    prisma.report.count({ where: { status: { in: PUBLIC_STATUSES } } }),
    prisma.report.count({ where: { status: 'resolved' } }),
    prisma.waterStation.count({ where: { isActive: true } }),
  ]);

  return { totalVerified, totalResolved, stations };
}

async function getAdminStats() {
  const [
    total,
    statusGroups,
    categoryGroups,
    severityGroups,
    categories,
    stations,
    last12MonthsReports,
  ] = await Promise.all([
    prisma.report.count(),
    prisma.report.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.report.groupBy({ by: ['categoryId'], _count: { _all: true } }),
    prisma.report.groupBy({ by: ['severity'], _count: { _all: true } }),
    prisma.reportCategory.findMany({ orderBy: { id: 'asc' } }),
    prisma.waterStation.count({ where: { isActive: true } }),
    (() => {
      const start = new Date();
      start.setUTCDate(1);
      start.setUTCHours(0, 0, 0, 0);
      start.setUTCMonth(start.getUTCMonth() - 11);
      return prisma.report.findMany({
        where: { createdAt: { gte: start } },
        select: { createdAt: true },
      });
    })(),
  ]);

  const byStatus = {
    pending: 0,
    verified: 0,
    rejected: 0,
    in_progress: 0,
    resolved: 0,
  };
  for (const g of statusGroups) {
    byStatus[g.status] = g._count._all;
  }

  const categoryCounts = new Map(categoryGroups.map((g) => [g.categoryId, g._count._all]));
  const byCategory = categories.map((cat) => ({
    categoryId: cat.id,
    nameEn: cat.nameEn,
    nameOr: cat.nameOr || '',
    count: categoryCounts.get(cat.id) || 0,
  }));

  const bySeverity = { low: 0, medium: 0, high: 0 };
  for (const g of severityGroups) {
    if (g.severity && bySeverity[g.severity] !== undefined) {
      bySeverity[g.severity] = g._count._all;
    }
  }

  // Last 12 months timeline (oldest to newest)
  const monthBuckets = [];
  const monthMap = new Map();
  const now = new Date();
  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    const entry = { month: key, count: 0 };
    monthBuckets.push(entry);
    monthMap.set(key, entry);
  }
  for (const r of last12MonthsReports) {
    const d = new Date(r.createdAt);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    const bucket = monthMap.get(key);
    if (bucket) bucket.count += 1;
  }

  return {
    total,
    totalVerified: byStatus.verified + byStatus.in_progress + byStatus.resolved,
    totalResolved: byStatus.resolved,
    stations,
    byStatus,
    byCategory,
    byMonth: monthBuckets,
    bySeverity,
  };
}

function escapeCsvCell(value) {
  let str = value === null || value === undefined ? '' : String(value);
  // Neutralize CSV formula injection in spreadsheet apps
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

async function exportReportsCsv(filters = {}) {
  const where = buildAdminReportWhere(filters);
  const reports = await prisma.report.findMany({
    where,
    include: {
      category: true,
      handledBy: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const headers = [
    'Reference Code',
    'Category',
    'Status',
    'Severity',
    'Location',
    'Latitude',
    'Longitude',
    'Description',
    'Handled By',
    'Created At',
  ];

  const rows = reports.map((r) => [
    r.referenceCode,
    r.category?.nameEn || '',
    r.status,
    r.severity || '',
    r.locationName || '',
    Number(r.latitude),
    Number(r.longitude),
    r.description,
    r.handledBy?.name || '',
    r.createdAt.toISOString(),
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}

module.exports = {
  PUBLIC_STATUSES,
  ALLOWED_TRANSITIONS,
  isTransitionAllowed,
  getCategories,
  createPublicReport,
  listPublicReports,
  trackByReferenceCode,
  listAdminReports,
  getAdminReportById,
  updateReportStatus,
  deleteReport,
  getPublicStats,
  getAdminStats,
  exportReportsCsv,
};
