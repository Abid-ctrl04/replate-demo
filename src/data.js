// Sample data + localStorage helpers. No backend, no database.
export const STORAGE_KEY = 'replate-demo-v1';
export const SESSION_KEY = 'replate-session-v1';
export const MIN = 60 * 1000;

export const CATEGORIES = ['Cooked meals', 'Bakery', 'Fruits & vegetables', 'Packaged food', 'Dairy', 'Other'];
export const CATEGORY_ICON = {
  'Cooked meals': '🍛', Bakery: '🥐', 'Fruits & vegetables': '🥕',
  'Packaged food': '📦', Dairy: '🥛', Other: '🍽️',
};
export const DEFAULT_ACCOUNT = { provider: 'p1', charity: 'c1', admin: 'admin' };
export const ADMIN_USER = { id: 'admin', name: 'RePlate Admin', area: 'Head office' };

const KM_LAT = 1 / 111.195; // degrees of latitude per km

export function createSeed() {
  const now = Date.now();
  const base = { lat: 23.7465, lng: 90.376 }; // Dhanmondi, Dhaka
  const providers = [
    { id: 'p1', name: 'Dhaka Grill House', type: 'Restaurant', area: 'Dhanmondi 27, Dhaka', lat: base.lat, lng: base.lng },
    { id: 'p2', name: 'Golden Crust Bakery', type: 'Bakery', area: 'Lalmatia, Dhaka', lat: base.lat + 0.6 * KM_LAT, lng: base.lng - 0.012 },
  ];
  // Charities A, B, C reproduce the proposal example: 1 / 3 / 5 km, capacity 40 / 25 / 50
  const charities = [
    { id: 'c1', label: 'Charity A', name: 'Alo Food Bank', area: 'Kalabagan', lat: base.lat + 1 * KM_LAT, lng: base.lng, capacity: 40, prepMins: 15, verified: true },
    { id: 'c2', label: 'Charity B', name: 'Seba Community Kitchen', area: 'Farmgate', lat: base.lat + 3 * KM_LAT, lng: base.lng, capacity: 25, prepMins: 10, verified: true },
    { id: 'c3', label: 'Charity C', name: 'Nirapod Shelter Home', area: 'Tejgaon', lat: base.lat + 5 * KM_LAT, lng: base.lng, capacity: 50, prepMins: 20, verified: true },
    { id: 'c4', label: 'New applicant', name: 'Notun Asha Trust', area: 'Mohammadpur', lat: base.lat + 0.5 * KM_LAT, lng: base.lng - 0.02, capacity: 30, prepMins: 15, verified: false },
  ];
  const L = (o) => ({ status: 'available', claimedBy: null, notes: '', createdAt: now - 20 * MIN, ...o });
  const listings = [
    L({ id: 'l1', providerId: 'p1', title: 'Chicken biryani meal boxes', category: 'Cooked meals', quantity: 40, unit: 'meal boxes', preparedAt: now - 30 * MIN, deadline: now + 120 * MIN, notes: 'Proposal example: 40 boxes, 2-hour safe window. Sealed boxes, pickup from back gate.' }),
    L({ id: 'l2', providerId: 'p2', title: 'Bread loaves & buns', category: 'Bakery', quantity: 25, unit: 'packs', preparedAt: now - 180 * MIN, deadline: now + 35 * MIN, notes: 'Urgent — shop closes soon.' }),
    L({ id: 'l3', providerId: 'p1', title: 'Vegetable khichuri', category: 'Cooked meals', quantity: 20, unit: 'meal boxes', preparedAt: now - 15 * MIN, deadline: now + 300 * MIN }),
    L({ id: 'l4', providerId: 'p2', title: 'Cream pastries', category: 'Bakery', quantity: 15, unit: 'pieces', preparedAt: now - 300 * MIN, deadline: now - 20 * MIN, notes: 'Needed refrigeration.' }),
    L({ id: 'l5', providerId: 'p1', title: 'Wedding buffet — rice & curry trays', category: 'Cooked meals', quantity: 30, unit: 'trays', preparedAt: now - 60 * MIN, deadline: now + 180 * MIN, status: 'claimed', claimedBy: 'c2' }),
    L({ id: 'l6', providerId: 'p2', title: 'Seasonal fruit platters', category: 'Fruits & vegetables', quantity: 12, unit: 'platters', preparedAt: now - 360 * MIN, deadline: now - 60 * MIN, status: 'completed', claimedBy: 'c1', createdAt: now - 400 * MIN }),
  ];
  const requests = [
    { id: 'r1', listingId: 'l5', charityId: 'c2', status: 'approved', note: 'Our van is ready.', createdAt: now - 50 * MIN },
    { id: 'r2', listingId: 'l3', charityId: 'c3', status: 'pending', note: 'Can collect within 40 minutes.', createdAt: now - 10 * MIN },
    { id: 'r3', listingId: 'l6', charityId: 'c1', status: 'collected', note: '', createdAt: now - 380 * MIN },
    { id: 'r4', listingId: 'l1', charityId: 'c2', status: 'pending', note: 'We feed 25 children tonight.', createdAt: now - 5 * MIN },
  ];
  return { providers, charities, listings, requests, seededAt: now };
}

export function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && ['providers', 'charities', 'listings', 'requests'].every((k) => Array.isArray(d[k]))) return d;
    }
  } catch (e) { /* fall through to seed */ }
  return createSeed();
}
export function saveDb(db) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (e) { /* ignore */ }
}
// Session lives in sessionStorage so two browser tabs can use different roles at once.
export function loadSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || null; } catch (e) { return null; }
}
export function saveSession(s) {
  try {
    if (s) sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch (e) { /* ignore */ }
}

export const uid = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function findUser(db, session) {
  if (!session) return null;
  if (session.role === 'admin') return ADMIN_USER;
  const list = session.role === 'provider' ? db.providers : db.charities;
  return list.find((u) => u.id === session.id) || null;
}

// available -> claimed (approved) -> completed (collected); available -> expired (deadline passed)
export function listingStatus(l, now) {
  if (l.status === 'completed') return 'completed';
  if (l.status === 'claimed') return 'claimed';
  if (now >= l.deadline) return 'expired';
  return 'available';
}

const ORDER = { available: 0, claimed: 1, expired: 2, completed: 3 };
// Urgent (closest deadline) first, as in the proposal
export function sortListings(list, now) {
  return [...list].sort((a, b) =>
    ORDER[listingStatus(a, now)] - ORDER[listingStatus(b, now)] || a.deadline - b.deadline);
}

export function computeStats(db, now) {
  const st = db.listings.map((l) => listingStatus(l, now));
  const count = (s) => st.filter((x) => x === s).length;
  const rescued = db.listings.reduce((sum, l, i) => (st[i] === 'completed' ? sum + Number(l.quantity) : sum), 0);
  const reserved = db.listings.reduce((sum, l, i) => (st[i] === 'claimed' ? sum + Number(l.quantity) : sum), 0);
  return {
    total: db.listings.length,
    available: count('available'), claimed: count('claimed'),
    completed: count('completed'), expired: count('expired'),
    rescued, reserved,
    pending: db.requests.filter((r) => r.status === 'pending').length,
    verified: db.charities.filter((c) => c.verified).length,
    unverified: db.charities.filter((c) => !c.verified).length,
    providers: db.providers.length,
  };
}
