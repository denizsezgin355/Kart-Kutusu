// Resimli hikâye oynatıcı: "Hamburg'da Yeni Hayat" serisi.
// Her ünitenin dinleme diyaloğu bir bölüm: sahne + karakterler + konuşma balonları + ses.
import { speak, stop, canSpeak } from './tts.js';

export const SERIES = 'Hamburg\'da Yeni Hayat';

// Karakterler: ten, saç rengi, saç tipi, kıyafet rengi, ses perdesi
export const CAST = {
  elif:   { name: 'Elif',        skin: '#e8b98f', hair: '#2b1a12', style: 'long',  shirt: '#ff6b57', pitch: 1.15 },
  jonas:  { name: 'Jonas',       skin: '#f1c9a5', hair: '#c8913f', style: 'short', shirt: '#2f45ff', pitch: 0.85 },
  weber:  { name: 'Frau Weber',  skin: '#f3d0b5', hair: '#9a9aa5', style: 'bun',   shirt: '#0f8a4a', pitch: 1.05 },
  becker: { name: 'Herr Becker', skin: '#e9c2a0', hair: '#4a3a30', style: 'bald',  shirt: '#5b6070', pitch: 0.8 },
  selin:  { name: 'Selin',       skin: '#d9a57b', hair: '#1c1310', style: 'bob',   shirt: '#8a4bd8', pitch: 1.2 },
  mehmet: { name: 'Mehmet',      skin: '#c98e63', hair: '#15100c', style: 'short', shirt: '#ffb000', pitch: 0.9 },
  anna:   { name: 'Anna',        skin: '#f6d5bd', hair: '#e2b04a', style: 'long',  shirt: '#00a3a3', pitch: 1.1 },
  max:    { name: 'Max',         skin: '#f0c7a2', hair: '#6b3d1f', style: 'curly', shirt: '#d42a2a', pitch: 0.95 },
  lena:   { name: 'Dr. Lena Koch', skin: '#efc6a6', hair: '#3b2a20', style: 'bun', shirt: '#ffffff', pitch: 1.05 },
  wolf:   { name: 'Herr Wolf',   skin: '#eac3a0', hair: '#7a7a80', style: 'short', shirt: '#3b4a6b', pitch: 0.82 },
  klein:  { name: 'Frau Klein',  skin: '#f2cdb0', hair: '#8b3a1e', style: 'bob',   shirt: '#c2185b', pitch: 1.12 },
  schmidt:{ name: 'Prof. Schmidt', skin: '#e6bf9c', hair: '#d8d8d8', style: 'bald', shirt: '#4e342e', pitch: 0.8 },
  aylin:  { name: 'Aylin',       skin: '#d6a27a', hair: '#3a2418', style: 'curly', shirt: '#2e7d32', pitch: 1.18 },
  deniz:  { name: 'Deniz',       skin: '#e3b088', hair: '#4a2a18', style: 'long',  shirt: '#f2a5c0', pitch: 1.22 },
  verk:   { name: 'Verkäufer',   skin: '#dcae88', hair: '#2a2a2a', style: 'short', shirt: '#14161c', pitch: 0.88 },
};

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const HAIR = {
  short: c => `<path d="M-27 -6 Q-28 -34 0 -36 Q28 -34 27 -6 Q20 -22 0 -24 Q-20 -22 -27 -6Z" fill="${c}"/>`,
  long:  c => `<path d="M-29 30 Q-34 -34 0 -36 Q34 -34 29 30 L22 30 Q24 -18 0 -22 Q-24 -18 -22 30Z" fill="${c}"/>`,
  bob:   c => `<path d="M-30 12 Q-33 -34 0 -36 Q33 -34 30 12 L23 12 Q24 -16 0 -22 Q-24 -16 -23 12Z" fill="${c}"/>`,
  bun:   c => `<circle cx="0" cy="-40" r="11" fill="${c}"/><path d="M-27 -4 Q-28 -34 0 -35 Q28 -34 27 -4 Q18 -24 0 -24 Q-18 -24 -27 -4Z" fill="${c}"/>`,
  bald:  c => `<path d="M-27 -2 Q-29 -14 -24 -20 L-22 -4Z M27 -2 Q29 -14 24 -20 L22 -4Z" fill="${c}"/>`,
  curly: c => [-22, -11, 0, 11, 22].map((x, i) => `<circle cx="${x}" cy="${-26 - (i % 2) * 6}" r="11" fill="${c}"/>`).join(''),
};

function person(id, x, flip, talking) {
  const p = CAST[id] || CAST.jonas;
  return `<g class="pp${talking ? ' talk' : ''}" transform="translate(${x} 150) scale(${flip ? -1 : 1} 1)">
    <path d="M-34 70 Q-34 22 0 22 Q34 22 34 70Z" fill="${p.shirt}" stroke="#14161c" stroke-width="2"/>
    <g class="hd"><rect x="-8" y="8" width="16" height="16" fill="${p.skin}"/>
    <circle r="27" fill="${p.skin}" stroke="#14161c" stroke-width="2"/>${HAIR[p.style](p.hair)}
    <circle cx="9" cy="-2" r="3" fill="#14161c"/><circle cx="-7" cy="-2" r="3" fill="#14161c"/>
    <path class="mo" d="M-4 12 Q3 17 10 12" fill="none" stroke="#14161c" stroke-width="2.5" stroke-linecap="round"/></g></g>`;
}

const SCENES = {
  kurs:   `<rect width="360" height="220" fill="#eef3ff"/><rect x="70" y="24" width="220" height="86" rx="6" fill="#fff" stroke="#14161c" stroke-width="2"/><text x="180" y="62" text-anchor="middle" font-size="18" font-weight="700" fill="#2f45ff">Deutschkurs A1</text><text x="180" y="88" text-anchor="middle" font-size="13" fill="#5b6070">Hallo! · Wie heißt du?</text><rect y="186" width="360" height="34" fill="#d7dcef"/>`,
  cafe:   `<rect width="360" height="220" fill="#fff4e0"/><rect x="0" y="120" width="360" height="100" fill="#c98e63"/><rect x="0" y="112" width="360" height="10" fill="#8a5a3c"/><circle cx="60" cy="40" r="16" fill="#ffd400" stroke="#14161c" stroke-width="2"/><rect x="250" y="26" width="86" height="54" rx="4" fill="#14161c"/><text x="293" y="50" text-anchor="middle" font-size="11" fill="#fff">Kaffee 2,80</text><text x="293" y="66" text-anchor="middle" font-size="11" fill="#fff">Tee 2,20</text>`,
  street: `<rect width="360" height="220" fill="#dff1ff"/><rect x="10" y="30" width="80" height="150" fill="#ffb4a6" stroke="#14161c" stroke-width="2"/><rect x="100" y="60" width="70" height="120" fill="#ffe08a" stroke="#14161c" stroke-width="2"/><rect x="250" y="20" width="100" height="160" fill="#b9c3ff" stroke="#14161c" stroke-width="2"/>${[0, 1, 2].map(r => `<rect x="24" y="${46 + r * 40}" width="18" height="22" fill="#fff"/><rect x="58" y="${46 + r * 40}" width="18" height="22" fill="#fff"/>`).join('')}<rect y="180" width="360" height="40" fill="#8f96a8"/><rect x="40" y="198" width="40" height="5" fill="#fff"/><rect x="160" y="198" width="40" height="5" fill="#fff"/><rect x="280" y="198" width="40" height="5" fill="#fff"/>`,
  home:   `<rect width="360" height="220" fill="#fdf0f6"/><rect x="40" y="30" width="90" height="70" fill="#cfe8ff" stroke="#14161c" stroke-width="2"/><path d="M85 30v70M40 65h90" stroke="#14161c" stroke-width="2"/><rect x="200" y="120" width="140" height="50" rx="12" fill="#00a3a3" stroke="#14161c" stroke-width="2"/><rect y="186" width="360" height="34" fill="#e9d5c8"/>`,
  office: `<rect width="360" height="220" fill="#f1f3f7"/><rect x="20" y="20" width="60" height="80" fill="#fff" stroke="#14161c" stroke-width="2"/><rect x="250" y="40" width="90" height="60" rx="4" fill="#14161c"/><rect x="258" y="48" width="74" height="44" fill="#4fd18b"/><rect x="0" y="140" width="360" height="12" fill="#8a5a3c"/><rect y="186" width="360" height="34" fill="#cfd4de"/>`,
  park:   `<rect width="360" height="220" fill="#e3f6ff"/><circle cx="300" cy="40" r="20" fill="#ffd400"/><circle cx="60" cy="90" r="40" fill="#4fd18b" stroke="#14161c" stroke-width="2"/><rect x="54" y="120" width="12" height="60" fill="#8a5a3c"/><rect y="170" width="360" height="50" fill="#8fd694"/>`,
  shop:   `<rect width="360" height="220" fill="#fffbe6"/>${[0, 1, 2].map(r => `<rect x="10" y="${30 + r * 46}" width="340" height="6" fill="#8a5a3c"/>${[0, 1, 2, 3, 4, 5, 6].map(c => `<rect x="${20 + c * 48}" y="${12 + r * 46}" width="28" height="18" rx="3" fill="${['#ff6b57', '#2f45ff', '#0f8a4a', '#ffb000'][(c + r) % 4]}"/>`).join('')}`).join('')}<rect y="186" width="360" height="34" fill="#e6dcc0"/>`,
  station:`<rect width="360" height="220" fill="#e8ecf4"/><rect x="20" y="20" width="140" height="44" rx="4" fill="#14161c"/><text x="90" y="40" text-anchor="middle" font-size="12" fill="#ffd400">ICE 578 · 14:32</text><text x="90" y="56" text-anchor="middle" font-size="11" fill="#fff">Gleis 7 · Berlin</text><rect x="0" y="120" width="360" height="40" fill="#fff" stroke="#14161c" stroke-width="2"/>${[0, 1, 2, 3, 4].map(c => `<rect x="${14 + c * 70}" y="128" width="50" height="18" fill="#b9c3ff"/>`).join('')}<rect y="186" width="360" height="34" fill="#a8afbd"/>`,
  doctor: `<rect width="360" height="220" fill="#eefaf6"/><rect x="250" y="30" width="80" height="80" fill="#fff" stroke="#14161c" stroke-width="2"/><path d="M290 48v44M268 70h44" stroke="#d42a2a" stroke-width="10"/><rect y="186" width="360" height="34" fill="#cfe6dd"/>`,
};

// Çizilmiş portreleri olan karakterler (public/art/char/<id>-<ifade>.webp)
const PORTRAIT = new Set(['elif', 'jonas', 'selin', 'weber', 'mehmet']);
const mood = t => /^(oh|was\?|wirklich|echt|wow|ach)\b|\?!|!\?/i.test(t) ? 'surprised'
  : /\?$|\bhm+\b|vielleicht|ich glaube|keine ahnung/i.test(t) ? 'thinking'
  : /!|danke|super|toll|gern|schön|prima|freut|genau/i.test(t) ? 'happy' : 'neutral';
const BASE = import.meta.env.BASE_URL;
// Madalyon içi yüz: portre varsa resim, yoksa çizim kafa+omuz
const face = id => PORTRAIT.has(id)
  ? `<img alt="" src="${BASE}art/char/${id}-neutral.webp">`
  : `<svg viewBox="-44 104 88 88" aria-hidden="true">${person(id, 0, false, false)}</svg>`;

/** box: kapsayıcı · L: {title, scene, cast:{A:'elif',…}, lines:[[A, de, tr?]]} */
export function storyPlayer(box, L, { onEnd } = {}) {
  const speakers = [...new Set(L.lines.map(l => l[0]))];
  const pos = {}; speakers.forEach((s, i) => pos[s] = speakers.length === 1 ? 180 : 80 + i * (200 / Math.max(1, speakers.length - 1)));
  let i = -1, playing = false, showTr = false;
  const ch = s => (L.cast && L.cast[s]) || s;
  box.innerHTML = `<div class="story"><div class="stage2"><svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(L.title)}"><g id="scn">${SCENES[L.scene] || SCENES.kurs}</g></svg>
    <div class="cast" id="cast">${speakers.map((s, k) => `<div class="ch" data-s="${esc(s)}" style="left:${(k + .5) / speakers.length * 100}%;--d:${k * 120}ms"><div class="mdl">${face(ch(s))}<i class="eq"><b></b><b></b><b></b></i></div><span>${esc((CAST[ch(s)] || { name: s }).name)}</span></div>`).join('')}</div>
    <div class="bub" id="bub" hidden></div></div>
    <div class="row sctl"><button class="btn sq" id="sPrev" aria-label="Önceki">←</button>${canSpeak ? '<button class="btn yel" id="sPlay">▶ Oynat</button>' : ''}<button class="btn sq" id="sNext" aria-label="Sonraki">→</button><span class="sp"></span><button class="btn ghost" id="sTr">Çeviri</button></div>
    <p class="muted scount" id="sCnt"></p></div>`;
  const draw = () => {
    const sp = i >= 0 ? L.lines[i][0] : null;
    box.querySelectorAll('.ch').forEach(el => {
      const s = el.dataset.s, on = s === sp;
      el.classList.toggle('on', on); el.classList.toggle('off', !!sp && !on);
      const img = el.querySelector('img');
      if (img) {
        const src = `${BASE}art/char/${ch(s)}-${on ? mood(L.lines[i][1]) : 'neutral'}.webp`;
        if (!img.src.endsWith(src)) { img.src = src; el.classList.remove('swp'); void el.offsetWidth; el.classList.add('swp'); }
      }
    });
    const b = document.getElementById('bub');
    if (i < 0) { b.hidden = true; } else {
      const [s, de, tr] = L.lines[i];
      b.hidden = false;
      b.className = 'bub' + (pos[s] > 180 ? ' r' : pos[s] === 180 ? ' c' : '');
      b.innerHTML = `<small>${esc((CAST[ch(s)] || { name: s }).name)}</small><span lang="de">${esc(de)}</span>${showTr && tr ? `<em>(${esc(tr)})</em>` : ''}`;
      b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    }
    document.getElementById('sCnt').textContent = i < 0 ? `${L.lines.length} replik · ${canSpeak ? 'Oynat\'a bas ya da okları kullan' : 'okları kullan'}` : `${i + 1} / ${L.lines.length}`;
  };
  const say = async () => { const [s, de] = L.lines[i]; await stop(); const st = box.querySelector('.stage2'); st.classList.add('speaking'); try { await speak(de, 0.9 * ((CAST[ch(s)] || {}).pitch > 1 ? 1 : 0.97), 'de', ch(s)); } finally { st.classList.remove('speaking'); } };
  const go = async d => { i = Math.max(0, Math.min(L.lines.length - 1, i + d)); draw(); if (canSpeak && !playing) say(); };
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
