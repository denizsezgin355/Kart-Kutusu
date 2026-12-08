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

// Uygunsuz / küfürlü öneriler (MyMemory kullanıcı katkılı hafızasından gelebiliyor)
const L = 'a-zçğıöşüäß';
const BAD = new RegExp(`(^|[^${L}])((am[ıi]n[ae]?|amc[ıi]k|amk|aq|sik|s[iı]kt[iı]r|sikey|siker|sikim|sikik|siktim|yarra[kğ]?|yarak|orospu|oç|piç|göt|taşak|ibne|kahpe|pezevenk|gavat|fuck\\w*|shit|bitch|cunt|dick|pussy|whore|slut|asshole|scheiß\\w*|scheiss\\w*|fotze|hure|arschloch|wichser)(?![${L}]))|(^|[^${L}])(amına|amina|amcık|sikt|siker|sikim|sikey|sikiş|sikik|orospu|yarrak|yarağ|fuck|scheiß|motherf)`, 'i');
const fixCase = t => (t.length > 2 && t === t.toLocaleUpperCase('tr') && t !== t.toLocaleLowerCase('tr'))
  ? t.toLocaleLowerCase('tr').replace(/^./, c => c.toLocaleUpperCase('tr')) : t;

// Uygulamanın kendi Almanca–Türkçe sözlüğü (ders kelimeleri): önce buna bakılır
let dict = null;
async function loadDict() {
  if (dict) return dict;
  const mods = await Promise.all(Object.values(import.meta.glob('./content/de/*/u*.js')).map(f => f()));
  dict = mods.flatMap(m => m.default.words || []);
  return dict;
}
const normDe = t => t.toLocaleLowerCase('de').replace(/^(der|die|das|sich)\s+/, '').replace(/[!?.,;]|\s*\(.*?\)/g, '').trim();
const normTr = t => t.toLocaleLowerCase('tr').replace(/[!?.;]|\s*\(.*?\)/g, '').trim();
async function local(q, from, to) {
  if (!((from === 'de' && to === 'tr') || (from === 'tr' && to === 'de'))) return [];
  try {
    const d = await loadDict();
    if (from === 'de') { const k = normDe(q); return d.filter(w => normDe(w.de) === k).map(w => w.tr); }
    const k = normTr(q); return d.filter(w => w.tr.split(/[,;/]/).some(x => normTr(x) === k)).map(w => w.de);
  } catch { return []; }
}

export async function fetchSuggestions(text, from, to) {
  const q = text.trim();
  if (q.length < 2 || !from || !to || from === to) return [];
  const key = `${from}|${to}|${q.toLocaleLowerCase()}`;
  if (cache.has(key)) return cache.get(key);
  const own = await local(q, from, to);
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=${from}|${to}`;
  let res;
  try { res = await fetch(url); } catch (e) { if (own.length) return own.slice(0, 5); throw e; }
  if (!res.ok && own.length) return own.slice(0, 5);
  if (!res.ok) throw new Error(res.status === 429 ? 'Günlük çeviri sınırı doldu' : 'Çeviri servisine ulaşılamadı');
  const j = await res.json();
  if (j.quotaFinished) throw new Error('Günlük çeviri sınırı doldu');
  const bad = t => !t || /MYMEMORY WARNING|INVALID|QUERY LENGTH/i.test(t) || BAD.test(t);
  const seen = new Set();
  const out = [];
  const add = t => {
    t = fixCase(String(t || '').trim().replace(/[.。]$/, ''));
    const k = t.toLocaleLowerCase();
    if (bad(t) || seen.has(k) || k === q.toLocaleLowerCase()) return;
    seen.add(k); out.push(t);
  };
  own.forEach(add);
  add(j.responseData?.translatedText);
  (j.matches || [])
    .filter(m => Number(m.quality) >= 50 || Number(m.match) >= 0.7)
    .sort((a, b) => b.match - a.match)
    .forEach(m => add(m.translation));
  const list = out.filter(t => t.length <= 80).slice(0, 5);
  cache.set(key, list);
  return list;
}
