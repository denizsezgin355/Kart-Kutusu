// Özel sayfalar: düzenleme modunda eklenir, alt menüde görünür. En fazla MAX adet (menü sığsın diye).
export const MAX = 2;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const pageById = (ui, v) => (ui.pages || []).find(p => 'p_' + p.id === v);
export function navButtons(ui) {
  return (ui.pages || []).map(p => `<button data-v="p_${p.id}" data-custom="1"><span class="pic" aria-hidden="true">${esc(p.i || '📄')}</span><span>${esc(p.t)}</span></button>`).join('');
}
export function pageHTML(p) {
  const paras = String(p.b || '').split(/\n{2,}/).map(x => x.trim()).filter(Boolean);
  return `<div class="cpage"><h1>${esc(p.i || '📄')} ${esc(p.t)}</h1>${paras.length ? paras.map(x => `<p>${esc(x).replace(/\n/g, '<br>')}</p>`).join('') : '<p class="muted">Bu sayfa henüz boş. Ayarlar → Düzenleme modu → Sayfalar bölümünden içerik ekle.</p>'}</div>`;
}
export function pagesPanel(ui) {
  const list = ui.pages || [];
  return `<div class="sec"><h3>Sayfalar</h3><p class="muted" style="margin:0 0 8px">Alt menüye en fazla ${MAX} özel sayfa eklenir.</p>
  ${list.map(p => `<div class="pgrow"><div class="row"><input class="inp" data-pi="${p.id}" value="${esc(p.i || '')}" maxlength="2" style="width:56px;text-align:center" aria-label="Simge"><input class="inp" data-pt="${p.id}" value="${esc(p.t)}" maxlength="14" aria-label="Sayfa adı"><button class="btn" data-pgo="${p.id}">Aç</button><button class="btn" data-pdel="${p.id}" aria-label="Sil">🗑</button></div>
  <textarea class="inp" data-pb="${p.id}" rows="4" placeholder="Sayfa içeriği (boş satırla paragraf ayır)">${esc(p.b || '')}</textarea></div>`).join('')}
  ${list.length < MAX ? '<div class="row"><button class="btn yel" id="pnew">+ Yeni sayfa</button></div>' : '<p class="muted">Sayfa sınırına ulaştın.</p>'}</div>`;
}
export function bindPages(root, ui, save, redraw, goTo, refreshNav) {
  const get = id => ui.pages.find(p => p.id === id);
  const on = (sel, ev, fn) => root.querySelectorAll(sel).forEach(el => el[ev] = () => fn(el));
  const nw = root.querySelector('#pnew');
  if (nw) nw.onclick = () => { ui.pages = ui.pages || []; ui.pages.push({ id: Math.random().toString(36).slice(2, 8), t: 'Yeni sayfa', i: '📄', b: '' }); save(); redraw(); };
  on('[data-pt]', 'onchange', el => { get(el.dataset.pt).t = el.value.trim() || 'Sayfa'; save(); refreshNav(); });
  on('[data-pi]', 'onchange', el => { get(el.dataset.pi).i = el.value.trim(); save(); refreshNav(); });
  on('[data-pb]', 'onchange', el => { get(el.dataset.pb).b = el.value; save(); });
  on('[data-pdel]', 'onclick', el => { ui.pages = ui.pages.filter(p => p.id !== el.dataset.pdel); if (!ui.pages.length) delete ui.pages; save(); redraw(); });
  on('[data-pgo]', 'onclick', el => goTo('p_' + el.dataset.pgo));
}
