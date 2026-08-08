// scripts/rideMath.js

export const METERS_TO_MILES = 0.000621371;
export const MS_TO_MPH = 2.23694;

// Your exact distance function (Haversine), returns meters
export function calcDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function metersToMiles(meters) {
  return meters * METERS_TO_MILES;
}

export function msToMph(ms) {
  return ms && ms > 0 ? ms * MS_TO_MPH : 0;
}

// Matches your rule: if (dist > 1) add it
export function shouldAddDistance(distMeters, thresholdMeters = 1) {
  return distMeters > thresholdMeters;
}

export function averageSpeedMph(distanceMeters, timeSeconds) {
  const miles = metersToMiles(distanceMeters);
  return miles > 0 && timeSeconds > 0 ? miles / (timeSeconds / 3600) : 0;
}