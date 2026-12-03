import {rootId,styleOf,codeOf} from './model/kaart.js';
import {priorityLevels,priorityLabels,queueLabels,priorityOverview} from './model/prioriteiten.js';
import {formatPercent} from './model/voortgang.js';
import {canEdit,currentBoard,connectionText,saveChange} from './voortgang-paneel.js';
import {icon} from './iconen.js';
import {toast} from './punten-editor.js';

const $=q=>document.querySelector(q);
const pane=$('#priority-view'),rowsElement=$('#priority-rows'),groupField=$('#priority-topic');
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const emptyMessages={
  nu:'Er is momenteel geen actie die direct kan starten.',wachten:'Er wachten geen acties op een voorwaarde.',
  toetsen:'Er ligt geen actie ter toetsing.',afgerond:'Er zijn nog geen afgeronde acties.'
};
let bucket='nu',group='',busy=false,goToMap=()=>{},closeSidebar=()=>{};
export const isPriorityView=()=>!pane.hidden;
export const isPriorityUrl=()=>new URL(location.href).searchParams.get('weergave')==='prioriteiten';
export function priorityLink(base){
  const url=new URL(base);url.search='';url.hash='';url.searchParams.set('weergave','prioriteiten');
  if(group)url.searchParams.set('onderwerp',group);
  if(bucket!=='nu')url.searchParams.set('lijst',bucket);
  return url;
}
function writeLocation(mode){
  if(mode==='none')return;
  const url=priorityLink(location.href);
  if(url.href!==location.href)history[mode+'State'](null,'',url);
}
function rowLink(id,title,css){
  const url=new URL(location.href);url.search='';url.hash=id;
  return '<a class="'+css+'" href="'+safe(url.pathname+url.hash)+'" data-queue-node="'+safe(id)+'">'+safe(title)+'</a>';
}
function showNames(ids,graph){
  return ids.map(id=>rowLink(id,graph.nodes.get(id).title,'queue-related')).join('<span class="queue-separator"> · </span>');
}
function priorityTag(row){
  return '<span class="queue-level" data-level="'+row.priority+'"><i aria-hidden="true"></i>'+priorityLabels[row.priority]+'</span>';
}
function additional(row,model,top){
  if(row.bucket==='wachten'){
    const why=[];
    if(row.status==='Geblokkeerd')why.push('<strong>Geblokkeerd</strong>');
    if(row.waitingOn.length)why.push('Wacht op '+showNames(row.waitingOn,model.graph));
    return '<div class="queue-reason">'+why.join(' · ')+'</div>';
  }
  if(top && row.unlocks.length){
    const count=row.unlocks.length;
    return '<details class="queue-unlocks" data-expand="'+safe(row.id)+'"><summary>Na afronding '+(count===1?'kan 1 actie starten':'kunnen '+count+' acties starten')+'</summary><ul>'+row.unlocks.map(id=>'<li>'+rowLink(id,model.graph.nodes.get(id).title,'queue-related')+'</li>').join('')+'</ul></details>';
  }
  return '';
}
function editControls(row,model){
  if(!canEdit()||row.bucket==='afgerond')return '';
  const off=busy?' disabled':'',id=safe(row.id);
  const levels=['',...priorityLevels].map(v=>'<option value="'+v+'"'+(v===row.ownPriority?' selected':'')+'>'+(v?priorityLabels[v]:'Automatisch')+'</option>').join('');
  const pin=row.picked?'<button type="button" data-queue-unpin="'+id+'"'+off+'>Vaste keuze loslaten</button>':
    row.bucket==='nu'&&row.id!==model.buckets.nu[0]?.id?'<button type="button" data-queue-pin="'+id+'"'+off+'>'+icon('pinfirst')+'Als eerste zetten</button>':
    row.bucket==='nu'?'<button type="button" data-queue-pin="'+id+'"'+off+'>'+icon('pinfirst')+'Bovenaan vastzetten</button>':'';
  return '<div class="queue-edit"><label>Prioriteit<select data-queue-level="'+id+'" aria-label="Prioriteit voor '+safe(row.title)+'"'+off+'>'+levels+'</select></label>'+pin+'</div>';
}
function renderRow(row,index,model){
  const top=row.bucket==='nu'&&index===0,node=model.graph.nodes.get(row.id);
  const col=styleOf(node),path=row.path.length?row.path.join(' / '):node.title;
  const marker=row.bucket==='nu'?'<span class="queue-position" aria-label="Nummer '+(index+1)+'">'+(index+1)+'</span>':'';
  const byline=[codeOf(node),row.owner,row.phase].filter(Boolean).map(safe).join('<span aria-hidden="true"> · </span>');
  const state=['In uitvoering','Ter toetsing','Geblokkeerd'].includes(row.status)&&row.bucket==='nu'?' · '+safe(row.status):'';
  return '<li class="queue-row'+(top?' queue-first':'')+'" data-key="'+safe(row.id)+'" style="--queue-ink:'+col.ink+';--queue-pale:'+col.pale+'">'+marker+
    '<div class="queue-main"><div class="queue-context">'+(top?'<strong>'+(row.picked?'Vastgezet als eerste':'Als eerste oppakken')+'</strong>':'')+'<span>'+safe(path)+'</span></div>'+
    rowLink(row.id,row.title,'queue-title')+(byline||state?'<div class="queue-meta">'+byline+state+'</div>':'')+
    additional(row,model,top)+editControls(row,model)+'</div><div class="queue-stats">'+priorityTag(row)+
    '<button type="button" class="queue-percent" data-progress="'+safe(row.id)+'" aria-label="Voortgang '+safe(row.title)+', '+formatPercent(row.percent)+'">'+formatPercent(row.percent)+'</button></div></li>';
}
function render(){
  if(!isPriorityView())return;
  const previous=document.activeElement,focusKey=previous?.dataset?Object.entries(previous.dataset).find(([key])=>['queueLevel','queuePin','queueUnpin','queueNode','queueBucket'].includes(key)):null;
  const expanded=new Set([...rowsElement.querySelectorAll('details[open]')].map(e=>e.dataset.expand));
  const top=pane.scrollTop,model=priorityOverview(currentBoard()),groups=model.graph.groupIds;
  // A deep link may target a topic created after the original board was published.
  const list=Object.keys(queueLabels).map(k=>[k,model.buckets[k].filter(row=>!group||row.group===group)]);
  const choices=[['','Alle onderwerpen'],...groups.map(id=>[id,model.graph.nodes.get(id).title])];
  if(group&&!groups.includes(group))choices.push([group,'Onderwerp niet beschikbaar']);
  if([...groupField.options].length!==choices.length||choices.some(([v,t],i)=>groupField.options[i]?.value!==v||groupField.options[i]?.text!==t)){
    groupField.replaceChildren(...choices.map(([v,t])=>new Option(t,v)));
  }
  groupField.value=group;
  $('#priority-buckets').innerHTML=list.map(([k,rows])=>'<button type="button" data-queue-bucket="'+k+'" aria-pressed="'+(k===bucket)+'">'+queueLabels[k]+' <span>'+rows.length+'</span></button>').join('');
  const current=list.find(([k])=>k===bucket)[1];
  rowsElement.innerHTML=current.map((row,i)=>renderRow(row,i,model)).join('');
  for(const d of rowsElement.querySelectorAll('details'))if(expanded.has(d.dataset.expand))d.open=true;
  const empty=$('#priority-empty');empty.hidden=!!current.length;empty.textContent=emptyMessages[bucket];
  const connection=$('#priority-connection');connection.textContent=connectionText();connection.hidden=!connection.textContent;
  if(focusKey && !pane.contains(document.activeElement)){
    const [key,val]=focusKey,attr=key.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
    const next=pane.querySelector('[data-'+attr+'="'+CSS.escape(val)+'"]');
    next?.focus({preventScroll:true});
  }
  pane.scrollTop=top;
}
export function showPriorities(mode='push',fromAddress=false){
  if(fromAddress){
    const params=new URL(location.href).searchParams,k=params.get('lijst');
    bucket=Object.hasOwn(queueLabels,k)?k:'nu';group=params.get('onderwerp')||'';
  } else {bucket='nu';group='';}
  closeSidebar();
  pane.hidden=false;$('#workspace').classList.add('shows-priorities');
  $('#priority-index').setAttribute('aria-current','page');$('#home-index').classList.remove('selected');$('#home-index').setAttribute('aria-current','false');
  for(const link of document.querySelectorAll('#topic-index .selected')){link.classList.remove('selected');link.setAttribute('aria-current','false');}
  writeLocation(mode);render();pane.scrollTop=0;$('#priority-title').focus({preventScroll:true});
  document.title='Prioriteiten · Alphaplan';
}
export function leavePriorities(){
  if(!isPriorityView())return;
  pane.hidden=true;$('#workspace').classList.remove('shows-priorities');$('#priority-index').removeAttribute('aria-current');
  document.title='Werkbord · Alphaplan';
}
function announce(value){$('#priority-announcement').textContent=value;}
async function write(command,success){
  busy=true;render();
  try{await saveChange(command);announce(success);toast(success);}
  catch(err){announce(err.message);const error=$('#priority-error');error.textContent=err.message;error.hidden=false;}
  finally{busy=false;render();}
}
export function mountPriorities(navigate,close){
  goToMap=navigate;closeSidebar=close;
  document.querySelectorAll('[data-show-priorities]').forEach(link=>link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();showPriorities();
  }));
  $('#priority-back').addEventListener('click',()=>goToMap(rootId));
  groupField.addEventListener('change',()=>{group=groupField.value;writeLocation('replace');render();});
  pane.addEventListener('click',e=>{
    const target=e.target.closest('button,a');if(!target)return;
    if(target.dataset.queueBucket){bucket=target.dataset.queueBucket;writeLocation('replace');render();return;}
    if(target.dataset.queueNode){
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
      e.preventDefault();goToMap(target.dataset.queueNode);return;
    }
    if(!canEdit()||busy)return;
    const model=priorityOverview(currentBoard()),pin=target.dataset.queuePin;
    if(pin||target.dataset.queueUnpin){
      $('#priority-error').hidden=true;
      write({op:'first',id:pin||null,expected:model.picked},pin?'Als eerste vastgezet.':'Vaste keuze losgelaten.');
    }
  });
  pane.addEventListener('change',e=>{
    const id=e.target.dataset.queueLevel;if(!id||busy||!canEdit())return;
    const row=priorityOverview(currentBoard()).rows.get(id);if(!row)return;
    $('#priority-error').hidden=true;
    write({op:'edit',id,expected:row.version,fields:{priority:e.target.value}},'Prioriteit opgeslagen.');
  });
  window.addEventListener('werkbord-bijgewerkt',render);
}
