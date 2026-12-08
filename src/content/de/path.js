// Yol haritası: her seviyede 8 ünite (docs/mufredat.md ile aynı sıra).
// Yazılan üniteler load() ile yüklenir; olmayanlar "yakında" görünür.
export const PATH = {
  A1: ['Merhaba! Tanışma', 'Aile ve arkadaşlar', 'Yemek ve alışveriş', 'Ev', 'Günüm ve saat', 'Boş zaman', 'Şehirde yol bulma', 'Sağlık ve giyim'],
  A2: ['Hayat hikâyem', 'İş ve meslek', 'Seyahat', 'Bayramlar ve hediyeler', 'Alışveriş ve moda', 'Sağlıklı yaşam', 'Medya', 'Komşular ve gelecek'],
  B1: ['Eğitim ve öğrenme', 'İş başvurusu', 'Çevre', 'İlişkiler', 'Teknoloji', 'Toplum', 'Kültür ve gezi', 'Spor ve sağlık'],
  B2: ['Kariyer', 'Bilim ve teknik', 'Medya ve görüş', 'Ekonomi', 'Gelecek', 'Sanat', 'Psikoloji', 'Toplum'],
  C1: ['Bilim dili', 'Tartışma', 'İletişim', 'Hukuk ve iş', 'Medya', 'Edebiyat', 'Küreselleşme', 'Etik'],
};
export const UNITS = {
  'a1-1': () => import('./a1/u1.js'),
};
