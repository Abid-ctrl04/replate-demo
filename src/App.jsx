import { useEffect, useState } from 'react';
import {
  STORAGE_KEY, DEFAULT_ACCOUNT, loadDb, saveDb, createSeed, loadSession, saveSession,
  uid, listingStatus, findUser,
} from './data.js';
import { useNow } from './hooks.js';
import Header from './components/Header.jsx';
import Toast from './components/Toast.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import ProviderDashboard from './pages/ProviderDashboard.jsx';
import CharityDashboard from './pages/CharityDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

export default function App() {
  const [db, setDb] = useState(loadDb);
  const [session, setSession] = useState(loadSession);
  const [page, setPage] = useState(() => (loadSession() ? 'dashboard' : 'home'));
  const [loginRole, setLoginRole] = useState('provider');
  const [toast, setToast] = useState(null);
  const now = useNow(1000);

  useEffect(() => { saveDb(db); }, [db]);
  useEffect(() => { saveSession(session); }, [session]);
  // Keep two open tabs (e.g. Provider + Charity) in sync
  useEffect(() => {
    const onStorage = (e) => { if (e.key === STORAGE_KEY) setDb(loadDb()); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => { window.scrollTo(0, 0); }, [page, session?.role, session?.id]);

  const user = findUser(db, session);
  const notify = (msg, type = 'success') => setToast({ msg, type, key: Date.now() });
  const mutate = (fn) => setDb((prev) => { const next = structuredClone(prev); fn(next); return next; });

  const actions = {
    addListing(data) {
      const id = uid('l');
      mutate((d) => {
        d.listings.unshift({ id, providerId: session.id, status: 'available', claimedBy: null, createdAt: Date.now(), ...data });
      });
      notify('Listing published. Charities are ranked by match score.');
      return id;
    },
    requestFood(listingId, note) {
      const l = db.listings.find((x) => x.id === listingId);
      const c = db.charities.find((x) => x.id === session.id);
      const st = l ? listingStatus(l, Date.now()) : 'missing';
      if (!c || !c.verified) return notify('Only verified charities can request food.', 'error');
      if (st !== 'available') return notify(`This food is ${st} and cannot be requested.`, 'error');
      if (db.requests.some((r) => r.listingId === listingId && r.charityId === c.id && r.status === 'pending')) {
        return notify('You already have a pending request for this food.', 'error');
      }
      const id = uid('r');
      mutate((d) => {
        d.requests.unshift({ id, listingId, charityId: c.id, status: 'pending', note: (note || '').trim(), createdAt: Date.now() });
      });
      return notify('Request sent to the provider.');
    },
    decideRequest(reqId, approve) {
      const r = db.requests.find((x) => x.id === reqId);
      const l = r && db.listings.find((x) => x.id === r.listingId);
      if (!r || !l) return;
      if (!approve) {
        mutate((d) => { d.requests.find((x) => x.id === reqId).status = 'rejected'; });
        notify('Request rejected.', 'info');
        return;
      }
      const st = listingStatus(l, Date.now());
      if (st !== 'available') { notify(`Cannot approve: this listing is ${st}.`, 'error'); return; }
      mutate((d) => {
        const L = d.listings.find((x) => x.id === l.id);
        L.status = 'claimed';
        L.claimedBy = r.charityId;
        d.requests.forEach((x) => {
          if (x.listingId === l.id && x.status === 'pending') x.status = x.id === reqId ? 'approved' : 'rejected';
        });
      });
      notify('Approved. Food reserved — other requests closed automatically.');
    },
    markCollected(reqId) {
      mutate((d) => {
        const R = d.requests.find((x) => x.id === reqId);
        R.status = 'collected';
        R.collectedAt = Date.now();
        const L = d.listings.find((x) => x.id === R.listingId);
        L.status = 'completed';
        L.completedAt = Date.now();
      });
      notify('Pickup confirmed — donation completed.');
    },
    toggleVerify(cid) {
      const c = db.charities.find((x) => x.id === cid);
      mutate((d) => { const C = d.charities.find((x) => x.id === cid); C.verified = !C.verified; });
      notify(c.verified ? `${c.name}: verification revoked.` : `${c.name} is now verified.`, 'info');
    },
    reset() {
      if (!window.confirm('Reset all demo data to the original sample? Countdowns will restart.')) return;
      setDb(createSeed());
      notify('Demo data reset.', 'info');
    },
  };

  const goLogin = (role = 'provider') => { setLoginRole(role); setPage('login'); };
  const login = (s) => { setSession(s); setPage('dashboard'); };
  const logout = () => { setSession(null); setPage('home'); };
  const switchAccount = (role, id = DEFAULT_ACCOUNT[role]) => { setSession({ role, id }); setPage('dashboard'); };

  let content;
  if (page === 'login' || (page === 'dashboard' && !user)) {
    content = <Login key={loginRole} db={db} initialRole={loginRole} onLogin={login} />;
  } else if (page === 'dashboard') {
    const k = `${session.role}-${user.id}`;
    if (session.role === 'provider') content = <ProviderDashboard key={k} db={db} now={now} user={user} actions={actions} />;
    else if (session.role === 'charity') content = <CharityDashboard key={k} db={db} now={now} user={user} actions={actions} />;
    else content = <AdminDashboard key={k} db={db} now={now} actions={actions} />;
  } else {
    content = <Home db={db} now={now} user={user} goLogin={goLogin} goDashboard={() => setPage('dashboard')} />;
  }

  return (
    <div className="app">
      <Header db={db} session={user ? session : null} user={user} page={page} setPage={setPage}
        goLogin={goLogin} onSwitch={switchAccount} onLogout={logout} onReset={actions.reset} />
      <main className="container main">{content}</main>
      <footer className="footer">
        <div className="container">RePlate · Think before you waste your food · CSE 346 · Team Quiet Storm · Progress demo (sample data, no backend)</div>
      </footer>
      <Toast toast={toast} />
    </div>
  );
}
