// Rapor verisini Excel'in açabildiği CSV metnine çevirir ve dosya olarak indirir.
export function toCsv(report) {
  // Türkçe Excel ondalıkta virgül, sütun ayırıcı olarak noktalı virgül bekler.
  const amount = (value) => value.toFixed(2).replace('.', ',');
  const rows = [
    ['Rapor', report.range === 'week' ? 'Haftalık' : 'Aylık'],
    ['Başlangıç', report.startDate],
    ['Bitiş', report.endDate],
    ['Tahsilat (TL)', amount(report.collectedTotal)],
    ['Bekleyen aidat (TL)', amount(report.pendingTotal)],
    [],
    ['Gün', 'Tahsilat (TL)', 'Ödeme sayısı'],
    ...report.days.map((day) => [day.date, amount(day.total), day.count]),
  ];
  return rows.map((row) => row.join(';')).join('\r\n');
}

export function downloadCsv(report) {
  // Baştaki \uFEFF işareti Excel'in Türkçe harfleri doğru okumasını sağlar.
  const url = URL.createObjectURL(new Blob(['\uFEFF', toCsv(report)], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `tahsilat-${report.startDate}-${report.endDate}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
