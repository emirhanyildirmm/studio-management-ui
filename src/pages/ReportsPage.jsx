// Haftalık ve aylık tahsilatı, bekleyen aidatlardan ayrı gösterir. Toplama işlemi burada yapılmaz.
import { useCallback, useState } from 'react';
import { addDays, dateLabel, money, studioDate } from '../api.js';
import { getFinanceReport } from '../services/report.service.js';
import { downloadCsv } from '../reportExport.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import DailyBars from '../components/DailyBars.jsx';
import FinanceCards from '../components/FinanceCards.jsx';
import Icon from '../components/Icon.jsx';

export default function ReportsPage() {
  const [range, setRange] = useState('week');
  const [date, setDate] = useState(studioDate());
  const loadReport = useCallback((options) => getFinanceReport({ range, date }, options), [range, date]);
  const report = useResource(loadReport);

  // Aralığın bir gün öncesi önceki, bir gün sonrası sonraki hafta veya aydır.
  const move = (direction) =>
    setDate(direction < 0 ? addDays(report.data.startDate, -1) : addDays(report.data.endDate, 1));

  return (
    <>
      <PageHeading title="Raporlar" description="Tahsil edilen ve bekleyen aidatları ayrı ayrı görün.">
        <button className="button secondary" onClick={report.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button className="button secondary" disabled={!report.data} onClick={() => downloadCsv(report.data)}>
          Excel (CSV) indir
        </button>
        <button className="button secondary" disabled={!report.data} onClick={() => window.print()}>
          Yazdır / PDF
        </button>
      </PageHeading>
      <div className="report-controls">
        <div className="view-switch" role="group" aria-label="Rapor aralığı">
          {[
            ['week', 'Haftalık'],
            ['month', 'Aylık'],
          ].map(([id, label]) => (
            <button key={id} type="button" aria-pressed={range === id} onClick={() => setRange(id)}>
              {label}
            </button>
          ))}
        </div>
        <div className="heading-actions">
          <button className="button secondary" disabled={!report.data} onClick={() => move(-1)}>
            Önceki
          </button>
          <button className="button secondary" onClick={() => setDate(studioDate())}>
            Bugün
          </button>
          <button className="button secondary" disabled={!report.data} onClick={() => move(1)}>
            Sonraki
          </button>
        </div>
      </div>
      <Resource resource={report}>
        {(data) => {
          const paidDays = data.days.filter((day) => day.count > 0);
          return (
            <>
              <p className="report-range">
                {dateLabel(data.startDate)} – {dateLabel(data.endDate)}
              </p>
              <FinanceCards report={data} label={range === 'week' ? 'Haftalık' : 'Aylık'} />
              <section className="panel">
                <div className="panel-heading">
                  <h2>Günlük tahsilat</h2>
                </div>
                {paidDays.length === 0 ? (
                  <div className="feedback empty">Bu aralıkta tahsilat yok.</div>
                ) : (
                  <>
                    <DailyBars days={data.days} />
                    <table>
                      <thead>
                        <tr>
                          <th>Gün</th>
                          <th>Ödeme</th>
                          <th>Tahsilat</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paidDays.map((day) => (
                          <tr key={day.date}>
                            <td>{dateLabel(day.date)}</td>
                            <td>{day.count}</td>
                            <td className="lesson-name">{money(day.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                )}
                <div className="panel-footnote">
                  Tahsilat, ödemenin alındığı güne göre hesaplanır. Bekleyen tutar, seçilen ayın sonuna
                  kadarki bütün ödenmemiş aidatlardır.
                </div>
              </section>
            </>
          );
        }}
      </Resource>
    </>
  );
}
