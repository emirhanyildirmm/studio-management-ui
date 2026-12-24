// Bir dönemin aidatlarını tek listede takip eder: ekleme, ödendi/bekliyor değişimi ve hatalı kaydı silme.
import { useCallback, useState } from 'react';
import { dateLabel, money, studioDate } from '../api.js';
import {
  deleteMemberDue,
  getMemberDue,
  getMemberDues,
  getMembers,
  updateMemberDue,
} from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, PageHeading, Resource } from '../components/Feedback.jsx';
import ConfirmDelete from '../components/ConfirmDelete.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';

const validPeriod = (period) => /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(period);

// Üye seçilince API'den o üyenin aylık aidatı öneri olarak gelir.
function DueForm({ memberId, period, onSaved }) {
  const loadDue = useCallback((options) => getMemberDue(memberId, period, options), [memberId, period]);
  const due = useResource(loadDue);
  return (
    <Resource resource={due}>
      {(data) =>
        data.isRecorded ? (
          <p className="selection-summary">Bu üyenin seçilen dönemde kaydı var. Aşağıdaki listeden değiştirebilirsiniz.</p>
        ) : (
          <EditForm
            initial={{ amount: data.amount || '', isPaid: false }}
            fields={[
              amountField('amount', 'Tutar (₺)'),
              { name: 'isPaid', label: 'Ödeme alındı', type: 'checkbox' },
            ]}
            label="Aidatı ekle"
            onSave={async (values) => {
              await updateMemberDue(memberId, period, values);
              onSaved();
            }}
          />
        )
      }
    </Resource>
  );
}

function AddDue({ period, onSaved, onCancel }) {
  const members = useResource(getMembers);
  const [memberId, setMemberId] = useState('');
  return (
    <section className="panel form-panel">
      <div className="form-title">
        <h2>Yeni aidat · {period}</h2>
        <button type="button" className="text-button" onClick={onCancel}>
          Kapat
        </button>
      </div>
      <Resource resource={members} empty="Önce Üyeler ekranından üye ekleyin.">
        {(items) => (
          <label className="field member-picker">
            <span>Üye</span>
            <select value={memberId} onChange={(event) => setMemberId(event.target.value)}>
              <option value="">Seçiniz</option>
              {items.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} · #{member.id}
                </option>
              ))}
            </select>
          </label>
        )}
      </Resource>
      {memberId && (
        <DueForm key={`${memberId}:${period}`} memberId={memberId} period={period} onSaved={onSaved} />
      )}
    </section>
  );
}

export default function DuesPage() {
  const [period, setPeriod] = useState(studioDate().slice(0, 7));
  const [status, setStatus] = useState('all');
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');
  const loadDues = useCallback((options) => getMemberDues(period, options), [period]);
  const dues = useResource(validPeriod(period) ? loadDues : null);

  function saved(message) {
    setNotice(message);
    setError(null);
    dues.reload();
  }

  async function toggle(due) {
    setBusyId(due.memberId);
    setError(null);
    setNotice('');
    try {
      await updateMemberDue(due.memberId, due.period, { amount: due.amount, isPaid: !due.isPaid });
      saved(`${due.member} aidatı ${due.isPaid ? 'bekliyor' : 'ödendi'} olarak işaretlendi.`);
    } catch (failure) {
      setError(failure);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeading title="Aidatlar" description="Dönemin ödenen ve bekleyen aidatlarını takip edin.">
        <button className="button secondary" onClick={dues.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button
          className="button primary"
          disabled={!validPeriod(period)}
          onClick={() => {
            setAdding(true);
            setNotice('');
          }}
        >
          <Icon name="plus" size={18} />
          Yeni aidat
        </button>
      </PageHeading>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <ErrorMessage error={error} />
      <section className="panel filter-panel">
        <label className="field">
          <span>Aidat dönemi</span>
          <input type="month" required value={period} onChange={(event) => setPeriod(event.target.value)} />
        </label>
        <label className="field">
          <span>Ödeme durumu</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">Tümü</option>
            <option value="paid">Ödendi</option>
            <option value="pending">Bekliyor</option>
          </select>
        </label>
      </section>
      {adding && validPeriod(period) && (
        <AddDue
          period={period}
          onCancel={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            saved('Aidat kaydı eklendi.');
          }}
        />
      )}
      {deleting && (
        <ConfirmDelete
          title="Aidat kaydı silinsin mi?"
          confirmLabel="Aidatı sil"
          onConfirm={() => deleteMemberDue(deleting.memberId, deleting.period)}
          onClose={() => setDeleting(null)}
          onDone={() => {
            setDeleting(null);
            saved(`${deleting.member} üyesinin ${deleting.period} aidatı silindi.`);
          }}
        >
          <strong>
            {deleting.member} · {deleting.period} · {money(deleting.amount)}
          </strong>{' '}
          kaydı silinir. {deleting.isPaid && 'Bu tutar tahsilat raporundan da düşer. '}Üye ve diğer
          dönemler etkilenmez.
        </ConfirmDelete>
      )}
      <section className="panel">
        <div className="panel-heading">
          <h2>Dönem kayıtları</h2>
        </div>
        {!validPeriod(period) && <div className="feedback empty">Geçerli bir dönem seçin.</div>}
        <Resource resource={dues} empty="Bu dönemde aidat kaydı yok. Yeni aidat düğmesiyle ekleyebilirsiniz.">
          {(data) => {
            const visible = data.filter((due) => status === 'all' || due.isPaid === (status === 'paid'));
            if (visible.length === 0)
              return <div className="feedback empty">Seçilen durumda aidat kaydı yok.</div>;
            return (
              <div className="table-scroll" role="region" aria-label="Aidat listesi" tabIndex="0">
                <table>
                  <thead>
                    <tr>
                      <th>Üye</th>
                      <th>Tutar</th>
                      <th>Durum</th>
                      <th>Ödeme günü</th>
                      <th>İşlemler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((due) => (
                      <tr key={due.memberId}>
                        <td className="lesson-name">
                          {due.member} <small>#{due.memberId}</small>
                        </td>
                        <td>{money(due.amount)}</td>
                        <td>
                          <span className={`badge ${due.isPaid ? 'paid' : 'unpaid'}`}>
                            {due.isPaid ? 'Ödendi' : 'Bekliyor'}
                          </span>
                        </td>
                        <td>{due.paidOn ? dateLabel(due.paidOn) : '—'}</td>
                        <td>
                          <div className="row-actions">
                            <button
                              className="text-button"
                              disabled={busyId !== null}
                              onClick={() => toggle(due)}
                            >
                              {busyId === due.memberId
                                ? 'Kaydediliyor…'
                                : due.isPaid
                                  ? 'Bekliyor yap'
                                  : 'Ödendi yap'}
                            </button>
                            <a className="text-button" href={`#dues/${due.memberId}`}>
                              Üye aidatı
                            </a>
                            <button
                              className="text-button danger-text"
                              aria-label={`${due.member} aidat kaydını sil`}
                              onClick={() => {
                                setDeleting(due);
                                setNotice('');
                              }}
                            >
                              Sil
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }}
        </Resource>
      </section>
    </>
  );
}
