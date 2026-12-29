export const CHILIKA_MAP_DEFAULTS = {
  center: [19.70, 85.30],
  zoom: 10,
  minZoom: 8,
  maxZoom: 17,
};

export const CHILIKA_LAGOON_BOUNDS = [
  [19.46, 85.06],
  [19.93, 85.54],
];

export const CHILIKA_MAX_BOUNDS = [
  [18.50, 83.80],
  [20.80, 86.80],
];

export const CHILIKA_BOUNDING_BOX = {
  minLat: 19.35,
  maxLat: 20.00,
  minLng: 84.95,
  maxLng: 85.70,
};

export const isInChilikaBounds = (lat, lng) => {
  if (lat == null || lng == null) return false;
  const numLat = Number(lat);
  const numLng = Number(lng);
  return (
    numLat >= CHILIKA_BOUNDING_BOX.minLat &&
    numLat <= CHILIKA_BOUNDING_BOX.maxLat &&
    numLng >= CHILIKA_BOUNDING_BOX.minLng &&
    numLng <= CHILIKA_BOUNDING_BOX.maxLng
  );
};
