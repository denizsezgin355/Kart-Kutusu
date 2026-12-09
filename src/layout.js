// Yerleşim: site-config.json'daki blok sırası (lo) ve stillerini (bs) sayfalara uygular.
// Sayfa kodlarına dokunmaz; her çizimden sonra DOM'u yeniden düzenler. Düzenleme arayüzü editor.html'dedir.
let getCfg, busy = false, raf = 0;
export const VIEWS = [['home', '#vHome', null], ['explore', '#res', null], ['learn', '#vLearn', '.sec2']];
export const ITEMS = '.cgrid,.hscroll,.ugrid';
const TOOL = c => c.classList.contains('eh') || c.classList.contains('eg');
export const txt = el => (el.querySelector('h1,h2,b,summary')?.textContent || el.textContent || '').replace(/[⠿⚙]/g, '').trim().replace(/\d+/g, '').replace(/\s+/g, ' ').slice(0, 28);
const secKey = el => { const c = el.classList[0] || el.tagName; return /^(shead|sec2)$/.test(c) ? c + ':' + (el.querySelector('h2')?.textContent || '').replace(/\(\d+\)|\d+/g, '').trim() : c; };
const keyOf = el => el.dataset.pv || el.dataset.open || el.dataset.unit || (el.classList[0] || el.tagName) + ':' + txt(el);
function uniq(list, keyFn) { const seen = {}; return list.map(el => { let k = keyFn(el); if (seen[k]) { seen[k]++; k += '#' + seen[k]; } else seen[k] = 1; el.dataset.bk = k; return el; }); }
function wrapSections(root) {
  const kids = [...root.children];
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
  blocks.forEach((b, i) => { if (b.dataset.no === undefined) b.dataset.no = i; });
  const saved = (getCfg().lo || {})[ckey] || [];
  const byKey = new Map(blocks.map(b => [b.dataset.bk, b]));
  const ord = saved.filter(k => byKey.has(k)).map(k => byKey.get(k));
  blocks.filter(b => !ord.includes(b)).sort((a, b) => a.dataset.no - b.dataset.no).forEach(b => ord.push(b));
  if (ord.some((b, i) => container.children[i] !== b)) ord.forEach(b => container.append(b));
}
export function style(b) {
  const s = (getCfg().bs || {})[b.dataset.bk] || {};
  for (const [a, v] of [['r', s.r], ['sz', s.sz], ['ls', s.ls]]) v ? b.dataset[a] = v : delete b.dataset[a];
  s.hide ? b.dataset.hide = '1' : delete b.dataset.hide;
  const r = { s: '6px', m: '16px', l: '30px' }[s.r]; r ? b.style.setProperty('--cr', r) : b.style.removeProperty('--cr');
}
function run() {
  busy = true; obs.disconnect();
  try {
    for (const [name, sel, need] of VIEWS) {
      const root = document.querySelector(sel); if (!root || root.closest('[hidden]')) continue;
      if (need && !root.querySelector(need)) continue;
      const secs = uniq(wrapSections(root), b => name + '|' + secKey([...b.children].find(c => !TOOL(c))));
      secs.forEach(b => { b.dataset.kind = 's'; });
      order(root, secs, name); secs.forEach(style);
      root.querySelectorAll(ITEMS).forEach(g => {
        const prev = g.closest('.blk')?.dataset.bk || 'x';
        const items = uniq([...g.children].filter(c => !c.classList.contains('muted') && !TOOL(c)), keyOf);
        items.forEach(el => { el.dataset.bk = name + '/' + el.dataset.bk; el.dataset.kind = 'i'; });
        if (!items.length) return;
        g.dataset.ck = name + ':' + prev; order(g, items, g.dataset.ck); items.forEach(style);
      });
    }
  } finally { busy = false; watch(); }
  dispatchEvent(new Event('fc-layout'));
}
const watch = () => ['#vHome', '#vExplore', '#vLearn'].forEach(s => { const e = document.querySelector(s); e && obs.observe(e, { childList: true, subtree: true }); });
const obs = new MutationObserver(() => { if (busy) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(run); });
export const refreshLayout = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run); };
export const pause = v => { busy = v; };
export function initLayout(cfg) { getCfg = cfg; watch(); refreshLayout(); }
