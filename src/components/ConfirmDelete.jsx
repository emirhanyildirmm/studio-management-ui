// Silmeden önce onay ister; API reddederse nedenini pencereyi kapatmadan gösterir.
import { useEffect, useRef, useState } from 'react';
import { ErrorMessage } from './Feedback.jsx';

export default function ConfirmDelete({ title, children, confirmLabel = 'Sil', onConfirm, onDone, onClose }) {
  const dialogRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // showModal arkadaki sayfayı kilitler ve klavye odağını pencerede tutar.
  useEffect(() => { dialogRef.current.showModal(); }, []);

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      await onConfirm();
      onDone();
    } catch (failure) {
      setError(failure);
      setBusy(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="confirm-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <h2 id="confirm-title">{title}</h2>
      <div className="confirm-text">{children}</div>
      <ErrorMessage error={error} />
      <div className="form-actions">
        <button type="button" className="button secondary" disabled={busy} onClick={onClose}>
          {error ? 'Kapat' : 'Vazgeç'}
        </button>
        {!error && (
          <button type="button" className="button danger" disabled={busy} onClick={confirm}>
            {busy ? 'Siliniyor…' : confirmLabel}
          </button>
        )}
      </div>
    </dialog>
  );
}
