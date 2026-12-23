const MAP = {
  available: ['Available', 'pill-green'],
  claimed: ['Claimed', 'pill-blue'],
  expired: ['Expired', 'pill-gray'],
  completed: ['Completed', 'pill-green'],
  pending: ['Pending', 'pill-amber'],
  approved: ['Approved', 'pill-blue'],
  rejected: ['Rejected', 'pill-red'],
  collected: ['Collected', 'pill-green'],
};
export default function StatusBadge({ status }) {
  const [label, cls] = MAP[status] || [status, 'pill-gray'];
  return <span className={`pill ${cls}`}>{label}</span>;
}
