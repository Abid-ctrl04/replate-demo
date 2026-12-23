import { rankCharities, MAX_KM, MIN_PER_KM } from '../matching.js';

function Bar({ label, value }) {
  return (
    <div className="bar-row">
      <span className="bar-label">{label}</span>
      <div className="bar"><div className="bar-fill" style={{ width: `${Math.round(value * 100)}%` }} /></div>
      <span className="bar-val">{value.toFixed(2)}</span>
    </div>
  );
}

export default function MatchRanking({ listing, provider, charities, now, highlightId, title = 'Smart match ranking' }) {
  const ranked = rankCharities(listing, provider, charities, now);
  return (
    <div className="match">
      <div className="match-head">
        <strong>{title}</strong>
        <span className="small muted">verified charities only</span>
      </div>
      <div className="match-formula">
        Score = 0.40 × Distance + 0.35 × Time + 0.25 × Capacity
        <span className="formula-sub">
          each scaled 0–1, closer is better · Distance = 1 − km/{MAX_KM} · Time = 1 − pickup ETA ÷ time left
          (ETA = charity prep time + {MIN_PER_KM} min/km) · Capacity = smaller ÷ larger of capacity and quantity
        </span>
      </div>
      {ranked.length === 0 && <p className="muted small">No verified charities yet.</p>}
      <ol className="rank-list">
        {ranked.map((r, i) => (
          <li key={r.charity.id} className={`rank-item ${i === 0 ? 'top' : ''} ${r.charity.id === highlightId ? 'me' : ''}`}>
            <div className="rank-head">
              <span className="rank-no">#{i + 1}</span>
              <div className="rank-name">
                <strong>{r.charity.name}</strong> <span className="small muted">{r.charity.label}</span>
                <div className="tags">
                  {i === 0 && <span className="pill pill-green">Best match</span>}
                  {r.charity.id === highlightId && <span className="pill pill-blue">You</span>}
                  {!r.feasible && <span className="pill pill-red">Can’t arrive before deadline</span>}
                </div>
              </div>
              <span className="rank-score">{r.total.toFixed(2)}</span>
            </div>
            <div className="bars">
              <Bar label={`Distance · ${r.km.toFixed(1)} km`} value={r.distance} />
              <Bar label={`Time · ETA ${Math.round(r.etaMins)} of ${Math.round(r.minutesLeft)} min left`} value={r.time} />
              <Bar label={`Capacity · ${r.charity.capacity} for ${listing.quantity}`} value={r.capacity} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
