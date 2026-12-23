import { ADMIN_USER } from '../data.js';

export default function Header({ db, session, user, page, setPage, goLogin, onSwitch, onLogout, onReset }) {
  const accounts = !session ? [] : session.role === 'provider' ? db.providers : session.role === 'charity' ? db.charities : [ADMIN_USER];
  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <button className="brand" onClick={() => setPage('home')}>
          <span className="brand-mark">♻</span> RePlate
        </button>
        <nav className="topnav">
          <button className={page === 'home' ? 'active' : ''} onClick={() => setPage('home')}>Home</button>
          {session
            ? <button className={page === 'dashboard' ? 'active' : ''} onClick={() => setPage('dashboard')}>Dashboard</button>
            : <button className={page === 'login' ? 'active' : ''} onClick={() => goLogin('provider')}>Login</button>}
        </nav>
        <div className="topbar-actions">
          {session && (
            <>
              <select aria-label="Switch role" value={session.role} onChange={(e) => onSwitch(e.target.value)}>
                <option value="provider">Role: Provider</option>
                <option value="charity">Role: Charity</option>
                <option value="admin">Role: Admin</option>
              </select>
              {session.role !== 'admin' && (
                <select aria-label="Switch account" value={user.id} onChange={(e) => onSwitch(session.role, e.target.value)}>
                  {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              )}
            </>
          )}
          <button className="btn btn-ghost btn-sm" onClick={onReset} title="Restore the original sample data">↺ Reset demo</button>
          {session && <button className="btn btn-outline btn-sm" onClick={onLogout}>Log out</button>}
        </div>
      </div>
    </header>
  );
}
