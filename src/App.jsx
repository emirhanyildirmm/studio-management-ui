// Adresin # işaretinden sonraki kısmına göre görüntülenecek sayfayı seçer.
import { useEffect, useState } from 'react';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import { pageLabel } from './components/Sidebar.jsx';
import { studio } from './data/studioData.js';
import HomePage from './pages/HomePage.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import SessionsPage from './pages/SessionsPage.jsx';
import SessionDetailPage from './pages/SessionDetailPage.jsx';
import MembersPage from './pages/MembersPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import DuesPage from './pages/DuesPage.jsx';
import MemberRecordsPage from './pages/MemberRecordsPage.jsx';

export default function App() {
  const [route, setRoute] = useState(window.location.hash.slice(1) || 'home');
  useEffect(() => {
    const navigate = () => { setRoute(window.location.hash.slice(1) || 'home'); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  // Adres #sayfa/kimlik biçimindedir: #dues/3 → page 'dues', id '3'. Bu id sayfaya prop olarak verilir.
  const [page, id] = route.split('/');
  useEffect(() => { document.title = `${pageLabel(page)} · ${studio.fullName}`; }, [page]);
  let content;
  if (page === 'home') content = <HomePage/>;
  else if (['rooms', 'trainers', 'lessons'].includes(page)) content = <CatalogPage key={page} kind={page}/>;
  else if (page === 'sessions') content = <SessionsPage key={route} startCreating={id === 'new'}/>;
  else if (page === 'session') content = <SessionDetailPage key={id} sessionId={id}/>;
  else if (page === 'members') content = <MembersPage key={route} startCreating={id === 'new'}/>;
  else if (page === 'reports') content = <ReportsPage/>;
  // Kimlik yoksa dönem listesi, varsa seçilen üyenin aidat ekranı açılır.
  else if (page === 'dues' && !id) content = <DuesPage/>;
  else if (['registrations', 'dues'].includes(page)) content = <MemberRecordsPage key={page} kind={page} memberId={id}/>;
  else content = <section className="panel form-panel"><h1>Sayfa bulunamadı</h1><a href="#home" className="button primary">Genel Bakış’a dön</a></section>;
  return <DashboardLayout page={page}>{content}</DashboardLayout>;
}
