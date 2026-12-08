// Küçük ses efektleri: dosya yok, Web Audio ile sentezlenir.
let ctx = null, on = true;
export const setSfx = v => { on = v; };
function ac() {
  if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(f, t0, dur, { type = 'sine', vol = 0.12, to = null } = {}) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, s);
  if (to) o.frequency.exponentialRampToValueAtTime(to, s + dur);
  g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
  o.connect(g).connect(c.destination); o.start(s); o.stop(s + dur + 0.02);
}
const P = {
  ok: () => { tone(660, 0, 0.12); tone(990, 0.08, 0.18); },
  bad: () => { tone(220, 0, 0.22, { type: 'triangle', vol: 0.1, to: 150 }); },
  tap: () => tone(520, 0, 0.05, { vol: 0.05 }),
  flip: () => tone(380, 0, 0.08, { type: 'triangle', vol: 0.05, to: 600 }),
  done: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.25, { vol: 0.1 })),
  level: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.12, 0.3, { vol: 0.1 })); tone(1047, 0.5, 0.6, { vol: 0.09 }); },
};
export function sfx(name) { if (on) try { P[name] && P[name](); } catch {} }
