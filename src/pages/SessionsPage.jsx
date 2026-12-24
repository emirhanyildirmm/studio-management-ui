// Ders programını liste veya haftalık takvim olarak gösterir; oturum ekler, düzenler ve siler.
import { useCallback, useState } from 'react';
import { addDays, dateLabel, studioDate, weekStart } from '../api.js';
import { getLessonTypes, getRooms } from '../services/catalog.service.js';
import {
  createSession,
  deleteSession,
  getSessionById,
  getSessions,
  getWeekSessions,
  updateSession,
} from '../services/session.service.js';
import { getTrainers } from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm from '../components/EditForm.jsx';
import ConfirmDelete from '../components/ConfirmDelete.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import WeekCalendar from '../components/WeekCalendar.jsx';
import Icon from '../components/Icon.jsx';

function SessionForm({ session, rooms, onSaved, onCancel }) {
  const lessons = useResource(getLessonTypes);
  const trainers = useResource(getTrainers);
  const initial = {
    date: session.date || studioDate(),
    time: session.time?.replace('.', ':') || '19:00',
    lessonTypeId: session.lessonTypeId || '',
    roomId: session.roomId || '',
    trainerId: session.trainerId || '',
    capacity: session.capacity || 10,
  };
  return (
    <section className="panel form-panel">
      <h2>{session.id ? 'Oturumu düzenle' : 'Yeni oturum'}</h2>
      <Resource resource={lessons} empty="Oturum eklemek için kayıtlı bir ders türü gerekiyor.">
        {(lessonOptions) => (
          <Resource resource={trainers} empty="Oturum eklemek için kayıtlı bir eğitmen gerekiyor.">
            {(trainerOptions) => (
              <EditForm
                initial={initial}
                fields={[
                  {
                    name: 'date',
                    label: 'Tarih',
                    type: 'date',
                    required: true,
                    min: '0001-01-02',
                    max: '9999-12-31',
                  },
                  { name: 'time', label: 'Saat', type: 'time', required: true, step: 60 },
                  {
                    name: 'lessonTypeId',
                    label: 'Ders türü',
                    type: 'select',
                    required: true,
                    options: lessonOptions,
                  },
                  {
                    name: 'roomId',
                    label: 'Salon',
                    type: 'select',
                    required: true,
                    options: rooms,
                  },
                  {
                    name: 'trainerId',
                    label: 'Eğitmen',
                    type: 'select',
                    required: true,
                    options: trainerOptions,
                  },
                  {
                    name: 'capacity',
                    label: 'Kontenjan (kişi)',
                    type: 'number',
                    required: true,
                    min: 1,
                    max: 100,
                    step: 1,
                    help: 'Fazla kayıtlar bekleme listesine girer.',
                  },
                ]}
                label={session.id ? 'Oturumu güncelle' : 'Oturumu ekle'}
                onCancel={onCancel}
                onSave={async (values) => {
                  const saved = await (session.id
                    ? updateSession(session.id, values)
                    : createSession(values));
                  onSaved(saved);
                }}
              />
            )}
          </Resource>
        )}
      </Resource>
    </section>
  );
}
// Düzenlemeden önce seçilen oturumun ayrıntıları alınır.
function ExistingSession({ id, ...props }) {
  const loadSession = useCallback((options) => getSessionById(id, options), [id]);
  const detail = useResource(loadSession);
  return (
    <Resource resource={detail}>{(data) => <SessionForm session={data} {...props} />}</Resource>
  );
}
export default function SessionsPage({ startCreating = false }) {
  const [date, setDate] = useState(studioDate());
  const [roomId, setRoomId] = useState('');
  const [editing, setEditing] = useState(startCreating ? {} : null);
  const [deleting, setDeleting] = useState(null);
  const [view, setView] = useState('list');
  const [weekDate, setWeekDate] = useState(weekStart(studioDate()));
  const [notice, setNotice] = useState('');
  const rooms = useResource(getRooms);
  const loadSessions = useCallback(
    (options) => getSessions({ date, roomId }, options),
    [date, roomId],
  );
  const sessions = useResource(loadSessions);
  // Haftalık veri yalnızca takvim görünümü açıkken istenir.
  const loadWeek = useCallback((options) => getWeekSessions(weekDate, options), [weekDate]);
  const week = useResource(view === 'week' ? loadWeek : null);
  function reload() {
    sessions.reload();
    week.reload();
  }
  function onSaved(saved) {
    setDate(saved.date);
    setWeekDate(weekStart(saved.date));
    setRoomId('');
    setEditing(null);
    setNotice('Oturum kaydedildi. Kaydın tarihindeki program gösteriliyor.');
    reload();
  }
  return (
    <>
      <PageHeading
        title="Ders Programı"
        description="Oturumları planlayın, tarih ve salona göre görüntüleyin."
      >
        <button className="button secondary" onClick={reload}>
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
            reload();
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
            {view === 'list' && <section className="panel filter-panel">
              <label className="field">
                <span>Tarih filtresi</span>
                <input
                  type="date"
                  value={date}
                  min="0001-01-02"
                  max="9999-12-31"
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Salon filtresi</span>
                <select value={roomId} onChange={(e) => setRoomId(e.target.value)}>
                  <option value="">Tüm salonlar</option>
                  {roomOptions.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="button secondary"
                onClick={() => {
                  setDate('');
                  setRoomId('');
                }}
              >
                Filtreleri temizle
              </button>
            </section>}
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
      {view === 'week' && (
        <section className="panel">
          <div className="panel-heading">
            <h2>
              {dateLabel(weekDate)} – {dateLabel(addDays(weekDate, 6))}
            </h2>
            <div className="heading-actions">
              <button className="button secondary" onClick={() => setWeekDate(addDays(weekDate, -7))}>
                Önceki
              </button>
              <button className="button secondary" onClick={() => setWeekDate(weekStart(studioDate()))}>
                Bu hafta
              </button>
              <button className="button secondary" onClick={() => setWeekDate(addDays(weekDate, 7))}>
                Sonraki
              </button>
            </div>
          </div>
          {/* Boş hafta da takvim olarak görünsün diye liste bir nesne içinde verilir. */}
          <Resource resource={{ ...week, data: week.data && { items: week.data } }}>
            {({ items }) => <WeekCalendar start={weekDate} sessions={items} />}
          </Resource>
        </section>
      )}
      {view === 'list' && <section className="panel">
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
      </section>}
    </>
  );
}
