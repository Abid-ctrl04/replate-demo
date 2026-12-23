import { useState } from 'react';
import { CATEGORIES, MIN, listingStatus, sortListings } from '../data.js';
import { scoreCharity } from '../matching.js';
import { timeAgo, toLocalInput } from '../format.js';
import ListingCard from '../components/ListingCard.jsx';
import MatchRanking from '../components/MatchRanking.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

const emptyForm = () => ({
  title: '', category: CATEGORIES[0], quantity: '', unit: 'meal boxes',
  preparedAt: toLocalInput(Date.now()), deadline: toLocalInput(Date.now() + 120 * MIN), notes: '',
});

function AddListingForm({ onCreate }) {
  const [f, setF] = useState(emptyForm);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const window_ = (mins) => setF({ ...f, deadline: toLocalInput(Date.now() + mins * MIN) });

  const submit = (e) => {
    e.preventDefault();
    const qty = Number(f.quantity);
    const prepared = new Date(f.preparedAt).getTime();
    const deadline = new Date(f.deadline).getTime();
    if (!f.title.trim()) return setError('Please enter the food name.');
    if (!Number.isFinite(qty) || qty <= 0) return setError('Quantity must be more than 0.');
    if (!Number.isFinite(deadline) || deadline <= Date.now()) return setError('Safe collection deadline must be in the future.');
    if (Number.isFinite(prepared) && prepared >= deadline) return setError('Preparation time must be before the deadline.');
    setError('');
    onCreate({
      title: f.title.trim(), category: f.category, quantity: qty, unit: f.unit.trim() || 'units',
      preparedAt: Number.isFinite(prepared) ? prepared : Date.now(), deadline, notes: f.notes.trim(),
    });
    setF(emptyForm());
    return undefined;
  };
  const quickFill = () => setF({
    title: 'Beef tehari meal boxes', category: 'Cooked meals', quantity: '40', unit: 'meal boxes',
    preparedAt: toLocalInput(Date.now() - 20 * MIN), deadline: toLocalInput(Date.now() + 120 * MIN),
    notes: 'Packed in sealed boxes. Pickup from the back gate.',
  });

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <div className="row between wrap gap">
        <h2>Add a food listing</h2>
        <button type="button" className="btn btn-ghost btn-sm" onClick={quickFill}>⚡ Fill sample</button>
      </div>
      <div className="form-grid">
        <label className="field full"><span>Food name</span>
          <input value={f.title} onChange={set('title')} placeholder="e.g. Chicken biryani meal boxes" /></label>
        <label className="field"><span>Category</span>
          <select value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <div className="field-pair">
          <label className="field"><span>Quantity</span>
            <input type="number" min="1" value={f.quantity} onChange={set('quantity')} placeholder="40" /></label>
          <label className="field"><span>Unit</span>
            <input value={f.unit} onChange={set('unit')} placeholder="meal boxes" /></label>
        </div>
        <label className="field"><span>Prepared at</span>
          <input type="datetime-local" value={f.preparedAt} onChange={set('preparedAt')} /></label>
        <label className="field"><span>Safe collection deadline</span>
          <input type="datetime-local" value={f.deadline} onChange={set('deadline')} /></label>
        <div className="field full">
          <span>Quick deadline</span>
          <div className="chips">
            {[[30, '+30 min'], [60, '+1 h'], [120, '+2 h'], [240, '+4 h']].map(([m, t]) => (
              <button type="button" key={m} className="chip" onClick={() => window_(m)}>{t}</button>
            ))}
          </div>
        </div>
        <label className="field full"><span>Notes (optional)</span>
          <textarea rows="2" value={f.notes} onChange={set('notes')} placeholder="Packaging, pickup point, allergens…" /></label>
      </div>
      {error && <p className="form-error">{error}</p>}
      <button className="btn btn-primary" type="submit">Publish listing</button>
    </form>
  );
}

export default function ProviderDashboard({ db, now, user, actions }) {
  const [tab, setTab] = useState('listings');
  const [openMatch, setOpenMatch] = useState(null);
  const mine = db.listings.filter((l) => l.providerId === user.id);
  const ids = new Set(mine.map((l) => l.id));
  const reqs = db.requests.filter((r) => ids.has(r.listingId))
    .sort((a, b) => (a.status === 'pending' ? 0 : 1) - (b.status === 'pending' ? 0 : 1) || b.createdAt - a.createdAt);
  const pending = reqs.filter((r) => r.status === 'pending').length;

  const create = (data) => {
    const id = actions.addListing(data);
    setTab('listings');
    setOpenMatch(id);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker dark">Provider · {user.type}</span>
          <h1>{user.name}</h1>
          <p className="muted">{user.area}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setTab('add')}>+ Add food</button>
      </div>

      <div className="tabs">
        <button className={tab === 'listings' ? 'active' : ''} onClick={() => setTab('listings')}>My listings ({mine.length})</button>
        <button className={tab === 'add' ? 'active' : ''} onClick={() => setTab('add')}>Add food</button>
        <button className={tab === 'requests' ? 'active' : ''} onClick={() => setTab('requests')}>
          Requests{pending > 0 && <span className="count">{pending}</span>}
        </button>
      </div>

      {tab === 'add' && <AddListingForm onCreate={create} />}

      {tab === 'listings' && (mine.length === 0
        ? <div className="empty card">No listings yet. Add your first surplus food.</div>
        : (
          <div className="grid">
            {sortListings(mine, now).map((l) => {
              const st = listingStatus(l, now);
              const lp = reqs.filter((r) => r.listingId === l.id && r.status === 'pending').length;
              const claimedBy = l.claimedBy && db.charities.find((c) => c.id === l.claimedBy);
              const open = openMatch === l.id;
              return (
                <ListingCard key={l.id} listing={l} provider={user} now={now} status={st} wide={open}>
                  <div className="small">
                    {claimedBy
                      ? <>{st === 'completed' ? 'Collected by' : 'Reserved for'} <strong>{claimedBy.name}</strong></>
                      : st === 'expired' ? 'Closed automatically after the deadline.'
                        : <>{lp} pending request{lp === 1 ? '' : 's'}{lp > 0 && <> · <button className="link" onClick={() => setTab('requests')}>review</button></>}</>}
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={() => setOpenMatch(open ? null : l.id)}>
                    {open ? 'Hide' : 'Show'} smart match
                  </button>
                  {open && <MatchRanking listing={l} provider={user} charities={db.charities} now={now} />}
                </ListingCard>
              );
            })}
          </div>
        ))}

      {tab === 'requests' && (reqs.length === 0
        ? <div className="empty card">No requests yet.</div>
        : (
          <div className="stack">
            {reqs.map((r) => {
              const l = db.listings.find((x) => x.id === r.listingId);
              const c = db.charities.find((x) => x.id === r.charityId);
              if (!l || !c) return null;
              const st = listingStatus(l, now);
              const s = scoreCharity(l, user, c, now);
              return (
                <div key={r.id} className="card req-card">
                  <div className="req-main">
                    <div className="row gap wrap">
                      <strong>{c.name}</strong>
                      {c.verified ? <span className="pill pill-green">Verified</span> : <span className="pill pill-amber">Unverified</span>}
                    </div>
                    <div className="small muted">
                      requested <strong>{l.title}</strong> · {l.quantity} {l.unit} · {timeAgo(r.createdAt, now)}
                    </div>
                    {r.note && <p className="req-note">“{r.note}”</p>}
                    <div className="small">
                      Match score <span className="score-chip sm">{s.total.toFixed(2)}</span> · {s.km.toFixed(1)} km away · capacity {c.capacity}
                    </div>
                  </div>
                  <div className="req-actions">
                    <StatusBadge status={r.status} />
                    {r.status === 'pending' && st === 'available' && (
                      <>
                        <button className="btn btn-primary btn-sm" onClick={() => actions.decideRequest(r.id, true)}>Approve</button>
                        <button className="btn btn-danger-outline btn-sm" onClick={() => actions.decideRequest(r.id, false)}>Reject</button>
                      </>
                    )}
                    {r.status === 'pending' && st !== 'available' && <span className="small muted">Listing {st} — can’t approve</span>}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
    </>
  );
}
