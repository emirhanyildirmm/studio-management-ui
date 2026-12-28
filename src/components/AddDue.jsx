// Seçilen dönem için bir üyeye aidat kaydı ekler.
import { useCallback, useState } from 'react';
import { getMemberDue, getMembers, updateMemberDue } from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { Resource } from './Feedback.jsx';
import EditForm, { amountField } from './EditForm.jsx';

// Üye seçilince API'den o üyenin aylık aidatı öneri olarak gelir.
function DueForm({ memberId, period, onSaved }) {
  const loadDue = useCallback(
    (options) => getMemberDue(memberId, period, options),
    [memberId, period],
  );
  const due = useResource(loadDue);
  return (
    <Resource resource={due}>
      {(data) =>
        data.isRecorded ? (
          <p className="selection-summary">
            Bu üyenin seçilen dönemde kaydı var. Aşağıdaki listeden değiştirebilirsiniz.
          </p>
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

export default function AddDue({ period, onSaved, onCancel }) {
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
        <DueForm
          key={`${memberId}:${period}`}
          memberId={memberId}
          period={period}
          onSaved={onSaved}
        />
      )}
    </section>
  );
}
