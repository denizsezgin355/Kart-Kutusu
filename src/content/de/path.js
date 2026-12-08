// Yol haritası: her seviyede 8 ünite (docs/mufredat.md ile aynı sıra).
// Yazılan üniteler load() ile yüklenir; olmayanlar "yakında" görünür.
export const PATH = {
  A1: ['Merhaba! Tanışma', 'Aile ve arkadaşlar', 'Yemek ve alışveriş', 'Ev', 'Günüm ve saat', 'Boş zaman', 'Şehirde yol bulma', 'Sağlık ve giyim'],
  A2: ['Hayat hikâyem', 'İş ve meslek', 'Seyahat', 'Bayramlar ve hediyeler', 'Alışveriş ve moda', 'Sağlıklı yaşam', 'Medya', 'Komşular ve gelecek'],
  B1: ['Eğitim ve öğrenme', 'İş başvurusu', 'Çevre', 'İlişkiler', 'Teknoloji', 'Toplum', 'Kültür ve gezi', 'Spor ve sağlık'],
  B2: ['Kariyer', 'Bilim ve teknik', 'Medya ve görüş', 'Ekonomi', 'Gelecek', 'Sanat', 'Psikoloji', 'Toplum'],
  C1: ['Bilim dili', 'Tartışma', 'İletişim', 'Hukuk ve iş', 'Medya', 'Edebiyat', 'Küreselleşme', 'Etik'],
};
// Klasördeki her uX.js dosyası otomatik kaydolur: a1/u2.js → 'a1-2'
const files = import.meta.glob('./*/u*.js');
export const UNITS = Object.fromEntries(Object.entries(files)
  .map(([p, f]) => { const m = p.match(/\.\/(\w\d)\/u(\d+)\.js$/); return [`${m[1]}-${m[2]}`, f]; })
  .sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })));
