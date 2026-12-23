// Smart matching: Score = 0.40 x Distance + 0.35 x Time + 0.25 x Capacity
// Every part is scaled 0..1 where "closer is better" (1 = best).
export const WEIGHTS = { distance: 0.4, time: 0.35, capacity: 0.25 };
export const MAX_KM = 10;     // 0 km -> 1.0, 10 km or more -> 0
export const MIN_PER_KM = 4;  // rough Dhaka city travel time per km

const clamp = (x) => Math.max(0, Math.min(1, x));

export function distanceKm(a, b) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function scoreCharity(listing, provider, charity, now) {
  const km = distanceKm(provider, charity);
  const minutesLeft = Math.max(0, (listing.deadline - now) / 60000);
  const etaMins = charity.prepMins + km * MIN_PER_KM;              // when the charity can arrive
  const distance = clamp(1 - km / MAX_KM);                          // closer place = better
  const time = minutesLeft > 0 ? clamp(1 - etaMins / minutesLeft) : 0; // earlier arrival vs time left = better
  const q = Number(listing.quantity);
  const capacity = Math.min(q, charity.capacity) / Math.max(q, charity.capacity); // capacity closer to quantity = better
  const total = WEIGHTS.distance * distance + WEIGHTS.time * time + WEIGHTS.capacity * capacity;
  return { km, minutesLeft, etaMins, distance, time, capacity, total, feasible: etaMins <= minutesLeft };
}

// Only verified charities are eligible
export function rankCharities(listing, provider, charities, now) {
  return charities
    .filter((c) => c.verified)
    .map((c) => ({ charity: c, ...scoreCharity(listing, provider, c, now) }))
    .sort((a, b) => b.total - a.total);
}
