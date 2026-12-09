// Site ayarı: blok sırası/stili, logo, özel sayfalar. public/site-config.json'dan okunur.
// Editör (editor.html) uygulamayı iframe içinde açıp ayarı postMessage ile canlı gönderebilir.
export const CFG = {};
const subs = [];
export const onConfig = fn => subs.push(fn);
function set(c) { for (const k of Object.keys(CFG)) delete CFG[k]; Object.assign(CFG, c || {}); subs.forEach(f => f(CFG)); }
export function loadConfig() {
  return fetch(import.meta.env.BASE_URL + 'site-config.json', { cache: 'no-cache' })
    .then(r => (r.ok ? r.json() : {})).catch(() => ({})).then(c => { if (!live) set(c); });
}
let live = false;
addEventListener('message', e => {
  if (e.origin !== location.origin || !e.data || e.data.fc !== 'cfg') return;
  live = true; set(e.data.cfg);
});
