// Dersler: seviye testi, eksik haritası, ünite oynatıcı.
import { TOPICS, LEVELS } from './content/de/topics.js';
import { PLACEMENT } from './content/de/placement.js';
import { PATH, UNITS } from './content/de/path.js';
import { speak, stop, canSpeak } from './tts.js';

const REPO = 'https://github.com/denizsezgin355/Kart-Kutusu';
const STEPS = [['words', 'Kelimeler'], ['grammar', 'Gramer'], ['ex', 'Alıştırma'], ['read', 'Okuma'], ['listen', 'Dinleme'], ['test', 'Ünite testi']];
const PASS = 0.8, PL_MAX = 30;

export function initLessons(ctx) {
  const { $, esc, shuf, S, save, tap } = ctx;
  S.de = Object.assign({ level: null, known: null, placedAt: null, topics: {}, units: {} }, S.de);
  const D = S.de;
  const root = () => $('vLearn');
  const cache = {};
  let screen = { name: 'home' };

  const load = async id => cache[id] || (cache[id] = (await UNITS[id]()).default);
  const lvIdx = l => LEVELS.indexOf(l);
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
  const say = (t, label = 'Dinle') => canSpeak ? `<button class="say" data-say="${esc(t)}" aria-label="${label}: ${esc(t)}">${ICON_SPK}</button>` : '';
  const src = s => s && s.startsWith('tatoeba:') ? `<a class="srcl" href="https://tatoeba.org/sentences/show/${esc(s.slice(8))}" target="_blank" rel="noopener">Tatoeba</a>` : '';
  const reportUrl = (where, text) => `${REPO}/issues/new?labels=icerik&title=${encodeURIComponent('[İçerik] ' + where)}&body=${encodeURIComponent('Nerede: ' + where + '\nİçerik: ' + text + '\n\nSorun nedir? Doğrusu ne olmalı?\n')}`;
  const report = (where, text) => `<a class="rep" href="${esc(reportUrl(where, text))}" target="_blank" rel="noopener">Hata bildir</a>`;

  function upd(topic, ok) {
    if (!topic) return;
    const t = D.topics[topic] || (D.topics[topic] = { n: 0, ok: 0, score: 50 });
    t.score = t.n ? Math.round(t.score * 0.7 + (ok ? 100 : 0) * 0.3) : (ok ? 80 : 20);
    t.n++; if (ok) t.ok++;
  }
  const weak = (max = 6) => Object.entries(D.topics)
    .filter(([id, t]) => TOPICS[id] && t.score < 70 && (!D.level || !TOPICS[id].level || lvIdx(TOPICS[id].level) <= lvIdx(D.level)))
    .sort((a, b) => a[1].score - b[1].score).slice(0, max);

  root().addEventListener('click', e => {
    const s = e.target.closest('[data-say]');
    if (s) { e.preventDefault(); stop().then(() => speak(s.dataset.say)); }
    const g = e.target.closest('mark.gl');
    if (g) { const p = root().querySelector('#glp'); if (p) p.innerHTML = `<b>${esc(g.textContent)}</b> = ${esc(g.dataset.tr)}`; }
  });

  function show() {
    stop();
    if (screen.name === 'placement') return placement();
    if (screen.name === 'unit') return unit(screen.id, screen.step);
    if (screen.name === 'practice') return practice();
    overview();
  }
  function goto(s) { screen = s; show(); window.scrollTo(0, 0); }
  function back() { if (screen.name === 'home') return false; goto({ name: 'home' }); return true; }

  /* ── GENEL SORU OYNATICI ── */
  // items: {type:'mc'|'gap'|'order'|'tf', q, a, why?, topic?}; mc'de a[0] doğru.
  function quiz(box, { next, total, feedback = true, idk = false, where = '', onAnswer, onEnd }) {
    let i = 0, right = 0, cur = null;
    const wrong = [];
    const step = () => {
      cur = next(i);
      if (!cur) return onEnd({ right, total: i, wrong });
      const it = cur, type = it.type || 'mc';
      const q = esc(it.q).replace('___', '<span class="blank">___</span>');
      let body = '';
      if (type === 'mc') {
        it._opts = it._opts || shuf(it.a);
        body = `<div class="opts">${it._opts.map((o, k) => `<button class="opt" data-k="${k}"><kbd>${k + 1}</kbd>${esc(o)}</button>`).join('')}</div>`;
      } else if (type === 'tf') {
        body = `<div class="opts two"><button class="opt" data-tf="1"><kbd>1</kbd>Richtig · Doğru</button><button class="opt" data-tf="0"><kbd>2</kbd>Falsch · Yanlış</button></div>`;
      } else if (type === 'gap') {
        body = `<form class="gapf" autocomplete="off"><input class="inp" id="gapI" lang="de" autocapitalize="off" spellcheck="false" placeholder="Boşluğa ne gelir?" aria-label="Cevap"><button class="btn pri">Kontrol et</button></form><div class="umls">${['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(c => `<button type="button" data-ch="${c}">${c}</button>`).join('')}</div>`;
      } else if (type === 'order') {
        it._pool = it._pool || shuf(it.a.map((w, k) => ({ w, k })));
        it._pick = [];
        body = `<div class="ordA" id="ordA" aria-label="Cümlen"></div><div class="ordP" id="ordP"></div><div class="row"><button class="btn" id="ordX">Sil</button><span class="sp"></span><button class="btn pri" id="ordC">Kontrol et</button></div>`;
      }
      box.innerHTML = `<div class="qz">
        <div class="qtop"><span class="muted">${i + 1} / ${total}</span><span class="prog"><b style="width:${i / total * 100}%"></b></span>${it.level ? `<span class="lvb">${esc(it.level)}</span>` : ''}</div>
        <p class="qhint">${type === 'order' ? 'Almanca cümleyi kur:' : type === 'tf' ? 'Doğru mu, yanlış mı?' : type === 'gap' ? 'Boşluğu doldur:' : 'Doğru cevabı seç:'}</p>
        <p class="qq" lang="${type === 'order' ? 'tr' : 'de'}">${q}</p>${body}
        ${idk ? '<button class="btn ghost idk" id="idk">Bilmiyorum</button>' : ''}
        <div class="fb" id="fb" aria-live="polite"></div></div>`;
      bind(it, type);
    };
    const finish = (it, ok, given, note = '') => {
      if (ok) right++; else wrong.push({ it, given });
      onAnswer && onAnswer(it, ok);
      tap(ok);
      if (!feedback) { i++; return step(); }
      box.querySelectorAll('.opt,#gapI,.gapf button,.ordP button,.ordA button,#ordX,#ordC,#idk').forEach(b => b.disabled = true);
      const corr = it.type === 'gap' ? it.a[0] : it.type === 'order' ? it.a.join(' ') : it.type === 'tf' ? (it.a ? 'Richtig' : 'Falsch') : it.a[0];
      $('fb').className = 'fb ' + (ok ? 'ok' : 'bad');
      $('fb').innerHTML = `<b>${ok ? 'Doğru!' : 'Olmadı.'}</b> ${ok ? '' : `Doğrusu: <span lang="de">${esc(corr)}</span>`} ${note ? `<span class="muted">${esc(note)}</span>` : ''}
        ${it.why ? `<p class="why">${md(it.why)}</p>` : ''}
        <div class="row">${report(where || 'soru', it.q + ' → ' + corr)}<span class="sp"></span><button class="btn pri" id="nx">Devam</button></div>`;
      $('nx').onclick = () => { i++; step(); };
      $('nx').focus({ preventScroll: true });
      $('fb').scrollIntoView({ block: 'center', behavior: 'smooth' });
    };
    const bind = (it, type) => {
      if ($('idk')) $('idk').onclick = () => finish(it, false, '—');
      if (type === 'mc') box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        const o = it._opts[+b.dataset.k], ok = o === it.a[0];
        b.classList.add(ok ? 'right' : 'wrong');
        if (!ok && feedback) box.querySelectorAll('.opt').forEach(x => { if (it._opts[+x.dataset.k] === it.a[0]) x.classList.add('right'); });
        finish(it, ok, o);
      });
      if (type === 'tf') box.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        const ok = (b.dataset.tf === '1') === it.a; b.classList.add(ok ? 'right' : 'wrong'); finish(it, ok, b.textContent);
      });
      if (type === 'gap') {
        const inp = $('gapI'); inp.focus();
        box.querySelector('.umls').onclick = e => { const c = e.target.dataset.ch; if (!c) return; const p = inp.selectionStart ?? inp.value.length; inp.value = inp.value.slice(0, p) + c + inp.value.slice(p); inp.focus(); inp.setSelectionRange(p + 1, p + 1); };
        box.querySelector('.gapf').onsubmit = e => {
          e.preventDefault();
          const v = clean(inp.value); if (!v) return;
          let ok = it.a.some(x => clean(x) === v), note = '';
          if (!ok && it.a.some(x => clean(x).toLowerCase() === v.toLowerCase())) { ok = true; note = 'Büyük/küçük harfe dikkat.'; }
          if (!ok && it.a.some(x => clean(x).replace(/ß/g, 'ss') === v.replace(/ß/g, 'ss'))) { ok = true; note = 'ß ile yazılır.'; }
          inp.classList.add(ok ? 'right' : 'wrong'); finish(it, ok, v, note);
        };
      }
      if (type === 'order') {
        const draw = () => {
          $('ordA').innerHTML = it._pick.map(k => `<button data-k="${k}">${esc(it.a[k])}</button>`).join('') || '<span class="muted">Kelimelere sırayla dokun</span>';
          $('ordP').innerHTML = it._pool.map(({ w, k }) => `<button data-k="${k}" ${it._pick.includes(k) ? 'disabled class="used"' : ''}>${esc(w)}</button>`).join('');
        };
        draw();
        $('ordP').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; it._pick.push(+b.dataset.k); draw(); };
        $('ordA').onclick = e => { const b = e.target.closest('button'); if (!b) return; it._pick = it._pick.filter(k => k !== +b.dataset.k); draw(); };
        $('ordX').onclick = () => { it._pick.pop(); draw(); };
        $('ordC').onclick = () => {
          if (it._pick.length < it.a.length) return;
          const given = it._pick.map(k => it.a[k]).join(' ');
          finish(it, given === it.a.join(' '), given);
        };
      }
    };
    box.onkeydown = e => {
      if (e.target.tagName === 'INPUT') return;
      const n = +e.key; const opts = box.querySelectorAll('.opt:not(:disabled)');
      if (n >= 1 && n <= opts.length) { opts[n - 1].click(); e.preventDefault(); }
    };
    step();
  }
  const clean = s => String(s).replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim();

  function summary(box, r, { title, pass, extra = '', again, done }) {
    const pct = r.total ? Math.round(r.right / r.total * 100) : 0;
    box.innerHTML = `<div class="qend"><div class="ring ${pass == null ? '' : pct >= pass * 100 ? 'ok' : 'bad'}" style="--p:${pct}"><b>%${pct}</b></div>
      <h2>${esc(title)}</h2><p class="muted">${r.right} / ${r.total} doğru</p>${extra}
      ${r.wrong.length ? `<details class="wl"><summary>Yanlışların (${r.wrong.length})</summary><ul>${r.wrong.map(({ it, given }) => {
        const c = it.type === 'gap' ? it.a[0] : it.type === 'order' ? it.a.join(' ') : it.type === 'tf' ? (it.a ? 'Richtig' : 'Falsch') : it.a[0];
        return `<li><span lang="de">${esc(it.q)}</span><br><span class="bad">✗ ${esc(given)}</span> · <span class="okc">✓ ${esc(c)}</span></li>`;
      }).join('')}</ul></details>` : ''}
      <div class="row">${again ? '<button class="btn" id="qAgain">Tekrar dene</button>' : ''}<span class="sp"></span><button class="btn pri" id="qDone">Devam</button></div></div>`;
    if (again) $('qAgain').onclick = again;
    $('qDone').onclick = done;
  }

  /* ── GENEL BAKIŞ ── */
  async function overview() {
    const el = root();
    const w = weak();
    const st = D.level;
    let path = '';
    for (const L of LEVELS) {
      const li = lvIdx(L);
      const cards = PATH[L].map((t, k) => {
        const id = `${L.toLowerCase()}-${k + 1}`, u = D.units[id] || {};
        const exists = !!UNITS[id];
        const prev = k ? D.units[`${L.toLowerCase()}-${k}`] : null;
        const open = exists && (u.done || (st && li < lvIdx(st)) || (k === 0 && (!st || li <= lvIdx(st))) || (prev && prev.done));
        const state = !exists ? '<em>Yakında</em>' : u.done ? `<em class="ok">✓ %${u.best}</em>` : open ? `<em class="go">${u.steps ? 'Devam et' : 'Başla'}</em>` : '<em>🔒 Kilitli</em>';
        return `<button class="uc${open ? '' : ' off'}" ${open ? `data-unit="${id}"` : 'disabled'}><span class="un">${k + 1}</span><b>${esc(t)}</b>${state}</button>`;
      }).join('');
      const doneN = PATH[L].filter((_, k) => (D.units[`${L.toLowerCase()}-${k + 1}`] || {}).done).length;
      path += `<details class="lvl" ${L === (st || 'A1') ? 'open' : ''}><summary><span class="lvb">${L}</span><b>${LVNAME[L]}</b><span class="muted">${doneN} / 8</span></summary><div class="ugrid">${cards}</div></details>`;
    }
    el.innerHTML = `<div class="hero"><p class="hi">Almanca · A1 → C1</p><h1>Derslerin</h1></div>
      ${st ? `<div class="lvcard"><div><span class="muted">Çalışma seviyen</span><div class="big">${st}</div><p>${D.known ? `${D.known} seviyesini biliyorsun.` : 'Temelden başlıyorsun.'} ${D.placedAt ? `<span class="muted">Test: ${new Date(D.placedAt).toLocaleDateString('tr')}</span>` : ''}</p></div><button class="btn" id="plGo">Seviye testini ${D.placedAt ? 'tekrarla' : 'çöz'}</button></div>`
        : `<div class="lvcard start"><div><h2>Önce seviyeni bulalım</h2><p>30 soruluk uyarlanabilir test: doğru bildikçe sorular zorlaşır, bilemediğinde kolaylaşır. Yaklaşık 10 dakika. Sonunda seviyeni ve eksik konularını görürsün.</p></div><div class="row"><button class="btn pri" id="plGo">Teste başla</button><button class="btn" id="plA1">Sıfırdan başla (A1)</button></div></div>`}
      <section class="sec2"><h2>Eksik haritası</h2>${w.length ? `<ul class="wmap">${w.map(([id, t]) => `<li><span><b>${esc(TOPICS[id].tr)}</b> ${TOPICS[id].level ? `<span class="lvb sm">${TOPICS[id].level}</span>` : ''}</span><span class="prog"><b style="width:${t.score}%"></b></span><span class="muted">%${t.score}</span></li>`).join('')}</ul><button class="btn yel" id="prGo">Eksiklerini çalış</button>`
        : `<p class="muted">${Object.keys(D.topics).length ? 'Şu an belirgin bir eksiğin yok. Harika!' : 'Seviye testi ve alıştırmalardaki cevapların burada konulara göre toplanır. En zayıf konularını burada göreceksin.'}</p>`}</section>
      <section class="sec2"><h2>Ders yolu</h2>${path}</section>
      <p class="note">Ders içerikleri Kart Kutusu tarafından hazırlanır. Örnek cümlelerin bir kısmı <a href="https://tatoeba.org" target="_blank" rel="noopener">Tatoeba</a>'dan alınmıştır (CC BY 2.0 FR). Bir hata görürsen her içeriğin yanındaki “Hata bildir” bağlantısını kullan.</p>`;
    $('plGo').onclick = () => goto({ name: 'placement' });
    if ($('plA1')) $('plA1').onclick = () => { D.level = 'A1'; save(); show(); };
    if ($('prGo')) $('prGo').onclick = () => goto({ name: 'practice' });
    el.querySelectorAll('[data-unit]').forEach(b => b.onclick = () => goto({ name: 'unit', id: b.dataset.unit, step: (D.units[b.dataset.unit] || {}).last || 'words' }));
  }

  /* ── SEVİYE TESTİ ── */
  function placement() {
    const el = root();
    el.innerHTML = `<div class="ltop"><button class="btn ghost" id="lBack">← Dersler</button><h2>Seviye testi</h2></div><div class="panel" id="qBox"></div>`;
    $('lBack').onclick = () => { if (confirm('Testten çıkılsın mı? Cevapların kaydedilmez.')) goto({ name: 'home' }); };
    let cur = 1, up = 0, dn = 0;
    const asked = new Set(), log = [];
    const touched = {};
    quiz($('qBox'), {
      total: PL_MAX, feedback: false, idk: true, where: 'seviye testi',
      next: i => {
        if (i >= PL_MAX) return null;
        for (const d of [0, -1, 1, -2, 2]) {
          const L = LEVELS[cur + d]; if (!L) continue;
          const pool = PLACEMENT.filter(p => p.level === L && !asked.has(p.id));
          if (pool.length) { const it = { ...pool[Math.floor(Math.random() * pool.length)], type: 'mc' }; asked.add(it.id); return it; }
        }
        return null;
      },
      onAnswer: (it, ok) => {
        log.push({ level: it.level, topic: it.topic, ok });
        (touched[it.topic] = touched[it.topic] || []).push(ok);
        if (ok) { up++; dn = 0; if (up >= 2 && cur < LEVELS.length - 1) { cur++; up = 0; } }
        else { dn++; up = 0; if (dn >= 2 && cur > 0) { cur--; dn = 0; } }
      },
      onEnd: r => {
        const per = LEVELS.map(L => { const x = log.filter(a => a.level === L); return { L, n: x.length, ok: x.filter(a => a.ok).length }; });
        let k = -1;
        per.forEach((p, i) => { if (p.n >= 3 && p.ok / p.n >= 0.65) k = i; });
        const known = k >= 0 ? LEVELS[k] : null, level = LEVELS[Math.min(k + 1, LEVELS.length - 1)];
        // Test sonucu konu puanlarını tazeler (önceki değeri ezmeden EWMA ile).
        for (const [t, arr] of Object.entries(touched)) for (const ok of arr) upd(t, ok);
        Object.assign(D, { level, known, placedAt: Date.now() });
        save();
        const bars = per.filter(p => p.n).map(p => `<li><span class="lvb">${p.L}</span><span class="prog"><b style="width:${Math.round(p.ok / p.n * 100)}%"></b></span><span class="muted">${p.ok}/${p.n}</span></li>`).join('');
        const w = weak(5);
        summary($('qBox'), r, {
          title: `Çalışma seviyen: ${level}`,
          extra: `<p>${known ? `<b>${known}</b> seviyesindeki soruların çoğunu doğru cevapladın. ${level === known ? 'En üst seviyedesin; ince eksiklerine odaklan.' : `Şimdi <b>${level}</b> yoluna geçebilirsin.`}` : 'Temelden başlamak en doğrusu. A1 yolu seni bekliyor.'}</p>
            <ul class="pbars">${bars}</ul>${w.length ? `<h3>Önce bunlara odaklan</h3><ul class="wchips">${w.map(([id]) => `<li>${esc(TOPICS[id].tr)}</li>`).join('')}</ul>` : ''}`,
          done: () => goto({ name: 'home' }),
        });
      },
    });
  }

  /* ── EKSİK ÇALIŞMASI ── */
  async function practice() {
    const el = root();
    el.innerHTML = `<div class="ltop"><button class="btn ghost" id="lBack">← Dersler</button><h2>Eksiklerini çalış</h2></div><div class="panel" id="qBox"><p class="muted">Hazırlanıyor…</p></div>`;
    $('lBack').onclick = () => goto({ name: 'home' });
    const units = await Promise.all(Object.keys(UNITS).map(load));
    const ids = weak(4).map(([id]) => id);
    const pool = [
      ...units.flatMap(u => u.exercises.map(x => ({ ...x, _u: u.id }))),
      ...PLACEMENT.map(p => ({ ...p, type: 'mc' })),
    ].filter(x => ids.includes(x.topic));
    const items = shuf(pool).sort((a, b) => ids.indexOf(a.topic) - ids.indexOf(b.topic)).slice(0, 12);
    const list = shuf(items);
    if (!list.length) { $('qBox').innerHTML = '<p>Çalışacak soru bulunamadı. Önce seviye testini ya da bir üniteyi bitir.</p>'; return; }
    quiz($('qBox'), {
      total: list.length, where: 'eksik çalışması', next: i => list[i], onAnswer: (it, ok) => { upd(it.topic, ok); save(); },
      onEnd: r => summary($('qBox'), r, { title: 'Çalışma bitti', again: () => practice(), done: () => goto({ name: 'home' }) }),
    });
  }

  /* ── ÜNİTE ── */
  async function unit(id, step) {
    const el = root();
    const u = await load(id);
    const P = D.units[id] || (D.units[id] = {});
    P.steps = P.steps || {}; P.last = step; save();
    const mark = s => { if (!P.steps[s]) { P.steps[s] = true; save(); } };
    el.innerHTML = `<div class="ltop"><button class="btn ghost" id="lBack">← Dersler</button></div>
      <div class="uhead"><span class="lvb">${u.level} · Ünite ${u.n}</span><h1>${esc(u.title)}</h1><p class="muted">Bu ünitenin sonunda: ${esc(u.can)}</p></div>
      <div class="tabs steps" role="tablist">${STEPS.map(([k, t], i) => `<button data-st="${k}" class="${k === step ? 'on' : ''}">${P.steps[k] ? '✓ ' : `${i + 1}. `}${t}</button>`).join('')}</div>
      <div class="panel" id="uBox"></div>`;
    $('lBack').onclick = () => goto({ name: 'home' });
    el.querySelector('.steps').onclick = e => { const b = e.target.closest('[data-st]'); if (b) goto({ name: 'unit', id, step: b.dataset.st }); };
    el.querySelector('.steps .on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    const box = $('uBox');
    const nextStep = () => { const k = STEPS.findIndex(s => s[0] === step); if (STEPS[k + 1]) goto({ name: 'unit', id, step: STEPS[k + 1][0] }); else goto({ name: 'home' }); };
    const nextBtn = label => `<div class="row end"><span class="sp"></span><button class="btn pri" id="uNext">${label || 'Sonraki adım →'}</button></div>`;
    const where = `${u.id} ${step}`;

    if (step === 'words') {
      const owned = ctx.owned('unit:' + u.id);
      box.innerHTML = `<div class="row"><p class="muted" style="margin:0">${u.words.length} kelime · Sesli dinlemek için 🔊</p><span class="sp"></span><button class="btn ${owned ? '' : 'yel'}" id="wAdd">${owned ? 'Kartlarını aç' : 'Kart kutuna ekle'}</button></div>
        <ul class="wl2">${u.words.map(w => `<li><div class="wr">${say(w.de)}<div><b lang="de">${esc(w.de)}</b>${w.pl ? ` <span class="muted" lang="de">· ${esc(w.pl)}</span>` : ''} <span class="pos">${esc(w.pos)}</span><div>${esc(w.tr)}</div>
          ${w.ex ? `<div class="ex"><span lang="de">${esc(w.ex[0])}</span> ${say(w.ex[0], 'Cümleyi dinle')}<br><span class="muted">${esc(w.ex[1])}</span> ${src(w.ex[2])}</div>` : ''}</div></div></li>`).join('')}</ul>
        <div class="row">${report(where, 'kelime listesi')}</div>${nextBtn()}`;
      $('wAdd').onclick = () => {
        const ex = ctx.owned('unit:' + u.id);
        if (ex) return ctx.openSet(ex.id);
        const st = ctx.addSet({ catalogId: 'unit:' + u.id, title: `Almanca ${u.level}·${u.n}: ${u.title}`, from: 'de', to: 'tr', cards: u.words.map(w => [w.pl ? `${w.de} · ${w.pl}` : w.de, w.tr]) });
        tap(true); $('wAdd').textContent = 'Eklendi ✓ Kartlarını aç'; $('wAdd').classList.remove('yel'); $('wAdd').onclick = () => ctx.openSet(st.id);
      };
      mark('words');
    }

    if (step === 'grammar') {
      box.innerHTML = u.grammar.map(g => `<article class="gram"><h3>${esc(g.title)}</h3>${g.text.map(t => `<p>${md(t)}</p>`).join('')}
        ${g.table ? `<div class="tw"><table><thead><tr>${g.table.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${g.table.rows.map(r => `<tr>${r.map((c, i) => `<td ${i < 2 ? 'lang="de"' : ''}>${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
        ${g.examples ? `<ul class="exs">${g.examples.map(([d, t]) => `<li>${say(d)}<span><b lang="de">${esc(d)}</b><br><span class="muted">${esc(t)}</span></span></li>`).join('')}</ul>` : ''}
        ${g.mistake ? `<p class="mis"><b>Sık yapılan hata:</b> ${md(g.mistake)}</p>` : ''}
        <div class="row">${report(where, g.title)}</div></article>`).join('') + nextBtn('Alıştırmalara geç →');
      mark('grammar');
    }

    if (step === 'ex') {
      const list = shuf(u.exercises.map(x => ({ ...x })));
      quiz(box, {
        total: list.length, where, next: i => list[i], onAnswer: (it, ok) => { upd(it.topic, ok); save(); },
        onEnd: r => { mark('ex'); summary(box, r, { title: 'Alıştırmalar bitti', again: () => unit(id, step), done: nextStep }); },
      });
      return;
    }

    if (step === 'read' || step === 'listen') {
      const R = step === 'read' ? u.reading : u.listening;
      let text;
      if (step === 'read') {
        const keys = Object.keys(R.gloss || {}).sort((a, b) => b.length - a.length);
        const gl = s => {
          let h = esc(s);
          for (const k of keys) h = h.replace(new RegExp(`(^|[^\\p{L}])(${esc(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?![\\p{L}])`, 'u'), `$1<mark class="gl" data-tr="${esc(R.gloss[k])}">$2</mark>`);
          return h;
        };
        text = `<div class="rtext" lang="de">${R.text.map(p => `<span>${gl(p)}</span>`).join(' ')}</div><p class="glp muted" id="glp">Altı çizili kelimelere dokun, anlamını gör.</p>`;
      } else {
        text = `<div class="row">${canSpeak ? '<button class="btn yel" id="play">▶ Dinle</button><button class="btn" id="slow">Yavaş</button>' : '<span class="muted">Bu cihazda seslendirme yok; metni okuyabilirsin.</span>'}<span class="sp"></span><button class="btn ghost" id="tx">Metni göster</button></div>
          <div class="rtext dlg" id="trn" lang="de" ${canSpeak ? 'hidden' : ''}>${R.lines.map(([s, t]) => `<p><b>${esc(s)}:</b> ${esc(t)}</p>`).join('')}</div>`;
      }
      box.innerHTML = `<h3>${esc(R.title)}</h3>${text}<div id="rq" class="rq"><button class="btn pri" id="rGo">Soruları cevapla</button></div>`;
      if ($('play')) {
        let playing = false;
        const play = async rate => {
          if (playing) { playing = false; await stop(); return; }
          playing = true; $('play').textContent = '■ Durdur';
          for (const [, t] of R.lines) { if (!playing) break; await speak(t, rate); await new Promise(r => setTimeout(r, 350)); }
          playing = false; if ($('play')) $('play').textContent = '▶ Tekrar dinle';
        };
        $('play').onclick = () => play(0.92); $('slow').onclick = () => play(0.7);
        $('tx').onclick = () => { const t = $('trn'); t.hidden = !t.hidden; $('tx').textContent = t.hidden ? 'Metni göster' : 'Metni gizle'; };
      }
      $('rGo').onclick = () => {
        const list = R.questions.map(q => ({ ...q, topic: step === 'read' ? 'lesen' : 'hoeren' }));
        quiz($('rq'), {
          total: list.length, where, next: i => list[i], onAnswer: (it, ok) => { upd(it.topic, ok); save(); },
          onEnd: r => { mark(step); summary($('rq'), r, { title: step === 'read' ? 'Okuma tamam' : 'Dinleme tamam', again: () => unit(id, step), done: nextStep }); },
        });
      };
      return;
    }

    if (step === 'test') {
      const others = u.words.map(w => w.tr);
      const wq = shuf(u.words).slice(0, 6).map(w => ({ type: 'mc', topic: 'wortschatz', q: `„${w.de}" ne demek?`, a: [w.tr, ...shuf(others.filter(t => t !== w.tr)).slice(0, 3)] }));
      const list = shuf([...shuf(u.exercises).slice(0, 14).map(x => ({ ...x, _opts: null, _pool: null })), ...wq]);
      box.innerHTML = `<div class="tintro"><h3>Ünite testi</h3><p>${list.length} soru. Geçmek için en az <b>%${PASS * 100}</b> gerekli; geçince sonraki ünite açılır.${P.best != null ? ` En iyi sonucun: <b>%${P.best}</b>.` : ''}</p><button class="btn pri" id="tGo">Teste başla</button></div>`;
      $('tGo').onclick = () => quiz(box, {
        total: list.length, where, feedback: true, next: i => list[i], onAnswer: (it, ok) => upd(it.topic, ok),
        onEnd: r => {
          const pct = Math.round(r.right / r.total * 100), ok = pct >= PASS * 100;
          P.best = Math.max(P.best || 0, pct); if (ok) { P.done = true; mark('test'); }
          save();
          const nid = `${u.level.toLowerCase()}-${u.n + 1}`;
          summary(box, r, {
            title: ok ? 'Ünite tamamlandı!' : 'Biraz daha çalışalım', pass: PASS,
            extra: ok ? `<p>${UNITS[nid] ? 'Sonraki ünite açıldı.' : 'Sonraki ünite yakında eklenecek.'}</p>` : `<p>Yanlışlarına bak, ilgili gramer bölümünü tekrar oku ve yeniden dene.</p>`,
            again: () => unit(id, 'test'),
            done: () => goto(ok && UNITS[nid] ? { name: 'unit', id: nid, step: 'words' } : { name: 'home' }),
          });
        },
      });
      return;
    }
    if ($('uNext')) $('uNext').onclick = nextStep;
  }

  return { show, back, isOpen: () => screen.name !== 'home' };
}

const LVNAME = { A1: 'Temel ihtiyaçlar', A2: 'Günlük hayat', B1: 'Bağımsız kullanıcı', B2: 'İleri bağımsız', C1: 'Yetkin kullanıcı' };
const ICON_SPK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
