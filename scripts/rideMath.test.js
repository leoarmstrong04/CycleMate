import {
  averageSpeedMph,
  calcDistance,
  metersToMiles,
  msToMph,
  shouldAddDistance,
} from "../scripts/rideMath";

describe("rideMath", () => {
  test("calcDistance returns ~0 for same coordinates", () => {
    const d = calcDistance(55.9533, -3.1883, 55.9533, -3.1883);
    expect(d).toBeCloseTo(0, 4);
  });

  test("calcDistance approx known distance: 1° longitude at equator ~111.32 km", () => {
    const dMeters = calcDistance(0, 0, 0, 1);
    expect(dMeters / 1000).toBeCloseTo(111.19, 1);
  });

  test("metersToMiles converts correctly", () => {
    expect(metersToMiles(1609.344)).toBeCloseTo(1, 4);
  });

  test("msToMph converts correctly and handles zero/null", () => {
    expect(msToMph(10)).toBeCloseTo(22.3694, 4);
    expect(msToMph(0)).toBe(0);
    expect(msToMph(null)).toBe(0);
    expect(msToMph(undefined)).toBe(0);
  });

  test("shouldAddDistance applies jitter threshold", () => {
    expect(shouldAddDistance(0.5, 1)).toBe(false);
    expect(shouldAddDistance(1.0, 1)).toBe(false); 
    expect(shouldAddDistance(1.01, 1)).toBe(true);
  });

  test("averageSpeedMph returns correct mph for 1 mile in 1 hour", () => {
    const oneMileMeters = 1609.344;
    const oneHourSeconds = 3600;
    expect(averageSpeedMph(oneMileMeters, oneHourSeconds)).toBeCloseTo(1, 3);
  });

  test("averageSpeedMph safely handles zero values", () => {
    expect(averageSpeedMph(0, 3600)).toBe(0);
    expect(averageSpeedMph(1000, 0)).toBe(0);
  });
});