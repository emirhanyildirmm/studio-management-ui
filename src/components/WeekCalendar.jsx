// Bir haftanın oturumlarını günlere dağıtır; veri istemez, listeyi sayfadan alır.
import { addDays, dayLabel, studioDate } from '../api.js';
import { lessonColor } from '../lessonColor.js';
import CapacityBadge from './CapacityBadge.jsx';

export default function WeekCalendar({ start, sessions }) {
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));
  const today = studioDate();
  return (
    <ol className="week-calendar">
      {days.map((day) => {
        const items = sessions.filter((session) => session.date === day);
        return (
          <li key={day} className={day === today ? 'is-today' : ''}>
            <h3>
              {dayLabel(day)}
              {day === today && <span className="today-mark">Bugün</span>}
            </h3>
            {items.map((session) => (
              <a key={session.id} className={`week-session ${lessonColor(session.lesson)}`} href={`#session/${session.id}`}>
                <strong>
                  {session.time} {session.lesson}
                </strong>
                <span>
                  {session.room}, {session.trainer}
                </span>
                <CapacityBadge registered={session.registeredCount} capacity={session.capacity} />
              </a>
            ))}
            {items.length === 0 && <p className="week-empty">Ders yok</p>}
          </li>
        );
      })}
    </ol>
  );
}
