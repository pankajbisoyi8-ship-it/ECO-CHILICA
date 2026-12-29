const CHILIKA_BOUNDING_BOX = {
  minLat: 19.35,
  maxLat: 20.0,
  minLng: 84.95,
  maxLng: 85.7,
};

function isInChilikaBounds(lat, lng) {
  const numLat = Number(lat);
  const numLng = Number(lng);
  if (!Number.isFinite(numLat) || !Number.isFinite(numLng)) return false;
  return (
    numLat >= CHILIKA_BOUNDING_BOX.minLat &&
    numLat <= CHILIKA_BOUNDING_BOX.maxLat &&
    numLng >= CHILIKA_BOUNDING_BOX.minLng &&
    numLng <= CHILIKA_BOUNDING_BOX.maxLng
  );
}

/**
 * Parses bbox query param in format "minLng,minLat,maxLng,maxLat".
 * Returns { minLng, minLat, maxLng, maxLat } or null if invalid.
 */
function parseBbox(bboxStr) {
  if (!bboxStr || typeof bboxStr !== 'string') return null;
  const parts = bboxStr.split(',').map((v) => Number(v.trim()));
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return null;
  const [minLng, minLat, maxLng, maxLat] = parts;
  if (minLng > maxLng || minLat > maxLat) return null;
  return { minLng, minLat, maxLng, maxLat };
}

module.exports = {
  CHILIKA_BOUNDING_BOX,
  isInChilikaBounds,
  parseBbox,
};
