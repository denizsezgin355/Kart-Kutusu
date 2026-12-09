// Temalar: açık/koyu/sistem ve renk paletleri. field = vurgu yüzeyi (metalik), act = ana düğme [açık, koyu], acc = ikincil vurgu
export const PALETTES = {
  gumus:    { name: 'Gümüş',    field: '#d6dae0', act: ['#15171c', '#e6e9ee'], acc: '#7c8799' },
  grafit:   { name: 'Grafit',   field: '#9aa1ac', act: ['#0b0c0f', '#f1f3f6'], acc: '#4f5b6e' },
  sampanya: { name: 'Şampanya', field: '#e4d3b0', act: ['#2a2419', '#efe2c4'], acc: '#a8875a' },
  buz:      { name: 'Buz',      field: '#c9dcef', act: ['#13263f', '#b9d4f2'], acc: '#4c7fb8' },
  sari:     { name: 'Fosforlu', field: '#ffd400', act: ['#2f45ff', '#8592ff'], acc: '#ff6b57' },
};
export const MODES = [['system', 'Sistem'], ['light', 'Açık'], ['dark', 'Koyu']];

export function customPalette(c) { return { name: 'Özel', field: c, act: ['#15171c', '#e6e9ee'], acc: c }; }
export function applyTheme(mode = 'system', pal = 'gumus', custom = '') {
  const p = pal === 'ozel' && /^#[0-9a-f]{6}$/i.test(custom) ? customPalette(custom) : (PALETTES[pal] || PALETTES.gumus);
  const r = document.documentElement;
  if (mode === 'system') r.removeAttribute('data-theme'); else r.dataset.theme = mode;
  r.style.setProperty('--yel', p.field);
  r.style.setProperty('--blu-l', p.act[0]);
  r.style.setProperty('--blu-d', p.act[1]);
  r.style.setProperty('--acc', p.acc);
  const dark = mode === 'dark' || (mode === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  const bar = dark ? '#0b0c0f' : '#f3f4f6';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', bar);
  return { bar, dark };
}
