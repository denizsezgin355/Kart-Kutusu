# Kanal stratejisi — Eğitim × Teknoloji × Haber

Son güncelleme: 2026-12-09

## Niş
**"Teknolojiyi anlaşılır kılan haber"**: yapay zekâ ve teknoloji gelişmelerini haber olarak
verip *ne anlama geldiğini ve nasıl kullanılacağını* öğreten kanal. Eğitim/bilim ve teknoloji,
YouTube'da RPM'i en yüksek iki kategori; haber ise sürekli konu akışı sağlar.

## Dil
Gelir en çok **izleyicinin ülkesine** bağlı. Türkiye RPM'i ABD'nin çok altında
(bir ölçüme göre ~$0,17 / 1000 izlenme; eğitim/bilim medyan RPM ~$10). Öneri: aynı
üretimden **İngilizce ana kanal + Türkçe sürüm**. Karar kullanıcıda.

## Formatlar
| Format | Süre | Sıklık | Amaç |
|---|---|---|---|
| Haftalık özet: "Bu hafta teknolojide ne oldu, sana ne faydası var" | 8–12 dk (8+ dk = ara reklam) | Haftada 1 | Abone + gelir |
| Açıklayıcı: "X nasıl çalışır / nasıl kullanılır" | 6–10 dk | Haftada 1 | Kalıcı (evergreen) izlenme, en yüksek RPM |
| Kısa: her uzun videodan 3–5 dikey kesit | 30–60 sn | Günlük | Shorts, Reels, TikTok'ta büyüme |

## Özgünlük kuralları (YouTube "tekrarlayan/özgün olmayan içerik" politikası)
- Her videoda kendi analizimiz ve açımız olsun; haberi kopyalamak yerine yorumla ve öğret.
- Başkasının videosu/görüntüsü kullanılmaz; görseller kendi üretimimiz (HyperFrames hareketli
  grafik, Gemini görselleri, kendi ekran kayıtları).
- Tek şablonla seri üretim yok: her videonun görsel kurgusu farklı olsun.
- Kaynakları açıklamada göster; gerçekçi yapay zekâ görüntüsü varsa YouTube'da beyan et.
- Sağlık, finans, hukuk konularında yapay zekâ "uzman" karakteri kullanma.

## Üretim hattı
1. Araştırma: web araması, birincil kaynaklar.
2. Senaryo: Claude yazar → `humanizer` ile doğallaştırılır.
3. Ses: İngilizce → Kokoro (ücretsiz, ticari serbest). Türkçe → Gemini TTS (Kokoro Türkçe desteklemiyor).
4. Görsel: Gemini (Nano Banana) görseller + `hyperframes` hareketli grafik.
5. Altyazı: yerel transkript + `captions-overlay`.
6. Çıktı: 16:9 uzun video, 9:16 kısa kesitler, küçük resim (thumbnail).

## Gelir kalemleri
YouTube reklam geliri, araç/yazılım ortaklık (affiliate) linkleri, sponsorluk,
dijital ürün (rehber, prompt paketi), bülten.
