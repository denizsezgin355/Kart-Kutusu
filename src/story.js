// Diyalog oynatıcı: "Hamburg'da Yeni Hayat" serisi.
// Her ünitenin dinleme diyaloğu bir bölüm: görselsiz, sade bir konuşma metni + ses.
import { speak, stop, canSpeak } from './tts.js';

export const SERIES = 'Hamburg\'da Yeni Hayat';

// Konuşmacılar: görünen ad ve ses perdesi (seslendirmede kullanılır)
export const CAST = {
  elif:   { name: 'Elif',        skin: '#e8b98f', hair: '#2b1a12', style: 'long',  shirt: '#ff6b57', pitch: 1.15 },
  jonas:  { name: 'Jonas',       skin: '#f1c9a5', hair: '#c8913f', style: 'short', shirt: '#2f45ff', pitch: 0.85 },
  weber:  { name: 'Frau Weber',  skin: '#f3d0b5', hair: '#9a9aa5', style: 'bun',   shirt: '#0f8a4a', pitch: 1.05 },
  becker: { name: 'Herr Becker', skin: '#e9c2a0', hair: '#4a3a30', style: 'bald',  shirt: '#5b6070', pitch: 0.8 },
  selin:  { name: 'Selin',       skin: '#d9a57b', hair: '#1c1310', style: 'bob',   shirt: '#8a4bd8', pitch: 1.2 },
  mehmet: { name: 'Mehmet',      skin: '#c98e63', hair: '#15100c', style: 'short', shirt: '#ffb000', pitch: 0.9 },
  anna:   { name: 'Anna',        skin: '#f6d5bd', hair: '#e2b04a', style: 'long',  shirt: '#00a3a3', pitch: 1.1 },
  max:    { name: 'Max',         skin: '#f0c7a2', hair: '#6b3d1f', style: 'curly', shirt: '#d42a2a', pitch: 0.95 },
  lena:   { name: 'Dr. Lena Koch', pitch: 1.05 },
  wolf:   { name: 'Herr Wolf',   skin: '#eac3a0', hair: '#7a7a80', style: 'short', shirt: '#3b4a6b', pitch: 0.82 },
  klein:  { name: 'Frau Klein',  skin: '#f2cdb0', hair: '#8b3a1e', style: 'bob',   shirt: '#c2185b', pitch: 1.12 },
  schmidt:{ name: 'Prof. Schmidt', pitch: 0.8 },
  aylin:  { name: 'Aylin',       skin: '#d6a27a', hair: '#3a2418', style: 'curly', shirt: '#2e7d32', pitch: 1.18 },
  deniz:  { name: 'Deniz',       skin: '#e3b088', hair: '#4a2a18', style: 'long',  shirt: '#f2a5c0', pitch: 1.22 },
  verk:   { name: 'Verkäufer',   skin: '#dcae88', hair: '#2a2a2a', style: 'short', shirt: '#14161c', pitch: 0.88 },
};

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** box: kapsayıcı · L: {title, cast:{A:'elif',…}, lines:[[A, de, tr?]]} */
export function storyPlayer(box, L, { onEnd } = {}) {
  let i = -1, playing = false, showTr = false;
  const ch = s => (L.cast && L.cast[s]) || s;
  const who = s => (CAST[ch(s)] || { name: s }).name;
  const order = [...new Set(L.lines.map(l => l[0]))];
  box.innerHTML = `<div class="story">
    <ol class="dlg" aria-label="${esc(L.title)}">${L.lines.map(([s, de, tr], k) => `<li data-i="${k}" class="sp${order.indexOf(s) % 2 ? ' alt' : ''}"><b>${esc(who(s))}</b><span lang="de">${esc(de)}</span>${tr ? `<em hidden>${esc(tr)}</em>` : ''}</li>`).join('')}</ol>
    <div class="row sctl"><button class="btn sq" id="sPrev" aria-label="Önceki">←</button>${canSpeak ? '<button class="btn yel" id="sPlay">▶ Oynat</button>' : ''}<button class="btn sq" id="sNext" aria-label="Sonraki">→</button><span class="sp"></span><button class="btn ghost" id="sTr">Çeviri</button></div>
    <p class="muted scount" id="sCnt"></p></div>`;
  const items = [...box.querySelectorAll('.dlg li')];
  const draw = () => {
    items.forEach((el, k) => { el.classList.toggle('on', k === i); el.querySelector('em')?.toggleAttribute('hidden', !showTr); });
    if (i >= 0) items[i].scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    document.getElementById('sCnt').textContent = i < 0 ? `${L.lines.length} replik · ${canSpeak ? 'Oynat\'a bas, bir satıra dokun ya da okları kullan' : 'okları kullan'}` : `${i + 1} / ${L.lines.length}`;
  };
  const say = async () => { const [s, de] = L.lines[i]; await stop(); const st = items[i]; st.classList.add('speaking'); try { await speak(de, 0.9 * ((CAST[ch(s)] || {}).pitch > 1 ? 1 : 0.97), 'de', ch(s)); } finally { st.classList.remove('speaking'); } };
  const go = async d => { i = Math.max(0, Math.min(L.lines.length - 1, i + d)); draw(); if (canSpeak && !playing) say(); };
  items.forEach((el, k) => el.onclick = () => { playing = false; if (pb) pb.textContent = '▶ Oynat'; i = k; draw(); if (canSpeak) say(); });
  document.getElementById('sNext').onclick = () => { playing = false; go(1); if (i === L.lines.length - 1 && onEnd) onEnd(); };
  document.getElementById('sPrev').onclick = () => { playing = false; go(-1); };
  document.getElementById('sTr').onclick = e => { showTr = !showTr; e.target.classList.toggle('yel', showTr); draw(); };
  const pb = document.getElementById('sPlay');
  if (pb) pb.onclick = async () => {
    if (playing) { playing = false; stop(); pb.textContent = '▶ Oynat'; return; }
    playing = true; pb.textContent = '■ Durdur';
    if (i >= L.lines.length - 1) i = -1;
    while (playing && i < L.lines.length - 1) { i++; draw(); await say(); await new Promise(r => setTimeout(r, 500)); }
    if (playing && onEnd) onEnd();
    playing = false; pb.textContent = '▶ Tekrar';
  };
  draw();
  return { stop: () => { playing = false; stop(); } };
}
