// Tahsilat raporunu API’den alır; toplamlar API’de hesaplanmış gelir.
import { request } from '../api.js';

// range: 'week' veya 'month'. date: aralığın içindeki herhangi bir gün.
export function getFinanceReport({ range, date }, options) {
  return request(`/api/reports/getFinanceReport?${new URLSearchParams({ range, date })}`, options);
}
