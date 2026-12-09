import { chars } from './chars.js';
// Uygulama testleri (setlerden ya da hazır setlerden sınav) ve Çözümler (kitap çözümleri, adım adım).
import { SOLUTIONS, SUBJECTS, BOOKS } from './solutions.js';
import { COURSES, hasAccess } from './courses.js';
import { UNITS as DE_UNITS } from './content/de/path.js';
const CRS_UNITS = { de: DE_UNITS };

export function initPractice(x) {
  const { $, esc, shuf, norm, fold, S, save, toast, tap, sfx, gain, grade, CATALOG, CATEGORIES, log, sources } = x;
  let T = null, srcOpen = null, crsLv = {}, timer = null, tCat = 'all', tMore = false, solId = null, solStep = 0, solSub = 'all', solQ = '';
  S.tests = Array.isArray(S.tests) ? S.tests : [];
  S.solSeen = Array.isArray(S.solSeen) ? S.solSeen : [];
  S.solSaved = Array.isArray(S.solSaved) ? S.solSaved : [];
  S.bookSaved = Array.isArray(S.bookSaved) ? S.bookSaved : [];
  const TO = Object.assign({ n: 10, mc: true, wr: true, tf: true, time: false, src: 'all' }, S.tOpt); S.tOpt = TO;

  /* ---------- TEST OLUŞTURMA ---------- */
  function makeQs(pool, n) {
    const ds = [...new Set(pool.map(p => p.d))];
    const types = [TO.mc && ds.length >= 4 && 'mc', TO.wr && 'wr', TO.tf && ds.length >= 2 && 'tf'].filter(Boolean);
    if (!types.length) types.push(ds.length >= 4 ? 'mc' : 'wr');
    return shuf(pool).slice(0, n).map((p, i) => {
      const type = types[i % types.length];
      if (type === 'mc') return { p, type, o: shuf([p.d, ...shuf(ds.filter(d => d !== p.d)).slice(0, 3)]) };
      if (type === 'tf') { const truth = Math.random() < .5; return { p, type, truth, shown: truth ? p.d : shuf(ds.filter(d => d !== p.d))[0] }; }
      return { p, type };
    });
  }
  function start(title, pool, n, src) {
    pool = pool.filter(p => p.t && p.d);
    if (pool.length < 4) { toast('Test için en az 4 dolu kart gerekiyor'); return false; }
    const qs = makeQs(pool, n);
    T = { title, qs, i: 0, t0: Date.now(), lim: TO.time ? qs.length * 20 : 0, src, done: false };
    return true;
  }
  function libPool(sets) { return sets.flatMap(st => st.cards.map(c => ({ t: c.t, d: c.d, c }))); }

  /* Eğitim içerikleri (ör. Almanca üniteleri) test kaynağı olarak: kelimeler soru olur */
  const uCache = {};
  const myCourses = () => COURSES.filter(c => c.status === 'live' && CRS_UNITS[c.module] && hasAccess(S, c.id));
  const crsLevels = c => [...new Set(Object.keys(CRS_UNITS[c.module]).map(id => id.split('-')[0].toUpperCase()))];
  const lvUnits = (c, L) => Object.keys(CRS_UNITS[c.module]).filter(id => id.split('-')[0] === L.toLowerCase());
  const loadU = async (c, ids) => Promise.all(ids.map(async id => uCache[id] || (uCache[id] = (await CRS_UNITS[c.module][id]()).default)));
  // 'crs:de:A1' (seviyenin tamamı) ya da 'crs:de:a1-3' (tek ünite)
  const crsIds = key => { const [, cid, x] = key.split(':'); const c = COURSES.find(z => z.id === cid); if (!c || !CRS_UNITS[c.module]) return null; return { c, ids: /^[A-Z]\d$/.test(x) ? lvUnits(c, x) : CRS_UNITS[c.module][x] ? [x] : [] }; };
  function resolve(key, src) {
    if (key.startsWith('crs:')) {
      const r = crsIds(key); if (!r || !r.ids.length) return null;
      const us = r.ids.map(id => uCache[id]); if (us.some(u => !u)) return { loading: r };
      const x = key.split(':')[2], pool = us.flatMap(u => u.words.map(w => ({ t: w.de, d: w.tr })));
      return { name: /^[A-Z]\d$/.test(x) ? `${r.c.title.split(' ')[0]} ${x} · tüm üniteler` : `${us[0].level}·${us[0].n}: ${us[0].title}`, count: pool.length, pool, kind: 'cat' };
    }
    const z = src.find(q => q[0] === key); if (!z) return null;
    return { name: z[1].replace(/^📦 |^🎓 /, ''), count: z[2], pool: libPool(z[3]), kind: 'lib' };
  }

  function tiles(src) {
    const on = k => TO.src === k || TO.src.startsWith(k + ':') || (k === 'loose' && TO.src.startsWith('s:') && !S.sets.find(z => 's:' + z.id === TO.src)?.kid) ? ' on' : '';
    const boxOn = b => TO.src === 'b:' + b.id || S.sets.some(z => z.kid === b.id && TO.src === 's:' + z.id);
    const t = (k, ico, name, meta, isOn) => `<button class="stile${isOn ? ' on' : ''}${srcOpen === k ? ' open' : ''}" data-tile="${esc(k)}" aria-expanded="${k === 'all' ? 'false' : srcOpen === k}"><span class="si" aria-hidden="true">${ico}</span><span><b>${esc(name)}</b><span class="meta">${meta}</span></span></button>`;
    const all = src.find(z => z[0] === 'all');
    let h = t('all', '🗂️', 'Tüm setlerim', `${S.sets.length} set · ${all ? all[2] : 0} soru`, TO.src === 'all');
    for (const z of src.filter(z => z[0].startsWith('b:'))) { const b = S.boxes.find(x => 'b:' + x.id === z[0]); h += t(z[0], '📦', b.title, `${z[3].length} set · ${z[2]} soru`, boxOn(b)); }
    for (const z of src.filter(z => z[0].startsWith('c:'))) h += t(z[0], '🎓', z[1].slice(3), `Sınıf · ${z[3].length} set`, TO.src === z[0]);
    const lo = src.find(z => z[0] === 'loose'); if (lo) h += t('loose', '🧺', 'Kutusuz setler', `${lo[3].length} set · ${lo[2]} soru`, on('loose'));
    for (const c of myCourses()) h += t('crs:' + c.id, '🎓', c.title, `Ders içeriği · ${Object.keys(CRS_UNITS[c.module]).length} ünite`, TO.src.startsWith('crs:' + c.id + ':'));
    return h;
  }
  function sub(k, src) {
    const row = (key, name, meta) => `<button class="srow2${TO.src === key ? ' on' : ''}" data-src="${esc(key)}"><span class="rd" aria-hidden="true"></span><span><b>${esc(name)}</b><span class="meta">${meta}</span></span></button>`;
    const fc = st => st.cards.filter(c => c.t && c.d).length;
    if (k.startsWith('crs:')) {
      const c = COURSES.find(z => z.id === k.slice(4)); if (!c) return '';
      const L = crsLv[c.id] || crsLevels(c)[0], ids = lvUnits(c, L), ready = ids.every(id => uCache[id]);
      return `<div class="tsub"><div class="chips">${crsLevels(c).map(l => `<button data-crs="${c.id}" data-clv="${l}" class="${l === L ? 'on' : ''}">${l}</button>`).join('')}</div>
        ${ready ? row(`crs:${c.id}:${L}`, `${L} seviyesinin tamamı`, `${ids.length} ünite · ${ids.reduce((a, id) => a + uCache[id].words.length, 0)} kelime`) + ids.map(id => row(`crs:${c.id}:${id}`, `${uCache[id].n}. ${uCache[id].title}`, `${uCache[id].words.length} kelime`)).join('') : '<p class="muted">Üniteler yükleniyor…</p>'}</div>`;
    }
    const z = src.find(q => q[0] === k); if (!z) return '';
    const sets = z[3].filter(st => fc(st) >= 4);
    return `<div class="tsub">${row(k, k === 'loose' ? 'Kutusuz setlerin tamamı' : k.startsWith('c:') ? 'Sınıfın tüm setleri' : 'Kutudaki tüm setler', `${z[3].length} set · ${z[2]} soru`)}${sets.map(st => row('s:' + st.id, st.title || 'Adsız set', `${fc(st)} soru`)).join('')}${!sets.length ? '' : ''}</div>`;
  }
  function builder(el, redraw) {
    const src = sources();
    let cur = resolve(TO.src, src);
    if (!cur) { TO.src = 'all'; cur = resolve('all', src); }
    if (cur.loading) { loadU(cur.loading.c, cur.loading.ids).then(() => builder(el, redraw)).catch(() => { TO.src = 'all'; builder(el, redraw); }); cur = { name: 'Yükleniyor…', count: 0, pool: [] }; }
    const cats = CATALOG.filter(c => c.cards.length >= 8 && (tCat === 'all' || c.cat === tCat));
    const hist = S.tests.slice(0, 5);
    el.innerHTML = `<section class="tbuild panel">
      <h2>Kendi testini oluştur</h2><p class="muted">Setlerinden karışık bir sınav hazırla. Doğru bildiklerin bir sonraki bölmeye geçer.</p>
      <div class="tsrc"><div class="tsh"><span class="lbl">Kaynak</span><span class="tcur">Seçili: <b>${esc(cur.name)}</b> · ${cur.count} soru</span></div>
        <div class="sgrid">${tiles(src)}</div><div id="tSub">${srcOpen ? sub(srcOpen, src) : ''}</div></div>
      <div class="tgrid">
        <div><span class="lbl">Soru sayısı</span><div class="seg">${[10, 20, 30].map(n => `<button data-n="${n}" class="${TO.n === n ? 'on' : ''}">${n}</button>`).join('')}</div>
          <div class="nrange"><input type="range" id="tN" min="1" step="1" aria-label="Soru sayısını ayarla"><output id="tNo" for="tN"></output></div></div>
        <div><span class="lbl">Soru türleri</span><div class="ttypes">
          <label class="tgl"><span>Çoktan seçmeli</span><input type="checkbox" data-t="mc" ${TO.mc ? 'checked' : ''}><i aria-hidden="true"></i></label>
          <label class="tgl"><span>Yazılı</span><input type="checkbox" data-t="wr" ${TO.wr ? 'checked' : ''}><i aria-hidden="true"></i></label>
          <label class="tgl"><span>Doğru / Yanlış</span><input type="checkbox" data-t="tf" ${TO.tf ? 'checked' : ''}><i aria-hidden="true"></i></label>
          <label class="tgl"><span>Süreli (soru başı 20 sn)</span><input type="checkbox" data-t="time" ${TO.time ? 'checked' : ''}><i aria-hidden="true"></i></label></div></div>
      </div>
      <div class="pvf"><span class="sp"></span><button class="btn pri" id="tGo">Testi başlat</button></div></section>
    ${hist.length ? `<div class="shead"><h2>Son testlerin</h2></div><div class="rlist">${hist.map(h => `<div class="tres"><b class="sc ${h.ok / h.n >= .7 ? 'ok' : h.ok / h.n >= .4 ? 'mid' : 'no'}">%${Math.round(h.ok / h.n * 100)}</b><span><b>${esc(h.title)}</b><span class="meta">${h.ok}/${h.n} doğru · ${fmtT(h.sec)} · ${new Date(h.at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}</span></span></div>`).join('')}</div>` : ''}
    <div class="shead"><h2>Hazır deneme testleri</h2></div>
    <p class="muted" style="margin-top:-6px">Hazır setlerden anında test çöz; setin kütüphanende olması gerekmez.</p>
    <div class="chips">${CATEGORIES.map(([k, n]) => `<button data-tc="${k}" class="${tCat === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="tlist">${(tMore ? cats : cats.slice(0, 6)).map(c => `<button class="tcard" data-cat="${esc(c.id)}"><span class="ico" aria-hidden="true">📝</span><span><b>${esc(c.title)}</b><span class="meta">${Math.min(TO.n, c.cards.length)} soru · ${esc(c.level)}</span></span><span class="go">Başla</span></button>`).join('')}</div>
    ${cats.length > 6 ? `<div class="tmore"><button class="btn soft" id="tMore">${tMore ? 'Daha az göster' : `Daha fazla gör (${cats.length - 6})`}</button></div>` : ''}`;
    // Soru sayısı: hazır düğmeler (10/20/30) + kaydırıcı; kaydırıcının sonu seçili kaynaktaki tüm kartlar
    const maxN = () => Math.max(1, cur.pool.filter(p => p.t && p.d).length);
    const syncN = () => {
      const r = $('tN'), mx = maxN(), v = Math.min(TO.n, mx);
      r.max = mx; r.value = v; r.disabled = mx < 2;
      r.style.setProperty('--fill', mx > 1 ? ((v - 1) / (mx - 1)) * 100 + '%' : '100%');
      $('tNo').innerHTML = `<b>${v}</b> soru${v === mx ? ' · tümü' : ''}<em>en fazla ${mx}</em>`;
      el.querySelectorAll('[data-n]').forEach(z => { z.classList.toggle('on', +z.dataset.n === v); z.disabled = +z.dataset.n > mx; });
    };
    $('tN').oninput = e => { TO.n = +e.target.value; syncN(); };
    $('tN').onchange = () => save();
    const pick = k => { TO.src = k; save(); builder(el, redraw); };
    el.querySelectorAll('[data-tile]').forEach(b => b.onclick = () => {
      const k = b.dataset.tile;
      if (k === 'all') { srcOpen = null; pick('all'); return; }
      srcOpen = srcOpen === k ? null : k;
      if (srcOpen && k.startsWith('crs:')) { const c = COURSES.find(z => z.id === k.slice(4)); const L = crsLv[c.id] || crsLevels(c)[0]; crsLv[c.id] = L; loadU(c, lvUnits(c, L)).then(() => { if (srcOpen === k) builder(el, redraw); }); }
      builder(el, redraw); $('tSub')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    el.querySelectorAll('[data-src]').forEach(b => b.onclick = () => pick(b.dataset.src));
    el.querySelectorAll('[data-clv]').forEach(b => b.onclick = () => { const c = COURSES.find(z => z.id === b.dataset.crs); crsLv[c.id] = b.dataset.clv; builder(el, redraw); loadU(c, lvUnits(c, b.dataset.clv)).then(() => builder(el, redraw)); });
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { TO.n = +b.dataset.n; save(); syncN(); });
    syncN();
    el.querySelectorAll('[data-t]').forEach(b => b.onchange = () => { TO[b.dataset.t] = b.checked; save(); });
    el.querySelectorAll('[data-tc]').forEach(b => b.onclick = () => { tCat = b.dataset.tc; tMore = false; builder(el, redraw); });
    if ($('tMore')) $('tMore').onclick = () => { tMore = !tMore; builder(el, redraw); if (!tMore) el.querySelector('.tlist')?.scrollIntoView({ block: 'nearest' }); };
    $('tGo').onclick = () => { if (cur.pool.length && start(cur.name, cur.pool, Math.min(TO.n, maxN()), cur.kind)) redraw(); };
    el.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { const c = CATALOG.find(z => z.id === b.dataset.cat); if (c && start(c.title, c.cards.map(([t, d]) => ({ t, d })), TO.n, 'cat')) redraw(); });
  }
  const fmtT = s => s >= 60 ? `${Math.floor(s / 60)} dk ${s % 60} sn` : `${s} sn`;

  /* ---------- TEST ÇÖZME ---------- */
  function finish() {
    clearInterval(timer);
    if (T.done) return;
    T.done = true; T.sec = Math.round((Date.now() - T.t0) / 1000);
    let ok = 0;
    for (const q of T.qs) {
      q.ok = q.type === 'mc' ? q.a === q.p.d : q.type === 'tf' ? q.a === q.truth : !!q.a && norm(q.a) === norm(q.p.t);
      if (q.ok) ok++;
      if (q.p.c && q.a !== undefined) grade(q.p.c, q.ok);
    }
    T.ok = ok;
    S.tests.unshift({ at: Date.now(), title: T.title, n: T.qs.length, ok, sec: T.sec }); S.tests.length = Math.min(S.tests.length, 30);
    log('test', T.title, { r: `${ok}/${T.qs.length}` });
    gain(Math.max(1, ok)); sfx('level'); save();
  }
  function runner(v, back) {
    clearInterval(timer);
    if (T.done) return result(v, back);
    const q = T.qs[T.i], n = T.qs.length;
    const left = () => Math.max(0, T.lim - Math.round((Date.now() - T.t0) / 1000));
    v.innerHTML = `<div class="ltop"><button class="btn ghost" id="tX">← Testten çık</button><span class="sp"></span>${T.lim ? `<span class="tclock" id="tClk">⏱ ${fmtT(left())}</span>` : ''}<span class="muted">${T.i + 1} / ${n}</span></div>
    <div class="head"><div><p class="hi">Uygulama testi</p><h1>${esc(T.title)}</h1></div></div>
    <section class="panel tq1"><div class="prog"><b style="width:${T.i / n * 100}%"></b></div>
    ${q.type === 'mc' ? `<span class="qt">Tanımı seç</span><p class="qp">${esc(q.p.t)}</p><div class="opts">${q.o.map((o, k) => `<button class="opt ${q.a === o ? 'sel' : ''}" data-k="${k}"><kbd>${k + 1}</kbd>${esc(o)}</button>`).join('')}</div>`
      : q.type === 'tf' ? `<span class="qt">Doğru mu, yanlış mı?</span><p class="qp">${esc(q.p.t)}</p><p class="qtf">${esc(q.shown)}</p><div class="opts two"><button class="opt ${q.a === true ? 'sel' : ''}" data-tf="1"><kbd>1</kbd>Doğru</button><button class="opt ${q.a === false ? 'sel' : ''}" data-tf="0"><kbd>2</kbd>Yanlış</button></div>`
      : `<span class="qt">Terimi yaz</span><p class="qp">${esc(q.p.d)}</p><form id="tW" class="trow"><input class="inp" id="tIn" autocomplete="off" autocapitalize="off" placeholder="Cevabın" value="${esc(q.a || '')}"><button class="btn pri">Cevapla</button></form>${chars('tIn')}`}
    <div class="row ctl"><button class="btn" id="tPrev" ${T.i ? '' : 'disabled'}>← Önceki</button><span class="sp"></span>${T.i < n - 1 ? '<button class="btn" id="tNext">Atla →</button>' : ''}<button class="btn pri" id="tEnd">Testi bitir</button></div></section>`;
    const go = d => { T.i = Math.min(n - 1, Math.max(0, T.i + d)); runner(v, back); };
    const pick = a => { q.a = a; tap(true); sfx('flip'); if (T.i < n - 1) setTimeout(() => go(1), 180); else runner(v, back); };
    v.querySelectorAll('[data-k]').forEach(b => b.onclick = () => pick(q.o[+b.dataset.k]));
    v.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => pick(b.dataset.tf === '1'));
    if ($('tW')) { $('tIn').focus(); $('tW').onsubmit = e => { e.preventDefault(); q.a = $('tIn').value.trim(); if (T.i < n - 1) go(1); else runner(v, back); }; $('tIn').oninput = e => { q.a = e.target.value; }; }
    $('tPrev').onclick = () => go(-1);
    if ($('tNext')) $('tNext').onclick = () => go(1);
    $('tEnd').onclick = () => {
      const empty = T.qs.filter(z => z.a === undefined || z.a === '').length;
      if (empty && !confirm(`${empty} soru boş. Yine de bitirilsin mi?`)) return;
      finish(); runner(v, back);
    };
    $('tX').onclick = () => { if (confirm('Test kapatılsın mı? Cevapların kaydedilmez.')) { clearInterval(timer); T = null; back(); } };
    if (T.lim) timer = setInterval(() => { const l = left(), c = $('tClk'); if (!c) return clearInterval(timer); c.textContent = '⏱ ' + fmtT(l); c.classList.toggle('low', l <= 15); if (!l) { finish(); toast('Süre doldu'); runner(v, back); } }, 1000);
  }
  function result(v, back) {
    const p = Math.round(T.ok / T.qs.length * 100), wrong = T.qs.filter(q => !q.ok);
    const ans = q => q.type === 'tf' ? (q.a === undefined ? '(boş)' : q.a ? 'Doğru' : 'Yanlış') : (q.a || '(boş)');
    const right = q => q.type === 'mc' ? q.p.d : q.type === 'tf' ? `${q.truth ? 'Doğru' : 'Yanlış'} (${q.p.t} = ${q.p.d})` : q.p.t;
    v.innerHTML = `<div class="ltop"><button class="btn ghost" id="tX">← Testler</button></div>
    <section class="panel tdone"><div class="ring ${p >= 70 ? 'ok' : p >= 40 ? 'mid' : 'no'}" style="--p:${p}"><b>%${p}</b></div>
    <div><h1>${p >= 85 ? 'Harika iş!' : p >= 60 ? 'İyi gidiyorsun' : 'Biraz daha tekrar'}</h1><p class="muted">${esc(T.title)} · ${T.qs.length} sorudan ${T.ok} doğru · ${fmtT(T.sec)}</p>
    <div class="row"><button class="btn pri" id="tAgain">Yeniden çöz</button>${wrong.length ? `<button class="btn" id="tWrong">Yanlışlarla yeni test (${wrong.length})</button>` : ''}</div></div></section>
    ${wrong.length ? `<div class="shead"><h2>Yanlış ve boş bıraktıkların</h2></div><div class="rlist">${wrong.map(q => `<div class="tq"><p>${esc(q.type === 'wr' ? q.p.d : q.p.t)}</p><div class="fb no">Senin cevabın: ${esc(ans(q))} · Doğrusu: <b>${esc(right(q))}</b></div></div>`).join('')}</div>` : '<p class="muted">Hepsi doğru, tebrikler! 🎉</p>'}`;
    $('tX').onclick = () => { T = null; back(); };
    $('tAgain').onclick = () => { start(T.title, T.qs.map(q => q.p), T.qs.length, T.src); runner(v, back); };
    if ($('tWrong')) $('tWrong').onclick = () => { T.qs = makeQs(wrong.map(q => q.p), wrong.length); Object.assign(T, { i: 0, t0: Date.now(), done: false, lim: TO.time ? T.qs.length * 20 : 0 }); runner(v, back); };
  }
  document.addEventListener('keydown', e => {
    if (!T || T.done || S.view !== 'lib' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const b = document.querySelector(`#vLib .tq1 [data-k="${+e.key - 1}"], #vLib .tq1 [data-tf="${e.key === '1' ? 1 : e.key === '2' ? 0 : 'x'}"]`);
    if (b) { e.preventDefault(); b.click(); }
  });

  /* ---------- KÜTÜPHANE: kitaplar → bölümler → egzersizler → adım adım çözüm ---------- */
  const subName = k => (SUBJECTS.find(s => s[0] === k) || [, ''])[1];
  const sol = id => SOLUTIONS.find(s => s.id === id);
  const bookOf = id => BOOKS.find(b => b.ch.some(c => c.secs.some(s => s.groups.some(g => g.ex.includes(id)))));
  const bookCount = b => b.ch.reduce((a, c) => a + c.secs.reduce((x, s) => x + s.groups.reduce((y, g) => y + g.ex.length, 0), 0), 0);
  const where = id => { for (const b of BOOKS) for (const c of b.ch) for (const s of c.secs) for (const g of s.groups) { const i = g.ex.indexOf(id); if (i >= 0) return { b, c, s, g, i }; } return null; };
  let bookId = null, chI = 0, secI = 0, grpI = 0;
  const cover = (b, big) => `<span class="bcov ${big ? 'big' : ''}" style="--c1:${b.col[0]};--c2:${b.col[1]}" aria-hidden="true"><em>${esc(subName(b.sub))}</em><b>${esc(b.title)}</b><i>${esc(b.by)}</i></span>`;
  function bookCard(b) {
    return `<button class="bkc" data-book="${esc(b.id)}">${cover(b)}<span class="bki"><b>${esc(b.title)}</b><span class="meta">${esc(b.ed)}</span><span class="meta">${esc(b.by)}</span><span class="bkt"><span class="chip">✓ ${bookCount(b)} çözüm</span>${b.draft ? '<span class="chip dr">Taslak</span>' : ''}</span></span></button>`;
  }
  function solCard(s) {
    const w = where(s.id);
    return `<button class="solc" data-sol="${esc(s.id)}"><span class="solt"><span class="lv">${esc(s.lv)}</span><em>${esc(subName(s.sub))}</em>${S.solSaved.includes(s.id) ? '<i aria-label="Kaydedildi">★</i>' : ''}</span><b>${w ? `Egzersiz ${w.s.no}-${w.i + 1}` : esc(s.title)}</b><span class="ds">${esc(s.q)}</span><span class="meta">${w ? esc(w.b.title) + ' · ' : ''}${s.s.length} adım</span></button>`;
  }
  function solList(el, redraw) {
    const q = fold(solQ.trim());
    const books = BOOKS.filter(b => (solSub === 'all' || b.sub === solSub) && (!q || fold([b.title, b.by, subName(b.sub), ...b.ch.flatMap(c => [c.title, ...c.secs.map(s => s.title)])].join(' ')).includes(q)));
    const hits = q ? SOLUTIONS.filter(s => (solSub === 'all' || s.sub === solSub) && fold([s.title, s.q, s.lv, ...s.s].join(' ')).includes(q)) : [];
    const seen = S.solSeen.map(sol).filter(Boolean).slice(0, 4);
    const saved = S.bookSaved.map(id => BOOKS.find(b => b.id === id)).filter(Boolean);
    el.innerHTML = `<section class="solhero"><div><h2>Güvenebileceğin kitap çözümlerini bul</h2><ul><li>Ayrıntılı, adım adım açıklamalar</li><li>Bölüm, alt bölüm ve egzersiz düzeninde</li><li>Kendin dene, takıldığında bir sonraki adımı aç</li></ul></div>
      <form class="search" id="solF" role="search"><input id="solQ" type="search" placeholder="Kitaplarda, konularda ve sorularda ara" aria-label="Çözümlerde ara" autocomplete="off" value="${esc(solQ)}"></form></section>
    ${!q && seen.length ? `<div class="shead"><h2>En son açıklamalar</h2></div><div class="solg">${seen.map(solCard).join('')}</div>` : ''}
    ${!q && saved.length ? `<div class="shead"><h2>Kaydettiğin kitaplar</h2></div><div class="bkg">${saved.map(bookCard).join('')}</div>` : ''}
    <div class="shead"><h2>Konuya göre bul</h2></div>
    <div class="utabs">${SUBJECTS.map(([k, n]) => `<button data-sub="${k}" class="${solSub === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    ${books.length ? `<div class="bkg">${books.map(bookCard).join('')}</div>` : q ? '' : '<p class="muted">Bu konuda henüz kitap yok.</p>'}
    ${q ? `<div class="shead"><h2>Sorular (${hits.length})</h2></div>${hits.length ? `<div class="solg">${hits.map(solCard).join('')}</div>` : '<p class="muted">Eşleşen soru yok. Başka bir kelime dene.</p>'}` : ''}
    <p class="muted bknote">Çözümler taslak aşamasında: buradaki kitaplar Kart Kutusu'nun kendi örnek kitaplarıdır. Yeni kitaplar eklendikçe aynı düzende görünecek.</p>`;
    let t = null;
    $('solQ').oninput = e => { solQ = e.target.value; clearTimeout(t); t = setTimeout(() => { const p = e.target.selectionStart; solList(el, redraw); $('solQ').focus(); $('solQ').setSelectionRange(p, p); }, 200); };
    $('solF').onsubmit = e => { e.preventDefault(); $('solQ').blur(); };
    el.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { solSub = b.dataset.sub; solList(el, redraw); });
    el.querySelectorAll('[data-sol]').forEach(b => b.onclick = () => { openSol(b.dataset.sol); redraw(); });
    el.querySelectorAll('[data-book]').forEach(b => b.onclick = () => { openBook(b.dataset.book); redraw(); });
  }
  function openBook(id) { bookId = id; chI = 0; secI = 0; grpI = 0; }
  function bookView(v, back) {
    const b = BOOKS.find(x => x.id === bookId); if (!b) { bookId = null; return back(); }
    const saved = S.bookSaved.includes(b.id);
    const c = b.ch[chI], s = c && c.secs[secI], g = s && s.groups[grpI];
    v.innerHTML = `<nav class="crumb"><button id="bkX">Çözümler</button><span>/</span><button id="bkS">${esc(subName(b.sub))}</button></nav>
    <section class="bkhead">${cover(b, true)}<div><h1>${esc(b.title)}</h1><p><b>${esc(b.ed)}</b></p><p>${esc(b.by)}</p>${b.draft ? '<p><span class="chip dr">Taslak kitap</span></p>' : ''}</div>
    <div class="bkact"><button class="ib ${saved ? 'on' : ''}" id="bkSave" aria-label="${saved ? 'Kaydedildi' : 'Kaydet'}" title="${saved ? 'Kaydedildi' : 'Kaydet'}"><svg viewBox="0 0 24 24" width="20" height="20" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg></button></div></section>
    <div class="shead"><h2>Kitap çözümleri</h2><span class="chip">✓ ${bookCount(b)} çözüm</span></div>
    <div class="chs">${b.ch.map((ch, i) => `<div class="ch ${i === chI ? 'open' : ''}"><button class="chh" data-ch="${i}" aria-expanded="${i === chI}"><span><b>Bölüm ${ch.no}:</b> ${esc(ch.title)}</span><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
      ${i === chI ? `<div class="chb"><div class="col">${ch.secs.map((x, k) => `<button data-sec="${k}" class="${k === secI ? 'on' : ''}"><b>Alt bölüm ${esc(x.no)}:</b> ${esc(x.title)}</button>`).join('')}</div>
      <div class="col">${s ? s.groups.map((x, k) => `<button data-grp="${k}" class="${k === grpI ? 'on' : ''}">${esc(x.t)}</button>`).join('') : ''}</div>
      <div class="col exs">${g ? g.ex.map((id, k) => `<button data-ex="${esc(id)}">Egzersiz ${k + 1}${S.solSeen.includes(id) ? ' <i aria-label="Açıldı">✓</i>' : ''}</button>`).join('') : ''}</div></div>` : ''}</div>`).join('')}</div>`;
    const re = () => bookView(v, back);
    $('bkX').onclick = () => { bookId = null; back(); };
    $('bkS').onclick = () => { solSub = b.sub; bookId = null; back(); };
    $('bkSave').onclick = () => { S.bookSaved = saved ? S.bookSaved.filter(z => z !== b.id) : [b.id, ...S.bookSaved]; save(); tap(true); toast(saved ? 'Kitap kayıtlardan çıkarıldı' : 'Kitap kaydedildi'); re(); };
    v.querySelectorAll('[data-ch]').forEach(x => x.onclick = () => { const i = +x.dataset.ch; chI = chI === i ? -1 : i; secI = 0; grpI = 0; re(); });
    v.querySelectorAll('[data-sec]').forEach(x => x.onclick = () => { secI = +x.dataset.sec; grpI = 0; re(); });
    v.querySelectorAll('[data-grp]').forEach(x => x.onclick = () => { grpI = +x.dataset.grp; re(); });
    v.querySelectorAll('[data-ex]').forEach(x => x.onclick = () => { openSol(x.dataset.ex); solView(v, back); window.scrollTo(0, 0); });
  }
  function openSol(id) {
    const s = sol(id); if (!s) return;
    solId = id; solStep = 0;
    const w = where(id); if (w) { bookId = w.b.id; chI = w.b.ch.indexOf(w.c); secI = w.c.secs.indexOf(w.s); grpI = w.s.groups.indexOf(w.g); }
    S.solSeen = [id, ...S.solSeen.filter(z => z !== id)].slice(0, 12);
    log('sol', w ? `${w.b.title} · Egzersiz ${w.s.no}-${w.i + 1}` : s.title, { sol: id }); save();
  }
  function solView(v, back) {
    const s = sol(solId);
    if (!s) { solId = null; return back(); }
    const w = where(s.id), all = solStep >= s.s.length, saved = S.solSaved.includes(s.id);
    const nxt = w && w.g.ex[w.i + 1], prv = w && w.g.ex[w.i - 1];
    v.innerHTML = `<nav class="crumb"><button id="sX">Çözümler</button>${w ? `<span>/</span><button id="sB">${esc(w.b.title)}</button><span>/</span><span>Bölüm ${w.c.no} · ${esc(w.s.no)}</span>` : ''}</nav>
    <div class="head"><div><p class="hi">${w ? esc(w.g.t) : esc(subName(s.sub))} · ${esc(s.lv)}</p><h1>${w ? `Egzersiz ${w.i + 1}` : ''} <span class="soln">${esc(s.title)}</span></h1></div><div class="row"><button class="btn ${saved ? 'yel' : ''}" id="sSave">${saved ? '★ Kaydedildi' : '☆ Kaydet'}</button></div></div>
    <section class="panel solq"><span class="qt">Soru</span><p>${esc(s.q)}</p></section>
    <div class="steps">${s.s.map((t, i) => i < solStep ? `<div class="step"><span class="no">Adım ${i + 1}</span><p>${esc(t)}</p></div>` : '').join('')}
    ${all ? `<div class="step ans"><span class="no">Sonuç</span><p>${esc(s.a)}</p></div>` : `<div class="step next"><p class="muted">${solStep ? 'Bir sonraki adımı tahmin etmeye çalış, sonra aç.' : 'Önce kendin çözmeyi dene. Takılırsan adımları tek tek aç.'}</p><div class="row"><button class="btn pri" id="sNext">${solStep ? 'Sonraki adım' : 'İlk adımı göster'} (${solStep + 1}/${s.s.length})</button><button class="btn ghost" id="sAll">Tüm çözümü göster</button></div></div>`}</div>
    ${all ? `<div class="row solok"><span class="muted">Bu çözüm işine yaradı mı?</span><button class="btn soft sm" data-fb="1">👍 Anladım</button><button class="btn soft sm" data-fb="0">🤔 Hâlâ karışık</button></div>` : ''}
    ${w ? `<div class="row exnav"><button class="btn" id="sPrev" ${prv ? '' : 'disabled'}>← Önceki egzersiz</button><span class="sp"></span><button class="btn" id="sNx" ${nxt ? '' : 'disabled'}>Sonraki egzersiz →</button></div>` : ''}`;
    $('sX').onclick = () => { solId = null; bookId = null; back(); };
    if ($('sB')) $('sB').onclick = () => { solId = null; back(); };
    $('sSave').onclick = () => { S.solSaved = saved ? S.solSaved.filter(z => z !== s.id) : [s.id, ...S.solSaved]; save(); tap(true); solView(v, back); };
    if ($('sNext')) $('sNext').onclick = () => { solStep++; sfx('flip'); if (solStep >= s.s.length) gain(1); solView(v, back); };
    if ($('sAll')) $('sAll').onclick = () => { solStep = s.s.length; gain(1); solView(v, back); };
    if ($('sPrev')) $('sPrev').onclick = () => { if (prv) { openSol(prv); solView(v, back); } };
    if ($('sNx')) $('sNx').onclick = () => { if (nxt) { openSol(nxt); solView(v, back); } };
    v.querySelectorAll('[data-fb]').forEach(b => b.onclick = () => { toast(b.dataset.fb === '1' ? 'Süper! Sonraki egzersizle pekiştir 💪' : 'Adımları tekrar oku; takıldığın adımı Defter\'e not alabilirsin.'); });
  }

  return {
    busy: () => !!T || !!solId || !!bookId,
    reset() { clearInterval(timer); T = null; solId = null; bookId = null; srcOpen = null; },
    full(v, back) { if (T) return runner(v, back); if (solId) return solView(v, back); if (bookId) return bookView(v, back); },
    tests: builder, sols: solList, openSol, closeSol() { solId = null; bookId = null; },
    openBook(id) { if (!BOOKS.some(b => b.id === id)) return false; solId = null; openBook(id); return true; },
    bookList: () => BOOKS.map(b => ({ id: b.id, title: b.title, sub: subName(b.sub) })),
    startFrom(title, sets, n) { return start(title, libPool(sets), n || TO.n, 'lib'); },
    count: SOLUTIONS.length, books: BOOKS.length,
  };
}
