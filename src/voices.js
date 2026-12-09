// Ses paneli: hazır kliplerden örnek dinletir. Yeniden üretim YAPMAZ; seçimler "bekleyen istek" olarak saklanır.
export const VOICES = {
  n: ['Anlatıcı (Thorsten)', 'E'], elif: ['Elif (Kerstin)', 'K'],
  jonas: ['Jonas', 'E'], max: ['Max', 'E'], mehmet: ['Mehmet', 'E'], becker: ['Herr Becker', 'E'],
  wolf: ['Herr Wolf', 'E'], schmidt: ['Herr Schmidt', 'E'], verk: ['Verkäufer', 'E'],
  weber: ['Frau Weber', 'K'], selin: ['Selin', 'K'], anna: ['Anna', 'K'], lena: ['Lena', 'K'],
  klein: ['Frau Klein', 'K'], aylin: ['Aylin', 'K'], deniz: ['Deniz', 'K'],
};
const BASE = import.meta.env.BASE_URL + 'audio/';
let man = null, cur = null;
const manifest = () => man || (man = fetch(BASE + 'manifest.json').then(r => r.json()).catch(() => ({})));
export async function sample(id, btn) {
  if (cur) { cur.pause(); cur = null; }
  const m = await manifest(), l = m[id];
  if (!l || !l.length) { if (btn) btn.textContent = '–'; return; }
  const a = cur = new Audio(`${BASE}${id}/${l[Math.floor(l.length / 2)]}.mp3`);
  if (btn) { btn.textContent = '■'; a.onended = a.onpause = () => { btn.textContent = '▶'; }; }
  a.play().catch(() => { if (btn) btn.textContent = '▶'; });
}
export function voicePanel(ui) {
  const req = ui.voiceReq || {}, opts = Object.entries(VOICES);
  return `<div class="sec"><h3>Sesler</h3><p class="muted" style="margin:0 0 8px">▶ ile dinle. Başka bir ses seçersen yalnızca istek olarak kaydedilir; yeni ses üretimi senin onayından sonra yapılır.</p>
  ${opts.map(([id, [n, g]]) => `<div class="row vrow"><button class="btn" data-play="${id}" aria-label="${n} dinle">▶</button><span><b>${n}</b> <small class="muted">${g === 'K' ? 'kadın' : 'erkek'}</small></span><span class="sp"></span>
  <select class="inp" data-vreq="${id}" style="width:auto" aria-label="${n} için yeni ses"><option value="">Aynı kalsın</option>${opts.filter(([k]) => k !== id).map(([k, [m]]) => `<option value="${k}" ${req[id] === k ? 'selected' : ''}>${m}</option>`).join('')}</select>${req[id] ? '<small class="muted">beklemede</small>' : ''}</div>`).join('')}
</div>`;
}
export function bindVoices(root, ui, save, redraw) {
  root.querySelectorAll('[data-play]').forEach(b => b.onclick = () => sample(b.dataset.play, b));
  root.querySelectorAll('[data-vreq]').forEach(s => {
    s.onchange = () => { ui.voiceReq = ui.voiceReq || {}; if (s.value) { ui.voiceReq[s.dataset.vreq] = s.value; sample(s.value); } else delete ui.voiceReq[s.dataset.vreq]; save(); redraw(); };
  });
}
