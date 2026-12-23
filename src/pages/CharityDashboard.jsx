import { useState } from 'react';
import { CATEGORIES, listingStatus, sortListings } from '../data.js';
import { scoreCharity } from '../matching.js';
import { timeAgo } from '../format.js';
import ListingCard from '../components/ListingCard.jsx';
import MatchRanking from '../components/MatchRanking.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

// Why the Request button is disabled (null = allowed)
function blockReason(st, me, myReq) {
  if (st === 'expired') return 'Expired — can’t request';
  if (st === 'claimed') return 'Already claimed';
  if (st === 'completed') return 'Already collected';
  if (!me.verified) return 'Verification needed';
  if (myReq && myReq.status === 'pending') return 'Request pending';
  if (myReq && myReq.status === 'rejected') return 'Request was rejected';
  return null;
}

export default function CharityDashboard({ db, now, user, actions }) {
  const [tab, setTab] = useState('browse');
  const [show, setShow] = useState('active');
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [openRank, setOpenRank] = useState(null);
  const [draft, setDraft] = useState(null);

  const myReqs = db.requests.filter((r) => r.charityId === user.id).sort((a, b) => b.createdAt - a.createdAt);
  const latestReq = (lid) => myReqs.find((r) => r.listingId === lid);

  let items = sortListings(db.listings, now).filter((l) => {
    const st = listingStatus(l, now);
    if (show === 'available' && st !== 'available') return false;
    if (show === 'active' && st === 'completed') return false;
    if (cat !== 'All' && l.category !== cat) return false;
    if (q.trim() && !l.title.toLowerCase().includes(q.trim().toLowerCase())) return false;
    return true;
  });
  const openCount = db.listings.filter((l) => listingStatus(l, now) === 'available').length;
  const approvedCount = myReqs.filter((r) => r.status === 'approved').length;

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker dark">Charity · {user.label}</span>
          <h1>{user.name}</h1>
          <p className="muted">{user.area} · capacity {user.capacity} · {user.verified ? 'Verified ✓' : 'Not verified yet'}</p>
        </div>
      </div>

      {!user.verified && (
        <div className="banner banner-amber">
          ⚠️ Your organisation is waiting for admin verification. You can browse food, but only verified charities can request it.
          (Demo tip: switch to <strong>Admin</strong> and press <strong>Verify</strong>.)
        </div>
      )}

      <div className="tabs">
        <button className={tab === 'browse' ? 'active' : ''} onClick={() => setTab('browse')}>Browse food ({openCount} open)</button>
        <button className={tab === 'mine' ? 'active' : ''} onClick={() => setTab('mine')}>
          My requests{approvedCount > 0 && <span className="count">{approvedCount}</span>}
        </button>
      </div>

      {tab === 'browse' && (
        <>
          <div className="filters">
            <input type="search" placeholder="Search food…" value={q} onChange={(e) => setQ(e.target.value)} />
            <select value={cat} onChange={(e) => setCat(e.target.value)}>
              <option>All</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select value={show} onChange={(e) => setShow(e.target.value)}>
              <option value="active">Open, claimed & expired</option>
              <option value="available">Available only</option>
              <option value="all">Everything</option>
            </select>
          </div>
          <p className="small muted hint">Most urgent food is shown first.</p>
          {items.length === 0 && <div className="empty card">No food matches these filters.</div>}
          <div className="grid">
            {items.map((l) => {
              const provider = db.providers.find((p) => p.id === l.providerId);
              if (!provider) return null;
              const st = listingStatus(l, now);
              const s = scoreCharity(l, provider, user, now);
              const myReq = latestReq(l.id);
              const reason = blockReason(st, user, myReq);
              const drafting = draft && draft.listingId === l.id;
              const ranking = openRank === l.id;
              return (
                <ListingCard key={l.id} listing={l} provider={provider} now={now} status={st} wide={ranking}>
                  <div className="my-match">
                    <span className="score-chip">{s.total.toFixed(2)}</span>
                    <span className="small">Your match · {s.km.toFixed(1)} km away · pickup ETA {Math.round(s.etaMins)} min
                      {st === 'available' && !s.feasible && <strong className="warn"> · may arrive too late</strong>}</span>
                  </div>
                  {drafting && st === 'available' ? (
                    <div className="request-box">
                      <label className="field"><span>Note to provider (optional)</span>
                        <textarea rows="2" value={draft.note} placeholder="e.g. Our van can reach in 20 minutes"
                          onChange={(e) => setDraft({ ...draft, note: e.target.value })} /></label>
                      <div className="row gap wrap">
                        <button className="btn btn-primary btn-sm" onClick={() => { actions.requestFood(l.id, draft.note); setDraft(null); }}>Send request</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => setDraft(null)}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div className="row gap wrap">
                      <button className="btn btn-primary btn-sm" disabled={!!reason} onClick={() => setDraft({ listingId: l.id, note: '' })}>
                        {reason || 'Request food'}
                      </button>
                      <button className="btn btn-outline btn-sm" onClick={() => setOpenRank(ranking ? null : l.id)}>
                        {ranking ? 'Hide' : 'View'} ranking
                      </button>
                    </div>
                  )}
                  {ranking && <MatchRanking listing={l} provider={provider} charities={db.charities} now={now} highlightId={user.id} />}
                </ListingCard>
              );
            })}
          </div>
        </>
      )}

      {tab === 'mine' && (myReqs.length === 0
        ? <div className="empty card">No requests yet. Browse food and send your first request.</div>
        : (
          <div className="stack">
            {myReqs.map((r) => {
              const l = db.listings.find((x) => x.id === r.listingId);
              if (!l) return null;
              const p = db.providers.find((x) => x.id === l.providerId);
              const st = listingStatus(l, now);
              return (
                <div key={r.id} className="card req-card">
                  <div className="req-main">
                    <strong>{l.title}</strong>
                    <div className="small muted">{l.quantity} {l.unit} · {p?.name} · requested {timeAgo(r.createdAt, now)}</div>
                    {r.status === 'approved' && <div className="small">📍 Pickup from <strong>{p?.name}</strong>, {p?.area}</div>}
                    {r.status === 'pending' && st === 'expired' && <div className="small muted">Listing expired before the provider responded.</div>}
                    {r.note && <p className="req-note">“{r.note}”</p>}
                  </div>
                  <div className="req-actions">
                    <StatusBadge status={r.status} />
                    {r.status === 'approved' && (
                      <button className="btn btn-primary btn-sm" onClick={() => actions.markCollected(r.id)}>Mark as collected</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
    </>
  );
}
