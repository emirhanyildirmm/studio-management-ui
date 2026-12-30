# Ray Pilates Yönetim Paneli

- **Hazırlayan:** Emirhan Yıldırım
- **Dersler:** BPR215 İnternet Programcılığı I, BPR219 Yazılım Mimarisi
- **Kullanıcı:** Stüdyo yöneticisi

Yönetici üyeleri, ders programını, salonları, eğitmenleri ve aidatları tek yerden yönetir. Tahsil edilen ve bekleyen tutarları ayrı ayrı görür.

## Salonlar ve dersler

- **Salon 1:** Reformer
- **Salon 2:** Mat Pilates
- **Salon 3:** Yoga

## Teknik bilgiler

- React 19.3.1, Vite 8.4.1, JavaScript, JSX, CSS
- Yazı tipi: [Archivo](https://fontsource.org/fonts/archivo) (npm paketi)
- Dallar: `main`, `developer`
- API reposu: [emirhanyildirmm/studio-management-api](https://github.com/emirhanyildirmm/studio-management-api)
- Başlangıç reposu: [goncakoprulu/studio-management-starter](https://github.com/goncakoprulu/studio-management-starter) (kendi açıklaması: [docs/BASLANGIC_README.md](docs/BASLANGIC_README.md))

## Çalıştırma

1. API projesini başlatın (adımlar API reposunun README dosyasında). Adresi `http://localhost:5050` olmalı.
2. Bu klasörde, Node.js 22.12 veya üzeriyle:

```sh
npm ci
npm run dev
```

3. Tarayıcıda `http://localhost:5173` adresini açın.

Servis testleri: `npm test`. Üretim derlemesi: `npm run build`. Stüdyonun adı `src/data/studioData.js` dosyasından değişir.

## Hazır gelenler ve eklediklerim

| Konu | Başlangıçta vardı | Ben ekledim |
|---|---|---|
| Üyeler | Listeleme, ekleme, düzenleme, arama | Onay pencereli silme |
| Salonlar, eğitmenler, ders türleri | Listeleme, eğitmen ücreti güncelleme | Ekleme, ad düzenleme, silme; bağlı oturum varsa engelin nedenini gösterme |
| Ders programı | Liste, filtre, ekleme, düzenleme | Silme, kontenjan, haftalık takvim |
| Oturum detayı | Yoktu | Üyeyi oturuma ekleme ve çıkarma, bekleme listesi |
| Aidatlar | Tek üyenin dönem kaydını düzenleme | Dönem listesi, tek tıkla ödendi/bekliyor, hatalı kaydı silme |
| Raporlar | Yoktu | Haftalık ve aylık tahsilat, ayrı bekleyen tutar, günlük grafik, Excel (CSV) ve PDF çıktısı |
| Genel Bakış | Sayılar ve bugünkü program tablosu | Bugünün derslerini salonlara ve saatlere göre gösteren ray çizgisi, tahsilat ve bekleyen aidat özeti |
| Görünüm | Yeşil hazır tema | Yeni renkler, yazı tipi, logo ve her ders türüne sabit renk |

Geliştirmede yapay zekâ desteği (Claude) kullanıldı.

### Tasarım fikri

Pilates aletinin (reformer) arabası ray üzerinde gider, yayları renklidir. Genel Bakış'ta dersler bu yüzden raylara dizilir ve her ders türü bir yay rengi taşır. Yönetici boş saatleri tabloyu okumadan görür. Dar ekranda saat çizgisi yerine alt alta liste görünür.

## Dosya düzeni

- `src/App.jsx`: Adrese göre sayfayı seçer. `#session/5` adresindeki `5`, `SessionDetailPage` sayfasına `sessionId` olarak gider.
- `src/layouts/DashboardLayout.jsx`: Menü, üst çubuk ve alt bilginin ortak yerleşimi.
- `src/pages/`: Her ekranın içeriği. Eklenenler: `SessionDetailPage`, `DuesPage`, `ReportsPage`.
- `src/components/`: Tekrar kullanılan parçalar. Eklenenler: `DayRail`, `SessionForm`, `WeekView`, `WeekCalendar`, `AddDue`, `TrainerFee`, `ConfirmDelete`, `CapacityBadge`, `FinanceCards`, `DailyBars`.
- `src/services/`: API istekleri. Sayfalar `fetch` çağırmaz, buradaki fonksiyonları kullanır.
- `src/lessonColor.js`: Ders adının harf sayısına göre renk seçer; aynı ders her ekranda aynı renktedir.
- `src/studio-theme.css`: Renkler, yazı tipi ve ortak görünüm. `src/project.css`: Eklenen ekranların yerleşimi.
- `src/api.js`: Ortak istek ve hata işleme.
- `src/hooks/useResource.js`: Yükleniyor, hata ve veri durumlarını izler (hazır geldi).

## Örnek akış: üye silme

`MembersPage` → `ConfirmDelete` → `deleteMember()` (`member.service.js`) → `request()` (`api.js`) → `DELETE /api/members/deleteMember/{id}`.
API 204 dönerse pencere kapanır ve liste yeniden istenir. 409 dönerse pencere açık kalır, API'nin açıklaması gösterilir.

## Sunum sonrası değişiklikler

- **Aidatlar sayfası:** Listenin altına, yalnızca seçilen dönemde aidatı girilmiş üyelerin göründüğünü belirten bir not eklendi. Bütün üyelerin listelenmemesi eksiklik gibi anlaşılıyordu. Dosya: `src/pages/DuesPage.jsx`
