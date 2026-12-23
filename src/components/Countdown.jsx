import { MIN } from '../data.js';
import { formatCountdown } from '../format.js';

export default function Countdown({ deadline, now, status }) {
  if (status === 'claimed') return <span className="cd cd-muted">Reserved</span>;
  if (status === 'completed') return <span className="cd cd-muted">Collected</span>;
  const ms = deadline - now;
  let cls = 'cd';
  if (ms <= 0) cls += ' cd-expired';
  else if (ms < 60 * MIN) cls += ' cd-urgent';
  else if (ms < 180 * MIN) cls += ' cd-soon';
  return <span className={cls}>⏱ {formatCountdown(ms)}</span>;
}
