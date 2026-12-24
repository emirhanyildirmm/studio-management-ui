// Tek bir oturumun bilgilerini, kayıtlı üyelerini ve bekleme listesini yönetir.
// sessionId adresten gelir: #session/5 → App.jsx → sessionId="5".
import { useCallback, useState } from 'react';
import { dateLabel } from '../api.js';
import { getMembers } from '../services/member.service.js';
import {
  addSessionMember,
  getSessionById,
  getSessionMembers,
  removeSessionMember,
} from '../services/session.service.js';
import { lessonColor } from '../lessonColor.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import CapacityBadge from '../components/CapacityBadge.jsx';
import ConfirmDelete from '../components/ConfirmDelete.jsx';
import EditForm from '../components/EditForm.jsx';

function AddMember({ sessionId, registered, onAdded }) {
  const members = useResource(getMembers);
  return (
    <section className="panel form-panel">
      <h2>Üye ekle</h2>
      <p className="muted">Kontenjan doluysa üye bekleme listesine girer.</p>
      <Resource resource={members} empty="Önce Üyeler ekranından üye ekleyin.">
        {(all) => {
          const registeredIds = new Set(registered.map((item) => item.memberId));
          const options = all
            .filter((member) => !registeredIds.has(member.id))
            .map((member) => ({ id: member.id, name: `${member.name} · #${member.id}` }));
          if (options.length === 0) return <p>Bütün üyeler bu oturuma kayıtlı.</p>;
          return (
            <EditForm
              initial={{ memberId: '' }}
              fields={[{ name: 'memberId', label: 'Üye', type: 'select', required: true, options }]}
              label="Oturuma ekle"
              onSave={async (values) => {
                await addSessionMember(sessionId, values.memberId);
                onAdded(all.find((member) => member.id === Number(values.memberId)));
              }}
            />
          );
        }}
      </Resource>
    </section>
  );
}

export default function SessionDetailPage({ sessionId }) {
  const loadSession = useCallback((options) => getSessionById(sessionId, options), [sessionId]);
  const loadMembers = useCallback((options) => getSessionMembers(sessionId, options), [sessionId]);
  const session = useResource(loadSession);
  const registrations = useResource(loadMembers);
  const [removing, setRemoving] = useState(null);
  const [notice, setNotice] = useState('');

  function refresh(message) {
    setNotice(message);
    session.reload();
    registrations.reload();
  }

  return (
    <>
      <PageHeading title="Oturum Detayı" description="Oturuma kayıtlı üyeleri ve bekleme listesini yönetin.">
        <a className="button secondary" href="#sessions">
          Ders programına dön
        </a>
      </PageHeading>
      <Resource resource={session}>
        {(data) => (
          <section className={`session-summary ${lessonColor(data.lesson)}`}>
            <div>
              <h2>{data.lesson}</h2>
              <p>
                {dateLabel(data.date)}, {data.time}. {data.room}, {data.trainer}
              </p>
            </div>
            <CapacityBadge registered={data.registeredCount} capacity={data.capacity} />
          </section>
        )}
      </Resource>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      {removing && (
        <ConfirmDelete
          title="Oturum kaydı kaldırılsın mı?"
          confirmLabel="Kaydı kaldır"
          onConfirm={() => removeSessionMember(sessionId, removing.memberId)}
          onClose={() => setRemoving(null)}
          onDone={() => {
            setRemoving(null);
            refresh(`${removing.name} oturumdan çıkarıldı. Üye kaydı duruyor.`);
          }}
        >
          <strong>{removing.name}</strong> yalnızca bu oturumdan çıkarılır. Üye, oturum ve diğer
          kayıtlar silinmez.
        </ConfirmDelete>
      )}
      {session.data && (
        <div className="session-grid">
          <section className="panel">
            <div className="panel-heading">
              <h2>Kayıtlı üyeler</h2>
            </div>
            <Resource resource={registrations} empty="Bu oturuma henüz üye eklenmedi.">
              {(data) => (
                <ul className="registration-list">
                  {data.map((item) => (
                    <li key={item.memberId}>
                      <span className="initial">{item.order}</span>
                      <span className="registration-name">
                        {item.name} <small>#{item.memberId}</small>
                      </span>
                      <span className={`badge ${item.isWaiting ? 'unpaid' : 'paid'}`}>
                        {item.isWaiting ? 'Beklemede' : 'Kesin kayıt'}
                      </span>
                      <button
                        className="text-button danger-text"
                        aria-label={`${item.name} üyesini oturumdan çıkar`}
                        onClick={() => {
                          setNotice('');
                          setRemoving(item);
                        }}
                      >
                        Çıkar
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Resource>
          </section>
          {registrations.data && (
            <AddMember
              key={registrations.data.length}
              sessionId={sessionId}
              registered={registrations.data}
              onAdded={(member) => refresh(`${member.name} oturuma eklendi.`)}
            />
          )}
        </div>
      )}
    </>
  );
}
