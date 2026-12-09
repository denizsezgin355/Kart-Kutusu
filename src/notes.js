// Defter: hedefler (her hedefin kendi panosu) ve notlar.
// S.goals = [{id,t,due,done,at,items:[…]}], S.notes = [{id,title,body,at,gid,items:[…]}]
// Pano öğeleri: {id,type,at,…}
//   note {text} · todo {text,done,date} · plan {text,date} · link {kind,ref,title,url} · img {img,cap}
// Görseller IndexedDB'de (imgstore.js); durumda yalnızca kimlikleri tutulur.
import { putImg, delImg, hydrate } from './imgstore.js';

export function initNotes({ $, esc, S, save, uid, toast, gain, refs, openRef }) {
  S.goals = Array.isArray(S.goals) ? S.goals : [];
  S.notes = Array.isArray(S.notes) ? S.notes : [];
  for (const g of S.goals) if (!Array.isArray(g.items)) g.items = [];
  for (const n of S.notes) if (!Array.isArray(n.items)) n.items = [];
  let tab = 'goals', q = '', nf = 'all', open = null, goal = null, form = null, ret = null;
  const el = () => $('vNotes');
  const fmt = ts => new Date(ts).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  const fmtD = d => new Date(d + 'T00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  const days = d => { const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((new Date(d + 'T00:00') - t) / 864e5); };
  const dueTxt = d => {
    if (!d) return '';
    const n = days(d);
    return n < 0 ? `<em class="late">${-n} gün gecikti</em>` : n === 0 ? '<em class="late">Bugün</em>' : n === 1 ? '<em>Yarın</em>' : `<em>${n} gün kaldı</em>`;
  };
  const G = id => S.goals.find(g => g.id === id);
  const KIND = { set: ['🗂️', 'Set'], box: ['📦', 'Kutu'], course: ['🎓', 'Eğitim'], book: ['📚', 'Çözümler'], url: ['🔗', 'Bağlantı'] };
  const I = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const X = '<path d="M6 6l12 12M18 6 6 18"/>';

  function show() {
    if (goal && !G(goal)) goal = null;
    if (goal) { el().innerHTML = board(); bindBoard(); hydrate(el()); return; }
    const head = `<div class="head"><div><h1>Defter</h1><p class="sub">Hedeflerine pano kur, öğrendiklerini not al.</p></div>
      <div class="tabs" role="tablist"><button data-nt="goals" class="${tab === 'goals' ? 'on' : ''}">Hedefler</button><button data-nt="notes" class="${tab === 'notes' ? 'on' : ''}">Notlar</button></div></div>`;
    el().innerHTML = head + (tab === 'goals' ? goals() : open ? editor() : notes());
    el().querySelectorAll('[data-nt]').forEach(b => b.onclick = () => { tab = b.dataset.nt; open = null; form = null; show(); });
    tab === 'goals' ? bindGoals() : open ? bindEditor() : bindNotes();
    hydrate(el());
  }

  /* ───────── HEDEFLER ───────── */
  const IDEAS = ['A1 seviyesini bitir', 'Goethe A2 sınavına hazırlan', 'Bu hafta 50 yeni kelime öğren', 'YDS\'den 70 al', 'Her gün 10 dakika çalış'];
  const stat = g => { const td = g.items.filter(i => i.type === 'todo'); return { td: td.length, ok: td.filter(i => i.done).length, n: g.items.length + S.notes.filter(n => n.gid === g.id).length }; };
  function goals() {
    const act = S.goals.filter(g => !g.done).sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1), fin = S.goals.filter(g => g.done);
    const row = g => { const s = stat(g); return `<li class="gl gpl ${g.done ? 'dn' : ''}"><button class="ck" data-gk="${g.id}" aria-label="${g.done ? 'Geri al' : 'Tamamlandı'}" aria-pressed="${!!g.done}">${g.done ? '✓' : ''}</button>
      <button class="gopen" data-go="${g.id}"><span class="gt">${esc(g.t)}${g.due && !g.done ? ` ${dueTxt(g.due)}` : ''}</span>
      <span class="gsub">${s.td ? `<span class="mini"><b style="width:${s.ok / s.td * 100}%"></b></span>${s.ok}/${s.td} yapılacak · ` : ''}${s.n ? `${s.n} öğe` : 'Pano boş · materyal, plan, görsel ekle'}</span></button>
      <span class="gpano">Pano →</span></li>`; };
    return `<form class="gadd" id="gf"><input class="inp" id="gt" placeholder="Yeni hedef: ör. Bu ay A1'i bitir" maxlength="120" autocomplete="off"><input class="inp" type="date" id="gd" aria-label="Hedef tarihi"><button class="btn pri">Ekle</button></form>
      ${!S.goals.length ? `<div class="empty sm"><p class="muted">Henüz hedef yok. Her hedefin kendi panosu olur: eğitim materyalleri, sınav tarihi, plan, görseller ve notlar. Birkaç fikir:</p><div class="chipsx">${IDEAS.map(t => `<button data-idea="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>` : ''}
      ${act.length ? `<ul class="glist2">${act.map(row).join('')}</ul>` : ''}
      ${fin.length ? `<details class="fin"><summary>Tamamlananlar (${fin.length})</summary><ul class="glist2">${fin.map(row).join('')}</ul></details>` : ''}`;
  }
  function toggleGoal(g) { g.done = !g.done; g.doneAt = g.done ? Date.now() : null; if (g.done) { toast('🎯 Hedef tamamlandı: ' + g.t); gain(5); } save(); }
  function bindGoals() {
    const add = (t, due = '') => { t = t.trim(); if (!t) return; const g = { id: uid(), t, due, done: false, at: Date.now(), items: [] }; S.goals.push(g); save(); goal = g.id; show(); };
    $('gf').onsubmit = e => { e.preventDefault(); add($('gt').value, $('gd').value); };
    el().querySelectorAll('[data-idea]').forEach(b => b.onclick = () => add(b.dataset.idea));
    el().querySelectorAll('[data-gk]').forEach(b => b.onclick = () => { toggleGoal(G(b.dataset.gk)); show(); });
    el().querySelectorAll('[data-go]').forEach(b => b.onclick = () => { goal = b.dataset.go; form = null; show(); window.scrollTo(0, 0); });
  }

  /* ───────── HEDEF PANOSU ───────── */
  const ADD = [['note', '📝', 'Not'], ['todo', '☑️', 'Yapılacak'], ['plan', '📅', 'Plan / tarih'], ['link', '📚', 'Materyal'], ['img', '🖼️', 'Görsel']];
  const SUGG = [['plan', '📅 Sınav tarihini ekle'], ['link', '📚 Eğitim materyali bağla'], ['todo', '☑️ Haftalık görevlerini yaz'], ['img', '🖼️ Görsel ekle (ders notu, tablo)']];
  function board() {
    const g = G(goal), s = stat(g), it = t => g.items.filter(i => i.type === t);
    const plans = it('plan').sort((a, b) => a.date < b.date ? -1 : 1), todos = it('todo'), links = it('link'), nts = it('note'), imgs = it('img');
    const linked = S.notes.filter(n => n.gid === g.id);
    const empty = !g.items.length && !linked.length;
    const sec = (ic, t, n, body, cls = '') => n ? `<section class="pcol ${cls}"><h3><span aria-hidden="true">${ic}</span> ${t} <small>${n}</small></h3>${body}</section>` : '';
    return `<div class="ltop"><button class="btn ghost" id="gBack">← ${ret === 'act' ? 'Aktiviteler' : 'Hedefler'}</button><span class="sp"></span><button class="ib danger" id="gDel" aria-label="Hedefi sil" title="Hedefi sil">${I('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>')}</button></div>
    <section class="ghero ${g.done ? 'dn' : ''}"><button class="ck big" id="gDone" aria-label="${g.done ? 'Geri al' : 'Hedefi tamamla'}" aria-pressed="${!!g.done}">${g.done ? '✓' : ''}</button>
      <div class="gh"><span class="hi">🎯 Hedef panosu</span><input class="gtitle" id="gTitle" value="${esc(g.t)}" maxlength="120" aria-label="Hedefin adı">
      <div class="gmeta"><label>Hedef tarihi <input type="date" class="inp" id="gDue" value="${esc(g.due || '')}"></label>${g.due && !g.done ? dueTxt(g.due) : g.done ? '<em class="okc">Tamamlandı</em>' : ''}</div>
      ${s.td ? `<div class="gprog"><span class="prog"><b style="width:${s.ok / s.td * 100}%"></b></span><span>${s.ok}/${s.td} yapılacak tamam</span></div>` : ''}</div></section>
    <div class="addbar" role="toolbar" aria-label="Panoya ekle">${ADD.map(([k, ic, t]) => `<button data-add="${k}" class="${form === k ? 'on' : ''}"><span aria-hidden="true">${ic}</span>${t}</button>`).join('')}</div>
    <div id="pForm">${form ? formHTML(form, true) : ''}</div>
    ${empty && !form ? `<div class="pempty"><p>Bu hedefin panosu boş. Neyle başlamak istersin?</p><div class="chipsx">${SUGG.map(([k, t]) => `<button data-add="${k}">${t}</button>`).join('')}</div></div>` : ''}
    <div class="pboard">
      ${sec('📅', 'Plan', plans.length, `<ol class="tline">${plans.map(p => `<li class="${days(p.date) < 0 ? 'past' : ''}"><span class="dot"></span><span class="tl"><b>${esc(p.text)}</b><span>${fmtD(p.date)} · ${dueTxt(p.date)}</span></span>${delB(p)}</li>`).join('')}</ol>`)}
      ${sec('☑️', 'Yapılacaklar', todos.length, `<ul class="tdl">${todos.map(t => `<li class="${t.done ? 'dn' : ''}"><button class="ck sm" data-td="${t.id}" aria-pressed="${!!t.done}" aria-label="${t.done ? 'Geri al' : 'Tamamlandı'}">${t.done ? '✓' : ''}</button><span>${esc(t.text)}${t.date ? ` ${dueTxt(t.date)}` : ''}</span>${delB(t)}</li>`).join('')}</ul>`)}
      ${sec('📚', 'Materyaller', links.length, `<div class="mats">${links.map(linkCard).join('')}</div>`)}
      ${sec('📝', 'Notlar', nts.length + linked.length, `<div class="pnotes">${nts.map(n => `<div class="pnote"><p>${esc(n.text)}</p><small>${fmt(n.at)}</small>${delB(n)}</div>`).join('')}${linked.map(n => `<button class="pnote lk" data-note="${n.id}"><b>${esc(n.title || 'Başlıksız not')}</b><p>${esc(n.body.slice(0, 120))}</p><small>Defter notu · ${fmt(n.at)}</small></button>`).join('')}</div>`)}
      ${sec('🖼️', 'Görseller', imgs.length, `<div class="pimgs">${imgs.map(imgCard).join('')}</div>`, 'wide')}
    </div>`;
  }
  const delB = i => `<button class="pdel" data-del="${i.id}" aria-label="Sil" title="Sil">${I(X)}</button>`;
  const linkCard = l => { const [ic, k] = KIND[l.kind] || ['🔗', '']; return `<div class="mat"><button class="mopen" data-ref="${l.id}"><span class="mi" aria-hidden="true">${ic}</span><span><b>${esc(l.title)}</b><small>${k}${l.kind === 'url' ? ' · ' + esc(String(l.url).replace(/^https?:\/\//, '').slice(0, 40)) : ''}</small></span></button>${delB(l)}</div>`; };
  const imgCard = i => `<figure class="pimg"><button data-zoom="${i.id}" aria-label="Görseli büyüt"><img data-img="${esc(i.img)}" alt="${esc(i.cap || 'Görsel')}"></button>${i.cap ? `<figcaption>${esc(i.cap)}</figcaption>` : ''}${delB(i)}</figure>`;

  /* Ekleme formları: hem hedef panosunda hem not ekinde kullanılır */
  function formHTML(type, inGoal) {
    const close = `<button type="button" class="btn ghost" data-fx>Vazgeç</button>`;
    if (type === 'note') return `<form class="pform" data-f="note"><textarea class="inp" name="text" rows="3" required placeholder="Bu hedefle ilgili not: ör. Artikelleri renklerle çalış"></textarea><div class="row">${close}<span class="sp"></span><button class="btn pri">Notu ekle</button></div></form>`;
    if (type === 'todo') return `<form class="pform" data-f="todo"><div class="row"><input class="inp" name="text" required maxlength="140" placeholder="ör. Ünite 5'i bitir" style="flex:1"><input class="inp" type="date" name="date" aria-label="Tarih (isteğe bağlı)"></div><div class="row">${close}<span class="sp"></span><button class="btn pri">Ekle</button></div></form>`;
    if (type === 'plan') return `<form class="pform" data-f="plan"><div class="row"><input class="inp" name="text" required maxlength="140" placeholder="ör. Goethe A1 sınavı, deneme sınavı, kayıt son günü" style="flex:1"><input class="inp" type="date" name="date" required aria-label="Tarih"></div><div class="row">${close}<span class="sp"></span><button class="btn pri">Plana ekle</button></div></form>`;
    if (type === 'img') return `<form class="pform" data-f="img"><label class="drop"><input type="file" name="file" accept="image/*" multiple hidden><span>🖼️ Görsel seç ya da fotoğraf çek</span><small>Ders notu, tablo, ekran görüntüsü… Görseller bu cihazda saklanır.</small></label><input class="inp" name="cap" maxlength="80" placeholder="Açıklama (isteğe bağlı)"><div class="row">${close}<span class="sp"></span><button class="btn pri">Görseli ekle</button></div></form>`;
    if (type === 'link') {
      const r = refs();
      return `<form class="pform" data-f="link"><input class="inp" name="q" type="search" placeholder="Setlerinde, kutularında, eğitimlerde ve kütüphanede ara" autocomplete="off">
        <div class="rpick" id="rpick">${refList(r, '')}</div>
        <details class="urlf"><summary>🔗 Bağlantı ekle (web sitesi, video, PDF)</summary><div class="row"><input class="inp" name="ut" maxlength="80" placeholder="Başlık" style="flex:1"><input class="inp" name="url" type="url" placeholder="https://…" style="flex:2"><button type="button" class="btn" data-url>Ekle</button></div></details>
        <div class="row">${close}</div></form>`;
    }
    return '';
  }
  const refList = (r, f) => { const ff = f.trim().toLocaleLowerCase('tr'); const l = r.filter(x => !ff || (x.title + ' ' + x.sub).toLocaleLowerCase('tr').includes(ff)).slice(0, 40); return l.length ? l.map(x => `<button type="button" data-pk="${esc(x.kind)}|${esc(x.id)}"><span aria-hidden="true">${KIND[x.kind][0]}</span><span><b>${esc(x.title)}</b><small>${KIND[x.kind][1]}${x.sub ? ' · ' + esc(x.sub) : ''}</small></span><em>+</em></button>`).join('') : '<p class="muted">Sonuç yok.</p>'; };
  function bindForm(root, holder, done) {
    const f = root.querySelector('.pform'); if (!f) return;
    const push = it => { holder.items.push({ id: uid(), at: Date.now(), ...it }); save(); };
    f.querySelector('[data-fx]')?.addEventListener('click', () => { form = null; done(); });
    const type = f.dataset.f;
    f.querySelector('textarea,input:not([type=file]):not([type=search])')?.focus();
    if (type === 'link') {
      const r = refs(), qi = f.querySelector('[name=q]');
      qi.focus();
      const bindPk = () => f.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { const [kind, id] = b.dataset.pk.split('|'); const x = r.find(z => z.kind === kind && z.id === id); if (!x) return; push({ type: 'link', kind, ref: id, title: x.title }); toast('📚 Materyal eklendi: ' + x.title); form = null; done(); });
      qi.oninput = () => { f.querySelector('#rpick').innerHTML = refList(r, qi.value); bindPk(); };
      bindPk();
      f.querySelector('[data-url]').onclick = () => { let u = f.url.value.trim(); if (!u) return; if (!/^https?:\/\//i.test(u)) u = 'https://' + u; try { new URL(u); } catch { toast('Geçerli bir bağlantı yaz'); return; } push({ type: 'link', kind: 'url', url: u, title: f.ut.value.trim() || u.replace(/^https?:\/\//, '').slice(0, 60) }); form = null; done(); };
      f.onsubmit = e => e.preventDefault();
      return;
    }
    if (type === 'img') {
      const fi = f.querySelector('[type=file]'), lab = f.querySelector('.drop span');
      fi.onchange = () => { lab.textContent = fi.files.length ? `🖼️ ${fi.files.length} görsel seçildi` : '🖼️ Görsel seç ya da fotoğraf çek'; };
      f.onsubmit = async e => {
        e.preventDefault(); if (!fi.files.length) { fi.click(); return; }
        const btn = f.querySelector('.btn.pri'); btn.disabled = true; btn.textContent = 'Ekleniyor…';
        try { for (const file of [...fi.files].slice(0, 10)) push({ type: 'img', img: await putImg(file), cap: f.cap.value.trim() }); toast('🖼️ Görsel eklendi'); }
        catch { toast('Görsel eklenemedi'); }
        form = null; done();
      };
      return;
    }
    f.onsubmit = e => {
      e.preventDefault(); const t = f.text.value.trim(); if (!t) return;
      push({ type, text: t, ...(f.date ? { date: f.date.value } : {}), ...(type === 'todo' ? { done: false } : {}) });
      form = type === 'todo' ? 'todo' : null; done();
    };
  }
  function bindItems(root, holder, re) {
    root.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { const i = holder.items.find(x => x.id === b.dataset.del); if (!i) return; if (i.type === 'img') delImg(i.img); holder.items = holder.items.filter(x => x !== i); save(); re(); });
    root.querySelectorAll('[data-ref]').forEach(b => b.onclick = () => { const i = holder.items.find(x => x.id === b.dataset.ref); if (!i) return; if (i.kind === 'url') window.open(i.url, '_blank', 'noopener'); else if (!openRef(i.kind, i.ref)) toast('Bu içerik artık yok'); });
    root.querySelectorAll('[data-zoom]').forEach(b => b.onclick = () => zoom(b.querySelector('img')?.src, holder.items.find(x => x.id === b.dataset.zoom)?.cap));
  }
  function bindBoard() {
    const g = G(goal), re = () => show();
    $('gBack').onclick = () => { const r = ret; goal = null; form = null; ret = null; if (r === 'act') openRef('act'); else show(); };
    $('gDel').onclick = () => { if (!confirm(`“${g.t}” hedefi ve panosu silinsin mi? Bağlı notlar silinmez.`)) return; for (const i of g.items) if (i.type === 'img') delImg(i.img); S.notes.forEach(n => { if (n.gid === g.id) delete n.gid; }); S.goals = S.goals.filter(x => x !== g); goal = null; save(); show(); };
    $('gDone').onclick = () => { toggleGoal(g); show(); };
    $('gTitle').onchange = e => { const t = e.target.value.trim(); if (t) { g.t = t; save(); } };
    $('gDue').onchange = e => { g.due = e.target.value; save(); show(); };
    el().querySelectorAll('[data-add]').forEach(b => b.onclick = () => { form = form === b.dataset.add ? null : b.dataset.add; show(); if (form) $('pForm').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    el().querySelectorAll('[data-td]').forEach(b => b.onclick = () => { const t = g.items.find(x => x.id === b.dataset.td); t.done = !t.done; if (t.done) gain(1); save(); show(); });
    el().querySelectorAll('[data-note]').forEach(b => b.onclick = () => { tab = 'notes'; open = b.dataset.note; ret = 'goal:' + g.id; goal = null; show(); });
    bindForm(el(), g, re); bindItems(el(), g, re);
  }
  let lb = null;
  function zoom(src, cap) {
    if (!src) return;
    if (!lb) { lb = document.createElement('dialog'); lb.className = 'lbox'; lb.addEventListener('click', () => lb.close()); document.body.append(lb); }
    lb.innerHTML = `<img src="${src}" alt="${esc(cap || 'Görsel')}">${cap ? `<p>${esc(cap)}</p>` : ''}<button class="btn" aria-label="Kapat">Kapat</button>`;
    lb.showModal();
  }

  /* ───────── NOTLAR ───────── */
  function notes() {
    const f = q.trim().toLocaleLowerCase('tr');
    const list = [...S.notes].sort((a, b) => b.at - a.at).filter(n => (nf === 'all' || (nf === 'none' ? !n.gid : n.gid === nf)) && (!f || (n.title + ' ' + n.body).toLocaleLowerCase('tr').includes(f)));
    const gs = S.goals.filter(g => S.notes.some(n => n.gid === g.id));
    return `<div class="row nbar"><input class="inp" id="nq" type="search" placeholder="Notlarda ara" value="${esc(q)}" style="flex:1"><button class="btn pri" id="nnew">+ Yeni not</button></div>
      ${gs.length ? `<div class="chips nchips"><button data-nf="all" class="${nf === 'all' ? 'on' : ''}">Tümü</button>${gs.map(g => `<button data-nf="${g.id}" class="${nf === g.id ? 'on' : ''}">🎯 ${esc(g.t)}</button>`).join('')}<button data-nf="none" class="${nf === 'none' ? 'on' : ''}">Hedefsiz</button></div>` : ''}
      ${list.length ? `<div class="ngrid2">${list.map(n => { const g = n.gid && G(n.gid), im = n.items.filter(i => i.type === 'img').length, ln = n.items.filter(i => i.type === 'link').length;
        return `<button class="nc2" data-no="${n.id}"><b>${esc(n.title || 'Başlıksız not')}</b><span class="nb">${esc(n.body.replace(/\s+/g, ' ').slice(0, 140)) || '<i>Boş not</i>'}</span>
        <span class="nf"><small>${fmt(n.at)}</small>${g ? `<span class="ntag">🎯 ${esc(g.t)}</span>` : ''}${im ? `<span title="${im} görsel">🖼️${im}</span>` : ''}${ln ? `<span title="${ln} materyal">📚${ln}</span>` : ''}</span></button>`; }).join('')}</div>`
        : `<div class="empty sm"><p class="muted">${S.notes.length ? 'Bu filtreye uyan not yok.' : 'Kelime listeleri, gramer kuralları, kurs notları… Hepsini burada sakla; bir hedefe bağlayıp görsel ve materyal ekleyebilirsin.'}</p></div>`}`;
  }
  function bindNotes() {
    $('nq').oninput = e => { q = e.target.value; const pos = e.target.selectionStart; show(); const i = $('nq'); i.focus(); i.setSelectionRange(pos, pos); };
    $('nnew').onclick = () => { const n = { id: uid(), title: '', body: '', at: Date.now(), items: [], ...(nf !== 'all' && nf !== 'none' ? { gid: nf } : {}) }; S.notes.push(n); open = n.id; save(); show(); $('ntitle').focus(); };
    el().querySelectorAll('[data-no]').forEach(b => b.onclick = () => { open = b.dataset.no; form = null; show(); });
    el().querySelectorAll('[data-nf]').forEach(b => b.onclick = () => { nf = b.dataset.nf; show(); });
  }
  function editor() {
    const n = S.notes.find(x => x.id === open);
    if (!n) { open = null; return notes(); }
    const links = n.items.filter(i => i.type === 'link'), imgs = n.items.filter(i => i.type === 'img');
    return `<div class="ned"><div class="row"><button class="btn" id="nback">← ${ret && ret.startsWith('goal:') ? 'Hedef panosu' : 'Notlar'}</button><span class="sp"></span><span class="muted" id="nsaved">Kaydedildi</span><button class="btn ghost" id="ndel">Sil</button></div>
      <input class="ntitle" id="ntitle" placeholder="Başlık" value="${esc(n.title)}" maxlength="120">
      <label class="ngoal"><span>🎯 Hedef</span><select id="ngoal"><option value="">Bir hedefe bağlı değil</option>${S.goals.map(g => `<option value="${g.id}" ${n.gid === g.id ? 'selected' : ''}>${esc(g.t)}</option>`).join('')}</select></label>
      <textarea class="nbody" id="nbody" placeholder="Notunu yaz…">${esc(n.body)}</textarea>
      <div class="natt"><div class="row"><b>Ekler</b><span class="sp"></span><button class="btn soft sm ${form === 'link' ? 'on' : ''}" data-add="link">📚 Materyal</button><button class="btn soft sm ${form === 'img' ? 'on' : ''}" data-add="img">🖼️ Görsel</button></div>
      <div id="pForm">${form ? formHTML(form) : ''}</div>
      ${links.length ? `<div class="mats">${links.map(linkCard).join('')}</div>` : ''}${imgs.length ? `<div class="pimgs">${imgs.map(imgCard).join('')}</div>` : ''}
      ${!links.length && !imgs.length && !form ? '<p class="muted" style="margin:0">Bu nota set, eğitim, kütüphane kitabı, bağlantı ya da görsel ekleyebilirsin.</p>' : ''}</div></div>`;
  }
  function bindEditor() {
    const n = S.notes.find(x => x.id === open); let t;
    const put = () => { n.title = $('ntitle').value; n.body = $('nbody').value; n.at = Date.now(); $('nsaved').textContent = 'Kaydediliyor…'; clearTimeout(t); t = setTimeout(() => { save(); $('nsaved') && ($('nsaved').textContent = 'Kaydedildi'); }, 400); };
    $('ntitle').oninput = put; $('nbody').oninput = put;
    $('ngoal').onchange = e => { if (e.target.value) n.gid = e.target.value; else delete n.gid; save(); $('nsaved').textContent = 'Kaydedildi'; };
    const back = () => { if (!n.title.trim() && !n.body.trim() && !n.items.length) S.notes = S.notes.filter(x => x.id !== n.id); save(); open = null; form = null; if (ret && ret.startsWith('goal:')) { goal = ret.slice(5); ret = null; tab = 'goals'; } show(); };
    $('nback').onclick = back;
    $('ndel').onclick = () => { if (!confirm('Bu not silinsin mi?')) return; for (const i of n.items) if (i.type === 'img') delImg(i.img); S.notes = S.notes.filter(x => x.id !== n.id); save(); open = null; form = null; show(); };
    const re = () => { clearTimeout(t); n.title = $('ntitle').value; n.body = $('nbody').value; save(); show(); };
    el().querySelectorAll('[data-add]').forEach(b => b.onclick = () => { form = form === b.dataset.add ? null : b.dataset.add; re(); });
    bindForm(el(), n, re); bindItems(el(), n, re);
  }

  return {
    show,
    back: () => { if (open) { $('nback')?.click(); return true; } if (goal) { $('gBack')?.click(); return true; } return false; },
    reset() { if (open) $('nback')?.click(); open = null; form = null; goal = null; ret = null; },
    openGoal(id, from) { tab = 'goals'; open = null; form = null; goal = id; ret = from || null; },
  };
}
