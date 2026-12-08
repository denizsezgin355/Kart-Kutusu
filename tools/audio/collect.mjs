// Seslendirilecek bütün metinleri toplar: node tools/audio/collect.mjs > items.json
// Her öğe: { v: ses kimliği, t: metin }. 'n' = anlatıcı (kelimeler, örnekler).
import fs from 'fs';
import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../src/content/de');
const items = new Map();
const add = (v, t) => { t = String(t || '').trim(); if (t) items.set(v + '|' + t, { v, t }); };
for (const lvl of fs.readdirSync(root).filter(d => /^[abc]\d$/.test(d))) {
  for (const f of fs.readdirSync(path.join(root, lvl)).filter(f => /^u\d+\.js$/.test(f))) {
    const u = (await import(path.join(root, lvl, f))).default;
    for (const w of u.words) { add('n', w.de); if (w.ex) add('n', w.ex[0]); }
    for (const g of u.grammar) for (const e of g.examples || []) add('n', e[0]);
    const L = u.listening;
    if (L) for (const [s, de] of L.lines) add(L.cast?.[s] || 'n', de);
  }
}
process.stdout.write(JSON.stringify([...items.values()]));
