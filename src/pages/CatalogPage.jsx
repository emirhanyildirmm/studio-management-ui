// Salon, eğitmen ve ders türlerini ortak bir yapıyla listeler, ekler, düzenler ve siler.
import { useCallback, useState } from 'react';
import { money } from '../api.js';
import {
  createLessonType,
  createRoom,
  deleteLessonType,
  deleteRoom,
  getLessonTypes,
  getRooms,
  updateLessonType,
  updateRoom,
} from '../services/catalog.service.js';
import {
  createTrainer,
  deleteTrainer,
  getTrainerFee,
  getTrainers,
  updateTrainer,
  updateTrainerFee,
} from '../services/trainer.service.js';
import { lessonColor } from '../lessonColor.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField, nameField } from '../components/EditForm.jsx';
import ConfirmDelete from '../components/ConfirmDelete.jsx';
import Icon from '../components/Icon.jsx';

// Üç sayfanın farkı bu tablodadır: başlık ve çağrılacak servis fonksiyonları sayfa türüne göre seçilir.
const catalogs = {
  rooms: {
    title: 'Salonlar',
    singular: 'Salon',
    load: getRooms,
    create: createRoom,
    update: updateRoom,
    remove: deleteRoom,
    description: 'Stüdyonuzdaki ders alanları.',
    icon: 'rooms',
  },
  trainers: {
    title: 'Eğitmenler',
    singular: 'Eğitmen',
    load: getTrainers,
    create: createTrainer,
    update: updateTrainer,
    remove: deleteTrainer,
    description: 'Eğitmen kadrosu ve saatlik ücret bilgileri.',
    icon: 'trainers',
  },
  lessons: {
    title: 'Ders Türleri',
    singular: 'Ders türü',
    load: getLessonTypes,
    create: createLessonType,
    update: updateLessonType,
    remove: deleteLessonType,
    description: 'Program ve üye kayıtlarında kullanılan dersler.',
    icon: 'lessons',
  },
};
function TrainerFee({ trainer }) {
  const loadFee = useCallback((options) => getTrainerFee(trainer.id, options), [trainer.id]);
  const fee = useResource(loadFee);
  const [notice, setNotice] = useState('');
  return (
    <section className="panel form-panel">
      <h2>{trainer.name} · Eğitmen ücreti</h2>
      <p className="muted">Saatlik çalışma ücreti. Üye aidatından bağımsızdır.</p>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <Resource resource={fee}>
        {(data) => (
          <>
            <p className="amount-display">
              {money(data.hourlyFee)} <small>/ saat</small>
            </p>
            <EditForm
              initial={{ hourlyFee: data.hourlyFee }}
              fields={[amountField('hourlyFee', 'Saatlik ücret (₺)')]}
              onSave={async (values) => {
                await updateTrainerFee(trainer.id, values.hourlyFee);
                setNotice('Eğitmenin saatlik ücreti güncellendi.');
                fee.reload();
              }}
            />
          </>
        )}
      </Resource>
    </section>
  );
}
export default function CatalogPage({ kind }) {
  const config = catalogs[kind];
  const items = useResource(config.load);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState('');
  const fields = [{ ...nameField, label: `${config.singular} adı` }];
  // Ücret yalnızca yeni eğitmende sorulur; sonra kendi bölümünden değişir.
  if (kind === 'trainers' && editing && !editing.id) fields.push(amountField('hourlyFee', 'Saatlik ücret (₺)'));

  function openForm(item) {
    setEditing(item);
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <>
      <PageHeading title={config.title} description={config.description}>
        <button className="button secondary" onClick={items.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button className="button primary" onClick={() => openForm({})}>
          <Icon name="plus" size={18} />
          Yeni {config.singular.toLocaleLowerCase('tr-TR')}
        </button>
      </PageHeading>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      {editing && (
        <section className="panel form-panel">
          <h2>
            {editing.id ? `${editing.name} · Düzenle` : `Yeni ${config.singular.toLocaleLowerCase('tr-TR')}`}
          </h2>
          <EditForm
            key={editing.id || 'new'}
            initial={{ name: editing.name || '', hourlyFee: '' }}
            fields={fields}
            label={editing.id ? 'Güncelle' : 'Ekle'}
            onCancel={() => setEditing(null)}
            onSave={async (values) => {
              const saved = await (editing.id ? config.update(editing.id, values) : config.create(values));
              setEditing(null);
              setSelected(null);
              setNotice(`${saved.name} kaydedildi.`);
              items.reload();
            }}
          />
        </section>
      )}
      {deleting && (
        <ConfirmDelete
          title={`${config.singular} silinsin mi?`}
          onConfirm={() => config.remove(deleting.id)}
          onClose={() => setDeleting(null)}
          onDone={() => {
            setNotice(`${deleting.name} silindi.`);
            setDeleting(null);
            setEditing(null);
            setSelected(null);
            items.reload();
          }}
        >
          <strong>{deleting.name}</strong> kalıcı olarak silinir. Programda kullanılıyorsa silinmez.
        </ConfirmDelete>
      )}
      {kind === 'trainers' && selected && <TrainerFee key={selected.id} trainer={selected} />}
      <Resource resource={items} empty="Yeni kayıt düğmesiyle ilk kaydı oluşturabilirsiniz.">
        {(data) => (
          <div className="catalog-grid">
            {data.map((item) => (
              <article key={item.id} className="catalog-card">
                {/* Eğitmende baş harf, ders türünde takvimdeki rengi, salonda simge görünür. */}
                <span className={`catalog-icon ${kind === 'lessons' ? lessonColor(item.name) : ''}`}>
                  {kind === 'trainers' ? item.name.slice(0, 1) : kind === 'rooms' && <Icon name={config.icon} size={24} />}
                </span>
                <h2>{item.name}</h2>
                <div className="card-actions">
                  {kind === 'trainers' && (
                    <button
                      className="text-button"
                      onClick={() => setSelected(selected?.id === item.id ? null : item)}
                      aria-pressed={selected?.id === item.id}
                    >
                      Ücret
                    </button>
                  )}
                  <button
                    className="text-button"
                    aria-label={`${item.name} kaydını düzenle`}
                    onClick={() => openForm(item)}
                  >
                    Düzenle
                  </button>
                  <button
                    className="text-button danger-text"
                    aria-label={`${item.name} kaydını sil`}
                    onClick={() => {
                      setDeleting(item);
                      setNotice('');
                    }}
                  >
                    Sil
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Resource>
    </>
  );
}
