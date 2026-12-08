// Kartı sağa/sola kaydırma: sağ = biliyorum, sol = tekrar. Kısa dokunuş normal tıklama olarak kalır.
export function swipe(el, { onLeft, onRight, threshold = 90 }) {
  let x0 = null, y0 = 0, dx = 0, drag = false, id = null;
  const hintL = el.querySelector('.swl.no'), hintR = el.querySelector('.swl.yes');
  const paint = () => {
    el.style.transform = dx ? `translateX(${dx}px) rotate(${dx / 18}deg)` : '';
    const p = Math.min(1, Math.abs(dx) / threshold);
    if (hintL) hintL.style.opacity = dx < 0 ? p : 0;
    if (hintR) hintR.style.opacity = dx > 0 ? p : 0;
  };
  const reset = () => { el.style.transition = 'transform .25s cubic-bezier(.3,1.4,.5,1)'; dx = 0; paint(); setTimeout(() => el.style.transition = '', 260); };
  el.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('button:not(.fc)')) return;
    x0 = e.clientX; y0 = e.clientY; dx = 0; drag = false; id = e.pointerId; el.style.transition = '';
  });
  el.addEventListener('pointermove', e => {
    if (x0 === null || e.pointerId !== id) return;
    const mx = e.clientX - x0, my = e.clientY - y0;
    if (!drag) {
      if (Math.abs(my) > 12 && Math.abs(my) > Math.abs(mx)) { x0 = null; return; } // dikey kaydırma: sayfa kaysın
      if (Math.abs(mx) < 10) return;
      drag = true; el.setPointerCapture?.(id); el.classList.add('dragging');
    }
    dx = mx; paint();
  });
  const end = e => {
    if (x0 === null || e.pointerId !== id) return;
    x0 = null; el.classList.remove('dragging');
    if (!drag) return;
    // Sürükleme sonrası gelen tıklamayı (kartı çevirme) yut
    el.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true });
    if (Math.abs(dx) >= threshold) {
      const dir = dx > 0 ? 1 : -1;
      el.style.transition = 'transform .22s ease-in, opacity .22s';
      el.style.transform = `translateX(${dir * window.innerWidth}px) rotate(${dir * 20}deg)`; el.style.opacity = '0';
      setTimeout(() => (dir > 0 ? onRight : onLeft)(), 200);
    } else reset();
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', e => { if (e.pointerId === id) { x0 = null; el.classList.remove('dragging'); reset(); } });
}
