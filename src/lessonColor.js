// Ders adının harf sayısına göre beş renkten birini seçer.
// Aynı ders her ekranda aynı rengi alır: Yoga 4 harf → spring-4.
export function lessonColor(name) {
  return `spring-${name.length % 5}`;
}
