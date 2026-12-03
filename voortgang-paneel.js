import {get, rootId, actionIds, statuses, installStructure, named} from './model/kaart.js';
import {actionProgress, emptyBoard, formatPercent, planProgress, progressOf, statusAt, tone, versionOf} from './model/voortgang.js';
import {icon} from './iconen.js';

const $=s=>document.querySelector(s);
const dlg=$('#progress-dialog'), body=$('#progress-body');
const text=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const meta=name=>document.querySelector('meta[name="'+name+'"]')?.content;
const endpoint=new URL(meta('voortgang-api')||'./api/voortgang',location.href);
const same=endpoint.origin===location.origin;
let board=emptyBoard(),owner=false,editing=false,ready=false,online=false;
let selectedId=rootId,draft=null,dirty=false,saving=false,loading=null;
let onChange=()=>{},announce=()=>{},canonical=meta('deel-site')||'';

export const canEdit=()=>editing&&ready&&online&&board.sharedEditing;
export const isOwner=()=>owner;
export const isReady=()=>ready&&online;
export const sharedEditing=()=>board.sharedEditing;
export const revision=()=>board.revision;
export const currentBoard=()=>board;
export const ownerHome=()=>new URL(meta('beheer-site')||endpoint.origin).href;
function changed() {
  onChange();
  if(dlg.open && (!dirty||!canEdit()) && !saving)draw(get(selectedId)?selectedId:rootId);
  window.dispatchEvent(new Event('werkbord-bijgewerkt'));
}
export function setEditMode(enabled){
  editing=Boolean(enabled&&ready&&online&&board.sharedEditing);
  changed();
}
export const percentOf=id=>progressOf(board,id);
export const statusFor=id=>actionProgress(board,id).status;
export const shareBase=()=>canonical||location.origin+location.pathname;
export const connectionText=()=>online?'':ready?'Laatst opgehaalde stand':'Beginstand · online stand ophalen';
export function percentMark(id) {
  const value=percentOf(id);
  return '<span class="percent-mark" data-tone="'+tone(value)+'">'+formatPercent(value)+'</span>';
}
export function lineMeter(value) {
  return '<span class="value-meter" data-tone="'+tone(value)+'" aria-hidden="true"><i style="width:'+value+'%"></i></span>';
}
function applyReply(data) {
  if(!data.board||!Number.isInteger(data.board.revision)||!data.board.actions||!data.board.structure||typeof data.board.sharedEditing!=='boolean')throw Error('Onvolledige gedeelde stand.');
  if(ready&&data.board.revision<board.revision)return;
  const nextOwner=Boolean(data.isOwner&&same);
  const redraw=!ready||data.board.revision!==board.revision||nextOwner!==owner||!online;
  if(!ready||data.board.revision!==board.revision){board=data.board;installStructure(board.structure);}
  if(!board.sharedEditing)editing=false;
  owner=nextOwner;
  if(typeof data.shareUrl==='string'&&data.shareUrl.startsWith('https://'))canonical=data.shareUrl;
  ready=true;online=true;
  if(redraw)changed();
}
export async function saveChange(command) {
  if(!isReady())throw Error('Het bord is offline. Probeer het opnieuw zodra de verbinding terug is.');
  if(command.op!=='access'&&!canEdit())throw Error('Zet bewerken aan om je wijziging op te slaan.');
  const result=await fetch(endpoint,{method:'POST',cache:'no-store',credentials:same?'same-origin':'omit',
    headers:{'Content-Type':same?'application/json':'text/plain;charset=UTF-8'},body:JSON.stringify(command)});
  const data=await result.json();
  if(data.board)applyReply(data);
  if(!result.ok){const error=new Error(data.message||'Opslaan is niet gelukt.');error.status=result.status;throw error;}
  return data.board;
}
async function refresh() {
  if (loading) return loading;
  loading=(async()=>{
    try {
      const result=await fetch(endpoint,{cache:'no-store',credentials:same?'same-origin':'omit'});
      if (!result.ok) throw Error();
      applyReply(await result.json());
    } catch {
      const change=online||!ready;
      online=false;
      if (change) changed();
    } finally {loading=null;}
  })();
  return loading;
}
function listRow(id) {
  const n=get(id),value=percentOf(id);
  return '<button class="progress-row" data-choose="'+text(id)+'" type="button"><span class="row-title">'+text(named(n))+'</span>'+percentMark(id)+lineMeter(value)+'</button>';
}
function progressHeading(label,value) {
  return '<div class="big-progress" data-tone="'+tone(value)+'"><span>'+text(label)+'</span><strong>'+formatPercent(value)+'</strong>'+lineMeter(value)+'</div>';
}
function legacyStatus(id) {
  try {
    const old=localStorage.getItem('alphaplan.werkbord.v1.'+id+'.status');
    if (statuses.includes(old) && old!==statusFor(id) && !board.actions[id]) return old;
  }catch{}
  return '';
}
function editor(id) {
  const n=get(id),isAction=n.leaf,val=percentOf(id),savedStatus=isAction?statusFor(id):null;
  const legacy=isAction&&isOwner()?legacyStatus(id):'';
  draft={id,expected:versionOf(board,id),target:Math.round(val),status:savedStatus};
  const description=isAction?(actionProgress(board,id).estimated?'De rekenwaarde komt uit de inschatting van 75% voor de hele EPA-auditlijst. Hier kun je deze actie afzonderlijk inschatten.':''):('Een wijziging wordt over de '+n.count+' acties verdeeld. Afgeronde acties blijven waar mogelijk op 100%.');
  return `<form id="percentage-form">
    <label class="progress-label" for="edit-percent">Voortgang instellen</label>
    <div class="edit-line"><input id="edit-slider" type="range" min="0" max="100" step="1" value="${draft.target}" aria-label="Voortgang verschuiven"><div class="numeric"><input id="edit-percent" type="number" min="0" max="100" step="1" required value="${draft.target}" inputmode="numeric"><span>%</span></div></div>
    ${description?'<p class="form-meta">'+text(description)+'</p>':''}
    ${isAction?'<label class="progress-label" for="edit-status">Actiestatus</label><select id="edit-status">'+statuses.map(s=>'<option '+(s===savedStatus?'selected':'')+'>'+text(s)+'</option>').join('')+'</select>':''}
    ${legacy?'<button type="button" class="legacy-status" data-legacy="'+text(legacy)+'">Neem eerdere browserstatus over · '+text(legacy)+'</button>':''}
    <div class="save-line"><span id="draft-total">Totaal werkbord <b>${formatPercent(percentOf(rootId))}</b></span><button class="primary" type="submit" id="save-percent" disabled>Opslaan</button></div>
  </form>`;
}
function signInHint() {
  if (!online) return '<button type="button" class="text-btn" data-refresh>Gedeelde stand opnieuw ophalen</button>';
  if(canEdit())return '';
  return sharedEditing()?'<button class="beheer-link" type="button" data-edit-on>Bewerken aanzetten</button>':'<p class="form-meta">De beheerder heeft bewerken gepauzeerd.</p>';
}
function draw(id,message='') {
  selectedId=id;dirty=false;draft=null;
  const n=get(id),isRoot=id===rootId,action=n.leaf;
  $('#progress-title').textContent=isRoot?'Voortgang werkbord':'Voortgang';
  const up=!isRoot?'<button type="button" class="back-progress" data-choose="'+text(n.parent)+'">'+text(n.parent===rootId?'Hele werkbord':get(n.parent).title)+'</button>':'';
  const title=isRoot?'Totaal over '+actionIds.length+' '+(actionIds.length===1?'actie':'acties'):named(n);
  const children=n.children.length?'<h3>'+ (isRoot?'Per onderwerp':'Subpunten')+'</h3><div class="progress-rows">'+n.children.map(listRow).join('')+'</div>':'';
  const canWrite=!isRoot && canEdit();
  body.innerHTML=up+progressHeading(title,percentOf(id))
    +(isRoot?'<p class="form-meta">Elk punt zonder subpunten telt één keer mee. Klik op een onderwerp om de onderliggende voortgang te bekijken.</p>':'')
    +(!online?'<p class="form-meta warning" role="status">'+(ready?'De laatst opgehaalde stand wordt getoond.':'De beginstand wordt getoond. De online stand is nog niet opgehaald.')+'</p>':'')
    +(canWrite?editor(id):'')
    +(!isRoot&&action&&!canWrite?'<p class="form-meta">'+text(statusFor(id))+(actionProgress(board,id).estimated?' · Startschatting van de EPA-auditlijst':'')+'</p>':'')
    +'<p id="progress-feedback" role="status" aria-live="polite">'+text(message)+'</p>'
    +children+signInHint();
  body.scrollTop=0;
}
function estimateFromForm() {
  const number=$('#edit-percent'),save=$('#save-percent');
  if (!draft||!number||!save) return;
  const valid=number.value!=='' && number.checkValidity() && Number.isInteger(number.valueAsNumber);
  save.disabled=true;
  if (!valid){$('#draft-total').textContent='Kies een heel getal van 0 tot 100.';return;}
  draft.target=number.valueAsNumber;
  const isAction=get(draft.id)?.leaf;
  try {
    const plan=planProgress(board,draft.id,draft.target,isAction?draft.status:null);
    const total=progressOf(plan.board,rootId),reopened=Object.keys(plan.changed).filter(id=>actionProgress(board,id).percent===100&&plan.changed[id].percent<100).length;
    $('#draft-total').innerHTML='Totaal na opslaan <b>'+formatPercent(total)+'</b>'+(reopened?'<small>'+reopened+' afgeronde '+(reopened===1?'actie gaat':'acties gaan')+' mee omlaag.</small>':'');
    save.disabled=!dirty||saving||!Object.keys(plan.changed).length;
  }catch{ $('#draft-total').textContent='Kies een passende status en een percentage.'; }
}
function amountInput(ev) {
  if (!draft || saving) return;
  const field=ev.target,number=$('#edit-percent'),slider=$('#edit-slider'),status=$('#edit-status');
  if (!['edit-slider','edit-percent','edit-status'].includes(field.id)) return;
  dirty=true;
  if (field===status) {
    draft.status=status.value;
    if (draft.status==='Open') number.value='0';
    if (draft.status==='Gereed') number.value='100';
    if (!['Open','Gereed'].includes(draft.status) && Number(number.value)===100) number.value='99';
    slider.value=number.value;
  } else {
    if (field===slider) number.value=slider.value;
    if (number.value!==''&&number.checkValidity()) {
      slider.value=number.value;
      if (status) {draft.status=statusAt(number.valueAsNumber,draft.status);status.value=draft.status;}
    }
  }
  $('#progress-feedback').textContent='';
  estimateFromForm();
}
async function saveDraft(event) {
  event.preventDefault();
  if (!draft||saving||$('#save-percent').disabled||!canEdit()) return;
  saving=true;$('#save-percent').disabled=true;
  const item={id:draft.id,percent:draft.target,status:draft.status,expected:draft.expected};
  $('#progress-feedback').textContent='Bezig met opslaan…';
  try {
    await saveChange({op:'percent',...item});
    const msg='Opgeslagen. Het hele werkbord staat op '+formatPercent(percentOf(rootId))+'.';
    if (selectedId===item.id)draw(item.id,msg);
    announce(msg);
  }catch(err){
    if(err?.status===409 && dlg.open){draw(get(item.id)?item.id:rootId,err.message);return;}
    if (selectedId===item.id && dlg.open) $('#progress-feedback').textContent=(err?.message&&err.name!=='TypeError'?err.message:'De verbinding is verbroken.')+' Je kunt opnieuw opslaan.';
  }finally{saving=false;if(dlg.open)estimateFromForm();}
}
export function openProgress(id=rootId) {
  draw(get(id)?id:rootId);
  if (!dlg.open) dlg.showModal();
  refresh();
}
export function mountProgress(change,notify) {
  onChange=change;announce=notify;
  body.addEventListener('input',amountInput);
  body.addEventListener('submit',saveDraft);
  body.addEventListener('click',event=>{
    const choose=event.target.closest('[data-choose]');
    if (choose){draw(choose.dataset.choose);return;}
    if (event.target.closest('[data-refresh]')) refresh();
    if(event.target.closest('[data-edit-on]'))setEditMode(true);
    const legacy=event.target.closest('[data-legacy]');
    if (legacy&&draft) {const s=$('#edit-status');s.value=legacy.dataset.legacy;amountInput({target:s});}
  });
  dlg.addEventListener('close',()=>{dirty=false;draft=null;});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  window.addEventListener('focus',refresh);
  window.addEventListener('online',refresh);
  setInterval(()=>{if(!document.hidden)refresh();},7000);
  refresh();
}
