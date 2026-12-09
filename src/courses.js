// Eğitimlerim: satılabilir eğitim paketleri ve erişim katmanı.
// Kart setleri (kendi setlerin, hazır setler, topluluk) her zaman ücretsizdir; eğitimler ayrı ürünlerdir.
//
// Bir eğitim eklemek için COURSES dizisine nesne ekle:
//   id      : benzersiz kısa ad (satın alma kaydı bu adla tutulur)
//   status  : 'live' (yayında) | 'soon' (yakında, açılamaz)
//   access  : 'free' (herkese açık) | 'plus' (Plus üyelerine) | 'paid' (tek seferlik satın alma)
//   module  : eğitimi açan ekran ('de' = Almanca ders yolu); yeni eğitim türleri buraya eklenir
// Ödeme sistemi eklendiğinde yalnızca grant()/S.ent kaydı ve PLUS.buy değişir.

export const COURSES = [
  {
    id: 'de', module: 'de', status: 'live', access: 'free', launch: true,
    title: 'Almanca A1 → C1', lang: 'de', tag: 'Dil',
    desc: 'Seviye testi, 80 ünite, gramer rehberi, okuma ve dinleme diyalogları. Kelimeler otomatik olarak kart kutuna girer.',
    meta: ['80 ünite', 'Seviye testi', 'Sesli diyaloglar'],
  },
  {
    id: 'en', status: 'soon', access: 'plus',
    title: 'İngilizce A1 → C1', lang: 'en', tag: 'Dil',
    desc: 'Günlük konuşmadan iş İngilizcesine, aynı ders yolu düzeniyle.',
    meta: ['Yakında'],
  },
  {
    id: 'yds', status: 'soon', access: 'paid',
    title: 'YDS / YÖKDİL Kelime Kampı', lang: 'en', tag: 'Sınav',
    desc: 'Sınavda en sık çıkan kelimeler, eş anlamlılar ve deneme testleri.',
    meta: ['Yakında'],
  },
  {
    id: 'tr-kpss', status: 'soon', access: 'paid',
    title: 'KPSS Genel Kültür Kartları', lang: '', tag: 'Sınav',
    desc: 'Tarih, coğrafya ve vatandaşlık konuları tekrar kartlarıyla.',
    meta: ['Yakında'],
  },
];

export const ACCESS = { free: 'Şimdilik ücretsiz', plus: 'Plus ile', paid: 'Satın al' };

export const PLUS = {
  name: 'Kart Kutusu Plus',
  // Ödeme bağlanana kadar null: düğme "yakında" bilgisi gösterir.
  buy: null,
  perks: [
    ['Tüm eğitimlere erişim', 'Yayına giren her yeni eğitim üyeliğine dahil olur.', 'learn'],
    ['Sınırsız tekrar ve istatistik', 'Hangi kelimede zorlandığını ayrıntılı gör.', 'chart'],
    ['Çevrimdışı ses', 'Diyalogları ve kelimeleri internet olmadan dinle.', 'audio'],
  ],
};

export const course = id => COURSES.find(c => c.id === id);

/** Kullanıcının bu eğitime erişimi var mı? S.ent: {courseId: true}, S.plus: Plus üyeliği. */
export function hasAccess(S, id) {
  const c = course(id);
  if (!c || c.status !== 'live') return false;
  if (c.access === 'free') return true;
  if (c.access === 'plus') return !!S.plus || !!(S.ent && S.ent[id]);
  return !!(S.ent && S.ent[id]);
}

/** Satın alma tamamlandığında çağrılır (ileride ödeme sağlayıcısından). */
export function grant(S, id) { S.ent = Object.assign({}, S.ent, { [id]: true }); }
