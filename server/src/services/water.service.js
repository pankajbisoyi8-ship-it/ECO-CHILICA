const prisma = require('../config/prisma');
const ApiError = require('../utils/apiError');
const { serializeStation, serializeReading } = require('../utils/serializers');

const STATION_INCLUDE = {
  readings: {
    orderBy: { recordedAt: 'desc' },
    take: 50,
  },
};

async function listStations({ includeInactive = false } = {}) {
  const where = includeInactive ? {} : { isActive: true };
  const stations = await prisma.waterStation.findMany({
    where,
    include: STATION_INCLUDE,
    orderBy: { id: 'asc' },
  });
  return stations.map((s) => serializeStation(s, { includeReadings: true }));
}

async function getStationById(id) {
  const station = await prisma.waterStation.findUnique({
    where: { id },
    include: STATION_INCLUDE,
  });
  if (!station) {
    throw new ApiError(404, 'Water monitoring station not found.');
  }
  return serializeStation(station, { includeReadings: true });
}

async function getStationReadings(stationId, { from, to, limit = 100 }) {
  const station = await prisma.waterStation.findUnique({
    where: { id: stationId },
    select: { id: true },
  });
  if (!station) {
    throw new ApiError(404, 'Water monitoring station not found.');
  }

  const where = { stationId };
  if (from || to) {
    where.recordedAt = {};
    if (from) where.recordedAt.gte = new Date(from);
    if (to) where.recordedAt.lte = new Date(to);
  }

  const take = Math.min(Math.max(Number(limit) || 100, 1), 500);
  const [readings, total] = await Promise.all([
    prisma.waterReading.findMany({
      where,
      orderBy: { recordedAt: 'asc' }, // ascending for trend charts per spec B6
      take,
    }),
    prisma.waterReading.count({ where }),
  ]);

  return {
    data: readings.map(serializeReading),
    page: 1,
    limit: take,
    total,
  };
}

async function createStation(payload) {
  if (payload.locationId) {
    const loc = await prisma.location.findUnique({ where: { id: payload.locationId } });
    if (!loc) throw new ApiError(400, 'Linked location does not exist.', { locationId: 'Not found' });
  }

  const station = await prisma.waterStation.create({
    data: {
      key: payload.key || null,
      stationCode: payload.stationCode || null,
      name: payload.name,
      sector: payload.sector || null,
      monitoringAgency: payload.monitoringAgency || null,
      sensorType: payload.sensorType || null,
      healthScore: payload.healthScore ?? null,
      healthGrade: payload.healthGrade || null,
      locationId: payload.locationId || null,
      latitude: payload.latitude,
      longitude: payload.longitude,
      isActive: payload.isActive ?? true,
    },
    include: STATION_INCLUDE,
  });

  return serializeStation(station, { includeReadings: true });
}

async function updateStation(id, payload) {
  const existing = await prisma.waterStation.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Water monitoring station not found.');

  if (payload.locationId) {
    const loc = await prisma.location.findUnique({ where: { id: payload.locationId } });
    if (!loc) throw new ApiError(400, 'Linked location does not exist.', { locationId: 'Not found' });
  }

  const station = await prisma.waterStation.update({
    where: { id },
    data: payload,
    include: STATION_INCLUDE,
  });

  return serializeStation(station, { includeReadings: true });
}

async function addReading(payload, userId) {
  const station = await prisma.waterStation.findUnique({
    where: { id: payload.stationId },
  });
  if (!station) {
    throw new ApiError(404, 'Water monitoring station not found.', { stationId: 'Not found' });
  }

  const hasAnyValue = [
    payload.ph,
    payload.temperatureC,
    payload.salinityPpt,
    payload.turbidityNtu,
    payload.dissolvedOxygenMgl,
    payload.secchiDepthCm,
    payload.bodMgl,
    payload.nitrateUmol,
    payload.phosphateUmol,
    payload.chlorophyllUgL,
  ].some((v) => v !== null && v !== undefined);

  if (!hasAnyValue) {
    throw new ApiError(400, 'At least one water measurement parameter is required.');
  }

  const reading = await prisma.waterReading.create({
    data: {
      stationId: payload.stationId,
      ph: payload.ph ?? null,
      temperatureC: payload.temperatureC ?? null,
      salinityPpt: payload.salinityPpt ?? null,
      turbidityNtu: payload.turbidityNtu ?? null,
      dissolvedOxygenMgl: payload.dissolvedOxygenMgl ?? null,
      secchiDepthCm: payload.secchiDepthCm ?? null,
      bodMgl: payload.bodMgl ?? null,
      nitrateUmol: payload.nitrateUmol ?? null,
      phosphateUmol: payload.phosphateUmol ?? null,
      chlorophyllUgL: payload.chlorophyllUgL ?? null,
      source: 'manual',
      sourceLabel: payload.sourceLabel || 'Manual Entry',
      enteredById: userId || null,
      recordedAt: payload.recordedAt ? new Date(payload.recordedAt) : new Date(),
    },
  });

  return serializeReading(reading);
}

module.exports = {
  listStations,
  getStationById,
  getStationReadings,
  createStation,
  updateStation,
  addReading,
};
