const API_URL = process.env.EXPO_PUBLIC_API_URL;


let rides = [];
let listeners = [];

// Save ride to MySQL via backend
export async function saveRide(ride) {
  const res = await fetch(`${API_URL}/rides`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ride),
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  await loadRides();
}

export async function loadRides() {
  const res = await fetch(`${API_URL}/rides`);
  rides = await res.json();
  listeners.forEach((cb) => cb());
}

export function getRides() {
  return rides;
}

export function getTotalDistance() {
  return rides.reduce((total, r) => total + parseFloat(r.distance_miles || 0), 0);
}

export function getTotalRides() {
  return rides.length;
}

export function getAverageSpeed() {
  if (rides.length === 0) return 0;
  const totalSpeed = rides.reduce(
    (sum, r) => sum + parseFloat(r.avg_speed_mph || 0),
    0
  );
  return totalSpeed / rides.length;
}

export function subscribe(callback) {
  listeners.push(callback);
  return () => {
    listeners = listeners.filter((cb) => cb !== callback);
  };
}
