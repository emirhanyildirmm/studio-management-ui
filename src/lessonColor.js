// Ders adından her zaman aynı renk numarasını üretir; Yoga her ekranda aynı renktedir.
// Renklerin kendisi studio-theme.css içindeki --spring-0 … --spring-4 değişkenlerindedir.
export function lessonColor(name) {
  const total = [...name.toLocaleLowerCase('tr-TR')].reduce(
    (sum, letter) => (sum * 31 + letter.codePointAt(0)) >>> 0,
    7,
  );
  return `spring-${total % 5}`;
}
