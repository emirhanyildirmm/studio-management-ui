// Günlük tahsilatı çubuklarla gösterir. En yüksek gün tam boy, diğerleri ona oranlıdır.
import { dayLabel, money } from '../api.js';

export default function DailyBars({ days }) {
  const highest = Math.max(...days.map((day) => day.total), 1);
  return (
    <ol className="daily-bars" aria-label="Günlük tahsilat">
      {days.map((day, index) => {
        const text = `${dayLabel(day.date)}: ${money(day.total)}`;
        // Ayda 31 etiket sığmaz; her beşinci gün yazılır, tam değer üzerine gelince görünür.
        const showLabel = days.length === 7 || index % 5 === 0;
        return (
          <li key={day.date} title={text}>
            <span className="sr-only">{text}</span>
            <span className="bar-track" aria-hidden="true">
              <span className="bar" style={{ height: `${(day.total / highest) * 100}%` }} />
            </span>
            <span className="bar-label" aria-hidden="true">
              {showLabel && (days.length === 7 ? dayLabel(day.date) : Number(day.date.slice(8)))}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
