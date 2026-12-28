// Bugünün derslerini, her salon bir ray olacak şekilde saat çizgisine yerleştirir.
// Veri istemez; oturumları Genel Bakış sayfasından alır.
import { studioTime } from '../api.js';
import { lessonColor } from '../lessonColor.js';

const LESSON_MINUTES = 60;
const toMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

export default function DayRail({ sessions }) {
  const rooms = [...new Set(sessions.map((session) => session.room))].sort((a, b) =>
    a.localeCompare(b, 'tr'),
  );
  // Çizgi 09.00-21.00 arasıdır; daha erken veya geç ders varsa genişler.
  const lessonHours = sessions.map((session) => Number(session.time.slice(0, 2)));
  const first = Math.min(9, ...lessonHours);
  const last = Math.min(24, Math.max(21, ...lessonHours.map((hour) => hour + 2)));
  const length = (last - first) * 60;
  // Dersin yeri: başlangıç saatinin çizgi içindeki yüzdesi.
  const position = (minutes) => `${((minutes - first * 60) / length) * 100}%`;
  const now = toMinutes(studioTime());
  const hours = Array.from({ length: last - first + 1 }, (_, index) => first + index);

  return (
    <div className="day-rail" role="group" aria-label="Bugünkü derslerin saat çizgisi">
      <div className="rail-hours" aria-hidden="true">
        {hours.map((hour) => (
          <span key={hour} style={{ left: position(hour * 60) }}>
            {String(hour).padStart(2, '0')}
          </span>
        ))}
      </div>
      {rooms.map((room) => (
        <div className="rail-row" key={room}>
          <h3>{room}</h3>
          <div className="rail-track">
            {sessions
              .filter((session) => session.room === room)
              .map((session) => (
                <a
                  key={session.id}
                  className={`rail-lesson ${lessonColor(session.lesson)}`}
                  href={`#session/${session.id}`}
                  title={`${session.time} ${session.lesson}, ${session.trainer}`}
                  style={{
                    left: position(toMinutes(session.time)),
                    width: `${(LESSON_MINUTES / length) * 100}%`,
                  }}
                >
                  <span>{session.time}</span>
                  <strong>{session.lesson}</strong>
                </a>
              ))}
            {now >= first * 60 && now <= last * 60 && (
              <span className="rail-now" style={{ left: position(now) }} aria-hidden="true" />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
