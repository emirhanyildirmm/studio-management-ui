// Tahsilat ile bekleyen aidatı ayrı gösterir; Genel Bakış ve Raporlar birlikte kullanır.
import { money } from '../api.js';

export default function FinanceCards({ report, label }) {
  const total = report.collectedTotal + report.pendingTotal;
  // Yalnızca çubuğun genişliği için; ekrandaki tutarlar API'den geldiği gibi yazılır.
  const collectedShare = total ? (report.collectedTotal / total) * 100 : 0;
  return (
    <div className="finance">
      <div className="finance-amounts">
        <div className="collected">
          <span className="finance-label">{label} tahsilat</span>
          <strong>{money(report.collectedTotal)}</strong>
          <span className="finance-note">{report.collectedCount} ödenmiş aidat</span>
        </div>
        <div className="pending">
          <span className="finance-label">Bekleyen aidat</span>
          <strong>{money(report.pendingTotal)}</strong>
          <span className="finance-note">{report.pendingCount} ödenmemiş aidat, tahsilata dahil değil</span>
        </div>
      </div>
      {total > 0 && (
        <div className="finance-bar" aria-hidden="true">
          <span style={{ width: `${collectedShare}%` }} />
        </div>
      )}
    </div>
  );
}
