// Oturum listesini tablonun satırlarına dönüştürür; kendi başına API isteği göndermez.
// showDate, onEdit ve onDelete verilmezse Genel Bakış'taki sade tablo görünür.
import { dateLabel } from '../api.js';
import { lessonColor } from '../lessonColor.js';
import CapacityBadge from './CapacityBadge.jsx';

export default function ScheduleTable({ sessions, showDate = false, onEdit, onDelete }) {
  return (
    <div className="table-scroll" role="region" aria-label="Ders programı tablosu" tabIndex="0">
      <table>
        <thead>
          <tr>
            {showDate && <th>Tarih</th>}
            <th>Saat</th>
            <th>Ders</th>
            <th>Salon</th>
            <th>Eğitmen</th>
            {showDate && <th>Kontenjan</th>}
            {onEdit && <th>İşlemler</th>}
          </tr>
        </thead>
        <tbody>
          {sessions.map((session) => (
            <tr key={session.id}>
              {showDate && <td className="nowrap">{dateLabel(session.date)}</td>}
              <td>
                <span className="time-pill">{session.time}</span>
              </td>
              <td className="lesson-name">
                {/* Seçilen oturumun numarası adrese yazılır; detay sayfası onu App.jsx üzerinden alır. */}
                <a
                  className={`lesson-link ${lessonColor(session.lesson)}`}
                  href={`#session/${session.id}`}
                >
                  {session.lesson}
                </a>
              </td>
              <td>{session.room}</td>
              <td>
                <span className="trainer-cell">
                  <span className="initial">{session.trainer.slice(0, 1)}</span>
                  {session.trainer}
                </span>
              </td>
              {showDate && (
                <td>
                  <CapacityBadge registered={session.registeredCount} capacity={session.capacity} />
                </td>
              )}
              {onEdit && (
                <td>
                  <div className="row-actions">
                    <a className="text-button" href={`#session/${session.id}`}>
                      Üyeler
                    </a>
                    <button
                      className="text-button"
                      aria-label={`${session.lesson}, ${session.time} oturumunu düzenle`}
                      onClick={() => onEdit(session)}
                    >
                      Düzenle
                    </button>
                    <button
                      className="text-button danger-text"
                      aria-label={`${session.lesson}, ${session.time} oturumunu sil`}
                      onClick={() => onDelete(session)}
                    >
                      Sil
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
