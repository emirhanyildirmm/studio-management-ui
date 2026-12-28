// Ders programını liste veya haftalık takvim olarak gösterir; oturum ekler, düzenler ve siler.
import { useCallback, useState } from 'react';
import { dateLabel, studioDate } from '../api.js';
import { getRooms } from '../services/catalog.service.js';
import { deleteSession, getSessionById, getSessions } from '../services/session.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import ConfirmDelete from '../components/ConfirmDelete.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import SessionForm from '../components/SessionForm.jsx';
import WeekView from '../components/WeekView.jsx';
import Icon from '../components/Icon.jsx';

// Düzenlemeden önce seçilen oturumun ayrıntıları alınır.
function ExistingSession({ id, ...props }) {
  const loadSession = useCallback((options) => getSessionById(id, options), [id]);
  const detail = useResource(loadSession);
  return (
    <Resource resource={detail}>{(data) => <SessionForm session={data} {...props} />}</Resource>
  );
}

function SessionFilters({ rooms, date, roomId, onDateChange, onRoomChange }) {
  return (
    <section className="panel filter-panel">
      <label className="field">
        <span>Tarih filtresi</span>
        <input
          type="date"
          value={date}
          min="0001-01-02"
          max="9999-12-31"
          onChange={(e) => onDateChange(e.target.value)}
        />
      </label>
      <label className="field">
        <span>Salon filtresi</span>
        <select value={roomId} onChange={(e) => onRoomChange(e.target.value)}>
          <option value="">Tüm salonlar</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </label>
      <button
        className="button secondary"
        onClick={() => {
          onDateChange('');
          onRoomChange('');
        }}
      >
        Filtreleri temizle
      </button>
    </section>
  );
}

export default function SessionsPage({ startCreating = false }) {
  const [date, setDate] = useState(studioDate());
  const [roomId, setRoomId] = useState('');
  const [editing, setEditing] = useState(startCreating ? {} : null);
  const [deleting, setDeleting] = useState(null);
  const [view, setView] = useState('list');
  const [notice, setNotice] = useState('');
  const rooms = useResource(getRooms);
  const loadSessions = useCallback(
    (options) => getSessions({ date, roomId }, options),
    [date, roomId],
  );
  const sessions = useResource(loadSessions);

  function onSaved(saved) {
    setDate(saved.date);
    setView('list');
    setRoomId('');
    setEditing(null);
    setNotice('Oturum kaydedildi. Kaydın tarihindeki program gösteriliyor.');
    sessions.reload();
  }

  return (
    <>
      <PageHeading
        title="Ders Programı"
        description="Oturumları planlayın, tarih ve salona göre görüntüleyin."
      >
        <button className="button secondary" onClick={sessions.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button
          className="button primary"
          onClick={() => {
            setEditing({});
            setNotice('');
          }}
        >
          <Icon name="plus" size={18} />
          Yeni oturum
        </button>
      </PageHeading>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      {deleting && (
        <ConfirmDelete
          title="Oturum silinsin mi?"
          confirmLabel="Oturumu sil"
          onConfirm={() => deleteSession(deleting.id)}
          onClose={() => setDeleting(null)}
          onDone={() => {
            if (editing?.id === deleting.id) setEditing(null);
            setDeleting(null);
            setNotice('Oturum silindi.');
            sessions.reload();
          }}
        >
          <strong>
            {deleting.lesson}, {dateLabel(deleting.date)} {deleting.time}
          </strong>{' '}
          programdan kaldırılır.{' '}
          {deleting.registeredCount > 0 &&
            `Oturumdaki ${deleting.registeredCount} üye kaydı da kalkar; üyelerin kendisi silinmez.`}
        </ConfirmDelete>
      )}
      <div className="view-switch" role="group" aria-label="Program görünümü">
        {[
          ['list', 'Liste'],
          ['week', 'Haftalık takvim'],
        ].map(([id, label]) => (
          <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>
            {label}
          </button>
        ))}
      </div>
      <Resource
        resource={rooms}
        empty="Henüz salon bulunmuyor. Oturum oluşturmak için salon gerekiyor."
      >
        {(roomOptions) => (
          <>
            {view === 'list' && (
              <SessionFilters
                rooms={roomOptions}
                date={date}
                roomId={roomId}
                onDateChange={setDate}
                onRoomChange={setRoomId}
              />
            )}
            {editing &&
              (editing.id ? (
                <ExistingSession
                  key={editing.id}
                  id={editing.id}
                  rooms={roomOptions}
                  onSaved={onSaved}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <SessionForm
                  key="new"
                  session={{ date }}
                  rooms={roomOptions}
                  onSaved={onSaved}
                  onCancel={() => setEditing(null)}
                />
              ))}
          </>
        )}
      </Resource>
      {view === 'week' && <WeekView />}
      {view === 'list' && (
        <section className="panel">
          <div className="panel-heading">
            <h2>Planlanan dersler</h2>
          </div>
          <Resource
            resource={sessions}
            empty="Seçilen filtrelere uygun ders bulunmuyor. Farklı bir tarih seçebilir veya filtreleri temizleyebilirsiniz."
          >
            {(data) => (
              <ScheduleTable
                sessions={data}
                showDate
                onEdit={(session) => {
                  setEditing(session);
                  setNotice('');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onDelete={(session) => {
                  setDeleting(session);
                  setNotice('');
                }}
              />
            )}
          </Resource>
        </section>
      )}
    </>
  );
}
