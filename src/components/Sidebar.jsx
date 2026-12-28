// Sol menü bağlantılarını gruplar ve açık sayfayı işaretler.
import Icon from './Icon.jsx';
import { studio } from '../data/studioData.js';

const groups = [
  { label: 'Günlük işler', links: [
    ['home', 'Genel Bakış', 'home'], ['sessions', 'Ders Programı', 'calendar'],
    ['members', 'Üyeler', 'members'], ['registrations', 'Ders Kayıtları', 'check'], ['dues', 'Aidatlar', 'dues'], ['reports', 'Raporlar', 'report'],
  ] },
  { label: 'Stüdyo ayarları', links: [
    ['rooms', 'Salonlar', 'rooms'], ['trainers', 'Eğitmenler', 'trainers'], ['lessons', 'Ders Türleri', 'lessons'],
  ] },
];

export const navigation = groups.flatMap((group) => group.links);

// Oturum detayı menüde yer almaz; başlığı burada, vurgulanan menü satırı Ders Programı'dır.
export const pageLabel = (page) => page === 'session' ? 'Oturum Detayı' : navigation.find(([id]) => id === page)?.[1] || 'Sayfa bulunamadı';
const isActive = (page, id) => page === id || (page === 'session' && id === 'sessions');

export default function Sidebar({ page, onNavigate, open }) {
  return <aside id="main-navigation" className={`sidebar ${open ? 'is-open' : ''}`}>
    <a className="brand" href="#home" onClick={onNavigate}>
      <span className="brand-mark"><Icon name="studio" size={25} /></span>
      <span>{studio.name}<span className="brand-caption">{studio.caption}</span></span>
    </a>
    <nav aria-label="Ana menü">
      {groups.map(({ label, links }) => <div className="nav-group" key={label}>
        <p className="nav-label">{label}</p>
        {links.map(([id, linkLabel, icon]) => <a key={id} href={`#${id}`} onClick={onNavigate} aria-current={isActive(page, id) ? 'page' : undefined} className={isActive(page, id) ? 'active' : ''}>
          <Icon name={icon} />{linkLabel}
        </a>)}
      </div>)}
    </nav>
    <div className="sidebar-bottom"><Icon name="studio" size={19} /><span>Stüdyo yönetim paneli</span></div>
  </aside>;
}
