// Özel sayfalar: site-config.json'daki pages listesinden gelir, alt menüde görünür.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const pageById = (ui, v) => (ui.pages || []).find(p => 'p_' + p.id === v);
export function navButtons(ui) {
  return (ui.pages || []).map(p => `<button data-v="p_${p.id}" data-custom="1"><span class="pic" aria-hidden="true">${esc(p.i || '📄')}</span><span>${esc(p.t)}</span></button>`).join('');
}
export function pageHTML(p) {
  const paras = String(p.b || '').split(/\n{2,}/).map(x => x.trim()).filter(Boolean);
  return `<div class="cpage"><h1>${esc(p.i || '📄')} ${esc(p.t)}</h1>${paras.length ? paras.map(x => `<p>${esc(x).replace(/\n/g, '<br>')}</p>`).join('') : '<p class="muted">Bu sayfa henüz boş. Ayarlar → Düzenleme modu → Sayfalar bölümünden içerik ekle.</p>'}</div>`;
}
