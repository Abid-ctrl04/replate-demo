import { useState } from 'react';
import { ADMIN_USER } from '../data.js';

const ROLES = [
  { key: 'provider', icon: '🏪', title: 'Food Provider', desc: 'Restaurants, bakeries, hotels and event organisers.' },
  { key: 'charity', icon: '🤝', title: 'Charity', desc: 'Charities and non-profits that collect food.' },
  { key: 'admin', icon: '🛡️', title: 'Admin', desc: 'Verifies organisations, monitors activity.' },
];

export default function Login({ db, initialRole, onLogin }) {
  const [role, setRole] = useState(initialRole || 'provider');
  const accounts = role === 'provider' ? db.providers : role === 'charity' ? db.charities : [ADMIN_USER];
  const [accountId, setAccountId] = useState('');
  const selected = accounts.some((a) => a.id === accountId) ? accountId : accounts[0].id;
  const current = ROLES.find((r) => r.key === role);

  return (
    <section className="login">
      <div className="card login-card">
        <h1>Demo login</h1>
        <p className="muted">No password needed. Pick a role and an account.</p>
        <div className="role-grid">
          {ROLES.map((r) => (
            <button key={r.key} type="button" className={`role-option ${role === r.key ? 'selected' : ''}`} onClick={() => setRole(r.key)}>
              <span className="role-icon">{r.icon}</span>
              <strong>{r.title}</strong>
              <span className="small muted">{r.desc}</span>
            </button>
          ))}
        </div>
        <label className="field">
          <span>Account</span>
          <select value={selected} onChange={(e) => setAccountId(e.target.value)}>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}{a.label ? ` (${a.label})` : ''}{role === 'charity' && !a.verified ? ' — not verified' : ''}
              </option>
            ))}
          </select>
        </label>
        <button className="btn btn-primary btn-block" onClick={() => onLogin({ role, id: selected })}>
          Enter as {current.title}
        </button>
      </div>
    </section>
  );
}
