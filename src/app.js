import {startEdit,editing} from './editmode.js';
import {pageById,navButtons,pageHTML,pagesPanel,bindPages} from './pages.js';
import {initLayout,refreshLayout} from './layout.js';
import {voicePanel,bindVoices} from './voices.js';
import { loadState, saveState } from './storage.js';
import { isNative, tap, scheduleReminders, remindPermission, initNative, setBarColor } from './native.js';
import { initProg, addXP, streak, todayXP, doneToday, week, GOALS } from './progress.js';
import { initNotes } from './notes.js';
import { swipe } from './swipe.js';
import { applyTheme, PALETTES, MODES } from './theme.js';
import { LANGS, fetchSuggestions, langName } from './translate.js';
import { CATALOG, CATEGORIES } from './catalog.js';
import * as C from './community.js';
import { onBack } from './native.js';
import { exportBackup, readBackup } from './backup.js';
import { initLessons } from './lessons.js';
import { speak, stop as stopSpeak, canSpeak } from './tts.js';
import { sfx, setSfx } from './sfx.js';

async function start(){
const KEY='kartkutusu.v1';
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>String(s).toLocaleLowerCase('tr').replace(/[.,;:!?()"']/g,'').replace(/\s+/g,' ').trim();
const mk=(title,pairs,from,to)=>({id:uid(),title,from,to,best:null,cards:pairs.map(([t,d],i)=>({id:uid(),t,d,box:i%5===0?3:i%3===0?2:1}))});
const sample=()=>[
 mk('İngilizce: Seyahat',[['departure','kalkış'],['arrival','varış'],['luggage','bagaj'],['boarding pass','biniş kartı'],['delay','rötar, gecikme'],['customs','gümrük'],['round trip','gidiş-dönüş'],['accommodation','konaklama'],['itinerary','seyahat planı'],['exchange rate','döviz kuru'],['layover','aktarma molası'],['sightseeing','gezip görme']],'en','tr'),
 mk('Biyoloji: Hücre',[['Mitokondri','Hücrenin enerji (ATP) üreten organeli'],['Ribozom','Protein sentezinin yapıldığı yapı'],['Çekirdek','Kalıtım materyalini (DNA) taşıyan bölüm'],['Kloroplast','Bitki hücresinde fotosentezin gerçekleştiği organel'],['Golgi cisimciği','Maddeleri paketleyip salgılayan organel'],['Lizozom','Hücre içi sindirim yapan enzim kesesi'],['Hücre zarı','Madde giriş çıkışını denetleyen seçici geçirgen yapı'],['Koful','Su ve besin depolayan kese']],'','')
];
let S=await loadState(KEY);
if(!S||!Array.isArray(S.sets)){S={sets:sample(),cur:null,mode:'cards'};}
if(!S.sets.length)S.sets=sample();
if(!S.sets.find(s=>s.id===S.cur))S.cur=S.sets[0].id;
const save=()=>saveState(KEY,S);
S.ui=Object.assign({theme:'system',pal:'gumus',sfx:true},S.ui);
if(!S.ui.v9){S.ui.v9=1;if(S.ui.pal==='sari')S.ui.pal='gumus';}
setSfx(S.ui.sfx);
initProg(S);
S.rem=Object.assign({on:!!S.remind,h:20,m:0},S.rem);delete S.remind;
const applyLogo=()=>{const l=S.ui.logo||{};const el=$('logoHome');el.dataset.mode=l.mode||'both';const sp=el.querySelector('span');const nm=(l.name||'').trim();sp.innerHTML=nm?esc(nm):'Flash <em>Cards</em>';el.setAttribute('aria-label',nm||'Ana sayfa')};
const theme=()=>{const t=applyTheme(S.ui.theme,S.ui.pal,S.ui.color);setBarColor(t.bar,t.dark)};
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(S.ui.theme==='system')theme()});
theme();
const set=()=>S.sets.find(s=>s.id===S.cur);
const $=id=>document.getElementById(id);
const panel=$('panel');
let run={};let tick=null;
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2800)}
function fire(){const s=streak(S),x=todayXP(S),g=S.prog.goal;$('fireN').textContent=s;$('fireR').setAttribute('stroke-dasharray',`${Math.min(100,x/g*100)} 100`);$('fire').classList.toggle('done',x>=g);$('fire').setAttribute('aria-label',`Seri ${s} gün, bugün ${Math.min(x,g)}/${g} puan`);const u=C.user&&C.user();$('avaT').textContent=(u&&u.username?u.username[0]:'K').toUpperCase()}
function remind(){return scheduleReminders({...S.rem,streak:streak(S),skipToday:doneToday(S)})}
function gain(n=1){if(addXP(S,n)){sfx('level');tap(true);toast(`🔥 Günlük hedef tamam! Seri: ${streak(S)} gün`);$('fire').classList.add('pop');setTimeout(()=>$('fire').classList.remove('pop'),900);remind()}save();fire()}
function streakCard(){const w=week(S),s=streak(S),x=todayXP(S),g=S.prog.goal;
  return `<div class="strk"><div class="sflame ${doneToday(S)?'on':''}"><span aria-hidden="true">🔥</span><b>${s}</b><small>günlük seri</small></div>
  <div class="sbody"><div class="row"><b>${doneToday(S)?'Bugünkü hedef tamam!':`Bugün ${x}/${g} puan`}</b><span class="sp"></span><span class="muted">En iyi: ${S.prog.best} gün</span></div>
  <div class="prog"><b style="width:${Math.min(100,x/g*100)}%"></b></div>
  <div class="wk">${w.map(d=>`<span class="${d.met?'met':''} ${d.today?'td':''}" title="${d.k}: ${d.xp} puan"><i>${d.met?'🔥':''}</i>${d.label}</span>`).join('')}</div></div></div>`}

function renderTop(){
  $('sets').innerHTML=S.sets.map(s=>`<button data-id="${esc(s.id)}" class="${s.id===S.cur?'on':''}">${esc(s.title||'Adsız set')}</button>`).join('');
  const st=set();
  $('title').textContent=st.title||'Adsız set';
  const m=st.cards.filter(c=>c.box>=5).length;
  $('sub').textContent=`${st.cards.length} kart · ${m} tanesi tam öğrenildi`;
  for(const b of $('tabs').children)b.classList.toggle('on',b.dataset.m===S.mode);
  const on=$('sets').querySelector('.on');if(on)$('sets').scrollLeft=on.offsetLeft-$('sets').offsetLeft-16;
}
const BOXN=['Her gün','2 günde bir','4 günde bir','Haftada bir','Öğrenildi'];
function renderBox(){
  const st=set(),n=st.cards.length||1;
  const counts=[1,2,3,4,5].map(b=>st.cards.filter(c=>c.box===b).length);
  $('box').innerHTML=`<h2>Kart kutusu</h2><div class="muted">Bildiğin kart bir sonraki bölmeye geçer, yanlışlar başa döner.</div>
  <div class="slots">${counts.map((c,i)=>{const col=`color-mix(in oklab,var(--yel) ${i*25}%,var(--blu))`;const k=Math.min(c,10);
   return `<div class="slot" style="--c:${col}"><b>Bölme ${i+1}<span>${BOXN[i]}</span></b><div class="pile">${Array.from({length:k},(_,j)=>`<i style="left:${j*9}px;background:${col};opacity:${.55+.45*(j+1)/k}"></i>`).join('')}</div><div class="cnt">${c}</div></div>`}).join('')}</div>
  <div class="mast"><div class="row"><span>Ustalık</span><span class="sp"></span><b>${Math.round(st.cards.reduce((a,c)=>a+(c.box-1),0)/(n*4)*100)}%</b></div><div class="prog"><b style="width:${st.cards.reduce((a,c)=>a+(c.box-1),0)/(n*4)*100}%"></b></div></div>
  <div class="row" style="margin-top:14px"><button class="btn" id="resetBox">Kutuyu sıfırla</button></div>`;
  $('resetBox').onclick=()=>{st.cards.forEach(c=>c.box=1);save();render()};
}

/* AYARLAR */
const dlg=$('settings');
function settings(msg=''){
  const u=C.user&&C.user();const words=S.sets.reduce((a,x)=>a+x.cards.filter(c=>c.box>=4).length,0);
  $('setBody').innerHTML=`<div class="phead"><span class="ava big">${esc((u&&u.username?u.username[0]:'K').toUpperCase())}</span><div><h1 id="setH">${u&&u.username?'@'+esc(u.username):'Profil'}</h1><p class="muted">${S.de&&S.de.level?'Almanca seviyen: <b>'+esc(S.de.level)+'</b>':'Seviye testini henüz çözmedin'}</p></div></div>
  <div class="pstats"><div><b>🔥 ${streak(S)}</b><span>günlük seri</span></div><div><b>${S.prog.best}</b><span>en uzun seri</span></div><div><b>${todayXP(S)}/${S.prog.goal}</b><span>bugünkü puan</span></div><div><b>${words}</b><span>iyi bilinen kart</span></div></div>
  ${streakCard()}
  <div class="sec"><h3>Günlük hedef</h3><p class="muted" style="margin:0 0 8px">Her doğru cevap 2, her kart 1 puan. Hedefi tamamladığın günler serini uzatır.</p><div class="seg">${GOALS.map(([n,t])=>`<button data-goal="${n}" class="${S.prog.goal===n?'on':''}">${t}<small>${n} puan</small></button>`).join('')}</div></div>
  <div class="sec"><h3>Hatırlatma</h3>${isNative?`<div class="row"><span class="muted">Hedefini tamamlamadığın günlerde bildirim gönderir.</span><span class="sp"></span><input type="time" class="inp" id="remT" value="${String(S.rem.h).padStart(2,'0')}:${String(S.rem.m).padStart(2,'0')}" style="width:auto"><button class="btn ${S.rem.on?'yel':''}" id="remind">${S.rem.on?'Açık':'Kapalı'}</button></div>`:'<p class="muted" style="margin:0">Bildirimler telefon uygulamasında çalışır.</p>'}</div>
  <div class="sec"><h3>Görünüm</h3><div class="seg">${MODES.map(([k,n])=>`<button data-th="${k}" class="${S.ui.theme===k?'on':''}">${n}</button>`).join('')}</div></div>
  <div class="sec"><h3>Renk teması</h3><div class="sw">${Object.entries(PALETTES).map(([k,p])=>`<button data-pal="${k}" class="${S.ui.pal===k?'on':''}"><i><s style="background:${p.field}"></s><s style="background:${p.act[0]}"></s><s style="background:${p.acc}"></s></i>${p.name}</button>`).join('')}${editing()?`<button data-pal="ozel" class="${S.ui.pal==='ozel'?'on':''}"><i><s style="background:${S.ui.color||'#7c8799'}"></s></i>Özel</button>`:''}</div>${editing()?`<div class="row" style="margin-top:10px"><label for="colP" class="muted">Özel renk seç</label><input type="color" id="colP" value="${S.ui.color||'#7c8799'}" style="width:52px;height:36px"></div>`:''}</div>
  ${editing()?`<div class="sec"><h3>Logo</h3><div class="seg">${[['both','Simge + yazı'],['mark','Yalnız simge'],['text','Yalnız yazı']].map(([k,n])=>`<button data-lm="${k}" class="${(S.ui.logo&&S.ui.logo.mode||'both')===k?'on':''}">${n}</button>`).join('')}</div><div class="row" style="margin-top:10px"><input class="inp" id="logoN" maxlength="18" placeholder="Flash Cards" value="${esc((S.ui.logo&&S.ui.logo.name)||'')}" aria-label="Logo yazısı"></div><p class="muted" style="margin:6px 0 0">Yazıyı boş bırakırsan varsayılan "Flash Cards" kullanılır.</p></div>`:''}
  <div class="sec"><h3>Ses efektleri</h3><div class="row"><span class="muted">Doğru/yanlış ve tamamlama sesleri.</span><span class="sp"></span><button class="btn ${S.ui.sfx?'yel':''}" id="sfxT">${S.ui.sfx?'Açık':'Kapalı'}</button></div></div>
  <div class="sec"><h3>Düzenleme modu</h3><div class="row"><span class="muted">Görünüm değişikliklerini canlı izle; beğenmezsen geri al.</span><span class="sp"></span><button class="btn ${editing()?'yel':''}" id="editT">${editing()?'Açık':'Kapalı'}</button></div></div>
  ${editing()?pagesPanel(S.ui)+voicePanel(S.ui):''}
  <div class="sec"><h3>Yedek</h3><div class="muted">Tüm setlerini dosya olarak sakla ya da başka cihaza taşı.</div>
  <div class="row" style="margin-top:10px"><button class="btn" id="exp">Dışa aktar</button><label class="btn" for="impf" tabindex="0">Yedekten yükle</label><input type="file" id="impf" accept=".json,application/json" hidden></div><div id="bkmsg" class="muted" style="margin-top:8px">${esc(msg)}</div></div>
  <div class="sec muted">Flash Cards · sürüm 0.9<br><small>Almanca sesler: Piper (Thorsten, Kerstin — CC0); diyaloglardaki erkek sesleri: Kyutai Pocket TTS (CC BY 4.0).</small></div>`;
  if(C.enabled){$('setBody').querySelector('.sec').insertAdjacentHTML('beforebegin',`<div class="sec" id="acct" style="border:0;margin-top:8px;padding-top:0"></div>`);account()}
  $('setBody').querySelectorAll('[data-goal]').forEach(b=>b.onclick=()=>{S.prog.goal=+b.dataset.goal;save();fire();remind();settings()});
  $('editT').onclick=()=>{if(editing())return;startEdit(S.ui,old=>{for(const k of Object.keys(S.ui))if(!(k in old))delete S.ui[k];Object.assign(S.ui,old);save();theme();applyLogo();refreshLayout();renderBox();setSfx(S.ui.sfx);if(!pageById(S.ui,S.view)&&!['home','learn','explore','study','notes','profile'].includes(S.view)){go('home')}else{renderNav();if(S.view==='profile')settings()}},()=>{if(S.view==='profile')settings()});save();settings()};
  if(editing()){
    const cp=$('colP');if(cp){cp.oninput=()=>{S.ui.color=cp.value;S.ui.pal='ozel';save();theme();renderBox()};cp.onchange=()=>settings()}
    $('setBody').querySelectorAll('[data-lm]').forEach(b=>b.onclick=()=>{S.ui.logo=Object.assign({},S.ui.logo,{mode:b.dataset.lm});save();applyLogo();settings()});
    const ln=$('logoN');ln.oninput=()=>{S.ui.logo=Object.assign({},S.ui.logo,{name:ln.value});save();applyLogo()};
    bindPages($('setBody'),S.ui,save,()=>{renderNav();settings()},go,renderNav);bindVoices($('setBody'),S.ui,save,settings)}
  $('sfxT').onclick=()=>{S.ui.sfx=!S.ui.sfx;setSfx(S.ui.sfx);save();sfx('ok');settings()};
  $('setBody').querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{S.ui.theme=b.dataset.th;save();theme();settings()});
  $('setBody').querySelectorAll('[data-pal]').forEach(b=>b.onclick=()=>{S.ui.pal=b.dataset.pal;save();theme();renderBox();settings()});
  $('exp').onclick=async()=>{try{await exportBackup(S);$('bkmsg').textContent='Yedek hazırlandı.'}catch(e){if(!/cancel/i.test(e.message))$('bkmsg').textContent='Dışa aktarılamadı: '+e.message}};
  $('impf').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const sets=await readBackup(f);if(!sets.length)throw new Error('Dosyada set yok.');
    const ids=new Set(S.sets.map(x=>x.id));let n=0;for(const x of sets){if(ids.has(x.id))S.sets=S.sets.map(y=>y.id===x.id?x:y);else S.sets.push(x);n++}
    save();render(true);settings(n+' set yüklendi.')}catch(err){$('bkmsg').textContent='Yüklenemedi: '+err.message}};
  if($('remind'))$('remind').onclick=async()=>{const on=!S.rem.on;if(on&&!(await remindPermission())){$('remind').textContent='İzin verilmedi';return}S.rem.on=on;save();await remind();settings()};
  if($('remT'))$('remT').onchange=e=>{const [h,m]=e.target.value.split(':').map(Number);if(isNaN(h))return;S.rem.h=h;S.rem.m=m||0;save();remind()};
}

/* HESAP */
let authMode='in';
function account(msg=''){
  const box=$('acct');if(!box)return;const u=C.user();
  if(u&&u.username){
    box.innerHTML=`<h3>Hesap</h3><div class="row"><div><b>@${esc(u.username)}</b><div class="muted">${esc(u.email||'')}</div></div><span class="sp"></span><button class="btn" id="out">Çıkış yap</button></div>`;
    $('out').onclick=async()=>{await C.signOut();account();refreshView()};return;
  }
  if(u&&!u.username){
    box.innerHTML=`<h3>Kullanıcı adını seç</h3><p class="muted" style="margin:0 0 8px">Paylaştığın setlerde bu ad görünür.</p><form id="unf" class="row"><input class="inp" id="un" style="flex:1" placeholder="ör. deniz.ogrenci" autocomplete="username"><button class="btn pri">Kaydet</button></form><div class="muted amsg" id="amsg"></div>`;
    $('unf').onsubmit=async e=>{e.preventDefault();try{await C.setUsername($('un').value);account();refreshView()}catch(err){$('amsg').textContent=err.message}};return;
  }
  box.innerHTML=`<h3>Hesap</h3><p class="muted" style="margin:0 0 10px">Setlerini paylaşmak için hesap aç. Topluluk setlerine göz atmak için hesap gerekmez.</p>
  <div class="seg" style="margin-bottom:10px"><button data-am="in" class="${authMode==='in'?'on':''}">Giriş yap</button><button data-am="up" class="${authMode==='up'?'on':''}">Kayıt ol</button></div>
  <form id="af" class="af">
    ${authMode==='up'?`<label>Kullanıcı adı<input class="inp" id="au" required minlength="3" maxlength="24" autocomplete="username" placeholder="ör. deniz.ogrenci"></label>`:''}
    <label>E-posta<input class="inp" id="ae" type="email" required autocomplete="email"></label>
    <label>Şifre<input class="inp" id="ap" type="password" required minlength="6" autocomplete="${authMode==='up'?'new-password':'current-password'}"></label>
    <button class="btn pri" id="asub">${authMode==='up'?'Hesap oluştur':'Giriş yap'}</button>
  </form><div class="muted amsg" id="amsg">${esc(msg)}</div>`;
  box.querySelectorAll('[data-am]').forEach(b=>b.onclick=()=>{authMode=b.dataset.am;account()});
  $('af').onsubmit=async e=>{e.preventDefault();const btn=$('asub');btn.disabled=true;$('amsg').textContent='Bekle…';
    try{
      if(authMode==='up'){const r=await C.signUp($('ae').value,$('ap').value,$('au').value);
        if(r.confirm){authMode='in';account('Hesabın oluşturuldu. E-postana gelen onay bağlantısına tıkla, sonra burada giriş yap.');return}}
      else await C.signIn($('ae').value,$('ap').value);
      account();refreshView();
    }catch(err){$('amsg').textContent=err.message;btn.disabled=false}};
}
function refreshView(){if(S.view==='home')home();else if(S.view==='explore')explore();else if(S.mode==='edit')edit()}
function needLogin(){go('profile');setTimeout(()=>$('acct')?.scrollIntoView({block:'start'}),50)}
$('openSettings').onclick=()=>go(S.view==='profile'?(S.prev||'home'):'profile');
$('fire').onclick=()=>go('profile');
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

function move(c,ok){c.box=ok?Math.min(5,c.box+1):1;tap(ok);gain(1);renderBox();renderTop()}
const order=cards=>shuf(cards).sort((a,b)=>a.box-b.box);
function need(n){
  if(set().cards.length>=n)return false;
  panel.innerHTML=`<div class="empty"><h2>Bu mod için en az ${n} kart gerekli</h2><p class="muted">Düzenle sekmesinden kart ekleyebilirsin.</p><button class="btn pri" data-go="edit">Kart ekle</button></div>`;
  return true;
}

/* KARTLAR */
function cards(reset){
  if(need(1))return;
  if(reset||run.m!=='cards')run={m:'cards',deck:order(set().cards),i:0,flip:false,swap:run.swap||false,known:0};
  const {deck,i}=run;
  if(i>=deck.length){panel.innerHTML=`<div class="empty"><div class="big">${run.known}/${deck.length}</div><h2>Tur bitti</h2><p class="muted">Bildiğin kartlar kutuda bir bölme ilerledi.</p><button class="btn pri" id="again">Yeni tur</button></div>`;$('again').onclick=()=>cards(true);return}
  const c=deck[i],f=run.swap?c.d:c.t,b=run.swap?c.t:c.d;
  const st=set(),fl=run.swap?st.to:st.from,bl=run.swap?st.from:st.to;
  panel.innerHTML=`<div class="row"><b>Kart ${i+1} / ${deck.length}</b><span class="sp"></span>${canSpeak?`<button class="btn ${run.auto?'yel':''}" id="auto" aria-pressed="${!!run.auto}">${run.auto?'■ Sesli tekrar':'▶ Sesli tekrar'}</button>`:''}<label class="muted row" style="gap:6px"><input type="checkbox" id="swap" ${run.swap?'checked':''}> Önce tanımı göster</label></div>
  <div class="prog"><b style="width:${i/deck.length*100}%"></b></div>
  <div class="stage" id="stg"><span class="swl no" aria-hidden="true">↺ Tekrar</span><span class="swl yes" aria-hidden="true">Biliyorum ✓</span><div class="fc ${run.flip?'flip':''}" id="fc" tabindex="0" role="button" aria-label="Kartı çevir"><div class="face"><small>${run.swap?'Tanım':'Terim'}</small><small class="bx">Bölme ${c.box}</small>${esc(f)}${canSpeak&&fl?`<button class="say fsay" data-sp="f" aria-label="Seslendir">🔊</button>`:''}</div><div class="face back"><small>${run.swap?'Terim':'Tanım'}</small>${esc(b)}${canSpeak&&bl?`<button class="say fsay" data-sp="b" aria-label="Seslendir">🔊</button>`:''}</div></div></div>
  <div class="row ctl"><button class="btn sq" id="prev" aria-label="Önceki">←</button><span class="sp"></span><button class="btn" id="no">Tekrar et</button><button class="btn pri" id="yes">Biliyorum</button><span class="sp"></span><button class="btn sq" id="next" aria-label="Sonraki">→</button></div>
  <p class="muted keys" style="margin:12px 0 0">Boşluk: çevir · ← →: gezin · 1: tekrar · 2: biliyorum</p><p class="muted tkeys">Dokun: çevir · Sağa kaydır: biliyorum · Sola kaydır: tekrar</p>`;
  swipe($('stg'),{onLeft:()=>$('no').click(),onRight:()=>$('yes').click()});
  $('fc').onclick=e=>{const sp=e.target.closest('[data-sp]');if(sp){e.stopPropagation();stopSpeak().then(()=>speak(sp.dataset.sp==='f'?f:b,0.9,sp.dataset.sp==='f'?fl:bl));return}
    run.flip=!run.flip;$('fc').classList.toggle('flip',run.flip);sfx('flip')};
  if($('auto'))$('auto').onclick=()=>{run.auto=!run.auto;if(!run.auto)stopSpeak();cards()};
  if(run.auto){const my=run.tok=Symbol();const alive=()=>run.tok===my&&run.auto&&S.view==='study'&&S.mode==='cards';
    (async()=>{await new Promise(r=>setTimeout(r,350));if(!alive())return;if(fl)await speak(f,0.9,fl);else await new Promise(r=>setTimeout(r,1500));
      await new Promise(r=>setTimeout(r,1300));if(!alive())return;run.flip=true;$('fc').classList.add('flip');
      if(bl)await speak(b,0.9,bl);else await new Promise(r=>setTimeout(r,2000));await new Promise(r=>setTimeout(r,1200));
      if(!alive())return;run.i=i+1;run.flip=false;cards()})()}
  $('swap').onchange=e=>{run.swap=e.target.checked;run.flip=false;cards()};
  $('prev').onclick=()=>{run.i=Math.max(0,i-1);run.flip=false;cards()};
  $('next').onclick=()=>{run.i=i+1;run.flip=false;cards()};
  $('no').onclick=()=>{move(c,false);sfx('bad');run.i++;run.flip=false;cards()};
  $('yes').onclick=()=>{move(c,true);sfx('ok');run.known++;run.i++;run.flip=false;cards()};
}
document.addEventListener('keydown',e=>{
  if(S.mode!=='cards'||/INPUT|TEXTAREA/.test(e.target.tagName)||!$('fc'))return;
  const k={' ':'fc',ArrowLeft:'prev',ArrowRight:'next','1':'no','2':'yes'}[e.key];
  if(k){e.preventDefault();$(k).click()}
});

/* ÖĞREN */
function opts(c,all){return shuf([c,...shuf(all.filter(x=>x.id!==c.id)).slice(0,3)])}
function learn(reset){
  if(need(4))return;
  const all=set().cards;
  if(reset||run.m!=='learn')run={m:'learn',deck:order(all).slice(0,10),i:0,right:0};
  const {deck,i}=run;
  if(i>=deck.length){panel.innerHTML=`<div class="empty"><div class="big">${run.right}/${deck.length}</div><h2>Öğrenme turu tamam</h2><p class="muted">En zayıf kartlarından 10 tanesi soruldu.</p><button class="btn pri" id="again">Devam et</button></div>`;$('again').onclick=()=>learn(true);return}
  const c=deck[i],o=opts(c,all);
  panel.innerHTML=`<div class="row"><b>Soru ${i+1} / ${deck.length}</b><span class="sp"></span><span class="muted">Doğru: ${run.right}</span></div><div class="prog"><b style="width:${i/deck.length*100}%"></b></div>
  <div class="q">${esc(c.t)}</div><div class="opts">${o.map((x,k)=>`<button class="opt" data-k="${k}">${esc(x.d)}</button>`).join('')}</div>
  <div class="row" style="margin-top:14px"><span class="muted" id="lf"></span><span class="sp"></span><button class="btn pri" id="lnext" hidden>Sonraki</button></div>`;
  panel.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
    if(run.done===i)return;run.done=i;
    const ok=o[+b.dataset.k].id===c.id;
    panel.querySelectorAll('.opt').forEach(x=>{if(o[+x.dataset.k].id===c.id)x.classList.add('ok')});
    if(!ok)b.classList.add('no');else run.right++;sfx(ok?'ok':'bad');
    move(c,ok);
    $('lf').textContent=ok?'Doğru! Kart bir bölme ilerledi.':'Yanlış. Kart 1. bölmeye döndü.';
    const nb=$('lnext');nb.hidden=false;nb.focus();nb.onclick=()=>{run.i++;learn()};
  });
}

/* EŞLEŞTİR */
function match(reset){
  if(need(3))return;
  if(reset||run.m!=='match'){
    const pick=shuf(set().cards).slice(0,6);
    run={m:'match',tiles:shuf(pick.flatMap(c=>[{id:c.id,x:c.t,k:uid()},{id:c.id,x:c.d,k:uid()}])),sel:null,left:pick.length,start:null,end:null};
  }
  const st=set();
  if(!run.start){
    panel.innerHTML=`<div class="empty"><h2>Eşleştir</h2><p class="muted">Terimleri tanımlarıyla olabildiğince hızlı eşleştir.<br>En iyi süren: <b>${st.best?st.best.toFixed(1)+' sn':'henüz yok'}</b></p><button class="btn yel" id="go">Başla</button></div>`;
    $('go').onclick=()=>{run.start=performance.now();match()};return;
  }
  if(run.end){
    const t=(run.end-run.start)/1000,rec=!st.best||t<st.best;if(rec){st.best=t;save()}
    panel.innerHTML=`<div class="empty"><div class="big">${t.toFixed(1)} sn</div><h2>${rec?'Yeni rekor!':'Tamamlandı'}</h2><p class="muted">En iyi süre: ${st.best.toFixed(1)} sn</p><button class="btn pri" id="again">Tekrar oyna</button></div>`;
    $('again').onclick=()=>match(true);return;
  }
  panel.innerHTML=`<div class="row"><h2>Eşleştir</h2><span class="sp"></span><span class="timer" id="tm">0.0</span></div><div class="mg">${run.tiles.map((t,i)=>`<button class="tile" data-i="${i}">${esc(t.x)}</button>`).join('')}</div>`;
  clearInterval(tick);tick=setInterval(()=>{const e=$('tm');if(!e||run.m!=='match'){clearInterval(tick);return}e.textContent=((performance.now()-run.start)/1000).toFixed(1)},100);
  panel.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{
    const t=run.tiles[+b.dataset.i];
    if(run.sel===null){run.sel=b;b.classList.add('sel');return}
    const a=run.sel;run.sel=null;a.classList.remove('sel');
    if(a===b)return;
    if(run.tiles[+a.dataset.i].id===t.id){a.classList.add('gone');b.classList.add('gone');if(--run.left===0){run.end=performance.now();clearInterval(tick);setTimeout(()=>match(),350)}}
    else{a.classList.add('bad');b.classList.add('bad');setTimeout(()=>{a.classList.remove('bad');b.classList.remove('bad')},400)}
  });
}

/* TEST */
function test(reset){
  if(need(4))return;
  const all=set().cards;
  if(reset||run.m!=='test'){const d=shuf(all).slice(0,10);run={m:'test',qs:d.map((c,i)=>({c,type:i%2?'write':'mc',o:i%2?null:opts(c,all),a:null})),done:false}}
  if(run.done){
    const r=run.qs.filter(q=>q.ok).length;
    panel.innerHTML=`<div class="row" style="align-items:end"><div><div class="big">%${Math.round(r/run.qs.length*100)}</div><p class="muted" style="margin:4px 0 0">${run.qs.length} sorudan ${r} doğru</p></div><span class="sp"></span><button class="btn pri" id="again">Yeni test</button></div>
    ${run.qs.map((q,i)=>`<div class="tq"><p>${i+1}. ${esc(q.type==='mc'?q.c.t:q.c.d)}</p><div class="fb ${q.ok?'ok':'no'}">${q.ok?'✓ Doğru':'✗ Senin cevabın: '+esc(q.a||'(boş)')} · Doğru cevap: <b>${esc(q.type==='mc'?q.c.d:q.c.t)}</b></div></div>`).join('')}`;
    $('again').onclick=()=>test(true);return;
  }
  panel.innerHTML=`<div class="row"><h2>Test</h2><span class="sp"></span><span class="muted">${run.qs.length} soru · çoktan seçmeli ve yazılı</span></div>
  ${run.qs.map((q,i)=>q.type==='mc'?`<div class="tq"><p>${i+1}. ${esc(q.c.t)}</p><div class="opts">${q.o.map((x,k)=>`<button class="opt ${q.a===x.d?'ok':''}" data-q="${i}" data-k="${k}">${esc(x.d)}</button>`).join('')}</div></div>`
   :`<div class="tq"><p>${i+1}. ${esc(q.c.d)}</p><input class="inp" id="w${i}" data-q="${i}" placeholder="Terimi yaz" autocomplete="off" value="${esc(q.a||'')}"></div>`).join('')}
  <div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn pri" id="finish">Testi bitir</button></div>`;
  panel.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const q=run.qs[+b.dataset.q];q.a=q.o[+b.dataset.k].d;b.parentNode.querySelectorAll('.opt').forEach(x=>x.classList.toggle('ok',x===b))});
  panel.querySelectorAll('input.inp').forEach(n=>n.oninput=()=>{run.qs[+n.dataset.q].a=n.value});
  $('finish').onclick=()=>{run.qs.forEach(q=>{q.ok=q.type==='mc'?q.a===q.c.d:!!q.a&&norm(q.a)===norm(q.c.t);move(q.c,q.ok)});run.done=true;test();panel.scrollIntoView({behavior:'smooth'})};
}

/* DÜZENLE */
function edit(){
  const st=set();run={m:'edit'};
  const lo=v=>`<option value="">Dil seçilmedi</option>${LANGS.map(([k,n])=>`<option value="${k}" ${v===k?'selected':''}>${n}</option>`).join('')}`;
  panel.innerHTML=`<h2>Seti düzenle</h2><label class="muted" for="st">Set adı</label><input class="inp" id="st" value="${esc(st.title)}" style="margin:4px 0 14px">
  <div class="langs"><label>Öğrendiğin dil (terim)<select class="inp" id="lf">${lo(st.from)}</select></label><span class="arr">→</span><label>Kendi dilin (tanım)<select class="inp" id="lt">${lo(st.to)}</select></label></div>
  <p class="muted" style="margin:-6px 0 10px" id="lhint">${st.from&&st.to&&st.from!==st.to?'Bir kelime yazınca çeviri önerileri altında belirir; dokunarak seç.':'Çeviri önerileri için iki farklı dil seç.'}</p>
  <div id="rows">${st.cards.map((c,i)=>`<div class="er" data-id="${esc(c.id)}"><em>${i+1}</em><input class="inp" data-f="t" value="${esc(c.t)}" placeholder="Terim" aria-label="Terim ${i+1}"><input class="inp" data-f="d" value="${esc(c.d)}" placeholder="Tanım" aria-label="Tanım ${i+1}"><button class="del" aria-label="Kartı sil">×</button><div class="sug"></div></div>`).join('')}</div>
  <div class="row" style="margin-top:10px"><button class="btn pri" id="add">+ Kart ekle</button><span class="sp"></span><button class="btn" id="delSet">Seti sil</button></div>
  <details><summary>Toplu içe aktar</summary><p class="muted">Her satıra bir kart: terim ve tanımı sekme, “ - ” veya “;” ile ayır.</p><textarea class="inp" id="bulk" placeholder="apple - elma&#10;book - kitap"></textarea><div class="row" style="margin-top:8px"><button class="btn" id="imp">Kartları ekle</button><span class="muted" id="impMsg"></span></div></details>
  <div id="confirm"></div>${C.enabled?'<div class="sec" id="shr"></div>':''}`;
  if(C.enabled)shareBox(st);
  $('st').oninput=e=>{st.title=e.target.value;save();renderTop()};
  const langChange=()=>{st.from=$('lf').value;st.to=$('lt').value;save();$('lhint').textContent=st.from&&st.to&&st.from!==st.to?'Bir kelime yazınca çeviri önerileri altında belirir; dokunarak seç.':'Çeviri önerileri için iki farklı dil seç.'};
  $('lf').onchange=langChange;$('lt').onchange=langChange;
  let sugT=null;
  const suggest=(r,c,f)=>{
    const box=r.querySelector('.sug');clearTimeout(sugT);
    // terim yazılınca tanım önerilir; tanım boşken değil, terim boşken tanım yazılırsa terim önerilir
    const target=f==='t'?'d':'t';
    if(f==='d'&&c.t.trim()){box.innerHTML='';return}
    const text=c[f],from=f==='t'?st.from:st.to,to=f==='t'?st.to:st.from;
    if(!from||!to||from===to||text.trim().length<2){box.innerHTML='';return}
    sugT=setTimeout(async()=>{
      box.textContent='Öneriler aranıyor…';
      try{
        const list=await fetchSuggestions(text,from,to);
        if(c[f]!==text)return;
        box.innerHTML=list.length?`<span>Öneriler:</span>${list.map(x=>`<button type="button" data-v="${esc(x)}">${esc(x)}</button>`).join('')}`:'<span>Öneri bulunamadı.</span>';
        box.querySelectorAll('button').forEach(b=>b.onclick=()=>{c[target]=b.dataset.v;r.querySelector(`[data-f="${target}"]`).value=b.dataset.v;box.innerHTML='';save();tap(true)});
      }catch(err){box.textContent=err.message==='Failed to fetch'?'Öneri için internet bağlantısı gerekiyor.':err.message}
    },450);
  };
  $('rows').oninput=e=>{const r=e.target.closest('.er'),c=st.cards.find(x=>x.id===r.dataset.id),f=e.target.dataset.f;c[f]=e.target.value;save();renderTop();suggest(r,c,f)};
  $('rows').onclick=e=>{if(!e.target.classList.contains('del'))return;const id=e.target.closest('.er').dataset.id;st.cards=st.cards.filter(c=>c.id!==id);save();edit();renderBox();renderTop()};
  $('add').onclick=()=>{st.cards.push({id:uid(),t:'',d:'',box:1});save();edit();renderBox();renderTop();const ins=$('rows').querySelectorAll('input');ins[ins.length-2]?.focus()};
  $('imp').onclick=()=>{let n=0;for(const l of $('bulk').value.split('\n')){const p=l.split(/\t| - |;/);if(p.length>=2&&p[0].trim()){st.cards.push({id:uid(),t:p[0].trim(),d:p.slice(1).join(' - ').trim(),box:1});n++}}save();edit();renderBox();renderTop();$('impMsg').textContent=n+' kart eklendi'};
  $('delSet').onclick=()=>{$('confirm').innerHTML=`<div class="row" style="margin-top:14px;padding:14px;border-radius:12px;background:color-mix(in oklab,var(--bad) 10%,var(--card))"><span>“${esc(st.title)}” ve ${st.cards.length} kartı silinsin mi?</span><span class="sp"></span><button class="btn" id="cNo">Vazgeç</button><button class="btn pri" id="cYes" style="background:var(--bad);border-color:var(--bad)">Sil</button></div>`;
    $('cNo').onclick=()=>$('confirm').innerHTML='';
    $('cYes').onclick=()=>{S.sets=S.sets.filter(s=>s!==st);if(!S.sets.length)S.sets.push({id:uid(),title:'Yeni set',best:null,cards:[]});S.cur=S.sets[0].id;S.mode='cards';save();render(true)}};
}


/* GÖRÜNÜMLER: Ana sayfa, Keşfet, Setlerim */
const fold=x=>norm(x).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ı/g,'i');
const mastery=st=>st.cards.length?Math.round(st.cards.reduce((a,c)=>a+(c.box-1),0)/(st.cards.length*4)*100):0;
const due=st=>st.cards.filter(c=>c.box===1&&(c.t||c.d)).length;
const pair=x=>x.from&&x.to&&x.from!==x.to?`${langName(x.from)} → ${langName(x.to)}`:'';
const owned=id=>S.sets.find(s=>s.catalogId===id);
let exQ='',exCat='all';

function renderNav(){const n=$('bnav');n.querySelectorAll('[data-custom]').forEach(b=>b.remove());n.insertAdjacentHTML('beforeend',navButtons(S.ui));n.classList.toggle('many',n.children.length>5);for(const b of n.children)b.classList.toggle('on',b.dataset.v===S.view)}
function go(v){
  stopSpeak();if(run)run.tok=null;
  S.view=v;save();document.body.dataset.view=v;renderNav();
  if(v!=='profile')S.prev=v;
  const cp=pageById(S.ui,v);
  for(const x of ['Home','Learn','Explore','Study','Notes','Profile','Page'])$('v'+x).hidden=cp?x!=='Page':('v'+x)!=='v'+v[0].toUpperCase()+v.slice(1);
  $('openSettings').classList.toggle('on',v==='profile');
  clearInterval(tick);
  if(cp)$('vPage').innerHTML=pageHTML(cp);else if(v==='home')home();else if(v==='explore')explore();else if(v==='learn')L.show();else if(v==='notes')N.show();else if(v==='profile')settings();else render(true);
  window.scrollTo(0,0);
}
function openSet(id,mode='cards'){S.cur=id;S.mode=mode;go('study')}

function catCard(c,q=''){
  const hit=q?c.cards.filter(([t,d])=>fold(t+' '+d).includes(q)).length:0;
  const mine=owned(c.id);
  return `<button class="sc" data-pv="${esc(c.id)}"><span class="lv">${esc(c.level)}</span><b>${esc(c.title)}</b>
  <span class="meta">${esc([pair(c),c.cards.length+' kart'].filter(Boolean).join(' · '))}</span>
  <span class="ds">${esc(c.desc)}</span>
  <span class="ft">${hit?`<em>${hit} kartta geçiyor</em>`:''}${mine?'<em class="ok">✓ Kütüphanende</em>':'<em>Hazır set</em>'}</span></button>`;
}
function mineCard(st){
  const m=mastery(st),d=due(st);
  return `<button class="mc" data-open="${esc(st.id)}"><b>${esc(st.title||'Adsız set')}</b><span class="meta">${st.cards.length} kart${d?` · ${d} tekrar`:''}</span><span class="prog"><b style="width:${m}%"></b></span><span class="meta">Ustalık %${m}</span></button>`;
}
function bindCards(root){
  root.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>preview(b.dataset.pv));
  root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openSet(b.dataset.open));
}

function home(){
  const h=new Date().getHours(),hi=h<11?'Günaydın':h<18?'İyi günler':'İyi akşamlar';
  const total=S.sets.reduce((a,x)=>a+due(x),0);
  const next=[...S.sets].sort((a,b)=>due(b)-due(a))[0];
  const feat=CATALOG.filter(c=>!owned(c.id)).slice(0,6);
  $('vHome').innerHTML=`<div class="hero"><p class="hi">${hi}</p><h1>Bugün ne öğreniyoruz?</h1>
  <form class="search" id="hs" role="search"><input id="hq" type="search" placeholder="Set, kelime ya da konu ara" aria-label="Ara" autocomplete="off"><button class="btn pri" aria-label="Ara">Ara</button></form></div>
  ${streakCard()}
  <div class="today"><div><div class="big">${total}</div><p>${total?'kart bugün tekrar bekliyor':'Bugünlük tekrar yok. Yeni bir set keşfet!'}</p></div>
  ${next&&total?`<button class="btn" data-open="${esc(next.id)}">Devam et: ${esc(next.title)}</button>`:`<button class="btn" id="toEx">Keşfet</button>`}</div>
  <button class="lpromo" data-v2="learn"><span class="lvb">${S.de&&S.de.level?esc(S.de.level):'A1–C1'}</span><span><b>Almanca dersleri</b><span class="meta">${S.de&&S.de.level?'Ders yoluna devam et':'Seviye testini çöz, sana uygun yoldan başla'}</span></span><span aria-hidden="true">→</span></button>
  <div class="shead"><h2>Setlerim</h2><button class="lnk" data-v2="study">Tümü</button></div>
  <div class="hscroll">${S.sets.map(mineCard).join('')}<button class="mc add" id="hNew"><b>+ Yeni set</b><span class="meta">Kendi kartlarını yaz</span></button></div>
  ${feat.length?`<div class="shead"><h2>Hazır setler</h2><button class="lnk" data-v2="explore">Tümünü keşfet</button></div><div class="cgrid">${feat.map(c=>catCard(c)).join('')}</div>`:''}
  ${C.enabled?`<div class="shead"><h2>Toplulukta yeni</h2><button class="lnk" data-v2="explore">Tümü</button></div><div id="hcomm" class="cgrid"><p class="muted">Yükleniyor…</p></div>`:''}`;
  if(C.enabled)loadComm($('hcomm'),'',6);
  bindCards($('vHome'));
  $('hs').onsubmit=e=>{e.preventDefault();exQ=$('hq').value;go('explore')};
  $('hNew').onclick=()=>$('newSet').click();
  $('toEx')&&($('toEx').onclick=()=>go('explore'));
  $('vHome').querySelectorAll('[data-v2]').forEach(b=>b.onclick=()=>go(b.dataset.v2));
}

let exTab='cards';
const EXTABS=[['cards','Kart setleri'],['lessons','Dersler'],['stories','Hikâyeler'],['grammar','Gramer rehberi']];
function explore(){
  if(exTab!=='cards'){
    $('vExplore').innerHTML=`<div class="hero"><h1>Keşfet</h1><div class="seg2" id="exT">${EXTABS.map(([k,n])=>`<button data-t="${k}" class="${exTab===k?'on':''}">${n}</button>`).join('')}</div></div><div id="res"></div>`;
    $('exT').onclick=e=>{const b=e.target.closest('[data-t]');if(b){exTab=b.dataset.t;explore()}};
    L.explore(exTab,$('res'));return;
  }
  $('vExplore').innerHTML=`<div class="hero"><h1>Keşfet</h1><div class="seg2" id="exT">${EXTABS.map(([k,n])=>`<button data-t="${k}" class="${exTab===k?'on':''}">${n}</button>`).join('')}</div>
  <form class="search" id="es" role="search"><input id="eq" type="search" placeholder="Örn. Almanca B1, türev, başkent, apple" aria-label="Ara" autocomplete="off" value="${esc(exQ)}"></form>
  <div class="chips">${CATEGORIES.map(([k,n])=>`<button data-c="${k}" class="${exCat===k?'on':''}">${n}</button>`).join('')}</div></div>
  <div id="res"></div>`;
  const draw=()=>{
    const q=fold(exQ.trim());
    const okCat=c=>exCat==='all'||c.cat===exCat;
    const match=c=>!q||fold([c.title,c.desc,c.level,...c.tags,pair(c)].join(' ')).includes(q)||c.cards.some(([t,d])=>fold(t+' '+d).includes(q));
    const cats=CATALOG.filter(c=>okCat(c)&&match(c));
    const mine=q?S.sets.filter(st=>fold(st.title).includes(q)||st.cards.some(c=>fold(c.t+' '+c.d).includes(q))):[];
    $('res').innerHTML=`${mine.length?`<div class="shead"><h2>Setlerinde (${mine.length})</h2></div><div class="hscroll">${mine.map(mineCard).join('')}</div>`:''}
    <div class="shead"><h2>Hazır setler (${cats.length})</h2></div>
    ${cats.length?`<div class="cgrid">${cats.map(c=>catCard(c,q)).join('')}</div>`:`<div class="empty"><h2>Sonuç yok</h2><p class="muted">Başka bir kelime dene ya da kendi setini oluştur.</p><button class="btn pri" id="exNew">+ Yeni set</button></div>`}
    ${C.enabled?`<div class="shead"><h2>Topluluk setleri</h2></div><div id="comm" class="cgrid"><p class="muted">Yükleniyor…</p></div>`:`<div class="soon"><b>Topluluk setleri yakında</b><span>Diğer kullanıcıların paylaştığı setler burada görünecek.</span></div>`}`;
    if(C.enabled)loadComm($('comm'),exQ);
    bindCards($('res'));$('exNew')&&($('exNew').onclick=()=>$('newSet').click());
  };
  draw();
  let t=null;$('eq').oninput=e=>{exQ=e.target.value;clearTimeout(t);t=setTimeout(draw,150)};
  $('es').onsubmit=e=>{e.preventDefault();$('eq').blur()};
  $('exT').onclick=e=>{const b=e.target.closest('[data-t]');if(b){exTab=b.dataset.t;explore()}};
  $('vExplore').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{exCat=b.dataset.c;$('vExplore').querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('on',x===b));draw()});
}

const pv=$('preview');
/* TOPLULUK */
let commReq=0;
function commCard(x){
  const local=S.sets.find(s=>s.communityId===x.id);
  return `<button class="sc" data-cpv="${esc(x.id)}"><b>${esc(x.title)}</b>
  <span class="meta">${esc([pair({from:x.from_lang,to:x.to_lang}),x.card_count+' kart'].filter(Boolean).join(' · '))}</span>
  ${x.description?`<span class="ds">${esc(x.description)}</span>`:''}
  <span class="ft"><em>@${esc(x.author_name||'anonim')}</em>${x.copies?`<em>${x.copies} kez eklendi</em>`:''}${local?'<em class="ok">✓ Kütüphanende</em>':''}</span></button>`;
}
async function loadComm(el,q,limit=24){
  const n=++commReq;
  try{const list=await C.search(q,limit);if(n!==commReq&&q!=='')return;
    el.innerHTML=list.length?list.map(commCard).join(''):`<p class="muted">${q?'Toplulukta bu aramaya uyan set yok.':'Henüz paylaşılan set yok. İlk paylaşan sen ol!'}</p>`;
    el.querySelectorAll('[data-cpv]').forEach(b=>b.onclick=()=>commPreview(b.dataset.cpv));
  }catch(e){el.innerHTML=`<p class="muted">${esc(e.message)}</p>`}
}
async function commPreview(id){
  $('pvBody').innerHTML='<p class="muted" style="padding:20px 0">Yükleniyor…</p>';pv.showModal();
  let x;try{x=await C.getSet(id)}catch(e){$('pvBody').innerHTML=`<div class="pvh"><span></span><button class="btn" id="pvX">Kapat</button></div><p>${esc(e.message)}</p>`;$('pvX').onclick=()=>pv.close();return}
  const local=S.sets.find(s=>s.communityId===id);
  const cards=Array.isArray(x.cards)?x.cards.filter(c=>Array.isArray(c)):[];
  $('pvBody').innerHTML=`<div class="pvh"><span class="lv">Topluluk</span><button class="btn" id="pvX">Kapat</button></div>
  <h2 id="pvH">${esc(x.title)}</h2><p class="meta">${esc(['@'+(x.author_name||'anonim'),pair({from:x.from_lang,to:x.to_lang}),cards.length+' kart',x.copies?x.copies+' kez eklendi':''].filter(Boolean).join(' · '))}</p>
  ${x.description?`<p>${esc(x.description)}</p>`:''}
  <ol class="pvl">${cards.map(([t,d])=>`<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>
  <div class="pvf"><button class="lnk" id="pvRep">Bildir</button><span class="sp"></span>${local?`<button class="btn pri" id="pvGo">Çalışmaya başla</button>`:`<button class="btn pri" id="pvAdd">Kütüphaneme ekle</button>`}</div>`;
  $('pvX').onclick=()=>pv.close();
  $('pvRep').onclick=async()=>{if(!C.user()){pv.close();needLogin();return}
    const b=$('pvRep');try{await C.report(id,'uygunsuz içerik');b.textContent='Bildirildi, teşekkürler';b.disabled=true}catch(e){b.textContent=e.message}};
  if($('pvGo'))$('pvGo').onclick=()=>{pv.close();openSet(local.id)};
  if($('pvAdd'))$('pvAdd').onclick=()=>{
    const st={id:uid(),communityId:id,title:String(x.title),from:x.from_lang||'',to:x.to_lang||'',best:null,cards:cards.map(([t,d])=>({id:uid(),t:String(t??''),d:String(d??''),box:1}))};
    S.sets.push(st);save();tap(true);C.countCopy(id);pv.close();openSet(st.id);
  };
  $('pvBody').scrollTop=0;
}

function preview(id){
  const c=CATALOG.find(x=>x.id===id);if(!c)return;
  const mine=owned(id);
  $('pvBody').innerHTML=`<div class="pvh"><span class="lv">${esc(c.level)}</span><button class="btn" id="pvX">Kapat</button></div>
  <h2 id="pvH">${esc(c.title)}</h2><p class="meta">${esc([pair(c),c.cards.length+' kart'].filter(Boolean).join(' · '))}</p><p>${esc(c.desc)}</p>
  <div class="tags">${c.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>
  <ol class="pvl">${c.cards.map(([t,d])=>`<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>
  <div class="pvf"><span class="muted">Flash Cards hazır seti</span><span class="sp"></span>${mine?`<button class="btn pri" id="pvGo">Çalışmaya başla</button>`:`<button class="btn pri" id="pvAdd">Kütüphaneme ekle</button>`}</div>`;
  $('pvX').onclick=()=>pv.close();
  if($('pvGo'))$('pvGo').onclick=()=>{pv.close();openSet(mine.id)};
  if($('pvAdd'))$('pvAdd').onclick=()=>{
    const st={id:uid(),catalogId:c.id,title:c.title,from:c.from,to:c.to,best:null,cards:c.cards.map(([t,d])=>({id:uid(),t,d,box:1}))};
    S.sets.push(st);save();tap(true);pv.close();openSet(st.id);
  };
  pv.showModal();$('pvBody').scrollTop=0;
}
pv.addEventListener('click',e=>{if(e.target===pv)pv.close()});
$('logoHome').onclick=()=>go('home');$('logoHome').onkeydown=e=>{if(e.key==='Enter')go('home')};
$('bnav').onclick=e=>{const b=e.target.closest('[data-v]');if(b)go(b.dataset.v)};
onBack(()=>{
  if(pv.open){pv.close();return true}
  if(dlg.open){dlg.close();return true}
  if(S.view==='learn'&&L.back())return true;
  if(S.view==='notes'&&N.back())return true;
  if(S.view==='profile'){go(S.prev&&S.prev!=='profile'?S.prev:'home');return true}
  if(S.view!=='home'){go('home');return true}
  return false;
});


/* PAYLAŞ */
function shareBox(st,msg=''){
  const box=$('shr');if(!box)return;const u=C.user();
  if(!u||!u.username){box.innerHTML=`<h3>Toplulukla paylaş</h3><div class="row"><span class="muted">Setini başkaları da kullansın. Bunun için giriş yapman gerekiyor.</span><span class="sp"></span><button class="btn" id="lgn">Giriş yap</button></div>`;$('lgn').onclick=needLogin;return}
  box.innerHTML=`<h3>Toplulukla paylaş</h3>
  <p class="muted" style="margin:0 0 8px">${st.sharedId?'Bu set toplulukta yayında. Değişikliklerini yayınlamak için güncelle.':'Paylaşınca herkes Keşfet\'te görüp kendi kütüphanesine ekleyebilir.'}</p>
  <textarea class="inp" id="sdesc" maxlength="500" placeholder="Kısa açıklama (isteğe bağlı): kime, hangi sınav için…" style="min-height:70px">${esc(st.desc||'')}</textarea>
  <div class="row" style="margin-top:8px"><button class="btn pri" id="sbtn">${st.sharedId?'Paylaşımı güncelle':'Paylaş'}</button>${st.sharedId?'<button class="btn" id="sdel">Paylaşımdan kaldır</button>':''}<span class="muted" id="smsg">${esc(msg)}</span></div>`;
  $('sdesc').oninput=e=>{st.desc=e.target.value;save()};
  $('sbtn').onclick=async()=>{$('sbtn').disabled=true;$('smsg').textContent='Gönderiliyor…';
    try{const r=await C.share(st,st.desc||'');st.sharedId=r.id;st.sharedHidden=!!r.hidden;save();tap(!r.hidden);shareBox(st,r.hidden?(r.hidden_reason==='otomatik'?'Sette uygunsuz bir ifade bulundu, set gizlendi. Düzeltip yeniden güncellediğinde otomatik açılır.':'Bu set bildirimler nedeniyle incelemede.'):'Yayında ✓')}catch(e){$('smsg').textContent=e.message;$('sbtn').disabled=false}};
  if($('sdel'))$('sdel').onclick=async()=>{try{await C.unshare(st.id);delete st.sharedId;save();shareBox(st,'Paylaşımdan kaldırıldı.')}catch(e){$('smsg').textContent=e.message}};
}
const modes={cards,learn,match,test,edit};
function render(reset){renderTop();renderBox();clearInterval(tick);modes[S.mode](reset)}
$('tabs').onclick=e=>{const m=e.target.dataset.m;if(!m)return;S.mode=m;save();render(true)};
$('sets').onclick=e=>{const id=e.target.dataset.id;if(!id)return;S.cur=id;save();render(true)};
panel.addEventListener('click',e=>{const g=e.target.dataset.go;if(g){S.mode=g;save();render(true)}});
$('newSet').onclick=()=>{const s={id:uid(),title:'Yeni set',from:'en',to:'tr',best:null,cards:[{id:uid(),t:'',d:'',box:1}]};S.sets.push(s);S.cur=s.id;S.mode='edit';go('study');$('st').select()};
C.init(()=>{if(S.view==='profile')account();fire();refreshView()}).then(()=>{if(C.enabled)refreshView()}).catch(()=>{});
const N=initNotes({$,esc,S,save,uid,toast,gain});
const L=initLessons({$,esc,shuf,S,save,tap,openSet,go,gain,owned:id=>S.sets.find(s=>s.catalogId===id),
  addSet:({catalogId,title,from,to,cards})=>{const st={id:uid(),catalogId,title,from,to,best:null,cards:cards.map(([t,d])=>({id:uid(),t,d,box:1}))};S.sets.push(st);save();return st}});
if(!['home','learn','explore','study','notes'].includes(S.view)&&!pageById(S.ui,S.view))S.view='home';
fire();remind();
applyLogo();initLayout(()=>S.ui,save);go(S.view);
const intro=$('intro');
const endIntro=()=>{if(!intro.isConnected||intro.classList.contains('out'))return;intro.classList.add('out');setTimeout(()=>intro.remove(),700)};
intro.addEventListener('click',endIntro);
setTimeout(endIntro,matchMedia('(prefers-reduced-motion: reduce)').matches?200:2500);
}

start();
initNative();
