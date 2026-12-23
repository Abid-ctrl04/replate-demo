import { CATEGORY_ICON } from '../data.js';
import { fmtTime } from '../format.js';
import Countdown from './Countdown.jsx';
import StatusBadge from './StatusBadge.jsx';

export default function ListingCard({ listing: l, provider, now, status, wide, children }) {
  return (
    <article className={`card listing st-${status} ${wide ? 'wide' : ''}`}>
      <div className="listing-top">
        <div className="listing-icon" aria-hidden="true">{CATEGORY_ICON[l.category] || '🍽️'}</div>
        <div className="listing-title">
          <h3>{l.title}</h3>
          <div className="small muted">{provider ? `${provider.name} · ${provider.area}` : ''}</div>
        </div>
        <StatusBadge status={status} />
      </div>
      <div className="listing-facts">
        <div><span className="fact-label">Quantity</span><strong>{l.quantity} {l.unit}</strong></div>
        <div><span className="fact-label">Category</span><span>{l.category}</span></div>
        <div><span className="fact-label">Safe until</span><span>{fmtTime(l.deadline)}</span></div>
        <div><span className="fact-label">Time left</span><Countdown deadline={l.deadline} now={now} status={status} /></div>
      </div>
      {l.notes && <p className="listing-notes small">{l.notes}</p>}
      {children && <div className="listing-actions">{children}</div>}
    </article>
  );
}
