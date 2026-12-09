// Yerleşim motoru: düzenleme modunda blokları sürükleyip sıralama ve blok stili (köşe, boyut, düzen, gizle).
// Sayfa kodlarına dokunmaz; render sonrası DOM'u kaydedilmiş sıra/stile göre düzenler.
import { editing } from './editmode.js';
let getUI, save, busy = false, raf = 0;
const VIEWS = [['home', '#vHome', null], ['explore', '#res', null], ['learn', '#vLearn', '.sec2']];
const ITEMS = '.cgrid,.hscroll,.ugrid';
const txt = el => (el.querySelector('h1,h2,b,summary')?.textContent || el.textContent || '').replace(/[⠿⚙]/g, '').trim().replace(/\d+/g, '').replace(/\s+/g, ' ').slice(0, 28);
const keyOf = (el, i) => (el.dataset.pv || el.dataset.open || el.dataset.unit || (el.classList[0] || el.tagName) + ':' + txt(el)) + (el.dataset.dup || '');
function uniq(list, keyFn) { const seen = {}; return list.map(el => { let k = keyFn(el); if (seen[k]) { seen[k]++; k += '#' + seen[k]; } else seen[k] = 1; el.dataset.bk = k; return el; }); }

function wrapSections(root) {
  const kids = [...root.children].filter(c => !c.classList.contains('eb-skip'));
  for (let i = 0; i < kids.length; i++) {
    const c = kids[i];
    if (c.classList.contains('blk')) continue;
    const w = document.createElement('div'); w.className = 'blk';
    c.before(w); w.append(c);
    if (c.classList.contains('shead') && kids[i + 1] && !kids[i + 1].classList.contains('shead')) { w.append(kids[i + 1]); i++; }
  }
  return [...root.children].filter(c => c.classList.contains('blk'));
}
function order(container, blocks, ckey) {
  const saved = (getUI().lo || {})[ckey] || [];
  const byKey = new Map(blocks.map(b => [b.dataset.bk, b]));
  const ord = saved.filter(k => byKey.has(k)).map(k => byKey.get(k));
  blocks.forEach(b => { if (!ord.includes(b)) ord.push(b); });
  if (ord.some((b, i) => container.children[i] !== b)) ord.forEach(b => container.append(b));
}
function style(b) {
  const s = (getUI().bs || {})[b.dataset.bk] || {};
  for (const [a, v] of [['r', s.r], ['sz', s.sz], ['ls', s.ls]]) v ? b.dataset[a] = v : delete b.dataset[a];
  s.hide ? b.dataset.hide = '1' : delete b.dataset.hide;
  const r = { s: '6px', m: '16px', l: '30px' }[s.r]; r ? b.style.setProperty('--cr', r) : b.style.removeProperty('--cr');
}
function decorate(b, isSection) {
  b.classList.toggle('eb', editing());
  b.querySelectorAll(':scope > .eh,:scope > .eg').forEach(x => x.remove());
  if (!editing()) return;
  b.insertAdjacentHTML('afterbegin', '<span class="eh" role="button" aria-label="Sürükle" title="Sürükle">⠿</span><span class="eg" role="button" aria-label="Stil" title="Stil">⚙</span>');
  b.dataset.kind = isSection ? 's' : 'i';
}
function run() {
  busy = true; obs.disconnect();
  try {
    if (!editing()) document.querySelectorAll('.eh,.eg').forEach(x => x.remove()), document.querySelectorAll('.eb').forEach(x => x.classList.remove('eb'));
    for (const [name, sel, need] of VIEWS) {
      const root = document.querySelector(sel); if (!root || root.closest('[hidden]')) continue;
      if (need && !root.querySelector(need)) continue;
      const secs = uniq(wrapSections(root), b => keyOf([...b.children].find(c => !c.classList.contains('eh') && !c.classList.contains('eg')), 0));
      order(root, secs, name); secs.forEach(b => { style(b); decorate(b, true); });
      root.querySelectorAll(ITEMS).forEach(g => {
        const prev = g.closest('.blk')?.dataset.bk || 'x';
        const items = uniq([...g.children].filter(c => c.nodeType === 1 && !c.classList.contains('muted') && !c.classList.contains('eh') && !c.classList.contains('eg')), el => keyOf(el, 0)).map(el => { el.dataset.bk = name + '/' + el.dataset.bk; return el; });
        if (!items.length) return;
        g.dataset.grid = '1'; order(g, items, name + ':' + prev); items.forEach(b => { style(b); decorate(b, false); });
      });
    }
  } finally { busy = false; watch(); }
}
const watch = () => ['#vHome', '#vExplore', '#vLearn'].forEach(s => { const e = document.querySelector(s); e && obs.observe(e, { childList: true, subtree: true }); });
const obs = new MutationObserver(() => { if (busy) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(run); });
export const refreshLayout = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run); };

function saveOrder(container) {
  const ui = getUI(); ui.lo = ui.lo || {};
  const sect = container.classList.contains('blk') === false && container.querySelector(':scope > .blk');
  const ck = sect ? VIEWS.find(v => document.querySelector(v[1]) === container)?.[0] : container.closest('#vHome') ? 'home' : container.closest('#vLearn') ? 'learn' : 'explore';
  const key = sect ? ck : ck + ':' + (container.closest('.blk')?.dataset.bk || 'x');
  ui.lo[key] = [...container.children].filter(c => c.dataset.bk).map(c => c.dataset.bk); save();
}
let drag = null;
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('.eh'); if (!h) return;
  e.preventDefault(); const b = h.parentElement; drag = { b, parent: b.parentElement, sect: b.dataset.kind === 's' };
  b.classList.add('dragging'); h.setPointerCapture?.(e.pointerId);
});
document.addEventListener('pointermove', e => {
  if (!drag) return; e.preventDefault();
  const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('.eb');
  if (!t || t === drag.b || t.parentElement !== drag.parent) return;
  const r = t.getBoundingClientRect();
  const before = drag.sect || Math.abs(e.clientY - (r.top + r.height / 2)) > r.height / 2 ? e.clientY < r.top + r.height / 2 : e.clientX < r.left + r.width / 2;
  busy = true; before ? t.before(drag.b) : t.after(drag.b); setTimeout(() => { busy = false; }, 0);
}, { passive: false });
const endDrag = () => { if (!drag) return; drag.b.classList.remove('dragging'); saveOrder(drag.parent); drag = null; };
document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);
// Düzenleme modunda bloklar içindeki tıklamalar uygulamayı çalıştırmasın.
document.addEventListener('click', e => {
  if (!editing()) return;
  const g = e.target.closest('.eg'); const inB = e.target.closest('.eb');
  if (!inB) return;
  e.stopPropagation(); e.preventDefault();
  if (g) menu(g.parentElement);
}, true);

let m = null;
function menu(b) {
  m?.remove(); const ui = getUI(), k = b.dataset.bk, s = (ui.bs || {})[k] || {}, sec = b.dataset.kind === 's', hasGrid = sec && b.querySelector(ITEMS);
  const seg = (name, opts, cur) => `<div class="seg" data-n="${name}">${opts.map(([v, t]) => `<button data-v="${v}" class="${(cur || '') === v ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  m = document.createElement('div'); m.className = 'bmenu'; m.setAttribute('role', 'dialog');
  m.innerHTML = `<div class="row"><b>${sec ? 'Bölüm' : 'Kart'}: ${txt(b).replace(/[<>&]/g, '')}</b><span class="sp"></span><button class="btn" data-x>Kapat</button></div>
  <p class="muted">Köşe</p>${seg('r', [['', 'Varsayılan'], ['s', 'Keskin'], ['m', 'Orta'], ['l', 'Yuvarlak']], s.r)}
  ${sec ? '' : `<p class="muted">Boyut</p>${seg('sz', [['', 'Normal'], ['w', 'Geniş'], ['f', 'Tam']], s.sz)}`}
  ${hasGrid ? `<p class="muted">Düzen</p>${seg('ls', [['', 'Varsayılan'], ['small', 'Küçük'], ['big', 'Büyük'], ['list', 'Liste']], s.ls)}` : ''}
  <div class="row" style="margin-top:10px"><button class="btn" data-hide>${s.hide ? 'Göster' : 'Gizle'}</button><button class="btn" data-reset>Sıfırla</button></div>`;
  document.body.append(m);
  const set = (p, v) => { ui.bs = ui.bs || {}; const o = Object.assign({}, ui.bs[k]); v ? o[p] = v : delete o[p]; Object.keys(o).length ? ui.bs[k] = o : delete ui.bs[k]; save(); style(b); };
  m.onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    if ('x' in t.dataset) { m.remove(); m = null; return; }
    if ('reset' in t.dataset) { if (ui.bs) delete ui.bs[k]; save(); style(b); m.remove(); m = null; return; }
    if ('hide' in t.dataset) { set('hide', !((ui.bs || {})[k] || {}).hide); m.remove(); m = null; return; }
    const sg = t.closest('[data-n]'); if (sg) { set(sg.dataset.n, t.dataset.v); sg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === t)); }
  };
}
export function initLayout(ui, saveFn) { getUI = ui; save = saveFn; watch(); refreshLayout(); }
export const closeMenu = () => { m?.remove(); m = null; };
