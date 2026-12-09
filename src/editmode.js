// Düzenleme modu: değişiklikler canlı görünür, "Uygula" ile kalıcı olur, "Geri al" ile başlangıca dönülür.
import {refreshLayout,closeMenu} from './layout.js';
let snap=null,bar=null;
export const editing=()=>!!snap;
export function startEdit(ui,onRevert,onDone){
  if(snap)return;
  snap=JSON.stringify(ui);
  bar=document.createElement('div');bar.className='editbar';bar.setAttribute('role','region');bar.setAttribute('aria-label','Düzenleme modu');
  bar.innerHTML='<b>✎ Düzenleme modu</b><span class="sp"></span><button class="btn" data-a="undo">Geri al</button><button class="btn yel" data-a="ok">Uygula</button>';
  bar.onclick=e=>{const a=e.target.dataset.a;if(!a)return;const s=snap;stop();if(a==='undo')onRevert(JSON.parse(s));onDone(a)};
  document.body.append(bar);document.body.classList.add('editing');refreshLayout();
}
function stop(){snap=null;bar&&bar.remove();bar=null;document.body.classList.remove('editing');closeMenu();refreshLayout()}
