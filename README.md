# Flash Cards

Leitner kutusu mantığıyla çalışan bilgi kartı uygulaması. Aynı kod web, Android ve iOS'ta çalışır ([Capacitor](https://capacitorjs.com)).

## Klasörler

| Yol | Ne var |
|---|---|
| `index.html` | Sayfa iskeleti (üst çubuk, sekmeler, panel) |
| `src/app.js` | Uygulamanın tamamı: setler, Kartlar / Öğren / Eşleştir / Test / Düzenle modları |
| `src/style.css` | Tüm görünüm (renkler en üstte, `:root` içinde) |
| `src/storage.js` | Kalıcı kayıt (telefonda Preferences, tarayıcıda localStorage) |
| `src/backup.js` | Yedeği dışa aktarma (telefonda paylaş menüsü) ve geri yükleme |
| `src/catalog.js` | Hazır setler (Keşfet'te görünür). Yeni set eklemek için diziye bir nesne ekle |
| `src/community.js` | Hesap, set paylaşma, topluluk araması (Supabase) |
| `src/config.js` | Supabase adresi ve herkese açık anahtar |
| `supabase/moderation.sql` | Otomatik denetim: kelime filtresi, 3 bildirimde gizleme, `moderation_queue` görünümü |
| `supabase/schema.sql` | Veritabanı tabloları ve erişim kuralları (Supabase SQL Editor'da çalıştırılır) |
| `src/theme.js` | Renk temaları (Fosforlu, Okyanus, Mercan, Nane, Kâğıt) ve açık/koyu mod |
| `src/translate.js` | Kelime yazınca çeviri önerileri (ücretsiz MyMemory servisi, 16 dil) |
| `public/` | Web ikonu, ana ekrana ekleme ayarları |
| `src/native.js` | Telefona özel: titreşim, günlük hatırlatma bildirimi, durum çubuğu |
| `capacitor.config.json` | Uygulama kimliği (`com.kartkutusu.app`), adı, açılış ekranı rengi |
| `android/`, `ios/` | Yerel projeler (Android Studio / Xcode ile açılır) |

## Canlı test adresi

Her GitHub yüklemesinden birkaç dakika sonra güncellenir:
https://denizsezgin355.github.io/Kart-Kutusu/

Android APK: GitHub → Actions → "Uygulama derlemesi" → son çalıştırma → Artifacts.

## Günlük geliştirme

```bash
npm install
npm run dev
```

Tarayıcıda `http://localhost:5173` açılır; dosyayı kaydettiğin anda sayfa yenilenir.
Aynı Wi-Fi'deki telefondan da terminalde yazan `Network:` adresiyle açabilirsin.

## Telefonda çalıştırma

```bash
npm run android   # derler, Android Studio'yu açar → ▶ ile cihaza/emülatöre kur
npm run ios       # derler, Xcode'u açar (sadece Mac)
```

Web kodunu değiştirdikten sonra telefona yansıtmak için: `npm run sync`.

## Mağaza öncesi yapılacaklar

- [x] Uygulama ikonu ve açılış ekranı (kaynaklar `assets/` içinde; değiştirince `npx @capacitor/assets generate --android --ios`)
- [ ] `appId`'yi kalıcı olarak seç (mağazaya çıktıktan sonra değişmez)
- [ ] Android imza anahtarı ve `bundleRelease` (AAB)
- [ ] iOS: Apple Developer hesabı, Xcode'da Signing & Capabilities → Team
- [ ] Gizlilik politikası sayfası (uygulama veri toplamıyor; veriler cihazda)
- [x] Yedekleme / dışa aktarma
- [ ] Topluluk setleri: hesap + paylaşım (Supabase)
- [ ] Premium (RevenueCat ile uygulama içi satın alma)
