// Seçilen haftanın oturumlarını API'den ister ve haftalar arasında geçişi sağlar.
import { useCallback, useState } from 'react';
import { addDays, dateLabel, studioDate, weekStart } from '../api.js';
import { getWeekSessions } from '../services/session.service.js';
import useResource from '../hooks/useResource.js';
import { Resource } from './Feedback.jsx';
import WeekCalendar from './WeekCalendar.jsx';

export default function WeekView() {
  const thisWeek = weekStart(studioDate());
  const [start, setStart] = useState(thisWeek);
  const loadWeek = useCallback((options) => getWeekSessions(start, options), [start]);
  const week = useResource(loadWeek);

  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>
          {dateLabel(start)} – {dateLabel(addDays(start, 6))}
        </h2>
        <div className="heading-actions">
          <button className="button secondary" onClick={() => setStart(addDays(start, -7))}>
            Önceki
          </button>
          <button className="button secondary" onClick={() => setStart(thisWeek)}>
            Bu hafta
          </button>
          <button className="button secondary" onClick={() => setStart(addDays(start, 7))}>
            Sonraki
          </button>
        </div>
      </div>
      <Resource resource={week} empty="Bu haftada planlanmış ders yok.">
        {(sessions) => <WeekCalendar start={start} sessions={sessions} />}
      </Resource>
    </section>
  );
}
