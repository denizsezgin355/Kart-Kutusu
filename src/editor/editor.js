// Flash Cards editörü: uygulamayı iframe'de açar, blok sırası/stilini düzenler, site-config.json üretir.
// Uygulama paketine girmez; yalnızca editor.html yükler.
import './editor.css';
const $ = id => document.getElementById(id);
const frame = $('app');
let cfg = {}, hist = [], sel = null, drag = null, saved = '{}';
const ROOTS = { vHome: 'home', res: 'explore', vLearn: 'learn' };
const clone = o => JSON.parse(JSON.stringify(o));

fetch('site-config.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(c => { cfg = c; saved = JSON.stringify(c); send(); });

function send() {
  frame.contentWindow?.postMessage({ fc: 'cfg', cfg: clone(cfg) }, location.origin);
  $('json').textContent = JSON.stringify(cfg, null, 2);
  const dirty = JSON.stringify(cfg) !== saved;
  $('state').textContent = dirty ? 'Kaydedilmemiş değişiklik var. İndirip kaydetmeyi unutma.' : 'Değişiklik yok.';
  $('undo').disabled = !hist.length;
}
function snapshot() { hist.push(JSON.stringify(cfg)); if (hist.length > 100) hist.shift(); }
const commit = fn => { snapshot(); fn(); send(); };
$('undo').onclick = () => { if (!hist.length) return; cfg = JSON.parse(hist.pop()); send(); panel(); };
$('reset').onclick = () => { if (!confirm('Tüm blok sırası ve stilleri varsayılana dönsün mü?')) return; commit(() => { delete cfg.lo; delete cfg.bs; }); sel = null; panel(); };
$('dl').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(cfg, null, 2) + '\n'], { type: 'application/json' }));
  a.download = 'site-config.json'; a.click(); URL.revokeObjectURL(a.href);
};
$('copy').onclick = () => navigator.clipboard.writeText(JSON.stringify(cfg, null, 2)).then(() => { $('copy').textContent = 'Kopyalandı ✓'; setTimeout(() => { $('copy').textContent = 'Kopyala'; }, 1500); });

const EDCSS = `.eb{position:relative;outline:2px dashed #7c8799;outline-offset:2px}
.eb.esel{outline:3px solid #2f7cf6}.eb.dragging{opacity:.5}
.eb>.eh,.eb>.eg{position:absolute;top:4px;z-index:8;width:28px;height:28px;display:grid;place-items:center;border-radius:8px;background:#2a2e36;color:#fff;font-size:15px;cursor:grab;touch-action:none;user-select:none}
.eb>.eh{left:4px}.eb>.eg{right:4px;cursor:pointer}
.blk[data-hide],[data-bk][data-hide]{display:block!important;opacity:.35}`;

frame.addEventListener('load', () => {
  const w = frame.contentWindow, d = w.document;
  const st = d.createElement('style'); st.textContent = EDCSS; d.head.append(st);
  w.addEventListener('fc-layout', decorate);
  d.addEventListener('click', e => {
    const b = e.target.closest('.eb'); if (!b) return;
    e.stopPropagation(); e.preventDefault();
    if (e.target.closest('.eg')) { sel = b.dataset.bk; panel(); decorate(); }
  }, true);
  d.addEventListener('pointerdown', e => {
    const h = e.target.closest('.eh'); if (!h) return;
    e.preventDefault(); const b = h.parentElement;
    drag = { b, parent: b.parentElement, before: JSON.stringify(cfg), moved: false }; b.classList.add('dragging');
  });
  d.addEventListener('pointermove', e => {
    if (!drag) return; e.preventDefault();
    const t = d.elementFromPoint(e.clientX, e.clientY)?.closest('[data-bk]');
    if (!t || t === drag.b || t.parentElement !== drag.parent) return;
    const r = t.getBoundingClientRect(), vert = drag.b.dataset.kind === 's' || Math.abs(e.clientY - (r.top + r.height / 2)) > r.height / 2;
    const before = vert ? e.clientY < r.top + r.height / 2 : e.clientX < r.left + r.width / 2;
    const keys = [...drag.parent.children].filter(c => c.dataset.bk && c !== drag.b).map(c => c.dataset.bk);
    keys.splice(keys.indexOf(t.dataset.bk) + (before ? 0 : 1), 0, drag.b.dataset.bk);
    const ck = drag.b.dataset.kind === 's' ? ROOTS[drag.parent.id] : drag.parent.dataset.ck;
    if (!ck) return;
    cfg.lo = cfg.lo || {}; if ((cfg.lo[ck] || []).join() === keys.join()) return;
    cfg.lo[ck] = keys; drag.moved = true; send();
  }, { passive: false });
  const end = () => { if (!drag) return; drag.b.classList.remove('dragging'); if (drag.moved) { hist.push(drag.before); send(); } drag = null; };
  d.addEventListener('pointerup', end); d.addEventListener('pointercancel', end);
  send();
});

function decorate() {
  const d = frame.contentDocument; if (!d) return;
  d.querySelectorAll('[data-bk]').forEach(b => {
    b.classList.add('eb'); b.classList.toggle('esel', b.dataset.bk === sel);
    if (!b.querySelector(':scope > .eh')) b.insertAdjacentHTML('afterbegin', '<span class="eh" title="Sürükle">⠿</span><span class="eg" title="Stil">⚙</span>');
  });
}

function panel() {
  const box = $('sel');
  const b = sel && frame.contentDocument?.querySelector(`[data-bk="${window.CSS.escape(sel)}"]`);
  if (!sel || !b) { box.innerHTML = '<p class="muted">Stil için bir bloğun ⚙ düğmesine bas.</p>'; return; }
  const s = (cfg.bs || {})[sel] || {}, sec = b.dataset.kind === 's', grid = sec && b.querySelector('.cgrid,.hscroll,.ugrid');
  const seg = (n, opts) => `<div class="lbl">${n[1]}</div><div class="seg" data-n="${n[0]}">${opts.map(([v, t]) => `<button data-v="${v}" class="${(s[n[0]] || '') === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const title = (b.querySelector('h1,h2,b,summary')?.textContent || '').trim().slice(0, 40);
  box.innerHTML = `<b>${sec ? 'Bölüm' : 'Kart'}:</b> ${title.replace(/[<>&]/g, '')}
    ${seg(['r', 'Köşe'], [['', 'Varsayılan'], ['s', 'Keskin'], ['m', 'Orta'], ['l', 'Yuvarlak']])}
    ${sec ? '' : seg(['sz', 'Boyut'], [['', 'Normal'], ['w', 'Geniş'], ['f', 'Tam']])}
    ${grid ? seg(['ls', 'Düzen'], [['', 'Varsayılan'], ['small', 'Küçük'], ['big', 'Büyük'], ['list', 'Liste']]) : ''}
    <div class="row"><button data-hide>${s.hide ? 'Göster' : 'Gizle'}</button><button data-reset>Bu bloğu sıfırla</button></div>`;
  box.onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    const upd = fn => commit(() => { cfg.bs = cfg.bs || {}; const o = Object.assign({}, cfg.bs[sel]); fn(o); Object.keys(o).length ? cfg.bs[sel] = o : delete cfg.bs[sel]; if (!Object.keys(cfg.bs).length) delete cfg.bs; });
    if ('reset' in t.dataset) upd(o => Object.keys(o).forEach(k => delete o[k]));
    else if ('hide' in t.dataset) upd(o => { o.hide ? delete o.hide : o.hide = 1; });
    else { const g = t.closest('[data-n]'); if (g) upd(o => { t.dataset.v ? o[g.dataset.n] = t.dataset.v : delete o[g.dataset.n]; }); }
    panel();
  };
}
