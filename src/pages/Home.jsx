import { computeStats, MIN } from '../data.js';
import MatchRanking from '../components/MatchRanking.jsx';

const STEPS = [
  ['🏪', 'Provider lists surplus', 'Name, category, quantity, prep time and safe collection deadline.'],
  ['🧮', 'Smart matching', 'Verified charities are ranked by distance, time and capacity.'],
  ['🤝', 'Charity requests', 'Charities browse with a live countdown and request food.'],
  ['✅', 'Approve & collect', 'Provider approves, food is reserved, pickup marks it completed.'],
];
const ROLES = [
  ['provider', '🏪', 'Food Provider', 'Post surplus food, see your listings, approve or reject requests.'],
  ['charity', '🤝', 'Charity', 'Browse nearby food with live countdowns and request it.'],
  ['admin', '🛡️', 'Admin', 'See platform stats and verify charities.'],
];

export default function Home({ db, now, user, goLogin, goDashboard }) {
  const s = computeStats(db, now);
  // Proposal example: Dhaka restaurant, 40 meal boxes, 2-hour deadline, Charities A/B/C
  const provider = db.providers.find((p) => p.id === 'p1');
  const sample = db.charities.filter((c) => ['c1', 'c2', 'c3'].includes(c.id)).map((c) => ({ ...c, verified: true }));
  const exampleListing = { quantity: 40, deadline: now + 120 * MIN };

  return (
    <>
      <section className="hero">
        <div>
          <span className="kicker">Think before you waste your food</span>
          <h1>Rescue Food. Reduce Waste. Feed Lives.</h1>
          <p>RePlate connects restaurants, bakeries, hotels and event organisers with verified charities nearby,
            so edible surplus food is collected while it is still safe.</p>
          <div className="row gap wrap">
            {user
              ? <button className="btn btn-light" onClick={goDashboard}>Open my dashboard →</button>
              : <button className="btn btn-light" onClick={() => goLogin('provider')}>Try the demo →</button>}
          </div>
        </div>
        <div className="hero-stats">
          <div className="hero-stat"><span>{s.available}</span>listings open now</div>
          <div className="hero-stat"><span>{s.rescued + s.reserved}</span>food units rescued or reserved</div>
          <div className="hero-stat"><span>{s.verified}</span>verified charities</div>
          <div className="hero-stat"><span>{s.pending}</span>requests waiting</div>
        </div>
      </section>

      <section className="section">
        <h2>How it works</h2>
        <div className="steps">
          {STEPS.map(([icon, t, d], i) => (
            <div key={t} className="card step">
              <div className="step-top"><span className="step-no">{i + 1}</span><span className="step-icon">{icon}</span></div>
              <h3>{t}</h3><p className="small muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section two-col">
        <div>
          <h2>Smart matching, explained</h2>
          <p className="muted">Example from our proposal: a Dhaka restaurant has <strong>40 meal boxes</strong> with a
            <strong> 2-hour</strong> collection deadline. Three nearby charities are found:</p>
          <div className="table-wrap card flush">
            <table>
              <thead><tr><th>Charity</th><th>Distance</th><th>Capacity</th></tr></thead>
              <tbody>
                <tr><td>Charity A</td><td>1 km</td><td>40 boxes</td></tr>
                <tr><td>Charity B</td><td>3 km</td><td>25 boxes</td></tr>
                <tr><td>Charity C</td><td>5 km</td><td>50 boxes</td></tr>
              </tbody>
            </table>
          </div>
          <p className="small muted">Weights are proposed values and can be tuned during testing.
            Only verified organisations are eligible.</p>
        </div>
        <div className="card">
          <MatchRanking listing={exampleListing} provider={provider} charities={sample} now={now} title="Ranking for the example" />
        </div>
      </section>

      <section className="section">
        <h2>Try a role</h2>
        <div className="steps">
          {ROLES.map(([key, icon, t, d]) => (
            <div key={key} className="card role-card">
              <span className="step-icon">{icon}</span>
              <h3>{t}</h3><p className="small muted">{d}</p>
              <button className="btn btn-outline btn-sm" onClick={() => goLogin(key)}>Log in as {t}</button>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
