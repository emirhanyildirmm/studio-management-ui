// Tahsilat ile bekleyen aidatı iki ayrı kartta gösterir; Genel Bakış ve Raporlar birlikte kullanır.
import { money } from '../api.js';

export default function FinanceCards({ report, label }) {
  return (
    <div className="finance-grid">
      <article className="finance-card collected">
        <span className="stat-label">{label} tahsilat</span>
        <strong>{money(report.collectedTotal)}</strong>
        <span className="stat-caption">{report.collectedCount} ödenmiş aidat</span>
      </article>
      <article className="finance-card pending">
        <span className="stat-label">Bekleyen aidat</span>
        <strong>{money(report.pendingTotal)}</strong>
        <span className="stat-caption">{report.pendingCount} ödenmemiş aidat · tahsilata dahil değil</span>
      </article>
    </div>
  );
}
