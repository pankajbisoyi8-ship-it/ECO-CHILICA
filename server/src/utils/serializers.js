const { computeWaterQuality } = require('./waterQuality');

const toNumberOrNull = (val) => {
  if (val === null || val === undefined) return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
};

const toIso = (val) => (val instanceof Date ? val.toISOString() : val || null);

function serializeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: toIso(user.createdAt),
    updatedAt: toIso(user.updatedAt),
  };
}

function serializeCategory(cat) {
  if (!cat) return null;
  return {
    id: cat.id,
    nameEn: cat.nameEn,
    nameOr: cat.nameOr || '',
    icon: cat.icon || '',
    description: cat.description || '',
  };
}

/**
 * STRICT PUBLIC REPORT SERIALIZER
 * Never exposes reporterName, reporterContact, adminNote, handledBy, or statusLog.
 */
function serializePublicReport(report) {
  if (!report) return null;
  return {
    id: report.id,
    referenceCode: report.referenceCode,
    categoryId: report.categoryId,
    category: serializeCategory(report.category),
    description: report.description,
    latitude: toNumberOrNull(report.latitude),
    longitude: toNumberOrNull(report.longitude),
    locationName: report.locationName || null,
    status: report.status,
    severity: report.severity || null,
    photos: Array.isArray(report.photos)
      ? report.photos.map((p) => (typeof p === 'string' ? p : p.url)).filter(Boolean)
      : [],
    createdAt: toIso(report.createdAt),
  };
}

/**
 * ADMIN REPORT SERIALIZER
 * Includes confidential reporter details, internal note, handler, and audit log.
 */
function serializeAdminReport(report) {
  if (!report) return null;
  return {
    ...serializePublicReport(report),
    updatedAt: toIso(report.updatedAt),
    reporterName: report.reporterName || null,
    reporterContact: report.reporterContact || null,
    adminNote: report.adminNote || '',
    handledBy: report.handledBy
      ? { id: report.handledBy.id, name: report.handledBy.name }
      : null,
    statusLog: Array.isArray(report.statusLog)
      ? report.statusLog.map((entry) => ({
          id: entry.id,
          oldStatus: entry.oldStatus,
          newStatus: entry.newStatus,
          changedBy: entry.changedBy ? entry.changedBy.name : 'System',
          note: entry.note || '',
          changedAt: toIso(entry.changedAt),
        }))
      : [],
  };
}

function serializeTrackingReport(report) {
  if (!report) return null;
  return {
    referenceCode: report.referenceCode,
    status: report.status,
    categoryNameEn: report.category ? report.category.nameEn : '',
    categoryNameOr: report.category ? report.category.nameOr || '' : '',
    locationName: report.locationName || null,
    createdAt: toIso(report.createdAt),
    updatedAt: toIso(report.updatedAt),
  };
}

function serializeReading(reading) {
  if (!reading) return null;
  const ph = toNumberOrNull(reading.ph);
  const temperatureC = toNumberOrNull(reading.temperatureC);
  const salinityPpt = toNumberOrNull(reading.salinityPpt);
  const turbidityNtu = toNumberOrNull(reading.turbidityNtu);
  const dissolvedOxygenMgl = toNumberOrNull(reading.dissolvedOxygenMgl);

  return {
    id: reading.id,
    stationId: reading.stationId,
    ph,
    temperatureC,
    salinityPpt,
    turbidityNtu,
    dissolvedOxygenMgl,
    secchiDepthCm: toNumberOrNull(reading.secchiDepthCm),
    bodMgl: toNumberOrNull(reading.bodMgl),
    nitrateUmol: toNumberOrNull(reading.nitrateUmol),
    phosphateUmol: toNumberOrNull(reading.phosphateUmol),
    chlorophyllUgL: toNumberOrNull(reading.chlorophyllUgL),
    recordedAt: toIso(reading.recordedAt),
    source: reading.sourceLabel || reading.source || 'manual',
    sourceType: reading.source || 'manual',
    quality: computeWaterQuality({ ph, dissolvedOxygenMgl, turbidityNtu }),
  };
}

function computeLocationWaterStatus(location) {
  if (!location || !Array.isArray(location.stations) || location.stations.length === 0) {
    return null;
  }

  let latest = null;
  for (const station of location.stations) {
    if (!station.isActive) continue;
    const r = Array.isArray(station.readings) ? station.readings[0] : null;
    if (!r) continue;
    if (!latest || new Date(r.recordedAt) > new Date(latest.recordedAt)) {
      latest = r;
    }
  }

  if (!latest) return null;
  return computeWaterQuality({
    ph: latest.ph,
    dissolvedOxygenMgl: latest.dissolvedOxygenMgl,
    turbidityNtu: latest.turbidityNtu,
  });
}

function serializeLocation(loc, { includeRelations = false } = {}) {
  if (!loc) return null;
  const base = {
    id: loc.id,
    key: loc.key || null,
    nameEn: loc.nameEn,
    nameOr: loc.nameOr || '',
    type: loc.type,
    descriptionEn: loc.descriptionEn,
    descriptionOr: loc.descriptionOr || '',
    latitude: toNumberOrNull(loc.latitude),
    longitude: toNumberOrNull(loc.longitude),
    bestSeason: loc.bestSeason || null,
    imageUrl: loc.imageUrl || null,
    imageCredit: loc.imageCredit || null,
    isActive: loc.isActive,
    waterStatus: computeLocationWaterStatus(loc),
  };

  if (includeRelations) {
    base.species = Array.isArray(loc.species)
      ? loc.species.map((sl) => serializeSpecies(sl.species)).filter(Boolean)
      : [];
    base.listings = Array.isArray(loc.listings)
      ? loc.listings.map(serializeListing).filter(Boolean)
      : [];
  }

  return base;
}

function serializeSpecies(sp) {
  if (!sp) return null;
  return {
    id: sp.id,
    key: sp.key || null,
    category: sp.category,
    nameEn: sp.nameEn,
    nameOr: sp.nameOr || '',
    scientificName: sp.scientificName || null,
    descriptionEn: sp.descriptionEn,
    descriptionOr: sp.descriptionOr || '',
    season: sp.season || null,
    conservationStatus: sp.conservationStatus || null,
    imageUrl: sp.imageUrl || null,
    imagePosition: sp.imagePosition || null,
    imageCredit: sp.imageCredit || null,
    isActive: sp.isActive,
    locations: Array.isArray(sp.locations)
      ? sp.locations
          .map((sl) => {
            const l = sl.location || sl;
            if (!l || l.id === undefined) return null;
            return { id: l.id, key: l.key || null, nameEn: l.nameEn, nameOr: l.nameOr || '' };
          })
          .filter(Boolean)
      : [],
  };
}

function serializeListing(item) {
  if (!item) return null;
  return {
    id: item.id,
    type: item.type,
    name: item.name,
    description: item.description,
    locationId: item.locationId || null,
    address: item.address || null,
    phone: item.phone || null,
    priceInfo: item.priceInfo || null,
    latitude: toNumberOrNull(item.latitude),
    longitude: toNumberOrNull(item.longitude),
    imageUrl: item.imageUrl || null,
    imageCredit: item.imageCredit || null,
    isVerified: Boolean(item.isVerified),
    isActive: item.isActive,
    waterStatus: item.location ? computeLocationWaterStatus(item.location) : null,
  };
}

function serializeGuideline(g) {
  if (!g) return null;
  return {
    id: g.id,
    titleEn: g.titleEn,
    titleOr: g.titleOr || '',
    contentEn: g.contentEn,
    contentOr: g.contentOr || '',
    icon: g.icon || 'ShieldCheck',
    sortOrder: g.sortOrder,
  };
}

function serializeGalleryPhoto(p) {
  if (!p) return null;
  return {
    id: p.id,
    key: p.key || null,
    category: p.category,
    titleEn: p.titleEn,
    titleOr: p.titleOr || '',
    locationEn: p.locationEn,
    locationOr: p.locationOr || '',
    descriptionEn: p.descriptionEn || '',
    descriptionOr: p.descriptionOr || '',
    imageUrl: p.imageUrl,
    imageCredit: p.imageCredit || null,
    tags: Array.isArray(p.tags) ? p.tags : [],
    featured: Boolean(p.featured),
    bestTimeToVisit: p.bestTimeToVisit || null,
    isActive: p.isActive,
    createdAt: toIso(p.createdAt),
  };
}

function serializeStation(station, { includeReadings = true } = {}) {
  if (!station) return null;
  const serializedReadings = Array.isArray(station.readings)
    ? station.readings.map(serializeReading)
    : [];

  return {
    id: station.id,
    key: station.key || null,
    stationCode: station.stationCode || null,
    name: station.name,
    sector: station.sector || null,
    monitoringAgency: station.monitoringAgency || null,
    sensorType: station.sensorType || null,
    healthScore: station.healthScore ?? null,
    healthGrade: station.healthGrade || null,
    locationId: station.locationId || null,
    latitude: toNumberOrNull(station.latitude),
    longitude: toNumberOrNull(station.longitude),
    isActive: station.isActive,
    latestReading: serializedReadings[0] || null,
    ...(includeReadings ? { readings: serializedReadings } : {}),
  };
}

module.exports = {
  toNumberOrNull,
  serializeUser,
  serializeCategory,
  serializePublicReport,
  serializeAdminReport,
  serializeTrackingReport,
  serializeReading,
  serializeLocation,
  serializeSpecies,
  serializeListing,
  serializeGuideline,
  serializeGalleryPhoto,
  serializeStation,
};
