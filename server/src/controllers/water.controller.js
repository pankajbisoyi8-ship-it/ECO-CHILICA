const asyncHandler = require('../utils/asyncHandler');
const waterService = require('../services/water.service');

const listStations = asyncHandler(async (req, res) => {
  const data = await waterService.listStations({
    includeInactive: req.query.includeInactive === 'true',
  });
  res.json({ data });
});

const getStationById = asyncHandler(async (req, res) => {
  const data = await waterService.getStationById(Number(req.params.id));
  res.json({ data });
});

const getStationReadings = asyncHandler(async (req, res) => {
  const result = await waterService.getStationReadings(Number(req.params.id), {
    from: req.query.from,
    to: req.query.to,
    limit: req.query.limit,
  });
  res.json(result);
});

const createStation = asyncHandler(async (req, res) => {
  const data = await waterService.createStation(req.body);
  res.status(201).json({ data });
});

const updateStation = asyncHandler(async (req, res) => {
  const data = await waterService.updateStation(Number(req.params.id), req.body);
  res.json({ data });
});

const addReading = asyncHandler(async (req, res) => {
  const data = await waterService.addReading(req.body, req.user?.id);
  res.status(201).json({ data });
});

const ingestReadings = (req, res) => {
  res.status(501).json({
    error: 'Not implemented in Phase 1',
    details: {
      plannedHeader: 'x-api-key',
      plannedBody: {
        stationId: 1,
        readings: [
          {
            ph: 7.8,
            temperatureC: 27.0,
            salinityPpt: 12.0,
            turbidityNtu: 18.0,
            dissolvedOxygenMgl: 6.2,
            recordedAt: '2026-12-24T08:00:00.000Z',
          },
        ],
      },
    },
  });
};

module.exports = {
  listStations,
  getStationById,
  getStationReadings,
  createStation,
  updateStation,
  addReading,
  ingestReadings,
};
