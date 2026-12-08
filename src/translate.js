// Çeviri önerileri. Ücretsiz MyMemory servisi kullanılır (anahtar gerekmez,
// günlük ~5000 karakter sınırı var). İleride ücretli bir servise geçmek için
// sadece fetchSuggestions fonksiyonunu değiştirmek yeterli.

export const LANGS = [
  ['tr', 'Türkçe'], ['en', 'İngilizce'], ['de', 'Almanca'], ['fr', 'Fransızca'],
  ['es', 'İspanyolca'], ['it', 'İtalyanca'], ['pt', 'Portekizce'], ['ru', 'Rusça'],
  ['ar', 'Arapça'], ['ja', 'Japonca'], ['ko', 'Korece'], ['zh-CN', 'Çince'],
  ['nl', 'Felemenkçe'], ['pl', 'Lehçe'], ['el', 'Yunanca'], ['fa', 'Farsça'],
];
export const langName = code => (LANGS.find(l => l[0] === code) || [, '—'])[1];

const cache = new Map();

export async function fetchSuggestions(text, from, to) {
  const q = text.trim();
  if (q.length < 2 || !from || !to || from === to) return [];
  const key = `${from}|${to}|${q.toLocaleLowerCase()}`;
  if (cache.has(key)) return cache.get(key);
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${from}|${to}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(res.status === 429 ? 'Günlük çeviri sınırı doldu' : 'Çeviri servisine ulaşılamadı');
  const j = await res.json();
  if (j.quotaFinished) throw new Error('Günlük çeviri sınırı doldu');
  const bad = t => !t || /MYMEMORY WARNING|INVALID|QUERY LENGTH/i.test(t);
  const seen = new Set();
  const out = [];
  const add = t => {
    t = String(t || '').trim().replace(/[.。]$/, '');
    const k = t.toLocaleLowerCase();
    if (bad(t) || seen.has(k) || k === q.toLocaleLowerCase()) return;
    seen.add(k); out.push(t);
  };
  add(j.responseData?.translatedText);
  (j.matches || [])
    .filter(m => Number(m.quality) >= 50 || Number(m.match) >= 0.7)
    .sort((a, b) => b.match - a.match)
    .forEach(m => add(m.translation));
  const list = out.filter(t => t.length <= 80).slice(0, 5);
  cache.set(key, list);
  return list;
}
