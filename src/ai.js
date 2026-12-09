// Kutu Asistan: uygulamanın içindeki yapay zekâ. Sohbet paneli + araçlar.
// Model sunucuda (Supabase Edge Function "ask") çalışır; istediği araçlar (set oluştur, test başlat…)
// burada, kullanıcının cihazında yürütülür ve sonuçları modele geri gönderilir.
const KEY = 'kk.ai.v1';
const SPARK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>';
const SUGG = [
  'Almanca mutfak eşyaları için 20 kartlık bir set yap',
  'Bugün neyi tekrar etmeliyim?',
  'Setlerimden 15 soruluk bir test hazırla',
  'der, die, das ne zaman kullanılır? Kısaca anlat',
  'YDS için akademik fiillerden bir set oluştur',
  'Bu haftaki çalışma planımı Defter\'e yaz',
];

export function initAI(x) {
  const { $, esc, S, save, uid, toast, tap, go, libTab, openSet, startReview, P, L, C, CATALOG, mastery, due, streak, fold, refreshView, needLogin, setExQ, inBox } = x;
  let hist = [], view = [], busy = false, left = null;
  try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && Array.isArray(o.hist) && Array.isArray(o.view)) ({ hist, view } = o); } catch { /* bozuk kayıt */ }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ hist: hist.slice(-60), view: view.slice(-80) })); } catch { /* yer yok */ } };

  /* ---------- PANEL ---------- */
  const el = document.createElement('aside');
  el.className = 'aip'; el.id = 'aiPanel'; el.hidden = true; el.setAttribute('aria-label', 'Kutu Asistan');
  el.innerHTML = `<header class="aih"><span class="aiico">${SPARK}</span><div><b>Kutu Asistan</b><small id="aiSub">Sor, anlat, set ve test hazırlat</small></div><span class="sp"></span>
    <button class="ib" id="aiNew" title="Yeni sohbet" aria-label="Yeni sohbet"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button>
    <button class="ib" id="aiX" aria-label="Kapat"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>
    <div class="aibody" id="aiBody" aria-live="polite"></div>
    <form class="aif" id="aiF"><textarea id="aiQ" rows="1" maxlength="4000" placeholder="Bir şey sor ya da yaptır…" aria-label="Asistana mesaj"></textarea><button class="aisend" id="aiGo" aria-label="Gönder"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
    <p class="aidis">Asistan hata yapabilir; önemli bilgileri kontrol et.</p>`;
  document.body.appendChild(el);
  const body = $('aiBody'), q = $('aiQ');
  const narrow = () => matchMedia('(max-width: 760px)').matches;

  function open(text) {
    el.hidden = false; document.body.classList.add('aiOpen');
    draw();
    if (text) { q.value = text; send(); } else setTimeout(() => q.focus(), 60);
  }
  function close() { el.hidden = true; document.body.classList.remove('aiOpen'); }
  $('aiX').onclick = close;
  $('aiNew').onclick = () => { if (busy) return; hist = []; view = []; persist(); draw(); q.focus(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden && el.contains(document.activeElement)) close(); });
  q.addEventListener('input', () => { q.style.height = 'auto'; q.style.height = Math.min(q.scrollHeight, 160) + 'px'; });
  q.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  $('aiF').onsubmit = e => { e.preventDefault(); send(); };

  // Basit ve güvenli biçimlendirme: önce kaçış, sonra **kalın**, *eğik*, `kod`, listeler
  function md(t) {
    const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>');
    const out = []; let list = null;
    for (const line of String(t).replace(/\r/g, '').split('\n')) {
      const ul = line.match(/^\s*[-•*]\s+(.*)/), ol = line.match(/^\s*(\d+)[.)]\s+(.*)/);
      if (ul || ol) { const tag = ul ? 'ul' : 'ol'; if (!list || list.tag !== tag) { if (list) out.push(`</${list.tag}>`); list = { tag }; out.push(`<${tag}>`); } out.push(`<li>${inline(ul ? ul[1] : ol[2])}</li>`); continue; }
      if (list) { out.push(`</${list.tag}>`); list = null; }
      const h = line.match(/^#{1,4}\s+(.*)/);
      out.push(h ? `<p><b>${inline(h[1])}</b></p>` : line.trim() ? `<p>${inline(line)}</p>` : '');
    }
    if (list) out.push(`</${list.tag}>`);
    return out.join('');
  }

  function draw() {
    const u = C.enabled && C.user();
    $('aiSub').textContent = left != null ? `Bugün ${left} mesaj hakkın kaldı` : 'Sor, anlat, set ve test hazırlat';
    let h = '';
    if (!view.length) {
      h += `<div class="aiwel"><span class="aibig">${SPARK}</span><h3>Merhaba${u && u.username ? ', ' + esc(u.username) : ''}! Ne öğrenmek istersin?</h3>
        <p>Sorularını yanıtlarım, konuları anlatırım; istersen senin için set, kutu ve test hazırlar, Defter'ine not yazarım.</p>
        <div class="aichips">${SUGG.map(s => `<button data-aisug="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>`;
    }
    for (const m of view) {
      if (m.role === 'user') h += `<div class="aim me">${esc(m.text).replace(/\n/g, '<br>')}</div>`;
      else if (m.role === 'ai') h += `<div class="aim ai">${md(m.text)}</div>`;
      else if (m.role === 'act') h += `<div class="aiact"><span aria-hidden="true">${m.ico || '✅'}</span><span>${esc(m.text)}</span>${m.btn ? `<button class="btn soft" data-aido='${esc(JSON.stringify(m.btn))}'>${esc(m.btn.label)}</button>` : ''}</div>`;
      else if (m.role === 'err') h += `<div class="aierr"><span>${esc(m.text)}</span>${m.login ? '<button class="btn pri" data-ailogin>Giriş yap</button>' : m.retry ? '<button class="btn soft" data-airetry>Tekrar dene</button>' : ''}</div>`;
    }
    if (busy) h += '<div class="aim ai aidots" aria-label="Asistan yazıyor"><i></i><i></i><i></i></div>';
    if (!C.aiOn()) h += `<div class="aierr soft"><span>🛠️ Kutu Asistan hazırlanıyor ve şu an kapalı. Çok yakında burada olacak!</span></div>`;
    else if (C.enabled && !u && !view.some(m => m.login)) h += `<div class="aierr soft"><span>Asistanı kullanmak için ücretsiz bir hesapla giriş yapman gerekiyor.</span><button class="btn pri" data-ailogin>Giriş yap</button></div>`;
    body.innerHTML = h;
    body.scrollTop = body.scrollHeight;
    const off = !C.aiOn();
    $('aiGo').disabled = busy || off; q.disabled = busy || off; q.placeholder = off ? 'Kutu Asistan yakında açılıyor…' : 'Bir şey sor ya da yaptır…';
    body.querySelectorAll('[data-aisug]').forEach(b => { b.disabled = off; });
  }
  body.addEventListener('click', e => {
    const s = e.target.closest('[data-aisug]'); if (s) { q.value = s.dataset.aisug; send(); return; }
    if (e.target.closest('[data-ailogin]')) { close(); needLogin(); return; }
    if (e.target.closest('[data-airetry]')) { const lastU = [...view].reverse().find(m => m.role === 'user'); view = view.filter(m => m.role !== 'err'); if (lastU) { view.splice(view.lastIndexOf(lastU), 1); q.value = lastU.text; send(); } return; }
    const d = e.target.closest('[data-aido]'); if (d) { try { act(JSON.parse(d.dataset.aido)); } catch { /* yoksay */ } }
  });
  // Eylem kartlarındaki düğmeler
  function act(b) {
    if (narrow()) close();
    if (b.set) openSet(b.set, b.mode || 'cards');
    else if (b.box) { x.openBox(b.box); }
    else if (b.page) page(b.page);
    else if (b.explore != null) { setExQ(b.explore); go('explore'); }
  }

  /* ---------- SOHBET DÖNGÜSÜ ---------- */
  async function send() {
    const text = q.value.trim(); if (!text || busy) return;
    if (!C.aiOn()) return;
    if (C.enabled && !C.user()) { view.push({ role: 'user', text }, { role: 'err', text: 'Asistanı kullanmak için giriş yapmalısın.', login: true }); q.value = ''; draw(); return; }
    q.value = ''; q.style.height = 'auto';
    const mark = hist.length;
    hist.push({ role: 'user', content: text }); view.push({ role: 'user', text });
    busy = true; draw();
    try {
      for (let step = 0; step < 10; step++) {
        const r = await C.askAI(hist);
        if (r.left != null) left = r.left;
        hist.push({ role: 'assistant', content: r.content });
        const said = r.content.filter(b => b.type === 'text').map(b => b.text).join('\n\n').trim();
        if (said) { view.push({ role: 'ai', text: said }); draw(); }
        if (r.stop_reason === 'refusal') { view.push({ role: 'ai', text: 'Bu isteğe yardımcı olamıyorum. Başka bir şey sormak ister misin?' }); break; }
        if (r.stop_reason !== 'tool_use') { if (r.stop_reason === 'max_tokens') view.push({ role: 'ai', text: '(Cevap çok uzadığı için kesildi. Daha kısa bir şey iste ya da “devam et” yaz.)' }); break; }
        const results = [];
        for (const u of r.content.filter(b => b.type === 'tool_use')) {
          try { results.push({ type: 'tool_result', tool_use_id: u.id, content: JSON.stringify(await run(u.name, u.input || {})) }); }
          catch (err) { results.push({ type: 'tool_result', tool_use_id: u.id, content: String(err.message || err), is_error: true }); }
        }
        hist.push({ role: 'user', content: results });
        draw();
      }
    } catch (e) {
      hist.length = mark; // başarısız turu geri al; aynı mesaj tekrar gönderilebilsin
      view.push({ role: 'err', text: e.message || 'Asistana ulaşılamadı.', login: e.code === 'login', retry: !['login', 'limit', 'setup', 'off', 'quota'].includes(e.code) });
      if (e.code === 'bad') { hist = []; }
    }
    busy = false; persist(); draw();
  }

  /* ---------- ARAÇLAR ---------- */
  const setById = id => { const st = S.sets.find(s => s.id === id); if (!st) throw new Error(`"${id}" kimlikli set bulunamadı. get_library ile güncel listeye bak.`); return st; };
  const boxById = id => { const b = S.boxes.find(z => z.id === id); if (!b) throw new Error(`"${id}" kimlikli kutu bulunamadı.`); return b; };
  const clean = cards => {
    if (!Array.isArray(cards)) throw new Error('cards bir dizi olmalı.');
    const seen = new Set(), out = [];
    for (const c of cards.slice(0, 200)) {
      const t = String(c && c.term || '').trim().slice(0, 300), d = String(c && c.definition || '').trim().slice(0, 600);
      if (!t || !d || seen.has(fold(t))) continue; seen.add(fold(t)); out.push({ id: uid(), t, d, box: 1 });
    }
    if (!out.length) throw new Error('Geçerli kart yok: her kartın term ve definition alanı dolu olmalı.');
    return out;
  };
  const LANG = new Set(['tr', 'en', 'de', 'fr', 'es', 'it', 'pt', 'ru', 'ar', 'ja', 'ko', 'zh-CN', 'nl', 'pl', 'el', 'fa']);
  const lang = (v, d) => { v = String(v || '').trim(); if (v === 'zh') v = 'zh-CN'; return LANG.has(v) ? v : d; };
  const after = () => { save(); refreshView(); };

  function page(p) {
    const lt = { boxes: 'boxes', sets: 'sets', tests: 'tests', library: 'kit', solutions: 'sol', activity: 'act', classes: 'class' }[p];
    if (lt) { P.closeSol(); libTab(lt); return; }
    if (p === 'german_course') return L.open({ name: 'home', tab: 'path' });
    if (p === 'german_grammar') return L.open({ name: 'home', tab: 'grammar' });
    if (p === 'german_stories') return L.open({ name: 'home', tab: 'stories' });
    if (['home', 'explore', 'notes', 'profile'].includes(p)) return go(p);
    throw new Error('Bilinmeyen sayfa: ' + p);
  }
  const nav = fn => { if (narrow()) close(); fn(); };

  async function run(name, a) {
    switch (name) {
      case 'get_library': {
        const de = S.de || {};
        return {
          boxes: S.boxes.map(b => ({ id: b.id, title: b.title, set_ids: inBox(b.id).map(s => s.id) })),
          sets: S.sets.slice(0, 200).map(s => ({ id: s.id, title: s.title || 'Adsız set', box_id: s.kid || null, cards: s.cards.length, due_today: due(s), mastery_percent: mastery(s), langs: [s.from, s.to].filter(Boolean) })),
          german_course: { level: de.level || null, completed_units: Object.values(de.units || {}).filter(u => u.done).length, total_units: 80 },
          streak_days: streak(S), today_due_cards: S.sets.reduce((n, s) => n + due(s), 0),
          today: new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
        };
      }
      case 'get_set': {
        const st = setById(a.set_id);
        return { id: st.id, title: st.title, box_id: st.kid || null, total: st.cards.length, cards: st.cards.slice(0, 300).map(c => ({ term: c.t, definition: c.d, leitner_box: c.box })) };
      }
      case 'create_set': {
        const cards = clean(a.cards), title = String(a.title || 'Yeni set').trim().slice(0, 120) || 'Yeni set';
        const kid = a.box_id && S.boxes.some(b => b.id === a.box_id) ? a.box_id : undefined;
        const st = { id: uid(), title, from: lang(a.term_lang, 'en'), to: lang(a.definition_lang, 'tr'), best: null, at: Date.now(), cards, ...(kid ? { kid } : {}) };
        S.sets.push(st); after(); tap(true);
        view.push({ role: 'act', text: `“${title}” seti oluşturuldu · ${cards.length} kart`, btn: { label: 'Aç', set: st.id } });
        return { ok: true, set_id: st.id, cards: cards.length };
      }
      case 'add_cards': {
        const st = setById(a.set_id), have = new Set(st.cards.map(c => fold(c.t)));
        const add = clean(a.cards).filter(c => !have.has(fold(c.t)));
        st.cards.push(...add); st.at = Date.now(); after();
        view.push({ role: 'act', text: `“${st.title}” setine ${add.length} kart eklendi`, btn: { label: 'Aç', set: st.id } });
        return { ok: true, added: add.length, skipped_duplicates: (a.cards || []).length - add.length, total: st.cards.length };
      }
      case 'create_box': {
        const title = String(a.title || '').trim().slice(0, 60); if (!title) throw new Error('Kutu adı boş olamaz.');
        const b = { id: uid(), title, at: Date.now() }; S.boxes.push(b); after();
        view.push({ role: 'act', ico: '📦', text: `“${title}” kutusu oluşturuldu`, btn: { label: 'Aç', box: b.id } });
        return { ok: true, box_id: b.id };
      }
      case 'move_set': {
        const st = setById(a.set_id);
        if (a.box_id) { const b = boxById(a.box_id); st.kid = b.id; view.push({ role: 'act', ico: '📦', text: `“${st.title}” → ${b.title}` }); }
        else { delete st.kid; view.push({ role: 'act', ico: '📦', text: `“${st.title}” kutudan çıkarıldı` }); }
        after(); return { ok: true };
      }
      case 'start_test': {
        const n = Math.max(4, Math.min(50, Math.round(+a.questions || 10))), src = String(a.source || 'all');
        let sets, title;
        if (src === 'all') { sets = S.sets; title = 'Tüm setlerim'; }
        else if (S.boxes.some(b => b.id === src)) { sets = inBox(src); title = boxById(src).title; }
        else { const st = setById(src); sets = [st]; title = st.title; }
        let ok = false; nav(() => { ok = P.startFrom(title, sets, n); if (ok) libTab('tests'); });
        if (!ok) throw new Error('Test başlatılamadı: kaynakta en az 4 dolu kart olmalı.');
        view.push({ role: 'act', ico: '📝', text: `“${title}” için ${n} soruluk test başladı` });
        return { ok: true, questions: n };
      }
      case 'study_set': {
        const st = setById(a.set_id), mode = ['cards', 'learn', 'match', 'test'].includes(a.mode) ? a.mode : 'cards';
        nav(() => openSet(st.id, mode));
        view.push({ role: 'act', ico: '📖', text: `“${st.title}” açıldı`, btn: { label: 'Tekrar aç', set: st.id, mode } });
        return { ok: true };
      }
      case 'review_due': {
        const n = S.sets.reduce((k, s) => k + due(s), 0);
        if (!n) return { ok: false, message: 'Şu an tekrar zamanı gelen kart yok.' };
        nav(() => startReview(S.sets, 'Bugünkü tekrarlar'));
        view.push({ role: 'act', ico: '🔁', text: `Tekrar oturumu başladı · ${Math.min(n, 40)} kart` });
        return { ok: true, cards: Math.min(n, 40) };
      }
      case 'open_page': nav(() => page(a.page)); return { ok: true };
      case 'search_sets': {
        const qq = fold(String(a.query || '')), words = qq.split(/\s+/).filter(Boolean);
        const hit = s => words.every(w => fold(s).includes(w));
        const ready = CATALOG.filter(c => hit(`${c.title} ${c.desc || ''} ${c.level || ''}`)).slice(0, 8).map(c => ({ title: c.title, cards: c.cards.length, level: c.level || null, source: 'hazır set' }));
        let comm = [];
        if (C.enabled) { try { comm = (await C.search(String(a.query || ''), 8)).map(s => ({ title: s.title, cards: s.card_count ?? null, source: 'topluluk', by: s.author_name || null })); } catch { /* çevrimdışı */ } }
        view.push({ role: 'act', ico: '🔎', text: `“${a.query}” için ${ready.length + comm.length} set bulundu`, btn: { label: 'Keşfet\'te gör', explore: String(a.query || '') } });
        return { results: [...ready, ...comm], note: 'Kullanıcı bunları Keşfet sayfasından kitaplığına ekleyebilir.' };
      }
      case 'add_note': {
        const title = String(a.title || 'Asistan notu').slice(0, 120), text = String(a.body || '').slice(0, 8000);
        S.notes = Array.isArray(S.notes) ? S.notes : [];
        S.notes.push({ id: uid(), title, body: text, at: Date.now(), items: [] }); save();
        view.push({ role: 'act', ico: '📝', text: `Defter'e “${title}” notu eklendi`, btn: { label: 'Defter\'i aç', page: 'notes' } });
        return { ok: true };
      }
      default: throw new Error('Bilinmeyen araç: ' + name);
    }
  }

  /* ---------- GİRİŞ NOKTALARI: arama kutuları ---------- */
  function attach(input, form) {
    if (!input) return;
    const box = document.createElement('div'); box.className = 'aisugg'; box.hidden = true;
    box.innerHTML = `<button type="button">${SPARK}<span>Kutu Asistan'a sor: <b></b></span></button>`;
    (form || input.parentElement).appendChild(box);
    const upd = () => { const v = input.value.trim(); box.hidden = !v || document.activeElement !== input; box.querySelector('b').textContent = v.length > 60 ? v.slice(0, 60) + '…' : v; };
    input.addEventListener('input', upd); input.addEventListener('focus', upd);
    input.addEventListener('blur', () => setTimeout(() => { box.hidden = true; }, 150));
    box.querySelector('button').addEventListener('mousedown', e => e.preventDefault());
    box.querySelector('button').onclick = () => { const v = input.value.trim(); input.value = ''; box.hidden = true; input.blur(); open(v); };
  }

  return { open, close, attach, toggle: () => (el.hidden ? open() : close()), icon: SPARK };
}
