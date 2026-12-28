// Kesin kayıt sayısını kontenjanla birlikte, fazlasını bekleyen olarak gösterir.
export default function CapacityBadge({ registered, capacity }) {
  const waiting = Math.max(0, registered - capacity);
  return (
    <span className={`badge ${registered >= capacity ? 'unpaid' : 'paid'}`}>
      {Math.min(registered, capacity)}/{capacity} kişi{waiting > 0 && ` · ${waiting} bekliyor`}
    </span>
  );
}
