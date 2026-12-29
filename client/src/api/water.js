import { apiClient, isMockMode, mockDelay } from './client';
import initialStations from '../mocks/stations.json';

const STATIONS_KEY = 'ecowatch_mock_stations_v2';

const getStationsStore = () => {
  const data = localStorage.getItem(STATIONS_KEY);
  if (!data) {
    localStorage.setItem(STATIONS_KEY, JSON.stringify(initialStations));
    return initialStations;
  }
  try {
    return JSON.parse(data);
  } catch {
    return initialStations;
  }
};

const saveStationsStore = (data) => localStorage.setItem(STATIONS_KEY, JSON.stringify(data));

// Water quality calculation according to Person 1 & 4 specification
// pH: 6.5-8.5 good, 6.0-6.49 or 8.51-9.0 moderate, <6.0 or >9.0 poor
// DO: >5 good, 3-5 moderate, <3 poor
// Turbidity: <25 good, 25-100 moderate, >100 poor
export const computeQuality = ({ ph, dissolvedOxygenMgl, turbidityNtu }) => {
  const grades = [];

  if (ph != null && !isNaN(ph)) {
    const val = Number(ph);
    if (val >= 6.5 && val <= 8.5) grades.push('good');
    else if ((val >= 6.0 && val < 6.5) || (val > 8.5 && val <= 9.0)) grades.push('moderate');
    else grades.push('poor');
  }

  if (dissolvedOxygenMgl != null && !isNaN(dissolvedOxygenMgl)) {
    const val = Number(dissolvedOxygenMgl);
    if (val > 5.0) grades.push('good');
    else if (val >= 3.0 && val <= 5.0) grades.push('moderate');
    else grades.push('poor');
  }

  if (turbidityNtu != null && !isNaN(turbidityNtu)) {
    const val = Number(turbidityNtu);
    if (val < 25.0) grades.push('good');
    else if (val >= 25.0 && val <= 100.0) grades.push('moderate');
    else grades.push('poor');
  }

  if (!grades.length) return 'good';
  if (grades.includes('poor')) return 'poor';
  if (grades.includes('moderate')) return 'moderate';
  return 'good';
};

export const getStations = async () => {
  if (isMockMode) {
    await mockDelay(200);
    return getStationsStore();
  }
  const res = await apiClient.get('/water/stations');
  return res.data || res;
};

export const getStationById = async (id) => {
  if (isMockMode) {
    await mockDelay(200);
    const stations = getStationsStore();
    const st = stations.find((s) => String(s.id) === String(id));
    if (!st) throw { status: 404, message: 'Station not found' };
    return st;
  }
  const res = await apiClient.get(`/water/stations/${id}`);
  return res.data || res;
};

export const addReading = async (stationId, readingData) => {
  if (isMockMode) {
    await mockDelay(400);
    const stations = getStationsStore();
    const idx = stations.findIndex((s) => String(s.id) === String(stationId));
    if (idx === -1) throw { status: 404, message: 'Station not found' };

    const quality = computeQuality(readingData);
    const newReading = {
      id: Date.now(),
      stationId: Number(stationId),
      ph: readingData.ph ? Number(readingData.ph) : null,
      temperatureC: readingData.temperatureC ? Number(readingData.temperatureC) : null,
      salinityPpt: readingData.salinityPpt ? Number(readingData.salinityPpt) : null,
      turbidityNtu: readingData.turbidityNtu ? Number(readingData.turbidityNtu) : null,
      dissolvedOxygenMgl: readingData.dissolvedOxygenMgl ? Number(readingData.dissolvedOxygenMgl) : null,
      recordedAt: readingData.recordedAt || new Date().toISOString(),
      source: 'manual',
      quality,
    };

    stations[idx].latestReading = newReading;
    stations[idx].readings = [newReading, ...(stations[idx].readings || [])];

    saveStationsStore(stations);
    return newReading;
  }

  return apiClient.post('/water/readings', { stationId, ...readingData });
};

export const createStation = async (stationData) => {
  if (isMockMode) {
    await mockDelay(300);
    const stations = getStationsStore();
    const newStation = {
      id: Date.now(),
      ...stationData,
      isActive: true,
      latestReading: null,
      readings: [],
    };
    stations.push(newStation);
    saveStationsStore(stations);
    return newStation;
  }
  return apiClient.post('/water/stations', stationData);
};
