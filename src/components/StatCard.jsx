// Verilen başlığı ve sayıyı ilgili sayfaya giden bir satırda gösterir; veri istemez.
import Icon from './Icon.jsx';

export default function StatCard({ label, value, icon, href }) {
  return (
    <a className="stat-card" href={href}>
      <Icon name={icon} size={22} />
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
    </a>
  );
}
