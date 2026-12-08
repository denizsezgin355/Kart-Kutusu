# Kart Kutusu

Leitner kutusu mantığıyla çalışan bilgi kartı uygulaması. Aynı kod web, Android ve iOS'ta çalışır ([Capacitor](https://capacitorjs.com)).

## Klasörler

| Yol | Ne var |
|---|---|
| `index.html` | Sayfa iskeleti (üst çubuk, sekmeler, panel) |
| `src/app.js` | Uygulamanın tamamı: setler, Kartlar / Öğren / Eşleştir / Test / Düzenle modları |
| `src/style.css` | Tüm görünüm (renkler en üstte, `:root` içinde) |
| `src/storage.js` | Kalıcı kayıt (telefonda Preferences, tarayıcıda localStorage) |
| `src/native.js` | Telefona özel: titreşim, günlük hatırlatma bildirimi, durum çubuğu |
| `capacitor.config.json` | Uygulama kimliği (`com.kartkutusu.app`), adı, açılış ekranı rengi |
| `android/`, `ios/` | Yerel projeler (Android Studio / Xcode ile açılır) |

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

- [ ] Uygulama ikonu ve açılış ekranı (`npx @capacitor/assets generate`, kaynak: `assets/icon.png` 1024×1024)
- [ ] `appId`'yi kalıcı olarak seç (mağazaya çıktıktan sonra değişmez)
- [ ] Android imza anahtarı ve `bundleRelease` (AAB)
- [ ] iOS: Apple Developer hesabı, Xcode'da Signing & Capabilities → Team
- [ ] Gizlilik politikası sayfası (uygulama veri toplamıyor; veriler cihazda)
- [ ] Yedekleme / dışa aktarma
- [ ] Premium (RevenueCat ile uygulama içi satın alma)
