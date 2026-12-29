import { apiClient, isMockMode, mockDelay } from './client';
import categoriesMock from '../mocks/categories.json';
import initialReportsMock from '../mocks/reports.json';
import statsMock from '../mocks/stats.json';

// Local storage key for persistent mock reports during testing
const MOCK_REPORTS_KEY = 'ecowatch_mock_reports_store';
const MOCK_SEED_VERSION_KEY = 'ecowatch_mock_reports_seed_version';
const CURRENT_MOCK_SEED_VERSION = '2';

const normalizeReport = (report) => {
  if (!report) return report;
  const latitude = Number(report.latitude);
  const longitude = Number(report.longitude);
  const categoryId = Number(report.categoryId ?? report.category?.id);
  const photos = Array.isArray(report.photos)
    ? report.photos
        .map((photo) => (typeof photo === 'string' ? photo : photo?.url))
        .filter(Boolean)
    : [];

  return {
    ...report,
    categoryId: Number.isFinite(categoryId) ? categoryId : report.categoryId,
    latitude: Number.isFinite(latitude) ? latitude : null,
    longitude: Number.isFinite(longitude) ? longitude : null,
    photos,
  };
};

const getStoredMockReports = () => {
  const stored = localStorage.getItem(MOCK_REPORTS_KEY);
  const seedVersion = localStorage.getItem(MOCK_SEED_VERSION_KEY);

  if (!stored) {
    localStorage.setItem(MOCK_REPORTS_KEY, JSON.stringify(initialReportsMock));
    localStorage.setItem(MOCK_SEED_VERSION_KEY, CURRENT_MOCK_SEED_VERSION);
    return initialReportsMock;
  }
  try {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(MOCK_REPORTS_KEY, JSON.stringify(initialReportsMock));
      localStorage.setItem(MOCK_SEED_VERSION_KEY, CURRENT_MOCK_SEED_VERSION);
      return initialReportsMock;
    }

    // Reconcile corrected Chilika coordinates for built-in seed reports while preserving user edits/submissions
    if (seedVersion !== CURRENT_MOCK_SEED_VERSION) {
      const seedById = new Map(initialReportsMock.map((item) => [item.id, item]));
      const reconciled = parsed.map((item) => {
        const seedItem = seedById.get(item.id);
        if (!seedItem) return item;
        return {
          ...item,
          latitude: seedItem.latitude,
          longitude: seedItem.longitude,
        };
      });
      localStorage.setItem(MOCK_REPORTS_KEY, JSON.stringify(reconciled));
      localStorage.setItem(MOCK_SEED_VERSION_KEY, CURRENT_MOCK_SEED_VERSION);
      return reconciled;
    }

    return parsed;
  } catch {
    return initialReportsMock;
  }
};

const saveStoredMockReports = (reports) => {
  localStorage.setItem(MOCK_REPORTS_KEY, JSON.stringify(reports));
};

export const getCategories = async () => {
  if (isMockMode) {
    await mockDelay(200);
    return categoriesMock;
  }
  const res = await apiClient.get('/report-categories');
  return Array.isArray(res) ? res : res?.data || [];
};

export const getPublicReports = async (params = {}) => {
  if (isMockMode) {
    await mockDelay(250);
    let list = getStoredMockReports()
      .map(normalizeReport)
      .filter((r) => ['verified', 'in_progress', 'resolved'].includes(r.status));

    if (params.categoryId && params.categoryId !== 'all') {
      list = list.filter((r) => Number(r.categoryId) === Number(params.categoryId));
    }
    if (params.status && params.status !== 'all') {
      list = list.filter((r) => r.status === params.status);
    }

    const total = list.length;
    if (params.limit) {
      list = list.slice(0, Number(params.limit));
    }
    return { data: list, total };
  }

  const cleanParams = {};
  if (params.categoryId && params.categoryId !== 'all') {
    cleanParams.categoryId = Number(params.categoryId);
  }
  if (params.status && params.status !== 'all') {
    cleanParams.status = params.status;
  }
  if (params.from) cleanParams.from = params.from;
  if (params.to) cleanParams.to = params.to;
  if (params.bbox) cleanParams.bbox = params.bbox;
  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;

  const res = await apiClient.get('/reports/public', { params: cleanParams });
  const rawList = Array.isArray(res) ? res : res?.data || res?.reports || [];
  const normalized = rawList.map(normalizeReport);
  return {
    data: normalized,
    total: res?.total ?? normalized.length,
  };
};

export const submitReport = async (formData) => {
  if (isMockMode) {
    await mockDelay(600);
    const reports = getStoredMockReports();
    const newId = reports.length ? Math.max(...reports.map((r) => r.id)) + 1 : 1;
    const year = new Date().getFullYear();
    const referenceCode = `CHK-${year}-${String(newId).padStart(4, '0')}`;

    // Read form data values
    const categoryId = Number(formData.get('categoryId'));
    const category = categoriesMock.find((c) => c.id === categoryId) || categoriesMock[0];
    const description = formData.get('description');
    const latitude = Number(formData.get('latitude'));
    const longitude = Number(formData.get('longitude'));
    const locationName = formData.get('locationName') || 'Chilika Lake';
    const reporterName = formData.get('reporterName') || '';
    const reporterContact = formData.get('reporterContact') || '';
    const website = formData.get('website');

    // Honeypot check
    if (website && website.trim() !== '') {
      return { data: { id: newId, referenceCode } };
    }

    const newReport = {
      id: newId,
      referenceCode,
      categoryId,
      category,
      description,
      latitude,
      longitude,
      locationName,
      status: 'pending',
      severity: 'medium',
      photos: [
        'https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=800&q=80'
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      reporterName,
      reporterContact,
      adminNote: '',
      handledBy: null,
      statusLog: [],
    };

    reports.unshift(newReport);
    saveStoredMockReports(reports);

    return { data: { id: newId, referenceCode } };
  }

  return apiClient.post('/reports', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const trackReport = async (referenceCode) => {
  if (isMockMode) {
    await mockDelay(350);
    const reports = getStoredMockReports();
    const match = reports.find(
      (r) => r.referenceCode.trim().toUpperCase() === referenceCode.trim().toUpperCase()
    );
    if (!match) {
      throw { status: 404, message: 'We could not find this reference code. Please verify and try again.' };
    }
    return {
      data: {
        referenceCode: match.referenceCode,
        status: match.status,
        categoryNameEn: match.category.nameEn,
        categoryNameOr: match.category.nameOr,
        locationName: match.locationName,
        createdAt: match.createdAt,
        updatedAt: match.updatedAt,
      },
    };
  }

  return apiClient.get(`/reports/track/${encodeURIComponent(referenceCode)}`);
};

export const getAdminReports = async (params = {}) => {
  if (isMockMode) {
    await mockDelay(300);
    let list = [...getStoredMockReports()];

    if (params.status && params.status !== 'all') {
      list = list.filter((r) => r.status === params.status);
    }
    if (params.categoryId && params.categoryId !== 'all') {
      list = list.filter((r) => r.categoryId === Number(params.categoryId));
    }
    if (params.severity && params.severity !== 'all') {
      list = list.filter((r) => r.severity === params.severity);
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (r) =>
          r.referenceCode.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.locationName.toLowerCase().includes(q)
      );
    }

    const page = Number(params.page) || 1;
    const limit = Number(params.limit) || 20;
    const total = list.length;
    const paginated = list.slice((page - 1) * limit, page * limit);

    return { data: paginated, total, page, limit };
  }

  return apiClient.get('/reports', { params });
};

export const getAdminReportById = async (id) => {
  if (isMockMode) {
    await mockDelay(250);
    const reports = getStoredMockReports();
    const report = reports.find((r) => String(r.id) === String(id));
    if (!report) {
      throw { status: 404, message: 'Report not found' };
    }
    return { data: report };
  }

  return apiClient.get(`/reports/${id}`);
};

export const updateReportStatus = async (id, payload) => {
  if (isMockMode) {
    await mockDelay(400);
    const reports = getStoredMockReports();
    const idx = reports.findIndex((r) => String(r.id) === String(id));
    if (idx === -1) throw { status: 404, message: 'Report not found' };

    const current = reports[idx];
    const oldStatus = current.status;
    const newStatus = payload.status || oldStatus;

    const logEntry = {
      oldStatus,
      newStatus,
      changedBy: payload.adminName || 'Admin / Verifier',
      note: payload.note || '',
      changedAt: new Date().toISOString(),
    };

    const updated = {
      ...current,
      status: newStatus,
      severity: payload.severity || current.severity,
      adminNote: payload.adminNote !== undefined ? payload.adminNote : current.adminNote,
      updatedAt: new Date().toISOString(),
      handledBy: { id: 1, name: payload.adminName || 'Admin Officer' },
      statusLog: [logEntry, ...(current.statusLog || [])],
    };

    reports[idx] = updated;
    saveStoredMockReports(reports);
    return { data: updated };
  }

  return apiClient.patch(`/reports/${id}/status`, payload);
};

export const deleteReport = async (id) => {
  if (isMockMode) {
    await mockDelay(300);
    const reports = getStoredMockReports().filter((r) => String(r.id) !== String(id));
    saveStoredMockReports(reports);
    return { success: true };
  }

  return apiClient.delete(`/reports/${id}`);
};

export const getReportStats = async () => {
  if (isMockMode) {
    await mockDelay(250);
    const reports = getStoredMockReports();
    const byStatus = {
      pending: reports.filter((r) => r.status === 'pending').length,
      verified: reports.filter((r) => r.status === 'verified').length,
      rejected: reports.filter((r) => r.status === 'rejected').length,
      in_progress: reports.filter((r) => r.status === 'in_progress').length,
      resolved: reports.filter((r) => r.status === 'resolved').length,
    };

    return {
      data: {
        ...statsMock,
        total: reports.length,
        totalVerified: byStatus.verified + byStatus.in_progress + byStatus.resolved,
        totalResolved: byStatus.resolved,
        byStatus,
      },
    };
  }

  return apiClient.get('/reports/stats');
};

export const getPublicStats = async () => {
  if (isMockMode) {
    await mockDelay(200);
    const reports = getStoredMockReports();
    const totalVerified = reports.filter((r) =>
      ['verified', 'in_progress', 'resolved'].includes(r.status)
    ).length;
    const totalResolved = reports.filter((r) => r.status === 'resolved').length;
    return {
      totalVerified: Math.max(totalVerified, 98),
      totalResolved: Math.max(totalResolved, 51),
      stations: 4,
    };
  }

  return apiClient.get('/stats/public');
};
