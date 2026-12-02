import {get,rootId,actionIds,statuses} from './model/kaart.js';
import {actionProgress,emptyBoard,formatPercent,progressOf,tone} from './model/voortgang.js';
import {icon} from './iconen.js';

const endpoint='https://alphaplan-werkbord.justusvandijke1234.chatgpt.site/api/voortgang?lezen=1';
const ownerHome='https://alphaplan-werkbord.justusvandijke1234.chatgpt.site';
const dlg=document.querySelector('#progress-dialog'),body=document.querySelector('#progress-body');
const escapeText=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let board=emptyBoard(),active=rootId,online=false,loaded=false,inFlight=false,notify=()=>{};
export const canEdit=()=>false;
export const shareBase=()=>location.origin+location.pathname;
export const statusFor=id=>actionProgress(board,id).status;
export const percentOf=id=>progressOf(board,id);
export const connectionText=()=>online?'':loaded?'Laatst opgehaalde stand':'Beginstand · online stand ophalen';
export function percentMark(id){
 const p=percentOf(id);
 return '<span class="percent-mark" data-tone="'+tone(p)+'">'+formatPercent(p)+'</span>';
}
export function lineMeter(p){
 return '<span aria-hidden="true" class="value-meter" data-tone="'+tone(p)+'"><i style="width:'+p+'%"></i></span>';
}
function readBoard(value) {
 if(!value||!Number.isSafeInteger(value.revision)||value.revision<0||!value.actions||typeof value.actions!=='object')throw Error('Ongeldige werkstand');
 const actions={};
 for(const id of actionIds){
   if(!Object.hasOwn(value.actions,id))continue;
   const a=value.actions[id];
   if(!a||!Number.isInteger(a.percent)||a.percent<0||a.percent>100||!statuses.includes(a.status)||!Number.isSafeInteger(a.version)||a.version<0||a.version>value.revision)throw Error('Ongeldige voortgang');
   actions[id]={percent:a.percent,status:a.status,version:a.version};
 }
 return {revision:value.revision,actions};
}
async function refresh(){
 if(inFlight)return;
 inFlight=true;
 try{
  const result=await fetch(endpoint,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
  if(!result.ok)throw Error();
  const next=readBoard((await result.json()).board);
  const changed=!loaded||!online||next.revision>board.revision;
  if(!loaded||next.revision>=board.revision)board=next;
  loaded=true;online=true;
  if(changed){notify();if(dlg.open)draw(active);}
 }catch{const changed=online||!loaded;online=false;if(changed){notify();if(dlg.open)draw(active);}}
 finally{inFlight=false;}
}
function draw(id) {
 active=id;
 const n=get(id),p=percentOf(id),isRoot=id===rootId;
 document.querySelector('#progress-title').textContent=isRoot?'Voortgang werkbord':'Voortgang';
 const title=isRoot?'Totaal over 40 acties':(n.type==='action'?id+' · ':'')+n.title;
 const up=isRoot?'':'<button class="back-progress" type="button" data-choose="'+n.parent+'">'+escapeText(n.parent===rootId?'Hele werkbord':get(n.parent).title)+'</button>';
 const rows=n.children.map(sub=>{
   const child=get(sub);
   return '<button class="progress-row" data-choose="'+escapeText(sub)+'"><span class="row-title">'+escapeText((child.type==='action'?sub+' · ':'')+child.title)+'</span>'+percentMark(sub)+lineMeter(percentOf(sub))+'</button>';
 }).join('');
 const explanation=isRoot?'Elke actie telt even zwaar. Klik op een onderwerp om de onderliggende voortgang te bekijken.':n.type==='action'?statusFor(id)+(actionProgress(board,id).estimated?' · Startschatting van de EPA-auditlijst':''):'';
 const back=new URL('/signin-with-chatgpt',ownerHome);
 back.searchParams.set('return_to','/'+(isRoot?'':'#'+encodeURIComponent(id)));
 body.innerHTML=up+'<div class="big-progress" data-tone="'+tone(p)+'"><span>'+escapeText(title)+'</span><strong>'+formatPercent(p)+'</strong>'+lineMeter(p)+'</div>'
   +(explanation?'<p class="form-meta">'+escapeText(explanation)+'</p>':'')
   +(online?'':'<p class="form-meta" role="status">'+(loaded?'De laatst opgehaalde stand wordt getoond.':'De beginstand wordt getoond. De online stand is nog niet opgehaald.')+' <button class="text-btn" type="button" data-refresh>Opnieuw ophalen</button></p>')
   +(rows?'<h3>'+(isRoot?'Per onderwerp':n.type==='branch'?'Per actie':'Per vertakking')+'</h3><div class="progress-rows">'+rows+'</div>':'')
   +'<a class="beheer-link" target="_top" href="'+escapeText(back.href)+'">Aanmelden als beheerder</a>';
 body.scrollTop=0;
}
export function openProgress(id=rootId){draw(get(id)?id:rootId);if(!dlg.open)dlg.showModal();refresh();}
export function mountProgress(change){
 notify=change;
 body.addEventListener('click',event=>{const el=event.target.closest('[data-choose]');if(el)draw(el.dataset.choose);if(event.target.closest('[data-refresh]'))refresh();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
 window.addEventListener('focus',refresh);window.addEventListener('online',refresh);
 setInterval(()=>{if(!document.hidden)refresh();},20000);refresh();
}
