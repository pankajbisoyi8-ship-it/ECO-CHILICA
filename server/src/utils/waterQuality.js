/**
 * Configurable water quality thresholds (Chilika EcoWatch / CPCB guidelines).
 * Keep all grading bands here so updates are single-point changes.
 *
 * Graded parameters: pH, Dissolved Oxygen (DO), Turbidity.
 * Salinity is reported but NOT graded because Chilika salinity varies naturally by zone & season.
 */
const WATER_QUALITY_THRESHOLDS = {
  ph: {
    good: [6.5, 8.5],
    moderate: [
      [6.0, 6.499999],
      [8.500001, 9.0],
    ],
  },
  dissolvedOxygenMgl: {
    goodMinExclusive: 5.0, // > 5
    moderateMinInclusive: 3.0, // 3 to 5
  },
  turbidityNtu: {
    goodMaxExclusive: 25.0, // < 25
    moderateMaxInclusive: 100.0, // 25 to 100
  },
};

const READING_RANGES = {
  ph: [0, 14],
  temperatureC: [0, 50],
  salinityPpt: [0, 45],
  turbidityNtu: [0, 3000],
  dissolvedOxygenMgl: [0, 20],
  secchiDepthCm: [0, 1000],
  bodMgl: [0, 100],
  nitrateUmol: [0, 500],
  phosphateUmol: [0, 200],
  chlorophyllUgL: [0, 500],
};

function gradePh(val) {
  const [gMin, gMax] = WATER_QUALITY_THRESHOLDS.ph.good;
  if (val >= gMin && val <= gMax) return 'good';
  if (WATER_QUALITY_THRESHOLDS.ph.moderate.some(([min, max]) => val >= min && val <= max)) {
    return 'moderate';
  }
  return 'poor';
}

function gradeDo(val) {
  if (val > WATER_QUALITY_THRESHOLDS.dissolvedOxygenMgl.goodMinExclusive) return 'good';
  if (val >= WATER_QUALITY_THRESHOLDS.dissolvedOxygenMgl.moderateMinInclusive) return 'moderate';
  return 'poor';
}

function gradeTurbidity(val) {
  if (val < WATER_QUALITY_THRESHOLDS.turbidityNtu.goodMaxExclusive) return 'good';
  if (val <= WATER_QUALITY_THRESHOLDS.turbidityNtu.moderateMaxInclusive) return 'moderate';
  return 'poor';
}

function toNum(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * Computes overall water quality label ('good' | 'moderate' | 'poor' | null).
 * Overall label is the worst grade among available pH, DO, and turbidity readings.
 */
function computeWaterQuality({ ph, dissolvedOxygenMgl, turbidityNtu } = {}) {
  const grades = [];

  const nPh = toNum(ph);
  if (nPh !== null) grades.push(gradePh(nPh));

  const nDo = toNum(dissolvedOxygenMgl);
  if (nDo !== null) grades.push(gradeDo(nDo));

  const nTurb = toNum(turbidityNtu);
  if (nTurb !== null) grades.push(gradeTurbidity(nTurb));

  if (grades.length === 0) return null;
  if (grades.includes('poor')) return 'poor';
  if (grades.includes('moderate')) return 'moderate';
  return 'good';
}

module.exports = {
  WATER_QUALITY_THRESHOLDS,
  READING_RANGES,
  computeWaterQuality,
};
