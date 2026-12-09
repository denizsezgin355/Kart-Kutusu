// Yol haritası: her seviye 2 alt seviye (X.1 = ünite 1–8, X.2 = ünite 9–16).
// Yazılan üniteler load() ile yüklenir; olmayanlar "yakında" görünür.
export const SUB = 8;
export const PATH = {
  A1: ['Merhaba! Tanışma', 'Aile ve arkadaşlar', 'Yemek ve alışveriş', 'Ev', 'Günüm ve saat', 'Boş zaman', 'Şehirde yol bulma', 'Sağlık ve giyim',
       'Oda arıyorum', 'Mahallem', 'Mehmet\'in bakkalı', 'Eczanede', 'Hafta sonu', 'Kursta bir gün', 'Hava nasıl?', 'İlk davet'],
  A2: ['Hayat hikâyem', 'İş ve meslek', 'Seyahat', 'Bayramlar ve hediyeler', 'Alışveriş ve moda', 'Sağlıklı yaşam', 'Medya', 'Komşular ve gelecek',
       'Bürgeramt\'ta', 'Bankada', 'Özgeçmiş ve staj', 'Telefonda', 'İlk iş günü', 'Sipariş ve şikâyet', 'Tatil planı', 'Noel pazarı'],
  B1: ['Eğitim ve öğrenme', 'İş başvurusu', 'Çevre', 'İlişkiler', 'Teknoloji', 'Toplum', 'Kültür ve gezi', 'Spor ve sağlık', 'Gönüllülük', 'Spor kulübü', 'Taşınma', 'Kültür farkları', 'Lübeck gezisi', 'Tartışma', 'İzmir ziyareti', 'Karar'],
  B2: ['Kariyer', 'Bilim ve teknik', 'Medya ve görüş', 'Ekonomi', 'Gelecek', 'Sanat', 'Psikoloji', 'Toplum', 'Terfi', 'Pazarlık', 'Araştırma projesi', 'Yalan haber', 'Girişim', 'Sanat sergisi', 'Düğün', 'Benim hikâyem'],
  C1: ['Bilim dili', 'Tartışma', 'İletişim', 'Hukuk ve iş', 'Medya', 'Edebiyat', 'Küreselleşme', 'Etik', 'Edebiyat kulübü', 'Tedarik zinciri', 'Yapay zekâ ikilemi', 'Kendi ajansım', 'Vatandaşlık', 'Konferans', 'Radyo röportajı', 'Final: Yeni gelen'],
};
// Klasördeki her uX.js dosyası otomatik kaydolur: a1/u2.js → 'a1-2'
const files = import.meta.glob('./*/u*.js');
export const UNITS = Object.fromEntries(Object.entries(files)
  .map(([p, f]) => { const m = p.match(/\.\/(\w\d)\/u(\d+)\.js$/); return [`${m[1]}-${m[2]}`, f]; })
  .sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })));
