import { chars } from './chars.js';
import { loadState, saveState } from './storage.js';
import { isNative, tap, scheduleReminders, remindPermission, initNative, setBarColor, goalText, remindText } from './native.js';
import { initProg, addXP, streak, todayXP, doneToday, week, GOALS, today as dayKey } from './progress.js';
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
import { PLUS, COURSES } from './courses.js';
import { makeLink, readLink, sendLink } from './sharelink.js';
import { initPractice } from './practice.js';
import { initAI } from './ai.js';
import { AVATARS, avatarSVG } from './avatars.js';
import { putImg, delImg, imgURL } from './imgstore.js';

async function start(){
const KEY='kartkutusu.v1';
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>String(s).toLocaleLowerCase('tr').replace(/[.,;:!?()"']/g,'').replace(/\s+/g,' ').trim();
const mk=(title,pairs,from,to)=>({id:uid(),sample:true,title,from,to,best:null,cards:pairs.map(([t,d],i)=>({id:uid(),t,d,box:i%5===0?3:i%3===0?2:1}))});
const sample=()=>[
 mk('İngilizce: Seyahat',[['departure','kalkış'],['arrival','varış'],['luggage','bagaj'],['boarding pass','biniş kartı'],['delay','rötar, gecikme'],['customs','gümrük'],['round trip','gidiş-dönüş'],['accommodation','konaklama'],['itinerary','seyahat planı'],['exchange rate','döviz kuru'],['layover','aktarma molası'],['sightseeing','gezip görme']],'en','tr'),
 mk('Biyoloji: Hücre',[['Mitokondri','Hücrenin enerji (ATP) üreten organeli'],['Ribozom','Protein sentezinin yapıldığı yapı'],['Çekirdek','Kalıtım materyalini (DNA) taşıyan bölüm'],['Kloroplast','Bitki hücresinde fotosentezin gerçekleştiği organel'],['Golgi cisimciği','Maddeleri paketleyip salgılayan organel'],['Lizozom','Hücre içi sindirim yapan enzim kesesi'],['Hücre zarı','Madde giriş çıkışını denetleyen seçici geçirgen yapı'],['Koful','Su ve besin depolayan kese']],'','')
];
let S=await loadState(KEY);
if(!S||!Array.isArray(S.sets)){S={sets:sample(),cur:null,mode:'cards'};}
if(!S.sets.length)S.sets=sample();
if(!S.sets.find(s=>s.id===S.cur))S.cur=S.sets[0].id;
const save=()=>saveState(KEY,S);
for(const x of S.sets)if(!x.sample&&!x.catalogId&&!x.communityId&&((x.title==='İngilizce: Seyahat'&&x.cards.length===12)||(x.title==='Biyoloji: Hücre'&&x.cards.length===8)))x.sample=true;
S.ui=Object.assign({theme:'system',pal:'sari',sfx:true},S.ui);
if(!PALETTES[S.ui.pal])S.ui.pal='sari';
setSfx(S.ui.sfx);
initProg(S);
S.boxes=Array.isArray(S.boxes)?S.boxes:[];
S.classes=Array.isArray(S.classes)?S.classes:[];
S.log=Array.isArray(S.log)?S.log:[];
S.rem=Object.assign({on:!!S.remind,h:20,m:0,goalOn:false,gh:9,gm:0},S.rem);delete S.remind;
const theme=()=>setBarColor(applyTheme(S.ui.theme,S.ui.pal));
theme();
const set=()=>S.sets.find(s=>s.id===S.cur);
const $=id=>document.getElementById(id);
const panel=$('panel');
let run={};let tick=null;
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2800)}
function fire(){const s=streak(S),x=todayXP(S),g=S.prog.goal;$('fireN').textContent=s;$('fireR').setAttribute('stroke-dasharray',`${Math.min(100,x/g*100)} 100`);$('fire').classList.toggle('done',x>=g);$('fire').setAttribute('aria-label',`Seri ${s} gün, bugün ${Math.min(x,g)}/${g} puan`);paintAva();bell()}
function remind(){webNotify();return scheduleReminders({...S.rem,goal:S.prog.goal,due:dueIn(S.sets).length,gd:goalsDue(),streak:streak(S),skipToday:doneToday(S)})}
const goalsDue=()=>(S.goals||[]).filter(g=>!g.done&&g.due===dayKey()).map(g=>g.t);
/* Web: uygulama açıkken aynı iki bildirim (sabah hedef, akşam hatırlatma); günde en fazla 2 */
async function webNotify(){
  if(isNative||typeof Notification==='undefined'||Notification.permission!=='granted'||(!S.rem.on&&!S.rem.goalOn))return;
  const d=new Date(),k=d.toDateString();if(!S.nSent||S.nSent.d!==k)S.nSent={d:k,g:0,r:0};
  const mins=d.getHours()*60+d.getMinutes(),done=doneToday(S),out=[];
  if(S.rem.goalOn&&!S.nSent.g&&!done&&mins>=S.rem.gh*60+S.rem.gm){S.nSent.g=1;out.push(['Kart Kutusu · Günün hedefi',goalText(S.prog.goal,dueIn(S.sets).length,0,goalsDue())])}
  if(S.rem.on&&!S.nSent.r&&!done&&mins>=S.rem.h*60+S.rem.m){S.nSent.r=1;out.push(['Kart Kutusu',remindText(streak(S))])}
  if(!out.length)return;save();
  const reg=await navigator.serviceWorker?.getRegistration?.().catch(()=>null);
  for(const [t,body] of out.slice(-1)){const o={body,icon:'icon-192.png',tag:'kk-'+t.length};try{reg?await reg.showNotification(t,o):new Notification(t,o)}catch{}}
}
setInterval(()=>{if(!document.hidden)webNotify()},5*60e3);document.addEventListener('visibilitychange',()=>{if(!document.hidden)webNotify()});
function checkAch(){const won=achievements().filter(x=>x[3]>=x[4]).map(x=>x[1]);if(!Array.isArray(S.ach)){S.ach=won;return}const nw=won.filter(x=>!S.ach.includes(x));S.ach=won;if(nw.length){sfx('level');setTimeout(()=>toast('🏅 Yeni başarı: '+nw.join(', ')),1200)}}
function gain(n=1){setTimeout(checkAch,0);if(addXP(S,n)){sfx('level');tap(true);toast(`🔥 Günlük hedef tamam! Seri: ${streak(S)} gün`);$('fire').classList.add('pop');setTimeout(()=>$('fire').classList.remove('pop'),900);remind()}save();fire()}
let sDay=null;
const FLAME=['Kıvılcım','Kıvılcım','Küçük alev','Alev','Güçlü alev','Büyük alev','Kor ateş','Efsane alev'];
function dayInfo(k){const xp=S.prog.days[k]||0,g=S.prog.goal,r=(S.qh||{})[k],isT=k===dayKey();
  const qs=quests(k),done=isT?dq().claimed:(r?r.c:[]),cards=isT?dq().cards:(r?r.n:null);
  const dt=new Date(k+'T00:00').toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'});
  return `<div class="sday"><div class="row"><b>${isT?'Bugün':dt}</b><span class="sp"></span><span class="${xp>=g?'okc':'muted'}">${xp>=g?'🔥 Hedef tamam':'Hedef tamamlanmadı'}</span></div>
  <div class="sdx"><span><b>${xp}</b>/${g} puan</span>${cards!=null?`<span><b>${cards}</b> kart</span>`:''}<span><b>${done.length}</b>/3 görev</span></div>
  <ul class="sdq">${qs.map(id=>{const ok=done.includes(id);return `<li class="${ok?'ok':''}"><i aria-hidden="true">${ok?'✓':QUESTS[id].ic}</i>${esc(QUESTS[id].t())}</li>`}).join('')}</ul>
  ${!r&&!isT&&!xp?'<p class="muted">Bu gün çalışma yapılmadı.</p>':''}</div>`}
function streakCard(){const w=week(S),s=streak(S),x=todayXP(S),g=S.prog.goal,on=doneToday(S),lv=Math.min(7,s);
  const dg=quests()[1],dp=QUESTS[dg].p(),dok=dp[0]>=dp[1];
  return `<div class="strk"><div class="sflame f${lv} ${on?'on':''} ${lv>=7?'max':''}" title="${FLAME[lv]}${lv<7?` · ${7-lv} gün sonra en büyük hâline gelir`:''}"><span class="fl" aria-hidden="true">🔥</span><b>${s}</b><small>günlük seri</small>${lv>=7?'<em>MAKS</em>':''}</div>
  <div class="sbody"><div class="row"><b>${on?'Bugünkü hedef tamam!':`Bugün ${x}/${g} puan`}</b><span class="sp"></span><span class="muted">En iyi: ${S.prog.best} gün</span></div>
  <div class="prog"><b style="width:${Math.min(100,x/g*100)}%"></b></div>
  <div class="dgoal ${dok?'ok':''}"><span aria-hidden="true">${dok?'✓':QUESTS[dg].ic}</span><span class="dgt"><small>Günün hedefi</small><b>${esc(QUESTS[dg].t())}</b></span><em>${dok?'+5 ✓':`${dp[0]}/${dp[1]}`}</em></div>
  <div class="wk">${w.map(d=>`<button data-sday="${d.k}" class="${d.met?'met':''} ${d.today?'td':''} ${sDay===d.k?'sel':''}" title="${d.k}: ${d.xp} puan" aria-pressed="${sDay===d.k}"><i>${d.met?'🔥':''}</i>${d.label}</button>`).join('')}</div>
  ${sDay?dayInfo(sDay):''}</div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sday]');if(!b)return;const c=b.closest('.strk');sDay=sDay===b.dataset.sday?null:b.dataset.sday;const t=document.createElement('div');t.innerHTML=streakCard();c.replaceWith(t.firstElementChild)});

function renderTop(){
  $('sets').innerHTML=S.sets.map(s=>`<button data-id="${esc(s.id)}" class="${s.id===S.cur?'on':''}">${esc(s.title||'Adsız set')}</button>`).join('');
  const st=set();
  $('title').textContent=st.title||'Adsız set';
  const m=st.cards.filter(c=>c.box>=5).length;
  const bx=boxOf(st);$('sub').innerHTML=`${bx?`<button class="lnk inl" id="subBox">📦 ${esc(bx.title)}</button> · `:''}${st.cards.length} kart · ${m} tanesi tam öğrenildi`;
  if(bx)$('subBox').onclick=()=>openBox(bx.id);
  for(const b of $('tabs').children)b.classList.toggle('on',b.dataset.m===S.mode);
  const on=$('sets').querySelector('.on');if(on)$('sets').scrollLeft=on.offsetLeft-$('sets').offsetLeft-16;
}
const BOXN=['Her gün','2 günde bir','4 günde bir','Haftada bir','Öğrenildi'];
function renderBox(){
  const st=set(),n=st.cards.length||1;
  const counts=[1,2,3,4,5].map(b=>st.cards.filter(c=>c.box===b).length);
  $('box').innerHTML=`<h2>Tekrar bölmeleri</h2><div class="muted">Bildiğin kart bir sonraki bölmeye geçer ve aralığı dolunca yeniden sorulur; yanlışlar başa döner. Bugün tekrar zamanı gelen: <b>${due(st)}</b></div>
  <div class="slots">${counts.map((c,i)=>{const col=`color-mix(in oklab,var(--yel) ${i*25}%,var(--blu))`;const k=Math.min(c,10);
   return `<div class="slot" style="--c:${col}"><b>Bölme ${i+1}<span>${BOXN[i]}</span></b><div class="pile">${Array.from({length:k},(_,j)=>`<i style="left:${j*9}px;background:${col};opacity:${.55+.45*(j+1)/k}"></i>`).join('')}</div><div class="cnt">${c}</div></div>`}).join('')}</div>
  <div class="mast"><div class="row"><span>Ustalık</span><span class="sp"></span><b>${Math.round(st.cards.reduce((a,c)=>a+(c.box-1),0)/(n*4)*100)}%</b></div><div class="prog"><b style="width:${st.cards.reduce((a,c)=>a+(c.box-1),0)/(n*4)*100}%"></b></div></div>
  <div class="row" style="margin-top:14px">${st.cards.filter(isHard).length?`<button class="btn yel" id="hardGo">Zorlandıkların (${st.cards.filter(isHard).length})</button>`:''}<button class="btn" id="resetBox">Bölmeleri sıfırla</button></div>`;
  if($('hardGo'))$('hardGo').onclick=()=>{libBox=null;startReview([st],st.title+' · zorlandıkların',true)};
  $('resetBox').onclick=()=>{st.cards.forEach(c=>{c.box=1;delete c.next});save();render()};
}

/* BAŞARILAR: ilerlemeden hesaplanan rozetler [ikon, ad, açıklama, şu an, hedef] */
function achievements(){
  const learned=S.sets.reduce((a,x)=>a+x.cards.filter(c=>c.box>=4).length,0);
  const own=S.sets.filter(x=>!x.sample&&!x.catalogId&&!x.communityId&&!x.shared&&x.cards.length>=5).length;
  const de=S.de||{},units=Object.values(de.units||{}).filter(x=>x.done).length;
  const boxed=S.sets.length>=3&&S.sets.every(x=>x.kid);
  const fast=S.sets.some(x=>x.best&&x.best<20);
  return [
    ['✍️','İlk set','En az 5 kartlık kendi setini oluştur',own,1],
    ['📦','Düzenli','Bir kutu oluştur',S.boxes.length,1],
    ['🗄️','Her şey yerli yerinde','En az 3 setinin hepsini kutulara koy',boxed?1:0,1],
    ['🔥','Isınma','3 günlük seri yap',S.prog.best,3],
    ['⚡','Bir hafta','7 günlük seri yap',S.prog.best,7],
    ['🏆','Alışkanlık','30 günlük seri yap',S.prog.best,30],
    ['🧠','Elli kart','50 kartı 4. bölmeye taşı',learned,50],
    ['📚','Kelime avcısı','250 kartı 4. bölmeye taşı',learned,250],
    ['🏁','Seviye belli','Almanca seviye testini çöz',de.placedAt?1:0,1],
    ['🎓','İlk ünite','Bir Almanca ünitesini bitir',units,1],
    ['🚀','On ünite','10 Almanca ünitesini bitir',units,10],
    ['⏱️','Şimşek','Eşleştir oyununu 20 saniyenin altında bitir',fast?1:0,1],
  ];
}
function achBox(){const a=achievements(),n=a.filter(x=>x[3]>=x[4]).length;
  return `<div class="sec" id="ach"><div class="row"><h3 style="margin:0">Başarıların</h3><span class="sp"></span><span class="muted">${n} / ${a.length}</span></div>
  <div class="achs">${a.map(([i,t,d,v,g])=>{const ok=v>=g;return `<div class="ach${ok?' on':''}" title="${esc(d)}"><span class="ai" aria-hidden="true">${i}</span><b>${esc(t)}</b><span>${esc(d)}</span>${ok?'<em>✓ Kazanıldı</em>':g>1?`<span class="prog"><b style="width:${Math.min(100,v/g*100)}%"></b></span><em>${Math.min(v,g)} / ${g}</em>`:'<em>Kilitli</em>'}</div>`}).join('')}</div></div>`}

/* AYARLAR */
const dlg=$('settings');
/* BİLDİRİM AYARLARI: Ayarlar'da ve Aktiviteler'de aynı blok (px: id öneki) */
const hm=(h,m)=>`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
function notifHTML(px){return `<p class="muted" style="margin:0 0 10px">Hedeflerin ve hatırlatmalar bildirim olarak gelir. En fazla günde 2 bildirim; hedefini tamamladığın gün hiç gelmez.${isNative?'':' Web\'de bildirimler sayfa açıkken gösterilir; tam deneyim için telefon uygulamasını kullan.'}</p>
  <div class="nrow"><span><b>🎯 Hedef bildirimi</b><em>Sabah günün hedefini, görevlerini ve son günü gelen hedeflerini hatırlatır</em></span><input type="time" class="inp" id="${px}goalT" value="${hm(S.rem.gh,S.rem.gm)}" aria-label="Hedef bildirimi saati"><label class="tgl"><input type="checkbox" id="${px}goalN" ${S.rem.goalOn?'checked':''}><i aria-hidden="true"></i><span class="vh">Hedef bildirimi</span></label></div>
  <div class="nrow"><span><b>🔔 Günlük hatırlatma</b><em>Hedefin tamamlanmadıysa akşam serini korumanı hatırlatır</em></span><input type="time" class="inp" id="${px}remT" value="${hm(S.rem.h,S.rem.m)}" aria-label="Hatırlatma saati"><label class="tgl"><input type="checkbox" id="${px}remN" ${S.rem.on?'checked':''}><i aria-hidden="true"></i><span class="vh">Günlük hatırlatma</span></label></div>
  <p class="muted" id="${px}nMsg" style="margin:8px 0 0"></p>`}
function bindNotif(px){
  const msg=t=>{const m=$(px+'nMsg');if(m)m.textContent=t};
  const tog=(id,key)=>$(px+id).onchange=async e=>{const on=e.target.checked;if(on&&!(await remindPermission())){e.target.checked=false;msg(isNative?'Bildirim izni verilmedi. Telefon ayarlarından izin verebilirsin.':'Tarayıcı bildirim izni vermedi ya da desteklemiyor.');return}S.rem[key]=on;save();await remind();msg(on?'Açıldı ✓':'Kapatıldı')};
  tog('goalN','goalOn');tog('remN','on');
  const tm=(id,hk,mk)=>$(px+id).onchange=e=>{const [h,m]=e.target.value.split(':').map(Number);if(isNaN(h))return;S.rem[hk]=h;S.rem[mk]=m||0;msg(S.rem.gh*60+S.rem.gm>=S.rem.h*60+S.rem.m?'İpucu: hedef bildirimi, hatırlatmadan önce olsun.':'Saat kaydedildi ✓');save();remind()};
  tm('goalT','gh','gm');tm('remT','h','m');
}
function settings(msg=''){
  const u=C.user&&C.user();const words=S.sets.reduce((a,x)=>a+x.cards.filter(c=>c.box>=4).length,0);
  $('setBody').innerHTML=`<div class="phead"><button class="avbtn" data-avpick aria-label="Profil fotoğrafını değiştir">${avaEl('big')}<i aria-hidden="true">${CAM}</i></button><div><h1 id="setH">${u&&u.username?'@'+esc(u.username):'Profil'}</h1><p class="muted">${S.de&&S.de.level?'Almanca seviyen: <b>'+esc(S.de.level)+'</b>':'Seviye testini henüz çözmedin'}</p></div></div>
  <div class="pstats"><div><b>🔥 ${streak(S)}</b><span>günlük seri</span></div><div><b>${S.prog.best}</b><span>en uzun seri</span></div><div><b>${todayXP(S)}/${S.prog.goal}</b><span>bugünkü puan</span></div><div><b>${words}</b><span>iyi bilinen kart</span></div></div>
  <div class="sec" id="hesap"><h3>Hesap</h3><div class="arow"><button class="avbtn" data-avpick aria-label="Profil fotoğrafını değiştir">${avaEl('')}</button><div><b>Profil fotoğrafı</b><div class="muted">Kameradan çek, galeriden seç ya da hazır avatarlardan birini kullan.</div></div><button class="btn" data-avpick>Değiştir</button></div>${C.enabled?'<div id="acct"></div>':''}</div>
  ${streakCard()}
  ${achBox()}
  <div class="sec"><h3>Günlük hedef</h3><p class="muted" style="margin:0 0 8px">Her doğru cevap 2, her kart 1 puan. Hedefi tamamladığın günler serini uzatır.</p><div class="seg">${GOALS.map(([n,t])=>`<button data-goal="${n}" class="${S.prog.goal===n?'on':''}">${t}<small>${n} puan</small></button>`).join('')}</div></div>
  <div class="sec" id="notifSec"><h3>Bildirimler</h3>${notifHTML('s')}</div>
  <div class="sec"><h3>Görünüm</h3><div class="seg">${MODES.map(([k,n])=>`<button data-th="${k}" class="${S.ui.theme===k?'on':''}">${n}</button>`).join('')}</div></div>
  <div class="sec"><h3>Renk teması</h3><div class="sw">${Object.entries(PALETTES).map(([k,p])=>`<button data-pal="${k}" class="${S.ui.pal===k?'on':''}"><i><s style="background:${p.field}"></s><s style="background:${p.act[0]}"></s><s style="background:${p.acc}"></s></i>${p.name}</button>`).join('')}</div></div>
  <div class="sec"><h3>Ses efektleri</h3><div class="row"><span class="muted">Doğru/yanlış ve tamamlama sesleri.</span><span class="sp"></span><button class="btn ${S.ui.sfx?'yel':''}" id="sfxT">${S.ui.sfx?'Açık':'Kapalı'}</button></div></div>
  <div class="sec"><h3>Yedek</h3><div class="muted">Tüm setlerini dosya olarak sakla ya da başka cihaza taşı.</div>
  <div class="row" style="margin-top:10px"><button class="btn" id="exp">Dışa aktar</button><label class="btn" for="impf" tabindex="0">Yedekten yükle</label><input type="file" id="impf" accept=".json,application/json" hidden></div><div id="bkmsg" class="muted" style="margin-top:8px">${esc(msg)}</div></div>
  <div class="sec muted">Kart Kutusu · sürüm 1.2 · <a href="gizlilik.html" target="_blank" rel="noopener">Gizlilik ve KVKK</a> · <a href="kosullar.html" target="_blank" rel="noopener">Kullanım koşulları</a><br><small>Almanca sesler: Piper (Kerstin — CC0); diyaloglardaki erkek sesleri: Kyutai Pocket TTS (CC BY 4.0).</small></div>`;
  if(C.enabled)account();
  hydAva($('setBody'));
  $('setBody').querySelectorAll('[data-goal]').forEach(b=>b.onclick=()=>{S.prog.goal=+b.dataset.goal;save();fire();remind();settings()});
  $('sfxT').onclick=()=>{S.ui.sfx=!S.ui.sfx;setSfx(S.ui.sfx);save();sfx('ok');settings()};
  $('setBody').querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{S.ui.theme=b.dataset.th;save();theme();settings()});
  $('setBody').querySelectorAll('[data-pal]').forEach(b=>b.onclick=()=>{S.ui.pal=b.dataset.pal;save();theme();renderBox();settings()});
  $('exp').onclick=async()=>{try{await exportBackup(S);$('bkmsg').textContent='Yedek hazırlandı.'}catch(e){if(!/cancel/i.test(e.message))$('bkmsg').textContent='Dışa aktarılamadı: '+e.message}};
  $('impf').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const sets=await readBackup(f);if(!sets.length)throw new Error('Dosyada set yok.');
    for(const b of sets.boxes||[])if(!S.boxes.some(x=>x.id===b.id))S.boxes.push(b);
    for(const c of sets.classes||[])if(!S.classes.some(x=>x.id===c.id))S.classes.push(c);
    const ids=new Set(S.sets.map(x=>x.id));let n=0;for(const x of sets){if(ids.has(x.id))S.sets=S.sets.map(y=>y.id===x.id?x:y);else S.sets.push(x);n++}
    save();render(true);settings(n+' set yüklendi.')}catch(err){$('bkmsg').textContent='Yüklenemedi: '+err.message}};
  bindNotif('s');
}

/* HESAP */
let authMode='in';
function account(msg=''){
  const box=$('acct');if(!box)return;const u=C.user();
  if(u&&u.username){
    box.innerHTML=`<div class="row"><div><b>@${esc(u.username)}</b><div class="muted">${esc(u.email||'')}</div></div><span class="sp"></span><button class="btn" id="out">Çıkış yap</button></div>`;
    $('out').onclick=async()=>{await C.signOut();account();refreshView()};return;
  }
  if(u&&!u.username){
    box.innerHTML=`<h3>Kullanıcı adını seç</h3><p class="muted" style="margin:0 0 8px">Paylaştığın setlerde bu ad görünür.</p><form id="unf" class="row"><input class="inp" id="un" style="flex:1" placeholder="ör. deniz.ogrenci" autocomplete="username"><button class="btn pri">Kaydet</button></form><div class="muted amsg" id="amsg"></div>`;
    $('unf').onsubmit=async e=>{e.preventDefault();try{await C.setUsername($('un').value);account();refreshView()}catch(err){$('amsg').textContent=err.message}};return;
  }
  box.innerHTML=`<p class="muted" style="margin:0 0 10px">Setlerini paylaşmak için hesap aç. Topluluk setlerine göz atmak için hesap gerekmez.</p>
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
function refreshView(){if(S.view==='lib')lib();else if(S.view==='home')home();else if(S.view==='explore')explore();else if(S.mode==='edit')edit()}
function needLogin(){go('profile');setTimeout(()=>$('acct')?.scrollIntoView({block:'start'}),50)}
$('fire').onclick=()=>go('profile');
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});

// Aralıklı tekrar: bildiğin kart bir bölme ilerler ve bölmenin aralığı kadar sonra yeniden sorulur; bilemediğin 1. bölmeye döner.
const DAY=864e5,GAP=[0,1,2,4,7,30];// bölme → gün (1. bölme: aynı gün)
const isDue=(c,now=Date.now())=>(c.t||c.d)&&(c.next?c.next<=now:c.box===1);
const isHard=c=>(c.miss||0)>=2&&c.box<4&&(c.t||c.d);
function grade(c,ok){dq();S.dq.cards++;if(ok&&isHard(c))S.dq.hard++;setTimeout(checkQuests,0);if(!ok)c.miss=(c.miss||0)+1;else if(c.miss>=2)c.miss=1;/* doğru bilinen kart zorlandıklarından çıkar; tekrar yanlışta geri döner */c.box=ok?Math.min(5,c.box+1):1;c.next=ok?Date.now()+GAP[c.box]*DAY:Date.now()}
function move(c,ok){grade(c,ok);tap(ok);gain(1);renderBox();renderTop()}
const order=cards=>shuf(cards).sort((a,b)=>(isDue(b)-isDue(a))||(a.box-b.box));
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
  <div class="q">${esc(c.t)}</div><div class="opts">${o.map((x,k)=>`<button class="opt" data-k="${k}"><kbd>${k+1}</kbd>${esc(x.d)}</button>`).join('')}</div>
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
  if(reset||run.m!=='test'){const d=shuf(all).slice(0,10);run={m:'test',qs:d.map((c,i)=>({c,type:i%2?'write':'mc',o:i%2?null:opts(c,all),a:null})),done:false,cur:0}}
  if(run.done){
    const r=run.qs.filter(q=>q.ok).length;
    panel.innerHTML=`<div class="row" style="align-items:end"><div><div class="big">%${Math.round(r/run.qs.length*100)}</div><p class="muted" style="margin:4px 0 0">${run.qs.length} sorudan ${r} doğru</p></div><span class="sp"></span><button class="btn pri" id="again">Yeni test</button></div>
    ${run.qs.map((q,i)=>`<div class="tq"><p>${i+1}. ${esc(q.type==='mc'?q.c.t:q.c.d)}</p><div class="fb ${q.ok?'ok':'no'}">${q.ok?'✓ Doğru':'✗ Senin cevabın: '+esc(q.a||'(boş)')} · Doğru cevap: <b>${esc(q.type==='mc'?q.c.d:q.c.t)}</b></div></div>`).join('')}`;
    $('again').onclick=()=>test(true);return;
  }
  panel.innerHTML=`<div class="row"><h2>Test</h2><span class="sp"></span><span class="muted">${run.qs.length} soru · çoktan seçmeli ve yazılı<span class="keys"> · klavyede 1–4 ile şık seç</span></span></div>
  ${run.qs.map((q,i)=>q.type==='mc'?`<div class="tq ${run.cur===i?'act':''}" id="tq${i}"><p>${i+1}. ${esc(q.c.t)}</p><div class="opts">${q.o.map((x,k)=>`<button class="opt ${q.a===x.d?'sel':''}" data-q="${i}" data-k="${k}"><kbd>${k+1}</kbd>${esc(x.d)}</button>`).join('')}</div></div>`
   :`<div class="tq ${run.cur===i?'act':''}" id="tq${i}"><p>${i+1}. ${esc(q.c.d)}</p><input class="inp" id="w${i}" data-q="${i}" placeholder="Terimi yaz" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(q.a||'')}">${chars('w'+i)}</div>`).join('')}
  <div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn pri" id="finish">Testi bitir</button></div>`;
  panel.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const qi=+b.dataset.q,q=run.qs[qi];q.a=q.o[+b.dataset.k].d;b.parentNode.querySelectorAll('.opt').forEach(x=>x.classList.toggle('sel',x===b));testNext(qi)});
  panel.querySelectorAll('input.inp').forEach(n=>n.oninput=()=>{run.qs[+n.dataset.q].a=n.value});
  $('finish').onclick=()=>{run.qs.forEach(q=>{q.ok=q.type==='mc'?q.a===q.c.d:!!q.a&&norm(q.a)===norm(q.c.t);move(q.c,q.ok)});run.done=true;log('test',set().title||'Set',{sid:set().id,r:`${run.qs.filter(q=>q.ok).length}/${run.qs.length}`});test();panel.scrollIntoView({behavior:'smooth'})};
}

/* Set testinde klavye: 1–4 etkin sorunun şıkkını seçer, sonra sıradaki soruya geçer (yazılı soruda imleç kutuya gider) */
function testNext(qi){
  const n=run.qs.findIndex((q,k)=>k>qi&&(q.type!=='mc'||!q.a));run.cur=n<0?qi:n;
  panel.querySelectorAll('.tq').forEach(x=>x.classList.toggle('act',x.id==='tq'+run.cur));
  const q=run.qs[run.cur];if(n<0)return;
  if(q.type==='write'){const i=$('w'+run.cur);i&&i.focus({preventScroll:true});i&&i.scrollIntoView({block:'center',behavior:'smooth'})}
  else{if(document.activeElement?.matches?.('input.inp'))document.activeElement.blur();$('tq'+run.cur)?.scrollIntoView({block:'center',behavior:'smooth'})}
}
document.addEventListener('keydown',e=>{
  if(S.view!=='study'||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=+e.key;
  if(S.mode==='learn'){
    if(/INPUT|TEXTAREA/.test(e.target.tagName))return;
    if(k>=1&&k<=4){const b=panel.querySelector(`.opt[data-k="${k-1}"]`);if(b){e.preventDefault();b.click()}}
    else if(e.key==='Enter'&&$('lnext')&&!$('lnext').hidden&&document.activeElement!==$('lnext')){e.preventDefault();$('lnext').click()}
  }else if(S.mode==='test'&&run.m==='test'&&!run.done){
    if(e.target.tagName==='INPUT'){if(e.key==='Enter'){e.preventDefault();testNext(+e.target.dataset.q)}return}
    if(k>=1&&k<=4){const b=panel.querySelector(`#tq${run.cur} .opt[data-k="${k-1}"]`);if(b){e.preventDefault();b.click()}}
  }
});
panel.addEventListener('focusin',e=>{if(S.mode==='test'&&e.target.matches?.('input.inp[data-q]')){run.cur=+e.target.dataset.q;panel.querySelectorAll('.tq').forEach(x=>x.classList.toggle('act',x.id==='tq'+run.cur))}});

/* DÜZENLE */
function edit(){
  const st=set();run={m:'edit'};
  const lo=v=>`<option value="">Dil seçilmedi</option>${LANGS.map(([k,n])=>`<option value="${k}" ${v===k?'selected':''}>${n}</option>`).join('')}`;
  const row=(c,i)=>`<div class="er" data-id="${esc(c.id)}"><div class="erh"><b>${i+1}</b><span class="sp"></span><button class="del" aria-label="${i+1}. kartı sil"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div>
    <div class="erf"><label><input class="inp" data-f="t" value="${esc(c.t)}" placeholder="Terim gir" aria-label="Terim ${i+1}"><span>Terim</span></label><label><input class="inp" data-f="d" value="${esc(c.d)}" placeholder="Tanım gir" aria-label="Tanım ${i+1}"><span>Tanım</span></label></div><div class="sug"></div></div>`;
  panel.innerHTML=`<div class="edHead"><h2>Seti düzenle</h2><span class="sp"></span><button class="btn" id="edDone">Bitti</button><button class="btn pri" id="edStudy">Kaydet ve çalış</button></div>
  <label class="fld"><span>Adı</span><input id="st" value="${esc(st.title)}" placeholder="Ör. Almanca A1 kelimeler"></label>
  <button class="fld kutuf" id="kutuB" type="button"><span>Kutu</span><b>${boxOf(st)?'📦 '+esc(boxOf(st).title):'Kutuya eklenmedi · seç'}</b></button>
  <label class="fld"><span>Açıklama</span><textarea id="sdsc" rows="1" placeholder="Açıklama yaz…">${esc(st.desc||'')}</textarea></label>
  <div class="langs"><label>Öğrendiğin dil (terim)<select class="inp" id="lf">${lo(st.from)}</select></label><span class="arr">→</span><label>Kendi dilin (tanım)<select class="inp" id="lt">${lo(st.to)}</select></label></div>
  <div class="edTools"><button class="btn soft" id="bulkB">+ Veri al</button><button class="btn soft" id="lnkB">Bağlantıyla paylaş</button><span class="sp"></span>
    <label class="tgl"><span>Öneriler</span><input type="checkbox" id="sugT" ${S.ui.sug!==false?'checked':''}><i aria-hidden="true"></i></label>
    <button class="ib" id="swap" aria-label="Terim ve tanımların yerini değiştir" title="Terim ⇄ tanım"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h14l-4-4M20 16H6l4 4"/></svg></button>
    <button class="ib danger" id="delSet" aria-label="Seti sil" title="Seti sil"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div>
  <p class="muted" style="margin:0 0 10px" id="lhint">${st.from&&st.to&&st.from!==st.to?'Bir kelime yazınca çeviri önerileri altında belirir; dokunarak seç.':'Çeviri önerileri için iki farklı dil seç.'}</p>
  <div id="bulkBox" class="bulk" hidden><p class="muted">Her satıra bir kart: terim ve tanımı sekme, “ - ” veya “;” ile ayır.</p><textarea class="inp" id="bulk" placeholder="apple - elma&#10;book - kitap"></textarea><div class="row" style="margin-top:8px"><button class="btn pri" id="imp">Kartları ekle</button><span class="muted" id="impMsg"></span></div></div>
  <div id="confirm"></div>
  <div id="rows">${st.cards.map(row).join('')}</div>
  <button class="addc" id="add">+ Kart ekle</button>
  ${C.enabled?'<div class="sec" id="shr"></div>':''}`;
  if(C.enabled)shareBox(st);
  $('st').oninput=e=>{st.title=e.target.value;save();renderTop();sideSets()};
  const grow=t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'};grow($('sdsc'));
  $('sdsc').oninput=e=>{st.desc=e.target.value;grow(e.target);save()};
  $('kutuB').onclick=()=>pickBox(st,()=>{edit();renderTop()});
  $('edDone').onclick=()=>{S.mode='cards';save();render(true)};
  $('edStudy').onclick=()=>{S.mode=st.cards.filter(c=>c.t&&c.d).length>=4?'learn':'cards';save();render(true)};
  $('lnkB').onclick=()=>st.cards.some(c=>c.t||c.d)?shareLink('set',st.title,[st]):toast('Önce birkaç kart ekle');
  $('bulkB').onclick=()=>{$('bulkBox').hidden=!$('bulkBox').hidden;if(!$('bulkBox').hidden)$('bulk').focus()};
  $('sugT').onchange=e=>{S.ui.sug=e.target.checked;save();if(!e.target.checked)$('rows').querySelectorAll('.sug').forEach(x=>x.innerHTML='')};
  $('swap').onclick=()=>{st.cards.forEach(c=>{[c.t,c.d]=[c.d,c.t]});[st.from,st.to]=[st.to,st.from];save();edit();renderTop();toast('Terimler ve tanımlar yer değiştirdi')};
  $('rows').addEventListener('focusin',e=>{const r=e.target.closest('.er');$('rows').querySelectorAll('.er.fo').forEach(x=>x!==r&&x.classList.remove('fo'));r&&r.classList.add('fo')});
  const langChange=()=>{st.from=$('lf').value;st.to=$('lt').value;save();$('lhint').textContent=st.from&&st.to&&st.from!==st.to?'Bir kelime yazınca çeviri önerileri altında belirir; dokunarak seç.':'Çeviri önerileri için iki farklı dil seç.'};
  $('lf').onchange=langChange;$('lt').onchange=langChange;
  let sugT=null;
  const suggest=(r,c,f)=>{
    const box=r.querySelector('.sug');clearTimeout(sugT);
    // terim yazılınca tanım önerilir; tanım boşken değil, terim boşken tanım yazılırsa terim önerilir
    const target=f==='t'?'d':'t';
    if(S.ui.sug===false||(f==='d'&&c.t.trim())){box.innerHTML='';return}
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
  $('rows').onclick=e=>{const del=e.target.closest('.del');if(!del)return;const id=del.closest('.er').dataset.id;st.cards=st.cards.filter(c=>c.id!==id);save();edit();renderBox();renderTop()};
  $('add').onclick=()=>{st.cards.push({id:uid(),t:'',d:'',box:1});save();edit();renderBox();renderTop();const ins=$('rows').querySelectorAll('input');ins[ins.length-2]?.focus();ins[ins.length-2]?.scrollIntoView({block:'center'})};
  $('imp').onclick=()=>{let n=0;for(const l of $('bulk').value.split('\n')){const p=l.split(/\t| - |;/);if(p.length>=2&&p[0].trim()){st.cards.push({id:uid(),t:p[0].trim(),d:p.slice(1).join(' - ').trim(),box:1});n++}}save();edit();renderBox();renderTop();$('impMsg').textContent=n+' kart eklendi'};
  $('delSet').onclick=()=>{$('confirm').innerHTML=`<div class="row" style="margin-top:14px;padding:14px;border-radius:12px;background:color-mix(in oklab,var(--bad) 10%,var(--card))"><span>“${esc(st.title)}” ve ${st.cards.length} kartı silinsin mi?</span><span class="sp"></span><button class="btn" id="cNo">Vazgeç</button><button class="btn pri" id="cYes" style="background:var(--bad);border-color:var(--bad)">Sil</button></div>`;
    $('cNo').onclick=()=>$('confirm').innerHTML='';
    $('cYes').onclick=()=>{S.sets=S.sets.filter(s=>s!==st);if(!S.sets.length)S.sets.push({id:uid(),title:'Yeni set',best:null,cards:[]});S.cur=S.sets[0].id;S.mode='cards';save();render(true)}};
}


/* GÖRÜNÜMLER: Ana sayfa, Keşfet, Setlerim */
const fold=x=>norm(x).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ı/g,'i');
const mastery=st=>st.cards.length?Math.round(st.cards.reduce((a,c)=>a+(c.box-1),0)/(st.cards.length*4)*100):0;
const due=st=>st.cards.filter(c=>isDue(c)).length;
const pair=x=>x.from&&x.to&&x.from!==x.to?`${langName(x.from)} → ${langName(x.to)}`:'';
const owned=id=>S.sets.find(s=>s.catalogId===id);
let exQ='',exCat='all',exMore=false;

function go(v){
  stopSpeak();if(run)run.tok=null;
  S.view=v;save();document.body.dataset.view=v;
  const nv=v==='study'?'lib':v;
  for(const b of [...$('bnav').children,...$('snav').children])b.classList.toggle('on',b.dataset.v===nv);
  closePops();sideSets();
  if(v!=='profile')S.prev=v;
  for(const x of ['Home','Lib','Learn','Explore','Study','Notes','Profile'])$('v'+x).hidden=('v'+x)!=='v'+v[0].toUpperCase()+v.slice(1);
  $('openSettings').classList.toggle('on',v==='profile');
  clearInterval(tick);
  if(v==='home')home();else if(v==='lib')lib();else if(v==='explore')explore();else if(v==='learn')L.show();else if(v==='notes')N.show();else if(v==='profile')settings();else render(true);
  window.scrollTo(0,0);
}
function openSet(id,mode='cards'){S.cur=id;S.mode=mode;const st=S.sets.find(x=>x.id===id);if(st){st.at=Date.now();log('study',st.title||'Adsız set',{sid:id})}go('study')}
/* GÜNLÜK GÖREVLER: her gün 3 görev (biri hep günlük hedef); tamamlanınca +5 puan */
function dq(){if(!S.dq||S.dq.d!==dayKey())S.dq={d:dayKey(),cards:0,hard:0,claimed:[]};return S.dq}
const todayLog=k=>{const t=new Date().toDateString();return S.log.filter(a=>a.k===k&&new Date(a.at).toDateString()===t)};
const QUESTS={
  goal:{ic:'🔥',t:()=>`Günlük hedefini tamamla (${S.prog.goal} puan)`,p:()=>[Math.min(todayXP(S),S.prog.goal),S.prog.goal]},
  cards20:{ic:'🗂️',t:()=>'20 kart çalış',p:()=>[Math.min(dq().cards,20),20]},
  cards40:{ic:'🗂️',t:()=>'40 kart çalış',p:()=>[Math.min(dq().cards,40),40]},
  test1:{ic:'📝',t:()=>'Bir test bitir',p:()=>[Math.min(todayLog('test').length,1),1]},
  review1:{ic:'🔁',t:()=>'Bir karışık tekrar yap',p:()=>[Math.min(todayLog('review').length,1),1]},
  hard3:{ic:'💪',t:()=>'Zorlandığın 3 kartı doğru bil',p:()=>[Math.min(dq().hard,3),3]},
  sets2:{ic:'📚',t:()=>'2 farklı set çalış',p:()=>[Math.min(new Set(todayLog('study').map(a=>a.sid)).size,2),2]},
  sol1:{ic:'✅',t:()=>'Çözümler\'den bir çözüm incele',p:()=>[Math.min(todayLog('sol').length,1),1]},
};
function quests(k=dayKey()){const h=[...k].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);const pool=['cards20','test1','review1','hard3','sets2','sol1','cards40'];
  const a=pool[h%pool.length],b=pool.filter(x=>x!==a)[(h>>>5)%(pool.length-1)];return ['goal',a,b]}
function qhRec(){const d=dq();S.qh=S.qh||{};S.qh[d.d]={c:[...d.claimed],n:d.cards};const ks=Object.keys(S.qh).sort();while(ks.length>60)delete S.qh[ks.shift()]}
function checkQuests(){const d=dq();let n=0;for(const id of quests()){const [x,y]=QUESTS[id].p();if(x>=y&&!d.claimed.includes(id)){d.claimed.push(id);n++;toast(`✅ Günlük görev tamam: ${QUESTS[id].t()} · +5 puan`)}}
  qhRec();save();
  if(n){setTimeout(()=>gain(5*n),400);if(S.view==='lib'&&S.lt==='act'&&!rev)lib()}}
/* AKTİVİTE GÜNLÜĞÜ: son çalışmalar, testler, çözümler */
function log(k,title,extra={}){setTimeout(checkQuests,0);const l=S.log[0];if(l&&l.k===k&&k==='study'&&l.sid===extra.sid&&Date.now()-l.at<36e5){l.at=Date.now();save();return}S.log.unshift({at:Date.now(),k,title:String(title||'').slice(0,80),...extra});if(S.log.length>150)S.log.length=150;save()}

function catCard(c,q=''){
  const hit=q?c.cards.filter(([t,d])=>fold(t+' '+d).includes(q)).length:0;
  const mine=owned(c.id);
  return `<button class="sc" data-pv="${esc(c.id)}"><span class="lv">${esc(c.level)}</span><b>${esc(c.title)}</b>
  <span class="meta">${esc([pair(c),c.cards.length+' kart'].filter(Boolean).join(' · '))}</span>
  <span class="ds">${esc(c.desc)}</span>
  <span class="ft">${hit?`<em>${hit} kartta geçiyor</em>`:''}${mine?'<em class="ok">✓ Eklendi</em>':'<em>Hazır set</em>'}</span></button>`;
}
function mineCard(st){
  const m=mastery(st),d=due(st);
  return `<button class="mc" data-open="${esc(st.id)}"><b>${esc(st.title||'Adsız set')}</b><span class="meta">${st.cards.length} kart${d?` · ${d} tekrar`:''}</span><span class="prog"><b style="width:${m}%"></b></span><span class="meta">Ustalık %${m}</span></button>`;
}
function bindCards(root){
  root.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>preview(b.dataset.pv));
  root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openSet(b.dataset.open));
}

/* KUTULAR: setleri konulara göre toplayan klasörler. S.boxes=[{id,title,at}], set.kid = kutu id */
const BOXI='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h18v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M5 8V5a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M10 12h4"/></svg>';
const SETI='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="6" width="13" height="15" rx="2" transform="rotate(-8 10 13)"/><path d="M9 3.5h9a2 2 0 0 1 2 2V17"/></svg>';
const boxOf=st=>st&&st.kid?S.boxes.find(b=>b.id===st.kid):null;
// Eğitimden kutu ekleme: kullanıcı "Kutu ekle"ye basınca bölümün ünite setleriyle bir kutu oluşur (b.src ile tanınır)
// Ders içeriğine yeni kelimeler eklendiğinde kullanıcının mevcut ünite setine yalnızca eksik kartlar eklenir (set yeniden yaratılmaz)
function syncCatalogSet(x){const st=S.sets.find(s=>s.catalogId===x.catalogId);if(!st)return 0;const have=new Set(st.cards.map(c=>c.t));let n=0;
  for(const [t,d] of x.cards)if(!have.has(t)){st.cards.push({id:uid(),t,d,box:1});have.add(t);n++}return n}
const courseBoxOf=key=>S.boxes.find(b=>b.src===key);
function addCourseBox(key,title,sets){
  let b=courseBoxOf(key);
  if(!b){b={id:uid(),title,at:Date.now(),src:key};S.boxes.push(b)}
  for(const x of sets){
    const ex=S.sets.find(s=>s.catalogId===x.catalogId);
    if(ex){if(!boxOf(ex))ex.kid=b.id;syncCatalogSet(x);continue}
    S.sets.push({id:uid(),catalogId:x.catalogId,title:x.title,from:x.from,to:x.to,best:null,at:Date.now(),kid:b.id,cards:x.cards.map(([t,d])=>({id:uid(),t,d,box:1}))});
  }
  save();sideSets();return b;
}
const inBox=id=>S.sets.filter(st=>st.kid===id);
let libBox=null,rev=null;
/* KARIŞIK TEKRAR: bir kutudaki ya da tüm setlerdeki zamanı gelen kartlar tek destede */
function dueIn(sets){return sets.flatMap(st=>st.cards.filter(c=>isDue(c)).map(c=>({c,st})))}
const hardIn=sets=>sets.flatMap(st=>st.cards.filter(isHard).map(c=>({c,st})));
function startReview(sets,title,hard){
  const deck=shuf(hard?hardIn(sets):dueIn(sets)).sort((a,b)=>hard?(b.c.miss-a.c.miss):(a.c.box-b.c.box)).slice(0,40);
  if(!deck.length){toast(hard?'Zorlandığın kart kalmadı 💪':'Şu an tekrar zamanı gelen kart yok 🎉');return}
  rev={title,deck,i:0,flip:false,ok:0,back:libBox};go('lib');
}
function review(v){
  const r=rev,done=r.i>=r.deck.length;
  if(done){
    if(!r.logged){r.logged=1;log('review',r.title,{r:`${r.ok}/${r.deck.length}`})}
    v.innerHTML=`<div class="ltop"><button class="btn ghost" id="rvX">← Geri</button></div><div class="empty"><div class="big">${r.ok}/${r.deck.length}</div><h2>Tekrar bitti</h2><p class="muted">${r.title} · Bildiğin kartlar bir sonraki bölmeye geçti.</p><button class="btn pri" id="rvX2">Tamam</button></div>`;
    $('rvX').onclick=$('rvX2').onclick=()=>{libBox=r.back;rev=null;lib()};sfx('level');return;
  }
  const {c,st}=r.deck[r.i];
  v.innerHTML=`<div class="ltop"><button class="btn ghost" id="rvX">← Bitir</button><span class="sp"></span><span class="muted">${r.i+1} / ${r.deck.length}</span></div>
  <div class="head"><div><p class="hi">Karışık tekrar</p><h1>${esc(r.title)}</h1></div></div>
  <section class="panel rvp"><div class="prog"><b style="width:${r.i/r.deck.length*100}%"></b></div>
  <div class="stage" id="rstg"><div class="fc ${r.flip?'flip':''}" id="rfc" tabindex="0" role="button" aria-label="Kartı çevir"><div class="face"><small>${esc(st.title||'Set')}</small><small class="bx">Bölme ${c.box}</small>${esc(c.t)}</div><div class="face back"><small>Tanım</small>${esc(c.d)}</div></div></div>
  <div class="row ctl"><span class="sp"></span><button class="btn" id="rNo">Tekrar et</button><button class="btn pri" id="rYes">Biliyorum</button><span class="sp"></span></div>
  <p class="muted tkeys">Dokun: çevir · Sağa kaydır: biliyorum · Sola kaydır: tekrar</p></section>`;
  const next=ok=>{grade(c,ok);tap(ok);gain(1);sfx(ok?'ok':'bad');if(ok)r.ok++;r.i++;r.flip=false;save();review(v)};
  $('rfc').onclick=()=>{r.flip=!r.flip;$('rfc').classList.toggle('flip',r.flip);sfx('flip')};
  $('rNo').onclick=()=>next(false);$('rYes').onclick=()=>next(true);
  $('rvX').onclick=()=>{libBox=r.back;rev=null;lib()};
  swipe($('rstg'),{onLeft:()=>next(false),onRight:()=>next(true)});
}
document.addEventListener('keydown',e=>{if(!rev||S.view!=='lib'||/INPUT|TEXTAREA/.test(e.target.tagName)||!$('rfc'))return;const k={' ':'rfc','1':'rNo','2':'rYes'}[e.key];if(k){e.preventDefault();$(k).click()}});
function openBox(id){const b=S.boxes.find(x=>x.id===id);if(!b)return;b.at=Date.now();save();libBox=id;rev=null;go('lib')}
function setRow(st){
  const bx=boxOf(st);
  return `<div class="srow"><button class="sopen" data-open="${esc(st.id)}"><span class="rico" aria-hidden="true">${SETI}</span><span><b>${esc(st.title||'Adsız set')}</b><span class="meta">${st.cards.length} kart · ustalık %${mastery(st)}${due(st)?` · ${due(st)} tekrar`:''}${!libBox&&bx?` · 📦 ${esc(bx.title)}`:''}</span></span></button><button class="btn soft sm" data-pick="${esc(st.id)}">${bx?'Taşı':'Kutuya ekle'}</button><button class="sdel" data-sdel="${esc(st.id)}" aria-label="“${esc(st.title||'Adsız set')}” setini sil" title="Seti sil"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div>`;
}
// Setler listesinde küçük silme butonu: satır içinde onay sorulur.
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-sdel]');if(!b)return;
  const st=S.sets.find(x=>x.id===b.dataset.sdel),row=b.closest('.srow');if(!st||!row)return;
  const keep=row.innerHTML;row.classList.add('ask');
  row.innerHTML=`<span class="sq">“${esc(st.title||'Adsız set')}” ve ${st.cards.length} kartı silinsin mi? <small>Bu işlem geri alınamaz.</small></span><span class="sqb"><button class="btn sm" data-sno>Vazgeç</button><button class="btn sm dang" data-syes>Sil</button></span>`;
  row.querySelector('[data-sno]').onclick=ev=>{ev.stopPropagation();row.classList.remove('ask');row.innerHTML=keep};
  row.querySelector('[data-syes]').focus();
  row.querySelector('[data-syes]').onclick=ev=>{ev.stopPropagation();
    S.sets=S.sets.filter(x=>x!==st);
    for(const c of S.classes||[])if(Array.isArray(c.sids))c.sids=c.sids.filter(id=>id!==st.id);
    if(!S.sets.length)S.sets.push({id:uid(),title:'Yeni set',best:null,cards:[]});
    if(S.cur===st.id)S.cur=S.sets[0].id;
    save();toast('🗑️ Set silindi');render(true);if(S.view==='lib')lib()};
});
const LT=[['boxes','Kutular'],['sets','Setler'],['act','Aktiviteler'],['class','Sınıflar'],['tests','Uygulama testleri'],['sol','Çözümler'],['kit','Kütüphane']];
let clsOpen=null,setQ='',setSort='recent';
const CLSI='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2A5 5 0 0 1 21 19"/></svg>';
const clsSets=c=>c.sids.map(id=>S.sets.find(s=>s.id===id)).filter(Boolean);
function libTab(t){S.lt=t;libBox=null;clsOpen=null;rev=null;save();if(S.view==='lib')lib();else go('lib')}
function lib(){
  const v=$('vLib');if(rev)return review(v);
  if(P.busy())return P.full(v,lib);
  const bx=libBox&&S.boxes.find(b=>b.id===libBox);
  if(libBox&&!bx)libBox=null;
  const cl=clsOpen&&S.classes.find(c=>c.id===clsOpen);
  if(clsOpen&&!cl)clsOpen=null;
  if(bx){
    const sets=inBox(bx.id);
    v.innerHTML=`<div class="ltop"><button class="btn ghost" id="lbBack">← Kutular</button></div>
    <div class="head"><div><p class="hi">📦 Kutu</p><h1>${esc(bx.title)}</h1><p class="sub">${sets.length} set · ${sets.reduce((a,x)=>a+x.cards.length,0)} kart</p></div>
    <div class="row">${dueIn(sets).length?`<button class="btn yel" id="bxRev">Kutuyu tekrar et (${dueIn(sets).length})</button>`:''}<button class="btn pri" id="bxAdd">+ Set ekle</button><button class="btn" id="bxNew">Yeni set yaz</button><button class="btn" id="bxTest">Test yap</button><button class="btn" id="bxShr">Paylaş</button><button class="btn" id="bxRen">Yeniden adlandır</button><button class="ib danger" id="bxDel" aria-label="Kutuyu sil" title="Kutuyu sil"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div></div>
    ${sets.length?`<div class="slib">${sets.map(setRow).join('')}</div>`:`<div class="empty"><h2>Bu kutu boş</h2><p class="muted">Var olan setlerini buraya ekle ya da yeni bir set yaz.</p></div>`}`;
    $('lbBack').onclick=()=>{libBox=null;lib();sideSets()};
    $('bxAdd').onclick=()=>addSets(bx);
    if($('bxRev'))$('bxRev').onclick=()=>startReview(sets,bx.title);
    $('bxNew').onclick=()=>$('newSet').click();
    $('bxTest').onclick=()=>{if(P.startFrom(bx.title,sets))lib()};
    $('bxRen').onclick=()=>boxForm(bx);
    $('bxShr').onclick=()=>sets.length?shareLink('box',bx.title,sets):toast('Önce kutuya set ekle');
    $('bxDel').onclick=()=>delBox(bx);
  }else if(cl){
    const sets=clsSets(cl);
    v.innerHTML=`<div class="ltop"><button class="btn ghost" id="clBack">← Sınıflar</button></div>
    <div class="head"><div><p class="hi">🎓 Sınıf</p><h1>${esc(cl.title)}</h1><p class="sub">${cl.desc?esc(cl.desc)+' · ':''}${sets.length} set · ${sets.reduce((a,x)=>a+x.cards.length,0)} kart</p></div>
    <div class="row">${dueIn(sets).length?`<button class="btn yel" id="clRev">Tekrar et (${dueIn(sets).length})</button>`:''}<button class="btn pri" id="clAdd">+ Set ekle</button><button class="btn" id="clTest">Test yap</button><button class="btn" id="clShr">Sınıfı paylaş</button><button class="btn" id="clEd">Düzenle</button><button class="ib danger" id="clDel" aria-label="Sınıfı sil" title="Sınıfı sil"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></div></div>
    <div class="band"><span aria-hidden="true">🔗</span><p>Sınıfın bağlantısını paylaş; arkadaşların ya da öğrencilerin aynı setleri tek dokunuşla kendi sınıflarına ekler.</p></div>
    ${sets.length?`<div class="slib">${sets.map(st=>`<div class="srow"><button class="sopen" data-open="${esc(st.id)}"><span class="rico" aria-hidden="true">${SETI}</span><span><b>${esc(st.title||'Adsız set')}</b><span class="meta">${st.cards.length} kart · ustalık %${mastery(st)}${due(st)?` · ${due(st)} tekrar`:''}</span></span></button><button class="btn soft sm" data-unc="${esc(st.id)}">Çıkar</button></div>`).join('')}</div>`:`<div class="empty"><h2>Bu sınıfta henüz set yok</h2><p class="muted">Sınıfla ilgili setleri ekle. Bir set birden çok sınıfta olabilir.</p></div>`}`;
    $('clBack').onclick=()=>{clsOpen=null;lib()};
    if($('clRev'))$('clRev').onclick=()=>startReview(sets,cl.title);
    $('clAdd').onclick=()=>clsAdd(cl);
    $('clTest').onclick=()=>{if(P.startFrom(cl.title,sets))lib()};
    $('clShr').onclick=()=>sets.length?shareLink('class',cl.title,sets):toast('Önce sınıfa set ekle');
    $('clEd').onclick=()=>clsForm(cl);
    $('clDel').onclick=()=>{if(confirm(`“${cl.title}” sınıfı silinsin mi? Setlerin silinmez.`)){S.classes=S.classes.filter(c=>c!==cl);clsOpen=null;save();lib()}};
    v.querySelectorAll('[data-unc]').forEach(b=>b.onclick=()=>{cl.sids=cl.sids.filter(x=>x!==b.dataset.unc);save();lib()});
  }else{
    const t=LT.some(x=>x[0]===S.lt)?S.lt:'boxes';
    const kutu=t==='boxes'||t==='sets';
    const SUBT={kit:'Kart Kutusu\'nun hazırladığı eğitim kitapları ve materyaller.',act:'Günlük görevlerin, hedeflerin, hatırlatıcıların ve istatistiklerin.',class:'',tests:'',sol:''};
    v.innerHTML=kutu?`<div class="head"><div><h1>Kutular</h1></div><div class="row">${dueIn(S.sets).length?`<button class="btn yel" id="lbRev">Bugünkü tekrarlar (${dueIn(S.sets).length})</button>`:''}${hardIn(S.sets).length?`<button class="btn" id="lbHard">Zorlandıkların (${hardIn(S.sets).length})</button>`:''}<button class="btn" id="lbNewB">+ Yeni kutu</button><button class="btn pri" id="lbNewS">+ Yeni set</button></div></div>
    <div class="seg kseg" role="tablist"><button role="tab" aria-selected="${t==='boxes'}" data-lt="boxes" class="${t==='boxes'?'on':''}">Kutular (${S.boxes.length})</button><button role="tab" aria-selected="${t==='sets'}" data-lt="sets" class="${t==='sets'?'on':''}">Setler (${S.sets.length})</button></div>
    <div id="ltBody"></div>`
    :`<div class="head"><div><h1>${LT.find(x=>x[0]===t)[1]}</h1>${SUBT[t]?`<p class="sub">${SUBT[t]}</p>`:''}</div></div><div id="ltBody"></div>`;
    const b=$('ltBody');
    ({boxes:libBoxes,sets:libSets,act:libAct,class:libCls,tests:el=>P.tests(el,lib),sol:el=>P.sols(el,lib),kit:libKit})[t](b);
    if($('lbRev'))$('lbRev').onclick=()=>startReview(S.sets,'Bugünkü tekrarlar');
    if($('lbHard'))$('lbHard').onclick=()=>startReview(S.sets,'Zorlandıkların',true);
    if($('lbNewS'))$('lbNewS').onclick=()=>$('newSet').click();
    if($('lbNewB'))$('lbNewB').onclick=()=>boxForm();
    v.querySelectorAll('.kseg [data-lt]').forEach(x=>x.onclick=()=>libTab(x.dataset.lt));
  }
  v.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openSet(b.dataset.open));
  v.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>pickBox(S.sets.find(x=>x.id===b.dataset.pick),lib));
  sideSets();
}
// KÜTÜPHANE: Kart Kutusu'nun hazırladığı eğitim kitapları ve materyaller
const KITAP=[
  {sec:'Almanca ders kitapları',items:[
    {t:'Almanca A1',s:'Başlangıç · 16 ünite',c:['#2f45ff','#6f7dff'],by:'Kart Kutusu',go:{name:'home',tab:'path',lv:'A1'}},
    {t:'Almanca A2',s:'Temel · 16 ünite',c:['#0f9d76','#3fcf9f'],by:'Kart Kutusu',go:{name:'home',tab:'path',lv:'A2'}},
    {t:'Almanca B1',s:'Orta · 16 ünite',c:['#ff7a1f','#ffb347'],by:'Kart Kutusu',go:{name:'home',tab:'path',lv:'B1'}},
    {t:'Almanca B2',s:'Orta üstü · 16 ünite',c:['#c2185b','#f06292'],by:'Kart Kutusu',go:{name:'home',tab:'path',lv:'B2'}},
    {t:'Almanca C1',s:'İleri · 16 ünite',c:['#4a148c','#8e5bd6'],by:'Kart Kutusu',go:{name:'home',tab:'path',lv:'C1'}},
  ]},
  {sec:'Başvuru kitapları',items:[
    {t:'Almanca Gramer Rehberi',s:'A1–C1 bütün konular',c:['#14161c','#4b5563'],by:'Kart Kutusu',go:{name:'home',tab:'grammar'}},
    {t:'Almanca Hikâyeler',s:'Sesli okuma ve dinleme',c:['#b45309','#f59e0b'],by:'Kart Kutusu',go:{name:'home',tab:'stories'}},
  ]},
  {sec:'Yakında',soon:true,items:[
    {t:'İngilizce A1–C1',s:'Ders kitabı serisi',c:['#64748b','#94a3b8'],by:'Kart Kutusu'},
    {t:'YDS / YÖKDİL Kelime Kitabı',s:'Sınav kelimeleri',c:['#64748b','#94a3b8'],by:'Kart Kutusu'},
    {t:'KPSS Genel Kültür',s:'Konu özetleri',c:['#64748b','#94a3b8'],by:'Kart Kutusu'},
  ]},
];
function libKit(el){
  const cov=b=>`<span class="bcov kcov" style="--c1:${b.c[0]};--c2:${b.c[1]}" aria-hidden="true"><em>${esc(b.by)}</em><b>${esc(b.t)}</b><i>${esc(b.s)}</i></span>`;
  el.innerHTML=KITAP.map((g,gi)=>`<section class="kshelf ${g.soon?'ksoon':''}"><div class="shead"><h2>${esc(g.sec)}</h2></div>
    <div class="kbooks">${g.items.map((b,i)=>`<button class="kbook" ${g.soon?'disabled':`data-kit="${gi}-${i}"`}>${cov(b)}<span class="kt"><b>${esc(b.t)}</b><span class="meta">${g.soon?'Yakında':esc(b.s)}</span></span></button>`).join('')}</div><div class="kplank" aria-hidden="true"></div></section>`).join('')+
  `<button class="kcta" id="kSol"><span aria-hidden="true">🧮</span><span><b>Kitap çözümleri</b><span class="meta">Bölüm bölüm, adım adım çözümler Çözümler bölümünde</span></span><em>→</em></button>`;
  el.querySelectorAll('[data-kit]').forEach(b=>b.onclick=()=>{const [g,i]=b.dataset.kit.split('-').map(Number);L.open({...KITAP[g].items[i].go})});
  $('kSol').onclick=()=>libTab('sol');
}
function libBoxes(el){
  const loose=S.sets.filter(st=>!boxOf(st));
  const boxes=[...S.boxes].sort((a,b)=>(b.at||0)-(a.at||0));
  el.innerHTML=`<p class="sub ltsub">Setlerini konulara göre kutularda topla, dağınık kalmasın.</p>
  <div class="bgrid">${boxes.map(b=>{const ss=inBox(b.id);return `<button class="bxc" data-box="${esc(b.id)}"><span class="bxi" aria-hidden="true">${BOXI}</span><b>${esc(b.title)}</b><span class="meta">${ss.length} set · ${ss.reduce((a,x)=>a+x.cards.length,0)} kart</span>${ss.length?`<span class="bxs">${ss.slice(0,3).map(x=>`<i>${esc(x.title||'Adsız set')}</i>`).join('')}${ss.length>3?`<i>+${ss.length-3}</i>`:''}</span>`:'<span class="bxs"><i class="e">Boş kutu</i></span>'}</button>`}).join('')}
  <button class="bxc add" id="lbNewB2"><span class="bxi" aria-hidden="true">+</span><b>Yeni kutu</b><span class="meta">Ör. Göthe A1, Biyoloji, YDS</span></button></div>
  ${loose.length?`<button class="looseL" id="toLoose"><span>${SETI}</span><b>Kutuya eklenmemiş ${loose.length} set var</b><em>Setler sayfasında →</em></button>`:''}`;
  if($('toLoose'))$('toLoose').onclick=()=>libTab('sets');
  $('lbNewB2').onclick=()=>boxForm();
  el.querySelectorAll('[data-box]').forEach(b=>b.onclick=()=>openBox(b.dataset.box));
}
function libSets(el){
  const draw=()=>{
    const q=fold(setQ.trim());
    const by={recent:(a,b)=>(b.at||0)-(a.at||0),name:(a,b)=>String(a.title).localeCompare(String(b.title),'tr'),due:(a,b)=>due(b)-due(a),weak:(a,b)=>mastery(a)-mastery(b)}[setSort];
    const list=S.sets.filter(st=>!q||fold(st.title||'').includes(q)||st.cards.some(c=>fold(c.t+' '+c.d).includes(q))).sort(by);
    const loose=list.filter(st=>!boxOf(st)),boxed=list.filter(st=>boxOf(st));
    $('stR').innerHTML=!list.length?(q?'<p class="muted">Bu aramayla eşleşen set yok.</p>':'<div class="empty"><h2>Henüz set yok</h2><p class="muted">İlk setini oluştur ya da Keşfet\'ten hazır set ekle.</p></div>')
      :`<div class="shead"><h2>Kutuya eklenmemiş setler (${loose.length})</h2></div>${loose.length?`<div class="slib">${loose.map(setRow).join('')}</div>`:'<p class="muted">Bütün setlerin bir kutuda. Düzenli! 👌</p>'}
      ${boxed.length?`<div class="shead"><h2>Kutulardaki setler (${boxed.length})</h2></div><div class="slib">${boxed.map(setRow).join('')}</div>`:''}`;
    $('stR').querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openSet(b.dataset.open));
    $('stR').querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>pickBox(S.sets.find(x=>x.id===b.dataset.pick),lib));
  };
  el.innerHTML=`<div class="lfilter"><select id="stS" aria-label="Sırala">${[['recent','Son çalışılan'],['name','Ada göre'],['due','Tekrarı en çok olan'],['weak','En az öğrenilen']].map(([k,n])=>`<option value="${k}" ${setSort===k?'selected':''}>${n}</option>`).join('')}</select><span class="sp"></span><input id="stQ" type="search" placeholder="Setlerinde filtrele" aria-label="Setlerinde filtrele" value="${esc(setQ)}" autocomplete="off"></div><div id="stR"></div>`;
  $('stS').onchange=e=>{setSort=e.target.value;draw()};
  $('stQ').oninput=e=>{setQ=e.target.value;draw()};
  draw();
}
const ACTK={study:['📖','Çalıştın'],review:['🔁','Karışık tekrar'],test:['📝','Test'],sol:['📚','Kitap çözümü'],class:['🎓','Sınıf']};
function libAct(el){
  const days=week(S),wx=days.reduce((a,d)=>a+(d.xp||0),0),mx=Math.max(S.prog.goal,...days.map(d=>d.xp));
  const all=S.sets.flatMap(st=>st.cards.filter(c=>c.t||c.d)),learned=all.filter(c=>c.box>=4).length;
  const bins=[1,2,3,4,5].map(b=>all.filter(c=>c.box===b).length);
  const mast=all.length?Math.round(all.reduce((a,c)=>a+(c.box-1),0)/(all.length*4)*100):0;
  const tst=S.tests||[],avg=tst.length?Math.round(tst.reduce((a,t)=>a+t.ok/t.n,0)/tst.length*100):0;
  const totXP=Object.values(S.prog.days).reduce((a,x)=>a+x,0),studyDays=Object.values(S.prog.days).filter(x=>x>0).length;
  const qs=quests().map(id=>({id,...QUESTS[id],pr:QUESTS[id].p()})),qDone=qs.filter(q=>q.pr[0]>=q.pr[1]).length;
  const tdy=new Date();tdy.setHours(0,0,0,0);const dd=g=>g.due?Math.round((new Date(g.due+'T00:00')-tdy)/DAY):null;
  const goals=S.goals.filter(g=>!g.done).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1);
  const soon=goals.filter(g=>g.due&&dd(g)<=3);
  const dueTxt=n=>n<0?`<em class="late">${-n} gün gecikti</em>`:n===0?'<em class="late">Bugün son gün</em>':n===1?'<em>Yarın</em>':`<em>${n} gün kaldı</em>`;
  el.innerHTML=`<div class="adash">
  <section class="acard quests"><div class="ahd"><h2>Günlük görevler</h2><span class="chip">${qDone}/3</span></div>
    ${qs.map(q=>{const ok=q.pr[0]>=q.pr[1];return `<div class="quest ${ok?'ok':''}"><span class="qi" aria-hidden="true">${ok?'✓':q.ic}</span><span class="qb"><b>${esc(q.t())}</b><span class="prog"><b style="width:${q.pr[0]/q.pr[1]*100}%"></b></span></span><em>${ok?'+5':`${q.pr[0]}/${q.pr[1]}`}</em></div>`}).join('')}
    <p class="muted qn">Görevler her gün yenilenir. Hepsini bitir, serini güçlendir.</p></section>
  <section class="acard"><div class="ahd"><h2>İstatistiklerin</h2></div>
    <div class="astats"><div><b>🔥 ${streak(S)}</b><span>günlük seri</span></div><div><b>${S.prog.best}</b><span>en uzun seri</span></div><div><b>${totXP}</b><span>toplam puan</span></div><div><b>${studyDays}</b><span>çalışılan gün</span></div></div>
    <div class="wchart" role="img" aria-label="Bu hafta ${wx} puan">${days.map(d=>`<div class="wb ${d.met?'met':''} ${d.today?'td':''}"><i style="height:${Math.max(3,d.xp/mx*80)}%"><small>${d.xp||''}</small></i><span>${d.label}</span></div>`).join('')}<hr style="bottom:${22+S.prog.goal/mx*.8*128}px" title="Günlük hedef: ${S.prog.goal} puan"></div>
    <p class="muted wsum">Bu hafta <b>${wx}</b> puan · günlük hedef ${S.prog.goal}</p>
    <div class="astats sm"><div><b>${all.length}</b><span>kart</span></div><div><b>${learned}</b><span>iyi bilinen</span></div><div><b>%${mast}</b><span>genel ustalık</span></div><div><b>${tst.length?'%'+avg:'–'}</b><span>test ortalaman (${tst.length})</span></div></div>
    <div class="bins">${bins.map((n,i)=>`<span style="flex:${Math.max(n,.0001)}" class="b${i+1}" title="Bölme ${i+1}: ${n} kart"></span>`).join('')}</div>
    <div class="binl">${bins.map((n,i)=>`<span><i class="b${i+1}"></i>Bölme ${i+1} · ${n}</span>`).join('')}</div></section>
  <section class="acard"><div class="ahd"><h2>Hedeflerin</h2><button class="lnk" id="agDef">Defter'de aç</button></div>
    <form class="gadd" id="agF"><input class="inp" id="agT" placeholder="Yeni hedef: ör. Bu ay A1'i bitir" maxlength="120" autocomplete="off"><input class="inp" type="date" id="agD" aria-label="Son tarih"><button class="btn pri">Ekle</button></form>
    ${goals.length?`<ul class="glist2">${goals.slice(0,6).map(g=>`<li class="gl"><button class="ck" data-agk="${g.id}" aria-label="Tamamlandı"></button><button class="gopen" data-agb="${g.id}"><span class="gt">${esc(g.t)}${g.due?' '+dueTxt(dd(g)):''}</span><span class="gsub">${(g.items||[]).length?(g.items||[]).length+' öğe':'Pano boş'} · panoyu aç →</span></button></li>`).join('')}</ul>${goals.length>6?`<p class="muted">+${goals.length-6} hedef daha Defter'de</p>`:''}`:'<p class="muted">Henüz hedefin yok. Bir hedef koy; son tarihi gelince sabah bildiriminde hatırlatalım.</p>'}</section>
  <section class="acard"><div class="ahd"><h2>Hatırlatıcılar</h2></div>
    ${soon.length?`<div class="soonl">${soon.map(g=>`<div><span aria-hidden="true">⏰</span><b>${esc(g.t)}</b>${dueTxt(dd(g))}</div>`).join('')}</div>`:''}
    ${notifHTML('a')}</section>
  </div>`;
  bindNotif('a');
  $('agDef').onclick=()=>go('notes');
  el.querySelectorAll('[data-agb]').forEach(b=>b.onclick=()=>{N.openGoal(b.dataset.agb,'act');go('notes')});
  $('agF').onsubmit=e=>{e.preventDefault();const t=$('agT').value.trim();if(!t)return;S.goals.push({id:uid(),t,due:$('agD').value,done:false,at:Date.now(),items:[]});save();tap(true);lib()};
  el.querySelectorAll('[data-agk]').forEach(b=>b.onclick=()=>{const g=S.goals.find(x=>x.id===b.dataset.agk);if(!g)return;g.done=true;g.doneAt=Date.now();toast('🎯 Hedef tamamlandı: '+g.t);gain(5);save();lib()});
}
function libCls(el){
  el.innerHTML=`<p class="sub ltsub">Bir ders, öğretmen ya da çalışma grubu için setleri bir araya getir; bağlantıyla paylaş.</p>
  <div class="bgrid">${S.classes.map(c=>{const ss=clsSets(c);return `<button class="bxc cls" data-cls="${esc(c.id)}"><span class="bxi" aria-hidden="true">${CLSI}</span><b>${esc(c.title)}</b><span class="meta">${ss.length} set · ${ss.reduce((a,x)=>a+x.cards.length,0)} kart${c.joined?' · katıldın':''}</span>${c.desc?`<span class="bxs"><i class="e">${esc(c.desc)}</i></span>`:''}</button>`}).join('')}
  <button class="bxc add" id="clNew"><span class="bxi" aria-hidden="true">+</span><b>Sınıf oluştur</b><span class="meta">Ör. 11-A Kimya, YDS grubu</span></button></div>
  ${S.classes.length?'':`<div class="howto"><h3>Sınıflar nasıl çalışır?</h3><ol><li>Bir sınıf oluştur ve ilgili setleri ekle.</li><li>“Sınıfı paylaş” ile bağlantıyı WhatsApp ya da e-postayla gönder.</li><li>Bağlantıyı açan herkes aynı setleri tek dokunuşla kendi sınıfına ekler.</li></ol></div>`}`;
  $('clNew').onclick=()=>clsForm();
  el.querySelectorAll('[data-cls]').forEach(b=>b.onclick=()=>{clsOpen=b.dataset.cls;lib()});
}
function clsForm(cl){
  modal(`<div class="pvh"><h2 id="pvH">${cl?'Sınıfı düzenle':'Yeni sınıf'}</h2><button class="btn" id="pvX">Kapat</button></div>
  <form id="clF" class="bxf"><label class="fld"><span>Sınıfın adı</span><input id="clT" maxlength="60" required value="${esc(cl?cl.title:'')}" placeholder="Ör. 11-A Kimya"></label>
  <label class="fld"><span>Açıklama (isteğe bağlı)</span><input id="clD" maxlength="120" value="${esc(cl?cl.desc||'':'')}" placeholder="Ör. Okul, öğretmen ya da dönem"></label>
  <div class="pvf"><span class="sp"></span><button class="btn pri">${cl?'Kaydet':'Sınıfı oluştur'}</button></div></form>`);
  $('pvX').onclick=()=>pv.close();$('clT').focus();
  $('clF').onsubmit=e=>{e.preventDefault();const t=$('clT').value.trim();if(!t)return;
    let c=cl;if(c){c.title=t;c.desc=$('clD').value.trim()}else{c={id:uid(),title:t,desc:$('clD').value.trim(),sids:[],at:Date.now()};S.classes.push(c);log('class',t,{cid:c.id})}
    save();pv.close();tap(true);S.lt='class';libBox=null;clsOpen=c.id;if(S.view==='lib')lib();else go('lib');if(!cl)setTimeout(()=>clsAdd(c),150)};
}
function clsAdd(cl){
  const cand=S.sets.filter(st=>!cl.sids.includes(st.id));
  modal(`<div class="pvh"><h2 id="pvH">“${esc(cl.title)}” sınıfına set ekle</h2><button class="btn" id="pvX">Kapat</button></div>
  ${cand.length?`<div class="bpick multi">${cand.map(st=>`<label><input type="checkbox" value="${esc(st.id)}"><span><b>${esc(st.title||'Adsız set')}</b><em>${st.cards.length} kart${boxOf(st)?` · 📦 ${esc(boxOf(st).title)}`:''}</em></span></label>`).join('')}</div>
  <div class="pvf"><span class="sp"></span><button class="btn pri" id="clOk">Seçilenleri ekle</button></div>`:'<p class="muted">Eklenecek başka set yok. Önce bir set oluştur ya da Keşfet\'ten hazır set ekle.</p>'}`);
  $('pvX').onclick=()=>pv.close();
  if($('clOk'))$('clOk').onclick=()=>{const ids=[...$('pvBody').querySelectorAll('input:checked')].map(i=>i.value);cl.sids.push(...ids);save();pv.close();if(ids.length){tap(true);toast(`${ids.length} set eklendi`)}lib()};
}
async function shareLink(kind,title,sets){
  try{const url=await makeLink(kind,title,sets);if(await sendLink(url,title)==='copied')toast('Bağlantı kopyalandı. Mesaja ya da e-postaya yapıştırabilirsin.')}
  catch(e){toast(e.message||'Paylaşılamadı')}
}
function modal(html){$('pvBody').innerHTML=html;pv.showModal();$('pvBody').scrollTop=0}
function boxForm(bx,after){
  modal(`<div class="pvh"><h2 id="pvH">${bx?'Kutuyu yeniden adlandır':'Yeni kutu'}</h2><button class="btn" id="pvX">Kapat</button></div>
  <form id="bxF" class="bxf"><label class="fld"><span>Kutunun adı</span><input id="bxT" maxlength="60" required value="${esc(bx?bx.title:'')}" placeholder="Ör. Almanca kelimeler"></label>
  <div class="pvf"><span class="sp"></span><button class="btn pri">${bx?'Kaydet':'Kutuyu oluştur'}</button></div></form>`);
  $('pvX').onclick=()=>pv.close();$('bxT').focus();
  $('bxF').onsubmit=e=>{e.preventDefault();const t=$('bxT').value.trim();if(!t)return;
    let b=bx;if(b)b.title=t;else{b={id:uid(),title:t,at:Date.now()};S.boxes.push(b)}
    save();pv.close();tap(true);sideSets();checkAch();if(after)after(b);else if(!bx)openBox(b.id);else refreshView()};
}
function pickBox(st,after){
  if(!st)return;
  const done=()=>{save();pv.close();tap(true);sideSets();toast(boxOf(st)?`“${st.title}” → 📦 ${boxOf(st).title}`:`“${st.title}” kutudan çıkarıldı`);(after||refreshView)()};
  modal(`<div class="pvh"><h2 id="pvH">Kutu seç</h2><button class="btn" id="pvX">Kapat</button></div>
  <p class="muted">“${esc(st.title||'Adsız set')}” setini hangi kutuya koyalım?</p>
  <div class="bpick">${S.boxes.map(b=>`<button data-k="${esc(b.id)}" class="${st.kid===b.id?'on':''}">${BOXI}<span>${esc(b.title)}</span><em>${inBox(b.id).length} set</em></button>`).join('')}
  <button data-new="1" class="nw">+ Yeni kutu oluştur</button>${st.kid?'<button data-k="" class="rm">Kutudan çıkar</button>':''}</div>`);
  $('pvX').onclick=()=>pv.close();
  $('pvBody').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{if(b.dataset.k)st.kid=b.dataset.k;else delete st.kid;done()});
  $('pvBody').querySelector('[data-new]').onclick=()=>boxForm(null,b=>{st.kid=b.id;done()});
}
function addSets(bx){
  const cand=S.sets.filter(st=>st.kid!==bx.id);
  modal(`<div class="pvh"><h2 id="pvH">“${esc(bx.title)}” kutusuna set ekle</h2><button class="btn" id="pvX">Kapat</button></div>
  ${cand.length?`<div class="bpick multi">${cand.map(st=>`<label><input type="checkbox" value="${esc(st.id)}"><span><b>${esc(st.title||'Adsız set')}</b><em>${st.cards.length} kart${boxOf(st)?` · şu an 📦 ${esc(boxOf(st).title)}`:''}</em></span></label>`).join('')}</div>
  <div class="pvf"><span class="sp"></span><button class="btn pri" id="bxOk">Seçilenleri ekle</button></div>`:'<p class="muted">Eklenecek başka set yok. Yeni bir set yazabilirsin.</p>'}`);
  $('pvX').onclick=()=>pv.close();
  if($('bxOk'))$('bxOk').onclick=()=>{let n=0;$('pvBody').querySelectorAll('input:checked').forEach(i=>{const st=S.sets.find(x=>x.id===i.value);if(st){st.kid=bx.id;n++}});save();pv.close();if(n){tap(true);toast(`${n} set eklendi`)}lib();sideSets()};
}
function delBox(bx){
  const n=inBox(bx.id).length;
  modal(`<div class="pvh"><h2 id="pvH">Kutu silinsin mi?</h2><button class="btn" id="pvX">Vazgeç</button></div>
  <p>“${esc(bx.title)}” kutusu silinecek.${n?` İçindeki ${n} set silinmez, “Kutuya eklenmemiş setler” bölümüne geçer.`:''}</p>
  <div class="pvf"><span class="sp"></span><button class="btn pri" id="bxDelOk" style="background:var(--bad);border-color:var(--bad)">Kutuyu sil</button></div>`);
  $('pvX').onclick=()=>pv.close();
  $('bxDelOk').onclick=()=>{S.sets.forEach(st=>{if(st.kid===bx.id)delete st.kid});S.boxes=S.boxes.filter(b=>b!==bx);libBox=null;save();pv.close();lib();sideSets()};
}

function home(){
  const h=new Date().getHours(),hi=h<11?'Günaydın':h<18?'İyi günler':'İyi akşamlar';
  const recent=[...S.sets].sort((a,b)=>(b.at||0)-(a.at||0));
  const feat=CATALOG.filter(c=>!owned(c.id)).slice(0,6);
  const de=S.de||{},deStarted=!!(de.level||Object.keys(de.units||{}).length);
  const deDone=Object.values(de.units||{}).filter(x=>x.done).length;
  const allDue=dueIn(S.sets).length;
  const slides=[
    ...(allDue&&S.sets.filter(x=>due(x)).length>1?[`<div class="cont rv"><span class="ctag">Bugün</span><h3>Bugünün tekrarı</h3><span class="prog"><b style="width:${Math.max(4,100-Math.min(100,allDue))}%"></b></span><p>${allDue} kartın tekrar zamanı geldi · ${S.sets.filter(x=>due(x)).length} setten karışık</p><button class="btn pri" id="hRev">Tekrara başla</button><div class="cart" aria-hidden="true"><i></i><i></i><i></i></div></div>`]:[]),
    ...(deStarted?[`<div class="cont edu"><span class="ctag">Eğitim</span><h3>Almanca ${esc(de.level||'A1')}</h3><span class="prog"><b style="width:${Math.min(100,deDone/80*100)}%"></b></span><p>${deDone} / 80 ünite tamamlandı</p><button class="btn pri" data-v2="learn">Devam et</button><div class="cart" aria-hidden="true"><i></i><i></i><i></i></div></div>`]:[]),
    ...recent.slice(0,6).map(st=>{const d=due(st),m=mastery(st);
      return `<div class="cont"><h3>${esc(st.title||'Adsız set')}</h3><span class="prog"><b style="width:${m}%"></b></span><p>${!st.cards.length?'Bu sette henüz kart yok':d?`${d} kart tekrar bekliyor · ustalık %${m}`:'Tüm kartlar gözden geçirildi 🎉'}</p><button class="btn pri" data-open="${esc(st.id)}" data-mode="${d?'cards':'test'}">${!st.cards.length?'Kart ekle':d?'Devam et':'Testi başlat'}</button><div class="cart" aria-hidden="true"><i></i><i></i><i></i></div></div>`})
  ];
  const by=st=>st.catalogId?'hazır set':st.communityId?'topluluk seti':'siz oluşturdunuz';
  $('vHome').innerHTML=`<div class="hero"><p class="hi">${hi}</p><h1>Bugün ne öğreniyoruz?</h1>
  <form class="search hsearch" id="hs" role="search"><input id="hq" type="search" placeholder="Set, kelime ya da konu ara" aria-label="Ara" autocomplete="off"></form></div>
  <div class="carousel"><div class="track" id="car">${slides.join('')}</div>
  ${slides.length>1?`<button class="cnav prev" id="carP" aria-label="Önceki">‹</button><button class="cnav next" id="carN" aria-label="Sonraki">›</button><div class="dots" id="carD">${slides.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}</div>
  ${streakCard()}
  <div class="shead"><h2>Buradan başlayın</h2></div>
  <div class="starts"><button data-hlt="tests"><span aria-hidden="true">📝</span><b>Uygulama testleri</b><em>Setlerinden ya da hazır setlerden sınav ol</em></button><button data-hlt="kit"><span aria-hidden="true">📚</span><b>Kütüphane</b><em>Kart Kutusu'nun hazırladığı eğitim kitapları</em></button><button data-hlt="sol"><span aria-hidden="true">🧮</span><b>Çözümler</b><em>Kitap çözümleri, bölüm bölüm ve adım adım</em></button><button data-hlt="class"><span aria-hidden="true">👥</span><b>Sınıflar</b><em>Setleri grubunla bağlantıyla paylaş</em></button></div>
  <div class="shead"><h2>En yeniler</h2><button class="lnk" data-v2="lib">Tümü</button></div>
  <div class="rlist">${[...S.boxes].sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,2).map(b=>`<button class="ri" data-hbox="${esc(b.id)}"><span class="rico bx" aria-hidden="true">${BOXI}</span><span><b>${esc(b.title)}</b><span class="meta">Kutu · ${inBox(b.id).length} set</span></span></button>`).join('')}${recent.slice(0,6).map(st=>`<button class="ri" data-open="${esc(st.id)}"><span class="rico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="6" width="13" height="15" rx="2" transform="rotate(-8 10 13)"/><path d="M9 3.5h9a2 2 0 0 1 2 2V17"/></svg></span><span><b>${esc(st.title||'Adsız set')}</b><span class="meta">${st.cards.length} kart · ${boxOf(st)?'📦 '+esc(boxOf(st).title):by(st)}</span></span></button>`).join('')}
  <button class="ri" id="hNew"><span class="rico add" aria-hidden="true">+</span><span><b>Yeni set oluştur</b><span class="meta">Kendi kartlarını yaz</span></span></button></div>
  <div class="shead"><h2>Eğitimlerim</h2></div>
  <div class="promo"><div><span class="lvb">A1 → C1</span><h3>${deStarted?'Almanca yolunda kaldığın yerden devam et':'Almanca eğitimiyle adım adım ilerle'}</h3><p>6000 kelime, seviye testi, 80 ünite, sesli diyaloglar ve gramer rehberi. Öğrendiğin kelimeler otomatik olarak kart kutuna girer.</p><button class="btn pri" data-v2="learn">${deStarted?'Eğitime devam et':'Eğitimlerime git'}</button></div>
  <div class="pArt" aria-hidden="true"><div class="pa"><i></i><b style="width:78%"></b></div><div class="pa"><i></i><b style="width:52%"></b></div><div class="pa"><i></i><b style="width:30%"></b></div></div></div>
  ${feat.length?`<div class="shead"><h2>Hazır setler</h2><button class="lnk" data-v2="explore">Tümünü keşfet</button></div><div class="cgrid">${feat.map(c=>catCard(c)).join('')}</div>`:''}
  ${C.enabled?`<div class="shead"><h2>Toplulukta yeni</h2><button class="lnk" data-v2="explore">Tümü</button></div><div id="hcomm" class="cgrid"><p class="muted">Yükleniyor…</p></div>`:''}`;
  if(C.enabled)loadComm($('hcomm'),'',6);
  bindCards($('vHome'));
  $('vHome').querySelectorAll('.cont [data-open]').forEach(b=>b.onclick=()=>{const st=S.sets.find(x=>x.id===b.dataset.open);openSet(b.dataset.open,st&&!st.cards.length?'edit':b.dataset.mode)});
  $('hs').onsubmit=e=>{e.preventDefault();exQ=$('hq').value;go('explore')};
  AI.attach($('hq'),$('hs'));
  $('hNew').onclick=()=>$('newSet').click();
  if($('hRev'))$('hRev').onclick=()=>startReview(S.sets,'Bugünkü tekrarlar');
  $('vHome').querySelectorAll('[data-hlt]').forEach(b=>b.onclick=()=>{P.closeSol();libTab(b.dataset.hlt)});
  $('vHome').querySelectorAll('[data-hbox]').forEach(b=>b.onclick=()=>openBox(b.dataset.hbox));
  $('vHome').querySelectorAll('[data-v2]').forEach(b=>b.onclick=()=>go(b.dataset.v2));
  const car=$('car');
  if($('carN')){
    const step=d=>car.scrollBy({left:d*car.firstElementChild.getBoundingClientRect().width+d*16,behavior:'smooth'});
    $('carN').onclick=()=>step(1);$('carP').onclick=()=>step(-1);
    const sync=()=>{const w=car.firstElementChild.getBoundingClientRect().width+16,i=Math.round(car.scrollLeft/w);[...$('carD').children].forEach((d,k)=>d.classList.toggle('on',k===i));$('carP').disabled=car.scrollLeft<4;$('carN').disabled=car.scrollLeft+car.clientWidth>=car.scrollWidth-4};
    car.addEventListener('scroll',sync,{passive:true});sync();
  }
}

function explore(){
  $('vExplore').innerHTML=`<div class="hero"><h1>Keşfet</h1><p class="sub" style="margin:-6px 0 14px">Hazır ve topluluk kart setleri. Almanca dersleri, hikâyeler ve gramer rehberi <button class="lnk inl" id="toEdu">Eğitimlerim</button>'de.</p>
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
    ${cats.length?`<div class="cgrid">${(exMore?cats:cats.slice(0,6)).map(c=>catCard(c,q)).join('')}</div>${cats.length>6?`<div class="tmore"><button class="btn soft" id="exMore">${exMore?'Daha az göster':`Daha fazla gör (${cats.length-6})`}</button></div>`:''}`:`<div class="empty"><h2>Sonuç yok</h2><p class="muted">Başka bir kelime dene ya da kendi setini oluştur.</p><button class="btn pri" id="exNew">+ Yeni set</button></div>`}
    ${C.enabled?`<div class="shead"><h2>Topluluk setleri</h2></div><div id="comm" class="cgrid"><p class="muted">Yükleniyor…</p></div>${C.isAdmin()?`<div class="shead"><h2>🛡️ Denetim</h2></div><div id="mod" class="modq"><p class="muted">Yükleniyor…</p></div>`:''}`:`<div class="soon"><b>Topluluk setleri yakında</b><span>Diğer kullanıcıların paylaştığı setler burada görünecek.</span></div>`}`;
    if(C.enabled)loadComm($('comm'),exQ);
    if(C.enabled&&C.isAdmin())loadMod();
    if($('exMore'))$('exMore').onclick=()=>{exMore=!exMore;draw();if(!exMore)$('res').scrollIntoView({block:'start'})};
    bindCards($('res'));$('exNew')&&($('exNew').onclick=()=>$('newSet').click());
  };
  draw();
  let t=null;$('eq').oninput=e=>{exQ=e.target.value;exMore=false;clearTimeout(t);t=setTimeout(draw,150)};
  $('es').onsubmit=e=>{e.preventDefault();$('eq').blur()};
  $('toEdu').onclick=()=>go('learn');
  $('vExplore').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{exCat=b.dataset.c;exMore=false;$('vExplore').querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('on',x===b));draw()});
}

const pv=$('preview');
/* TOPLULUK */
let commReq=0;
function commCard(x){
  const local=S.sets.find(s=>s.communityId===x.id);
  return `<button class="sc" data-cpv="${esc(x.id)}"><b>${esc(x.title)}</b>
  <span class="meta">${esc([pair({from:x.from_lang,to:x.to_lang}),x.card_count+' kart'].filter(Boolean).join(' · '))}</span>
  ${x.description?`<span class="ds">${esc(x.description)}</span>`:''}
  <span class="ft"><em>@${esc(x.author_name||'anonim')}</em>${x.copies?`<em>${x.copies} kez eklendi</em>`:''}${local?'<em class="ok">✓ Eklendi</em>':''}</span></button>`;
}
async function loadComm(el,q,limit=24){
  const n=++commReq;
  try{const list=await C.search(q,limit);if(n!==commReq&&q!=='')return;
    el.innerHTML=list.length?list.map(commCard).join(''):`<p class="muted">${q?'Toplulukta bu aramaya uyan set yok.':'Henüz paylaşılan set yok. İlk paylaşan sen ol!'}</p>`;
    el.querySelectorAll('[data-cpv]').forEach(b=>b.onclick=()=>commPreview(b.dataset.cpv));
  }catch(e){el.innerHTML=`<p class="muted">${esc(e.message)}</p>`}
}
// Yönetici: bildirilen ve gizlenen setler
async function loadMod(){
  const el=$('mod');if(!el)return;
  let q;try{q=await C.modQueue()}catch(e){el.innerHTML=`<p class="muted">${esc(e.message)}</p>`;return}
  el.innerHTML=q.length?q.map(x=>`<div class="mrow${x.hidden?' hid':''}"><div class="mi2"><b>${esc(x.title)}</b><span class="meta">@${esc(x.author_name||'anonim')} · ${x.card_count} kart · ${x.hidden?`gizli (${esc(x.hidden_reason||'')})`:'yayında'}${x.report_count?` · ${x.report_count} bildirim`:''}</span>${x.reasons?`<small>${esc(x.reasons)}</small>`:''}</div>
    <span class="sqb"><button class="btn sm" data-mv="${esc(x.id)}">İncele</button><button class="btn sm" data-mh="${esc(x.id)}" data-on="${x.hidden?0:1}">${x.hidden?'Yeniden aç':'Gizle'}</button><button class="btn sm dang" data-md="${esc(x.id)}" data-t="${esc(x.title)}">Sil</button></span></div>`).join('')
    :'<p class="muted">Bildirilen ya da gizlenen set yok. 🎉</p>';
  el.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>commPreview(b.dataset.mv));
  el.querySelectorAll('[data-mh]').forEach(b=>b.onclick=async()=>{try{await C.modHide(b.dataset.mh,b.dataset.on==='1');toast(b.dataset.on==='1'?'🙈 Set gizlendi':'✅ Set yeniden yayında');explore()}catch(e){toast(e.message)}});
  el.querySelectorAll('[data-md]').forEach(b=>b.onclick=async()=>{
    if(b.dataset.ask!=='1'){b.dataset.ask='1';b.textContent='Emin misin? Sil';return}
    try{await C.modDelete(b.dataset.md);toast('🗑️ “'+b.dataset.t+'” silindi');explore()}catch(e){toast(e.message)}});
}
async function commPreview(id){
  $('pvBody').innerHTML='<p class="muted" style="padding:20px 0">Yükleniyor…</p>';pv.showModal();
  let x;try{x=await C.getSet(id)}catch(e){$('pvBody').innerHTML=`<div class="pvh"><span></span><button class="btn" id="pvX">Kapat</button></div><p>${esc(e.message)}</p>`;$('pvX').onclick=()=>pv.close();return}
  const local=S.sets.find(s=>s.communityId===id),mine=!!C.user()&&x.owner===C.user().id;
  const cards=Array.isArray(x.cards)?x.cards.filter(c=>Array.isArray(c)):[];
  $('pvBody').innerHTML=`<div class="pvh"><span class="lv">Topluluk</span><button class="btn" id="pvX">Kapat</button></div>
  <h2 id="pvH">${esc(x.title)}</h2><p class="meta">${esc(['@'+(x.author_name||'anonim'),pair({from:x.from_lang,to:x.to_lang}),cards.length+' kart',x.copies?x.copies+' kez eklendi':''].filter(Boolean).join(' · '))}</p>
  ${x.description?`<p>${esc(x.description)}</p>`:''}
  <ol class="pvl">${cards.map(([t,d])=>`<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>
  <div class="pvf"><button class="lnk" id="pvRep">Bildir</button>${mine||C.isAdmin()?`<button class="lnk dangl" id="pvDel">${mine?'Topluluktan kaldır':'Kaldır (yönetici)'}</button>`:''}<span class="sp"></span>${local?`<button class="btn pri" id="pvGo">Çalışmaya başla</button>`:`<button class="btn pri" id="pvAdd">Kütüphaneme ekle</button>`}</div>`;
  $('pvX').onclick=()=>pv.close();
  $('pvRep').onclick=async()=>{if(!C.user()){pv.close();needLogin();return}
    const b=$('pvRep');try{await C.report(id,'uygunsuz içerik');b.textContent='Bildirildi, teşekkürler';b.disabled=true}catch(e){b.textContent=e.message}};
  if($('pvDel'))$('pvDel').onclick=()=>{
    const f=$('pvBody').querySelector('.pvf');
    f.innerHTML=`<div class="pvask"><span>“${esc(x.title)}” ${mine?'topluluktan kaldırılsın mı? Kendi kütüphanendeki set silinmez.':'topluluktan kalıcı olarak silinsin mi?'}</span><span class="sqb"><button class="btn sm" id="pvNo">Vazgeç</button>${mine?'':'<button class="btn sm" id="pvHide">Sadece gizle</button>'}<button class="btn sm dang" id="pvYes">Kaldır</button></span></div>`;
    const done=t=>{toast(t);pv.close();const s2=S.sets.find(z=>z.sharedId===id);if(s2){delete s2.sharedId;save()}if(S.view==='explore')explore();};
    $('pvNo').onclick=()=>commPreview(id);
    $('pvYes').onclick=async()=>{try{mine?await C.removeOwn(id):await C.modDelete(id);done('🗑️ Set topluluktan kaldırıldı')}catch(e){toast(e.message)}};
    if($('pvHide'))$('pvHide').onclick=async()=>{try{await C.modHide(id,true);done('🙈 Set gizlendi')}catch(e){toast(e.message)}};
  };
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
  <div class="pvf"><span class="muted">Kart Kutusu hazır seti</span><span class="sp"></span>${mine?`<button class="btn pri" id="pvGo">Çalışmaya başla</button>`:`<button class="btn pri" id="pvAdd">Kütüphaneme ekle</button>`}</div>`;
  $('pvX').onclick=()=>pv.close();
  if($('pvGo'))$('pvGo').onclick=()=>{pv.close();openSet(mine.id)};
  if($('pvAdd'))$('pvAdd').onclick=()=>{
    const st={id:uid(),catalogId:c.id,title:c.title,from:c.from,to:c.to,best:null,cards:c.cards.map(([t,d])=>({id:uid(),t,d,box:1}))};
    S.sets.push(st);save();tap(true);pv.close();openSet(st.id);
  };
  pv.showModal();$('pvBody').scrollTop=0;
}
pv.addEventListener('click',e=>{if(e.target===pv)pv.close()});
$('bnav').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;if(b.dataset.v==='lib'){libBox=null;rev=null;clsOpen=null;P.closeSol();S.lt='boxes'}go(b.dataset.v)};
$('snav').onclick=e=>{const b=e.target.closest('[data-v],[data-act],[data-lt]');if(!b)return;if(b.dataset.lt){P.closeSol();libTab(b.dataset.lt)}else if(b.dataset.v){if(b.dataset.v==='lib'){libBox=null;rev=null;clsOpen=null;P.closeSol();S.lt='boxes'}go(b.dataset.v)}else{e.stopPropagation();toggleNotif()}};
// Logo: nerede olursa olsun her şeyi kapatıp ana sayfaya döner (takılı kalınan ekranlardan kurtarır)
function homeReset(){
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  closePops();AI.close();
  libBox=null;rev=null;clsOpen=null;P.reset();L.reset();N.reset();
  go('home');
}
$('logoBtn').onclick=homeReset;
$('ts').onsubmit=e=>{e.preventDefault();exQ=$('tq').value;$('tq').blur();go('explore')};
$('topNew').onclick=()=>$('newSet').click();
$('sideNew').onclick=()=>boxForm();
const sideC=()=>{document.body.classList.toggle('sideC',!!S.ui.sideC);const t=S.ui.sideC?'Yan menüyü genişlet':'Yan menüyü daralt';$('sideT').title=t;$('sideT').setAttribute('aria-label',t);$('sideT').setAttribute('aria-expanded',String(!S.ui.sideC));
  for(const b of $('side').querySelectorAll('button')){const sp=b.querySelector('span');if(sp)b.title=S.ui.sideC?sp.textContent:''}};
$('sideT').onclick=()=>{S.ui.sideC=!S.ui.sideC;save();sideC()};
sideC();
$('plusBtn').onclick=()=>plus();
$('sstart').onclick=e=>{const b=e.target.closest('[data-lt]');if(b){P.closeSol();libTab(b.dataset.lt)}};
$('slist').onclick=e=>{const b=e.target.closest('[data-box]');if(b)openBox(b.dataset.box)};
function sideSets(){
  const root=S.view==='lib'&&!libBox&&!clsOpen&&!rev;for(const b of $('sstart').children)b.classList.toggle('on',root&&S.lt===b.dataset.lt);
  const lb=S.view==='lib'&&!rev,inSets=lb&&S.lt==='sets'&&!libBox&&!clsOpen;$('snav').querySelector('[data-lt=sets]').classList.toggle('on',inSets);$('snav').querySelector('[data-lt=kit]').classList.toggle('on',lb&&S.lt==='kit'&&!libBox&&!clsOpen);$('snav').querySelector('[data-v=lib]').classList.toggle('on',S.view==='study'||(lb&&(!!libBox||(!clsOpen&&S.lt==='boxes'))));
  if(clsOpen&&lb)$('sstart').querySelector('[data-lt=class]').classList.add('on');
  const list=[...S.boxes].sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,10);
  $('slist').innerHTML=list.map(b=>`<button data-box="${esc(b.id)}" class="${S.view==='lib'&&libBox===b.id?'on':''}">${BOXI}<span>${esc(b.title)}</span></button>`).join('')||'<p class="muted sideE">Setlerini kutularda topla.</p>';
}

/* AÇILIR MENÜLER: profil menüsü ve bildirimler */
function closePops(){for(const id of ['avaMenu','notifBox'])$(id).hidden=true;$('openSettings').setAttribute('aria-expanded','false');$('bellBtn').setAttribute('aria-expanded','false')}
document.addEventListener('click',e=>{if(!e.target.closest('.pop,#openSettings,#bellBtn'))closePops()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePops()});
const isDark=()=>S.ui.theme==='dark'||(S.ui.theme==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
function avaMenu(){
  const m=$('avaMenu'),open=m.hidden;closePops();if(!open)return;
  const u=C.user&&C.user();const name=u&&u.username?'@'+u.username:'Misafir';
  const I=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  m.innerHTML=`<div class="mhead"><button class="avbtn" data-m="photo" aria-label="Profil fotoğrafını değiştir">${avaEl('big')}<i aria-hidden="true">${CAM}</i></button><div><b>${esc(name)}</b><span>${esc(u&&u.email||'Hesabın yok · setlerin bu cihazda')}</span></div></div>
  <button role="menuitem" class="macct" data-m="acct">${I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>')}<span>Hesap ve ayarlar<small>${u?'Profil, giriş bilgileri, tercihler':'Giriş yap, profil, tercihler'}</small></span><b aria-hidden="true">›</b></button>
  <button role="menuitem" data-m="photo">${I('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>')}Profil fotoğrafını değiştir</button>
  <hr>
  <button role="menuitem" data-m="act">${I('<path d="M3 12h4l3-8 4 16 3-8h4"/>')}Aktivitelerin</button>
  <button role="menuitem" data-m="ach">${I('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>')}Başarıların</button>
  <button role="menuitem" data-m="set">${I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>')}Ayarlar</button>
  <button role="menuitem" data-m="theme">${isDark()?I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>')+'Açık mod':I('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>')+'Koyu mod'}</button>
  <hr>
  ${u?`<button role="menuitem" data-m="out">Oturumu kapat</button>`:C.enabled?`<button role="menuitem" data-m="in">Giriş yap / Kayıt ol</button>`:''}
  <a role="menuitem" href="https://github.com/denizsezgin355/Kart-Kutusu/issues/new" target="_blank" rel="noopener">Yardım ve öneriler</a>
  <a role="menuitem" href="gizlilik.html" target="_blank" rel="noopener">Gizlilik ve KVKK</a>
  <a role="menuitem" href="kosullar.html" target="_blank" rel="noopener">Kullanım koşulları</a>
  <button role="menuitem" data-m="plus">Plus'a yükselt</button>`;
  m.hidden=false;hydAva(m);$('openSettings').setAttribute('aria-expanded','true');
  m.onclick=async e=>{const b=e.target.closest('[data-m]');if(!b)return;const k=b.dataset.m;closePops();
    if(k==='act'){closePops();P.closeSol();libTab('act');return}
    if(k==='photo'){avaPick();return}
    if(k==='acct'){go('profile');setTimeout(()=>$('hesap')?.scrollIntoView({block:'start'}),50);return}
    if(k==='ach'||k==='set'){go('profile');setTimeout(()=>(k==='ach'?$('ach'):$('setBody').querySelector('#ach+.sec'))?.scrollIntoView({block:'start'}),50)}
    else if(k==='theme'){S.ui.theme=isDark()?'light':'dark';save();theme()}
    else if(k==='out'){await C.signOut();refreshView()}
    else if(k==='in')needLogin();
    else if(k==='plus')plus()};
}
$('openSettings').onclick=e=>{e.stopPropagation();avaMenu()};

/* PROFİL FOTOĞRAFI: hazır avatar ya da kamera/galeriden fotoğraf */
const CAM='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
const avaLetter=()=>{const u=C.user&&C.user();return(u&&u.username?u.username[0]:'K').toUpperCase()};
function avaIn(){const a=S.avatar;if(a&&a.type==='av'){const v=avatarSVG(a.id);if(v)return v}if(a&&a.type==='img')return`<img data-ava="${esc(a.id)}" alt="">`;return esc(avaLetter())}
function avaEl(cls){return`<span class="ava ${cls}${S.avatar?' pic':''}">${avaIn()}</span>`}
function hydAva(root){root.querySelectorAll('img[data-ava]').forEach(async im=>{const u=await imgURL(im.dataset.ava).catch(()=>'');if(u)im.src=u;else if(S.avatar&&S.avatar.id===im.dataset.ava){S.avatar=null;save();paintAva()}})}
function paintAva(){const b=$('openSettings');b.innerHTML=avaIn();b.classList.toggle('pic',!!S.avatar);hydAva(b)}
async function setAvatar(a){
  const old=S.avatar;S.avatar=a;save();
  if(old&&old.type==='img'&&(!a||a.id!==old.id))delImg(old.id);
  paintAva();if(S.view==='profile')settings();
  if(pv.open&&$('avPick'))avaPick();
}
async function squarePhoto(file){
  const bmp=await createImageBitmap(file),n=Math.min(bmp.width,bmp.height),z=Math.min(480,n);
  const c=document.createElement('canvas');c.width=c.height=z;
  c.getContext('2d').drawImage(bmp,(bmp.width-n)/2,(bmp.height-n)/2,n,n,0,0,z,z);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));
  return putImg(blob);
}
function avaPick(){
  const cur=S.avatar;
  modal(`<div class="pvh"><h2 id="pvH">Profil fotoğrafı</h2><button class="btn" id="pvX">Kapat</button></div>
  <div id="avPick"><div class="aptop">${avaEl('xl')}<div class="apbtn"><label class="btn yel" for="avCam">${CAM} Kamera</label><label class="btn" for="avGal"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/></svg> Galeri</label>${cur?'<button class="btn" id="avRm">Kaldır</button>':''}</div></div>
  <input type="file" id="avCam" accept="image/*" capture="user" hidden><input type="file" id="avGal" accept="image/*" hidden>
  <div class="muted amsg" id="avMsg"></div>
  <h3 class="aph">Ya da bir avatar seç</h3>
  <div class="agrid">${AVATARS.map(a=>`<button data-av="${a.id}" class="${cur&&cur.type==='av'&&cur.id===a.id?'on':''}" aria-label="${esc(a.name)}" title="${esc(a.name)}">${avatarSVG(a.id)}</button>`).join('')}</div></div>`);
  hydAva($('pvBody'));
  $('pvX').onclick=()=>pv.close();
  if($('avRm'))$('avRm').onclick=()=>{setAvatar(null);toast('Profil fotoğrafı kaldırıldı')};
  $('pvBody').querySelectorAll('[data-av]').forEach(b=>b.onclick=()=>{setAvatar({type:'av',id:b.dataset.av});tap(true);toast('Avatar güncellendi')});
  for(const id of['avCam','avGal'])$(id).onchange=async e=>{const f=e.target.files[0];if(!f)return;$('avMsg').textContent='Fotoğraf hazırlanıyor…';
    try{const iid=await squarePhoto(f);await setAvatar({type:'img',id:iid});tap(true);toast('Profil fotoğrafı güncellendi')}catch{$('avMsg').textContent='Bu görsel açılamadı. Başka bir fotoğraf dene.'}};
}
document.addEventListener('click',e=>{if(e.target.closest('[data-avpick]'))avaPick()});

function notifs(){
  const out=[],s=streak(S),x=todayXP(S),g=S.prog.goal;
  const dueAll=S.sets.reduce((a,st)=>a+due(st),0);
  if(s>=2)out.push(['🔥',`Tebrikler! ${s} günlük çalışma serin sürüyor. <b>${doneToday(S)?'Bugünkü hedef tamam.':'Bugün de hedefini tamamla, seri bozulmasın.'}</b>`,'profile']);
  else if(!doneToday(S))out.push(['🔥',`Bugün ${x}/${g} puandasın. <b>Birkaç kart çalışarak serini başlat.</b>`,'home']);
  if(dueAll){const st=[...S.sets].sort((a,b)=>due(b)-due(a))[0];out.push(['🗂️',`${dueAll} kartın tekrar zamanı geldi. <b>Karışık tekrara başla.</b>`,'review'])}
  const weak=S.sets.filter(st=>st.cards.length>=4&&mastery(st)<60).sort((a,b)=>mastery(a)-mastery(b))[0];
  if(weak)out.push(['❓',`${esc(weak.title)} setinde ustalığın %${mastery(weak)}. <b>Öğren modunda çalış.</b>`,'set:'+weak.id+':learn']);
  if(S.de&&S.de.level)out.push(['🎓',`Almanca ${esc(S.de.level)} yolun seni bekliyor. <b>Eğitimine devam et.</b>`,'learn']);
  else out.push(['🎓','Almanca eğitimi Eğitimlerim\'de. <b>Seviye testini çöz, sana uygun yerden başla.</b>','learn']);
  return out;
}
const nKey=()=>notifs().map(n=>n[1]).join('|');
function bell(){$('bellDot').hidden=S.seenN===nKey()}
function toggleNotif(){
  const box=$('notifBox'),open=box.hidden;closePops();if(!open)return;
  const list=notifs();
  box.innerHTML=`<h3>Bildirimler</h3>${list.map(([i,t,to],k)=>`<button class="ni" data-to="${esc(to)}"><span class="nic" aria-hidden="true">${i}</span><span>${t}</span></button>`).join('')}`;
  box.hidden=false;$('bellBtn').setAttribute('aria-expanded','true');
  S.seenN=nKey();save();bell();
  box.onclick=e=>{const b=e.target.closest('[data-to]');if(!b)return;closePops();const t=b.dataset.to;
    if(t==='review')startReview(S.sets,'Bugünkü tekrarlar');else if(t.startsWith('set:')){const [,id,m]=t.split(':');openSet(id,m)}else go(t)};
}
$('bellBtn').onclick=e=>{e.stopPropagation();toggleNotif()};

/* PLUS: üyelik penceresi (ödeme bağlanınca PLUS.buy dolar) */
const plusDlg=$('plus');
function plus(c){
  const I={learn:'<path d="M2 8.5 12 4l10 4.5-10 4.5z"/><path d="M6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',audio:'<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'};
  plusDlg.innerHTML=`<div class="plTop"><button class="x plX" id="plX" aria-label="Kapat">×</button>
    <div class="plTx"><span class="plBrand"><span class="wm"><span class="wk">kart</span><span class="wb">kutusu</span></span><b>plus</b></span>
    <h2 id="plH">${c?esc(c.title)+'<br>Plus ile açılıyor':'Daha fazla eğitim,<br>daha hızlı ilerleme'}</h2>
    <p>${c?esc(c.desc):'Kart setlerin her zaman ücretsiz. Plus, yayına giren tüm eğitimleri tek üyelikte toplar.'}</p>
    <button class="btn yel" id="plBuy">Üyelik seçeneklerine göz at</button></div>
    <div class="plArt" aria-hidden="true"><i></i><i></i><i></i></div></div>
  <div class="plBody"><h3>Plus üyeliğini neden denemelisin?</h3>
    ${PLUS.perks.map(([t,d,k])=>`<div class="perk"><span><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg></span><div><b>${esc(t)}</b><p>${esc(d)}</p></div></div>`).join('')}</div>`;
  $('plX').onclick=()=>plusDlg.close();
  $('plBuy').onclick=()=>{if(PLUS.buy)return PLUS.buy();S.wish=S.wish||{};S.wish.plus=1;save();plusDlg.close();toast('Plus üyelikleri çok yakında. Açıldığında ilk sen duyacaksın!')};
  plusDlg.showModal();
}
plusDlg.addEventListener('click',e=>{if(e.target===plusDlg)plusDlg.close()});
onBack(()=>{
  if(plusDlg.open){plusDlg.close();return true}
  if(!$('avaMenu').hidden||!$('notifBox').hidden){closePops();return true}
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
  <div class="row" style="margin-top:8px"><button class="btn pri" id="sbtn">${st.sharedId?'Paylaşımı güncelle':'Paylaş'}</button>${st.sharedId?'<button class="btn" id="sdel">Paylaşımdan kaldır</button>':''}<span class="muted" id="smsg">${esc(msg)}</span></div>`;
  $('sbtn').onclick=async()=>{$('sbtn').disabled=true;$('smsg').textContent='Gönderiliyor…';
    try{const r=await C.share(st,st.desc||'');st.sharedId=r.id;st.sharedHidden=!!r.hidden;save();tap(!r.hidden);shareBox(st,r.hidden?(r.hidden_reason==='otomatik'?'Sette uygunsuz bir ifade bulundu, set gizlendi. Düzeltip yeniden güncellediğinde otomatik açılır.':'Bu set bildirimler nedeniyle incelemede.'):'Yayında ✓')}catch(e){$('smsg').textContent=e.message;$('sbtn').disabled=false}};
  if($('sdel'))$('sdel').onclick=async()=>{try{await C.unshare(st.id);delete st.sharedId;save();shareBox(st,'Paylaşımdan kaldırıldı.')}catch(e){$('smsg').textContent=e.message}};
}
const modes={cards,learn,match,test,edit};
function render(reset){document.body.dataset.mode=S.mode;renderTop();renderBox();clearInterval(tick);modes[S.mode](reset)}
$('tabs').onclick=e=>{const m=e.target.dataset.m;if(!m)return;S.mode=m;save();render(true)};
$('sets').onclick=e=>{const id=e.target.dataset.id;if(!id)return;S.cur=id;save();render(true)};
panel.addEventListener('click',e=>{const g=e.target.dataset.go;if(g){S.mode=g;save();render(true)}});
$('newSet').onclick=()=>{const s={id:uid(),title:'Yeni set',from:'en',to:'tr',best:null,cards:[{id:uid(),t:'',d:'',box:1}]};if(S.view==='lib'&&libBox)s.kid=libBox;S.sets.push(s);S.cur=s.id;S.mode='edit';go('study');$('st').select()};
C.init(()=>{if(S.view==='profile')account();fire();refreshView()}).then(()=>{if(C.enabled)refreshView()}).catch(()=>{});
const N=initNotes({$,esc,S,save,uid,toast,gain,
  refs:()=>[...S.boxes.map(b=>({kind:'box',id:b.id,title:b.title,sub:inBox(b.id).length+' set'})),...S.sets.map(st=>({kind:'set',id:st.id,title:st.title||'Adsız set',sub:st.cards.length+' kart'})),
    ...COURSES.filter(c=>c.status==='live').map(c=>({kind:'course',id:c.id,title:c.title,sub:c.tag||''})),...P.bookList().map(b=>({kind:'book',id:b.id,title:b.title,sub:b.sub}))],
  openRef:(kind,id)=>{
    if(kind==='act'){libTab('act');return true}
    if(kind==='set'){if(!S.sets.some(x=>x.id===id))return false;openSet(id);return true}
    if(kind==='box'){if(!S.boxes.some(x=>x.id===id))return false;openBox(id);return true}
    if(kind==='course'){if(id==='de')L.open({name:'home'});else go('learn');return true}
    if(kind==='book'){if(!P.openBook(id))return false;S.lt='sol';libBox=null;clsOpen=null;rev=null;go('lib');return true}
    return false}});
const sources=()=>{const fc=ss=>ss.reduce((a,x)=>a+x.cards.filter(c=>c.t&&c.d).length,0);const all=[['all','Tüm setlerim',fc(S.sets),S.sets]];
  for(const b of S.boxes){const ss=inBox(b.id);if(fc(ss))all.push(['b:'+b.id,'📦 '+b.title,fc(ss),ss])}
  for(const c of S.classes){const ss=clsSets(c);if(fc(ss))all.push(['c:'+c.id,'🎓 '+c.title,fc(ss),ss])}
  {const ss=S.sets.filter(st=>!boxOf(st));if(fc(ss))all.push(['loose','Kutusuz setler',fc(ss),ss])}
  for(const st of S.sets)if(fc([st])>=4)all.push(['s:'+st.id,st.title||'Adsız set',fc([st]),[st]]);return all};
const P=initPractice({$,esc,shuf,norm,fold,S,save,toast,tap,sfx,gain,grade,CATALOG,CATEGORIES,log,sources});
const L=initLessons({$,esc,shuf,S,save,tap,openSet,go,gain,toast,openBox,courseBoxOf,addCourseBox,syncCatalogSet,sideSets:()=>sideSets(),plus:c=>plus(c),owned:id=>S.sets.find(s=>s.catalogId===id),
  addSet:({catalogId,title,from,to,cards})=>{const st={id:uid(),catalogId,title,from,to,best:null,at:Date.now(),cards:cards.map(([t,d])=>({id:uid(),t,d,box:1}))};S.sets.push(st);save();sideSets();return st}});
// Bir önceki sürümün kendiliğinden oluşturduğu seviye kutularını kaldır: üzerinde çalışılmamış setler silinir,
// çalışılanlar kutusuz setler olarak kalır. Kutular yalnızca kullanıcının eklediklerinden oluşur.
if(S.boxes.some(b=>b.auto)){
  const auto=new Set(S.boxes.filter(b=>b.auto).map(b=>b.id));
  const untouched=st=>/^unit:/.test(st.catalogId||'')&&st.best==null&&st.cards.every(c=>c.box===1&&!c.next&&!c.miss&&!c.ok);
  S.sets=S.sets.filter(st=>{if(!auto.has(st.kid))return true;if(untouched(st))return false;delete st.kid;return true});
  S.boxes=S.boxes.filter(b=>!b.auto);
  if(S.cur&&!S.sets.some(s=>s.id===S.cur))S.cur=S.sets[0]?.id;
  save();
}
const AI=initAI({$,esc,S,save,uid,toast,tap,go,libTab,openSet,openBox,startReview,P,L,C,CATALOG,mastery,due,streak,fold,refreshView,needLogin,inBox,setExQ:v=>{exQ=v}});
$('aiBtn').onclick=()=>AI.toggle();
document.addEventListener('click',e=>{if(e.target.closest('[data-ai]'))AI.open()});
AI.attach($('tq'),$('ts'));
if(!['home','lib','learn','explore','study','notes'].includes(S.view))S.view='home';
checkAch();fire();remind();
go(S.view);
async function incoming(){
  let p;try{p=await readLink()}catch(e){toast('Paylaşım bağlantısı açılamadı');}
  if(!p)return;
  history.replaceState(null,'',location.pathname+location.search);
  const n=p.sets.reduce((a,x)=>a+x.cards.length,0);
  modal(`<div class="pvh"><span class="lv">${p.kind==='box'?'📦 Paylaşılan kutu':p.kind==='class'?'🎓 Paylaşılan sınıf':'Paylaşılan set'}</span><button class="btn" id="pvX">Kapat</button></div>
  <h2 id="pvH">${esc(p.title)}</h2><p class="meta">${p.sets.length} set · ${n} kart</p>
  <ol class="pvl">${p.sets.map(x=>`<li><b>${esc(x.title)}</b><span>${x.cards.length} kart${x.cards[0]?` · ör. ${esc(x.cards[0][0])} – ${esc(x.cards[0][1])}`:''}</span></li>`).join('')}</ol>
  <div class="pvf"><span class="muted">Bir arkadaşın seninle paylaştı</span><span class="sp"></span><button class="btn pri" id="lnkAdd">${p.kind==='box'?'Kutularıma ekle':p.kind==='class'?'Sınıfa katıl':'Setlerime ekle'}</button></div>`);
  $('pvX').onclick=()=>pv.close();
  $('lnkAdd').onclick=()=>{
    let kid;if(p.kind==='box'){const b={id:uid(),title:p.title,at:Date.now()};S.boxes.push(b);kid=b.id}
    const made=p.sets.map(x=>({id:uid(),shared:true,...(kid?{kid}:{}),title:x.title,from:x.from,to:x.to,best:null,cards:x.cards.map(([t,d])=>({id:uid(),t,d,box:1}))}));
    S.sets.push(...made);
    if(p.kind==='class'){const c={id:uid(),title:p.title,desc:'',sids:made.map(x=>x.id),at:Date.now(),joined:true};S.classes.push(c);log('class',p.title,{cid:c.id});S.lt='class';clsOpen=c.id;libBox=null}
    save();pv.close();tap(true);checkAch();
    if(p.kind==='class')go('lib');else if(kid)openBox(kid);else openSet(made[0].id);toast(`${made.length} set eklendi`);
  };
}
/* KARŞILAMA: ilk açılışta ilgi alanı ve günlük hedef; uygun hazır setlerle bir başlangıç kutusu kurar */
const INTERESTS=[['en','🇬🇧 İngilizce',['en-a1-gunluk','en-fiil-40','en-duzensiz']],['de','🇩🇪 Almanca',['de-a1-gunluk','de-a1-sayi']],['fr','🇫🇷 Fransızca',['fr-a1-baslangic']],['es','🇪🇸 İspanyolca',['es-a1-baslangic']],
  ['yks','🎯 YKS',['mat-turev','fiz-formul','edb-eser']],['kpss','🏛️ KPSS',['tar-antlasma','cog-plaka']],['yds','📝 YDS / YÖKDİL',['en-yds-30','en-phrasal']],['lgs','🏫 Ortaokul / LGS',['bio-organ','gen-gunes']],['genel','🌍 Genel kültür',['cog-avrupa','cog-asya','gen-gunes']]];
function onboard(){
  const pick=new Set();let goal=S.prog.goal;
  const step1=()=>{modal(`<div class="onb"><span class="wm big"><span class="wk">kart</span><span class="wb">kutusu</span></span>
    <h2 id="pvH">Hoş geldin! Ne öğrenmek istiyorsun?</h2><p class="muted">Birkaç tane seç; sana uygun hazır setlerle bir başlangıç kutusu hazırlayalım.</p>
    <div class="ichips">${INTERESTS.map(([k,n])=>`<button data-i="${k}" class="${pick.has(k)?'on':''}" aria-pressed="${pick.has(k)}">${n}</button>`).join('')}</div>
    <div class="pvf"><button class="lnk" id="obSkip">Şimdilik geç</button><span class="sp"></span><button class="btn pri" id="obNext">Devam</button></div></div>`);
    $('pvBody').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const k=b.dataset.i;pick.has(k)?pick.delete(k):pick.add(k);b.classList.toggle('on',pick.has(k));b.setAttribute('aria-pressed',pick.has(k))});
    $('obSkip').onclick=()=>{S.onb=1;save();pv.close()};
    $('obNext').onclick=step2;};
  const step2=()=>{modal(`<div class="onb"><h2 id="pvH">Günde ne kadar çalışmak istersin?</h2><p class="muted">Hedefini tamamladığın her gün serin bir gün uzar. Sonra Ayarlar'dan değiştirebilirsin.</p>
    <div class="ogoal">${GOALS.map(([n,t])=>`<button data-g="${n}" class="${goal===n?'on':''}"><b>${t}</b><span>${n} puan · yaklaşık ${Math.round(n/2)} dk</span></button>`).join('')}</div>
    <p class="muted">Kartları düzenli tekrar etmen için hazırlanan aralıklı tekrar sistemi, bildiğin kartı giderek daha seyrek, zorlandığını daha sık sorar.</p>
    <div class="pvf"><button class="lnk" id="obBack">← Geri</button><span class="sp"></span><button class="btn pri" id="obDone">Başlayalım</button></div></div>`);
    $('pvBody').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{goal=+b.dataset.g;$('pvBody').querySelectorAll('[data-g]').forEach(x=>x.classList.toggle('on',x===b))});
    $('obBack').onclick=step1;
    $('obDone').onclick=()=>{
      S.prog.goal=goal;S.onb=1;
      const ids=[...new Set(INTERESTS.filter(([k])=>pick.has(k)).flatMap(x=>x[2]))].filter(id=>CATALOG.some(c=>c.id===id)&&!owned(id)).slice(0,6);
      if(ids.length){const b={id:uid(),title:'Başlangıç kutum',at:Date.now()};S.boxes.push(b);
        for(const id of ids){const c=CATALOG.find(x=>x.id===id);S.sets.push({id:uid(),catalogId:c.id,kid:b.id,title:c.title,from:c.from,to:c.to,best:null,at:Date.now(),cards:c.cards.map(([t,d])=>({id:uid(),t,d,box:1}))})}
        save();pv.close();fire();openBox(b.id);toast(`${ids.length} hazır set Başlangıç kutuna eklendi`);
      }else{save();pv.close();fire();go('home')}
      if(pick.has('de'))setTimeout(()=>toast('Almanca için adım adım eğitim de var: Eğitimlerim → Almanca A1 → C1'),3200);
    };};
  step1();
}
if(!S.onb){const used=Object.keys(S.prog.days).length||S.sets.some(x=>!x.sample);if(used){S.onb=1;save()}else if(!location.hash.startsWith('#p='))setTimeout(onboard,matchMedia('(prefers-reduced-motion: reduce)').matches?300:1700)}
incoming();addEventListener('hashchange',incoming);
const intro=$('intro');
setTimeout(()=>{intro.classList.add('out');intro.addEventListener('transitionend',()=>intro.remove(),{once:true});setTimeout(()=>intro.remove(),800)},matchMedia('(prefers-reduced-motion: reduce)').matches?150:1500);
}

start();
initNative();
