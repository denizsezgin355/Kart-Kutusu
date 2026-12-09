// Yazılı cevaplar için Almanca harf düğmeleri. chars('inputId') düğme satırını döndürür;
// tıklanınca harf imlecin olduğu yere yazılır, odak kutuda kalır.
const LETTERS = ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'];
export const chars = id => `<div class="chars" role="group" aria-label="Almanca harfler">${LETTERS.map(c => `<button type="button" data-ch="${c}" data-for="${id}" aria-label="${c} ekle">${c}</button>`).join('')}</div>`;

document.addEventListener('mousedown', e => { if (e.target.closest('.chars [data-ch]')) e.preventDefault(); });
document.addEventListener('click', e => {
  const b = e.target.closest('.chars [data-ch]'); if (!b) return;
  const i = document.getElementById(b.dataset.for); if (!i || i.disabled) return;
  const s = i.selectionStart ?? i.value.length, t = i.selectionEnd ?? s;
  i.value = i.value.slice(0, s) + b.dataset.ch + i.value.slice(t);
  i.focus(); i.setSelectionRange(s + 1, s + 1);
  i.dispatchEvent(new Event('input', { bubbles: true }));
});
