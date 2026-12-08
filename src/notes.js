// Defter: hedefler (yapılacaklar) ve notlar. S.goals = [{id,t,due,done,at}], S.notes = [{id,title,body,at}]
export function initNotes({ $, esc, S, save, uid, toast, gain }) {
  S.goals = Array.isArray(S.goals) ? S.goals : [];
  S.notes = Array.isArray(S.notes) ? S.notes : [];
  let tab = 'goals', q = '', open = null;
  const el = () => $('vNotes');
  const fmt = ts => new Date(ts).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  const dueTxt = d => {
    if (!d) return '';
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const n = Math.round((new Date(d + 'T00:00') - t) / 864e5);
    return n < 0 ? `<em class="late">${-n} gün gecikti</em>` : n === 0 ? '<em class="late">Bugün</em>' : n === 1 ? '<em>Yarın</em>' : `<em>${n} gün kaldı</em>`;
  };

  function show() {
    const head = `<div class="head"><div><h1>Defter</h1><p class="sub">Hedeflerini koy, öğrendiklerini not al.</p></div>
      <div class="tabs" role="tablist"><button data-nt="goals" class="${tab === 'goals' ? 'on' : ''}">Hedefler</button><button data-nt="notes" class="${tab === 'notes' ? 'on' : ''}">Notlar</button></div></div>`;
    el().innerHTML = head + (tab === 'goals' ? goals() : open ? editor() : notes());
    el().querySelectorAll('[data-nt]').forEach(b => b.onclick = () => { tab = b.dataset.nt; open = null; show(); });
    tab === 'goals' ? bindGoals() : open ? bindEditor() : bindNotes();
  }

  /* HEDEFLER */
  const IDEAS = ['Her gün 10 dakika çalış', 'A1 seviyesini bitir', 'Bu hafta 50 yeni kelime öğren', 'Goethe A2 sınavına hazırlan', 'Bir Almanca dizi izle'];
  function goals() {
    const act = S.goals.filter(g => !g.done).sort((a, b) => (a.due || '9') < (b.due || '9') ? -1 : 1), fin = S.goals.filter(g => g.done);
    const row = g => `<li class="gl ${g.done ? 'dn' : ''}"><button class="ck" data-gk="${g.id}" aria-label="${g.done ? 'Geri al' : 'Tamamlandı'}" aria-pressed="${!!g.done}">${g.done ? '✓' : ''}</button>
      <span class="gt">${esc(g.t)}${g.due && !g.done ? ` ${dueTxt(g.due)}` : ''}</span><button class="x" data-gd="${g.id}" aria-label="Sil">×</button></li>`;
    return `<form class="gadd" id="gf"><input class="inp" id="gt" placeholder="Yeni hedef: ör. Bu ay A1'i bitir" maxlength="120" autocomplete="off"><input class="inp" type="date" id="gd" aria-label="Son tarih"><button class="btn pri">Ekle</button></form>
      ${!S.goals.length ? `<div class="empty sm"><p class="muted">Henüz hedef yok. Birkaç fikir:</p><div class="chipsx">${IDEAS.map(t => `<button data-idea="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>` : ''}
      ${act.length ? `<ul class="glist2">${act.map(row).join('')}</ul>` : ''}
      ${fin.length ? `<details class="fin"><summary>Tamamlananlar (${fin.length})</summary><ul class="glist2">${fin.map(row).join('')}</ul></details>` : ''}`;
  }
  function bindGoals() {
    const add = (t, due = '') => { t = t.trim(); if (!t) return; S.goals.push({ id: uid(), t, due, done: false, at: Date.now() }); save(); show(); };
    $('gf').onsubmit = e => { e.preventDefault(); add($('gt').value, $('gd').value); setTimeout(() => $('gt')?.focus(), 0); };
    el().querySelectorAll('[data-idea]').forEach(b => b.onclick = () => add(b.dataset.idea));
    el().querySelectorAll('[data-gk]').forEach(b => b.onclick = () => {
      const g = S.goals.find(x => x.id === b.dataset.gk); g.done = !g.done; g.doneAt = g.done ? Date.now() : null;
      if (g.done) { toast('🎯 Hedef tamamlandı: ' + g.t); gain(5); }
      save(); show();
    });
    el().querySelectorAll('[data-gd]').forEach(b => b.onclick = () => { S.goals = S.goals.filter(x => x.id !== b.dataset.gd); save(); show(); });
  }

  /* NOTLAR */
  function notes() {
    const f = q.trim().toLocaleLowerCase('tr');
    const list = [...S.notes].sort((a, b) => b.at - a.at).filter(n => !f || (n.title + ' ' + n.body).toLocaleLowerCase('tr').includes(f));
    return `<div class="row nbar"><input class="inp" id="nq" type="search" placeholder="Notlarda ara" value="${esc(q)}" style="flex:1"><button class="btn pri" id="nnew">+ Yeni not</button></div>
      ${list.length ? `<div class="ngrid">${list.map(n => `<button class="nc" data-no="${n.id}"><b>${esc(n.title || 'Başlıksız not')}</b><span>${esc(n.body.slice(0, 140))}</span><small>${fmt(n.at)}</small></button>`).join('')}</div>`
        : `<div class="empty sm"><p class="muted">${S.notes.length ? 'Aramaya uyan not yok.' : 'Kelime listeleri, gramer kuralları, kurs notları… Hepsini burada sakla.'}</p></div>`}`;
  }
  function bindNotes() {
    $('nq').oninput = e => { q = e.target.value; const pos = e.target.selectionStart; show(); const i = $('nq'); i.focus(); i.setSelectionRange(pos, pos); };
    $('nnew').onclick = () => { const n = { id: uid(), title: '', body: '', at: Date.now() }; S.notes.push(n); open = n.id; save(); show(); $('ntitle').focus(); };
    el().querySelectorAll('[data-no]').forEach(b => b.onclick = () => { open = b.dataset.no; show(); });
  }
  function editor() {
    const n = S.notes.find(x => x.id === open);
    if (!n) { open = null; return notes(); }
    return `<div class="ned"><div class="row"><button class="btn" id="nback">← Notlar</button><span class="sp"></span><span class="muted" id="nsaved">Kaydedildi</span><button class="btn ghost" id="ndel">Sil</button></div>
      <input class="ntitle" id="ntitle" placeholder="Başlık" value="${esc(n.title)}" maxlength="120">
      <textarea class="nbody" id="nbody" placeholder="Notunu yaz…">${esc(n.body)}</textarea></div>`;
  }
  function bindEditor() {
    const n = S.notes.find(x => x.id === open); let t;
    const put = () => { n.title = $('ntitle').value; n.body = $('nbody').value; n.at = Date.now(); $('nsaved').textContent = 'Kaydediliyor…'; clearTimeout(t); t = setTimeout(() => { save(); $('nsaved') && ($('nsaved').textContent = 'Kaydedildi'); }, 400); };
    $('ntitle').oninput = put; $('nbody').oninput = put;
    const back = () => { if (!n.title.trim() && !n.body.trim()) S.notes = S.notes.filter(x => x.id !== n.id); save(); open = null; show(); };
    $('nback').onclick = back;
    $('ndel').onclick = () => { if (!confirm('Bu not silinsin mi?')) return; S.notes = S.notes.filter(x => x.id !== n.id); save(); open = null; show(); };
  }

  return { show, back: () => { if (open) { $('nback')?.click(); return true; } return false; } };
}
