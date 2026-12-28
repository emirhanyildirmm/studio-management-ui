// Genel bakış sayılarını ve bugünkü programı ayrı servislerden alır.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import { longDate, studioDate } from '../api.js';
import { getDashboardSummary } from '../services/dashboard.service.js';
import { getFinanceReport } from '../services/report.service.js';
import { getTodaySessions } from '../services/session.service.js';
import { Resource } from '../components/Feedback.jsx';
import FinanceCards from '../components/FinanceCards.jsx';
import StatCard from '../components/StatCard.jsx';
import DayRail from '../components/DayRail.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import Icon from '../components/Icon.jsx';

// Salon filtresi yüklenmiş listeyi kullanır; yeniden istek göndermez.
function TodaySchedule({ sessions, selectedRoom, onRoomChange }) {
  const rooms = [...new Set(sessions.map((session) => session.room))];
  const room = rooms.includes(selectedRoom) ? selectedRoom : '';
  const visible = room ? sessions.filter((session) => session.room === room) : sessions;

  return (
    <>
      <div className="schedule-controls">
        <label className="field">
          <span>Salona göre filtrele</span>
          <select value={room} onChange={(event) => onRoomChange(event.target.value)}>
            <option value="">Tüm salonlar</option>
            {rooms.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <p className="schedule-count" aria-live="polite">
          {room ? `${visible.length} / ${sessions.length} oturum` : `${sessions.length} oturum`}
        </p>
      </div>
      <ScheduleTable sessions={visible} />
    </>
  );
}

const loadMonth = (options) => getFinanceReport({ range: 'month', date: studioDate() }, options);

export default function HomePage() {
  const [selectedRoom, setSelectedRoom] = useState('');
  const summary = useResource(getDashboardSummary);
  const sessions = useResource(getTodaySessions);
  const finance = useResource(loadMonth);

  let title = 'Bugün';
  if (sessions.data)
    title = sessions.data.length > 0 ? `Bugün ${sessions.data.length} ders var` : 'Bugün ders yok';

  return (
    <>
      <section className="today" aria-labelledby="home-title">
        <div className="today-heading">
          <div>
            <p>{longDate(studioDate())}</p>
            <h1 id="home-title">{title}</h1>
          </div>
          <div className="today-actions">
            <a className="button on-color-solid" href="#sessions/new">
              <Icon name="plus" size={18} /> Yeni oturum
            </a>
            <a className="button on-color" href="#members/new">
              <Icon name="member-add" size={18} /> Yeni üye
            </a>
          </div>
        </div>
        {sessions.data?.length > 0 && <DayRail sessions={sessions.data} />}
        {sessions.data?.length === 0 && (
          <p className="today-empty">
            Yeni oturum eklediğinizde dersler burada saatine göre dizilir.
          </p>
        )}
      </section>

      <div className="overview-grid">
        <section aria-label="Bu ayın aidat özeti">
          <Resource resource={finance}>
            {(data) => <FinanceCards report={data} label="Bu ayki" />}
          </Resource>
        </section>
        <section aria-label="Stüdyo özeti">
          <Resource resource={summary}>
            {(data) => (
              <div className="stats-grid">
                <StatCard label="Üye" value={data.members} icon="members" href="#members" />
                <StatCard label="Eğitmen" value={data.trainers} icon="trainers" href="#trainers" />
                <StatCard label="Salon" value={data.rooms} icon="rooms" href="#rooms" />
              </div>
            )}
          </Resource>
        </section>
      </div>

      <section className="panel schedule-panel" aria-labelledby="today-title">
        <div className="panel-heading">
          <div>
            <h2 id="today-title">Bugünkü oturumlar</h2>
          </div>
          <div className="schedule-actions">
            <button
              className="icon-button schedule-refresh"
              type="button"
              aria-label="Genel bakışı yenile"
              title="Genel bakışı yenile"
              onClick={() => {
                summary.reload();
                sessions.reload();
                finance.reload();
              }}
            >
              <Icon name="refresh" size={19} />
            </button>
            <a className="button secondary" href="#sessions">
              Tüm program <Icon name="arrow" size={16} />
            </a>
          </div>
        </div>
        <Resource
          resource={sessions}
          empty="Bugün için planlanmış ders yok. Yeni oturum ekleyebilir veya tüm programı açabilirsiniz."
        >
          {(data) => (
            <TodaySchedule
              sessions={data}
              selectedRoom={selectedRoom}
              onRoomChange={setSelectedRoom}
            />
          )}
        </Resource>
        <div className="panel-footnote">
          Saatler Türkiye saatine göre gösterilir.
          <span className="mobile-table-note"> Tabloyu yana kaydırabilirsiniz.</span>
        </div>
      </section>
    </>
  );
}
