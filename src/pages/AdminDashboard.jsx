import { computeStats, listingStatus, sortListings } from '../data.js';
import Countdown from '../components/Countdown.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

export default function AdminDashboard({ db, now, actions }) {
  const s = computeStats(db, now);
  const cards = [
    ['Total listings', s.total, 'All food posted'],
    ['Available now', s.available, 'Open for requests'],
    ['Claimed', s.claimed, `${s.reserved} units awaiting pickup`],
    ['Completed', s.completed, `${s.rescued} units rescued`],
    ['Expired', s.expired, 'Closed automatically'],
    ['Pending requests', s.pending, 'Waiting for providers'],
    ['Verified charities', `${s.verified}/${db.charities.length}`, `${s.unverified} waiting for review`],
    ['Providers', s.providers, 'Registered'],
  ];
  const parts = [['available', 'Available', s.available], ['claimed', 'Claimed', s.claimed],
    ['completed', 'Completed', s.completed], ['expired', 'Expired', s.expired]];
  const providerName = (id) => db.providers.find((p) => p.id === id)?.name || '—';

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker dark">Administrator</span>
          <h1>Platform overview</h1>
          <p className="muted">Live stats, charity verification and listing activity.</p>
        </div>
      </div>

      <div className="stats">
        {cards.map(([label, val, hint]) => (
          <div key={label} className="card stat">
            <span className="fact-label">{label}</span>
            <span className="stat-value">{val}</span>
            <span className="small muted">{hint}</span>
          </div>
        ))}
      </div>

      <div className="card section-card">
        <h2>Listing status</h2>
        <div className="status-bar">
          {parts.map(([k, , v]) => (v > 0 ? <span key={k} className={`seg seg-${k}`} style={{ flex: v }} title={`${k}: ${v}`} /> : null))}
        </div>
        <div className="legend">
          {parts.map(([k, label, v]) => <span key={k}><i className={`dot seg-${k}`} /> {label} {v}</span>)}
        </div>
      </div>

      <div className="card section-card">
        <h2>Charities to verify</h2>
        <p className="small muted">Only verified charities appear in smart matching and can request food.</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Charity</th><th>Area</th><th>Capacity</th><th>Status</th><th className="right">Action</th></tr></thead>
            <tbody>
              {db.charities.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong><div className="small muted">{c.label}</div></td>
                  <td>{c.area}</td>
                  <td>{c.capacity}</td>
                  <td>{c.verified ? <span className="pill pill-green">Verified</span> : <span className="pill pill-amber">Pending review</span>}</td>
                  <td className="right">
                    {c.verified
                      ? <button className="btn btn-danger-outline btn-sm" onClick={() => actions.toggleVerify(c.id)}>Revoke</button>
                      : <button className="btn btn-primary btn-sm" onClick={() => actions.toggleVerify(c.id)}>Verify</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card section-card">
        <h2>All listings</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Food</th><th>Provider</th><th>Quantity</th><th>Status</th><th>Time left</th></tr></thead>
            <tbody>
              {sortListings(db.listings, now).map((l) => {
                const st = listingStatus(l, now);
                return (
                  <tr key={l.id}>
                    <td><strong>{l.title}</strong></td>
                    <td>{providerName(l.providerId)}</td>
                    <td>{l.quantity} {l.unit}</td>
                    <td><StatusBadge status={st} /></td>
                    <td><Countdown deadline={l.deadline} now={now} status={st} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
