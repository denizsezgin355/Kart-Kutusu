// Temalar: açık/koyu/sistem ve renk paletleri.
export const PALETTES = {
  sari:    { name: 'Fosforlu', field: '#ffd400', act: ['#2f45ff', '#8592ff'], acc: '#ff6b57' },
  okyanus: { name: 'Okyanus',  field: '#5fd4ea', act: ['#0b4fc4', '#7fb0ff'], acc: '#ff8a3d' },
  mercan:  { name: 'Mercan',   field: '#ff8f7a', act: ['#14695a', '#5fd3bd'], acc: '#2f45ff' },
  nane:    { name: 'Nane',     field: '#86e6bd', act: ['#4b2bd1', '#a58cff'], acc: '#ff5c8a' },
  kagit:   { name: 'Kâğıt',    field: '#ecebe4', act: ['#14161c', '#eef0f6'], acc: '#e0452b' },
};
export const MODES = [['system', 'Sistem'], ['light', 'Açık'], ['dark', 'Koyu']];

export function applyTheme(mode = 'system', pal = 'sari') {
  const p = PALETTES[pal] || PALETTES.sari;
  const r = document.documentElement;
  if (mode === 'system') r.removeAttribute('data-theme'); else r.dataset.theme = mode;
  r.style.setProperty('--yel', p.field);
  r.style.setProperty('--blu-l', p.act[0]);
  r.style.setProperty('--blu-d', p.act[1]);
  r.style.setProperty('--acc', p.acc);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', p.field);
  return p.field;
}
