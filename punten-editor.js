import {get,nodes,rootId,ancestry,named} from './model/kaart.js';
import {canEdit,isOwner,isReady,sharedEditing,setEditMode,saveChange,revision,ownerHome} from './voortgang-paneel.js';
import {icon} from './iconen.js';

const $=q=>document.querySelector(q);
const dialog=$('#point-dialog'), form=$('#point-form'),menu=$('#insert-menu');
const fieldIds={priority:'priority',title:'name',summary:'description',owner:'owner',phase:'phase',done:'done',basis:'basis'};
const field=key=>document.getElementById('point-'+fieldIds[key]);
const key=()=> 'p-'+crypto.randomUUID();
const path=id=>ancestry(id).slice(1).map(k=>get(k).title).join(' › ')||'Werkkaart';
const options=(select,rows)=>select.replaceChildren(...rows.map(([value,title])=>new Option(title,value)));
let draft=null,pending=false,anchorId=rootId,getSelected=()=>rootId,navigate=()=>{},timer;
export function toast(message){
  const element=$('#board-toast');clearTimeout(timer);element.textContent=message;element.hidden=false;
  timer=setTimeout(()=>{element.hidden=true;},3600);
}
function refreshTools(){
  const active=canEdit(),selected=getSelected(),btn=$('#edit-mode'),open=sharedEditing();
  document.body.classList.toggle('editing',active);
  btn.disabled=!isReady()||!open;
  btn.setAttribute('aria-pressed',String(active));
  btn.innerHTML=icon(!open?'lock':active?'check':'pencil')+'<span>'+(!open?'Alleen kijken':active?'Klaar':'Bewerken')+'</span>';
  btn.title=!isReady()?'De online stand wordt opgehaald':!open?'Bewerken is voor iedereen gepauzeerd':active?'Bewerken uitzetten':'Bewerken aanzetten';
  $('#edit-tools').hidden=!active;
  $('#new-child').hidden=$('#edit-selected').hidden=selected===rootId;
  $('#rights-caption').textContent=open?'Iedereen met de link kan de bewerkstand aanzetten.':'Iedereen kan de kaart bekijken. Bewerken is gepauzeerd.';
  $('#rights-toggle').hidden=!isOwner();$('#rights-toggle').setAttribute('aria-checked',String(open));
  $('#owner-rights').hidden=isOwner();
  const management=new URL('/signin-with-chatgpt',ownerHome());
  management.searchParams.set('return_to','/?deelrechten=1');$('#owner-rights').href=management.href;
  if(!active){
    if(menu.matches(':popover-open'))menu.hidePopover();
    if(dialog.open && !pending && !isReady())$('#point-feedback').textContent='De verbinding is verbroken. Je invoer blijft hier staan.';
    if(dialog.open && !open){dialog.close();toast('Bewerken is gepauzeerd.');}
  }
}
function fillPosition(parent,selectedAfter){
  const peers=get(parent)?.children.filter(id=>id!==draft.id)||[];
  options($('#point-after'),[['last','Onderaan'],['first','Bovenaan'],...peers.map(id=>[id,'Na '+get(id).title])]);
  $('#point-after').value=selectedAfter??'last';
}
function placement(){
  const parent=$('#point-parent').value,choice=$('#point-after').value;
  const place={parent};
  if(draft.edit&&parent===draft.parent&&choice===draft.position)return {};
  if(choice==='first')place.after=null;
  else if(choice!=='last')place.after=choice;
  else if(draft.edit&&parent===draft.parent){
    const peers=get(parent).children.filter(k=>k!==draft.id);
    place.after=peers.at(-1)??null;
  }
  return place;
}
function start({id=null,parent=rootId,after,edit=false}={}){
  if(!canEdit())return;
  if(menu.matches(':popover-open'))menu.hidePopover();
  const point=edit?get(id):null;if(edit&&!point)return;
  form.reset();
  for(const item of form.querySelectorAll('details'))item.open=false;
  $('#delete-confirm').hidden=true;$('#point-feedback').textContent='';
  $('#many-details').hidden=edit;$('#delete-point').hidden=!edit;
  $('#point-save').textContent=edit?'Opslaan':'Toevoegen';
  parent=edit?point.parent:parent;
  const peers=get(parent)?.children||[],i=peers.indexOf(id);
  const position=edit?(i===0?'first':i===peers.length-1?'last':peers[i-1]):after||'last';
  draft={id:edit?id:key(),edit,parent,position,expected:point?.version,childIds:[],original:point};
  const parents=[...nodes.values()].filter(n=>!edit||!ancestry(n.id).includes(id)).sort((a,b)=>path(a.id).localeCompare(path(b.id),'nl'));
  options($('#point-parent'),[[rootId,'Werkkaart · hoofdpunt'],...parents.filter(n=>n.id!==rootId).map(n=>[n.id,path(n.id)])]);$('#point-parent').value=parent;fillPosition(parent,position);
  options($('#point-deps'),[...nodes.values()].filter(n=>n.id!==rootId&&n.id!==id).map(n=>[n.id,path(n.id)]));
  for(const option of $('#point-deps').options)option.selected=point?.dependencies?.includes(option.value)||false;
  for(const f of Object.keys(fieldIds))field(f).value=point?.[f]||'';
  $('#point-many').value='';
  $('#point-title').textContent=edit?'Punt bewerken':parent===rootId?'Hoofdpunt toevoegen':after?'Punt erna invoegen':'Subpunt toevoegen';
  $('#point-path').textContent=edit?path(id):'Onder '+path(parent);
  dialog.showModal();field('title').focus();if(edit)field('title').select();
}
function childList(text){
  const result=[],pathTo=[],lines=text.split(/\r?\n/).filter(s=>s.trim());
  lines.forEach((line,i)=>{
    const spaces=line.match(/^\s*/)[0].replace(/\t/g,'  ').length;
    const depth=Math.floor(spaces/2);
    if(depth>pathTo.length||spaces%2)throw Error('Spring per niveau twee spaties in, onder een bestaand subpunt.');
    const title=line.trim();
    if(title.length>150)throw Error('Houd de naam van een subpunt binnen 150 tekens.');
    const id=draft.childIds[i]||=key();
    const item={id,fields:{title},children:[]};
    (depth?pathTo[depth-1].children:result).push(item);pathTo.length=depth;pathTo.push(item);
  });
  return result;
}
async function submit(ev){
  ev?.preventDefault();if(!draft||pending||!form.reportValidity())return;
  const d=draft;$('#point-feedback').textContent='';
  try{
    const fields={};for(const k of Object.keys(fieldIds)){
      const value=field(k).value.trim();
      if(d.edit?value!==(d.original[k]||''):value.length>0)fields[k]=value;
    }
    const deps=[...$('#point-deps').selectedOptions].map(o=>o.value);
    if(JSON.stringify(deps.slice().sort())!==JSON.stringify((d.original?.dependencies||[]).slice().sort()))fields.dependencies=deps;
    const op=d.edit?{op:'edit',id:d.id,expected:d.expected,fields,...placement()}:
      {op:'add',id:d.id,parent:d.parent,fields,children:childList($('#point-many').value),...placement()};
    pending=true;$('#point-save').disabled=true;
    await saveChange(op);
    dialog.close();navigate(d.id);toast(d.edit?'Punt bijgewerkt.':'Punt toegevoegd.');
  }catch(err){
    $('#point-feedback').textContent=err.message;
    if(err.status===409 && d.edit && get(d.id)){
      const renew=document.createElement('button');renew.type='button';renew.className='text-btn';renew.textContent='Nieuwste versie openen';renew.onclick=()=>{dialog.close();start({id:d.id,edit:true});};$('#point-feedback').append(' ',renew);
    }
  }finally{pending=false;$('#point-save').disabled=false;}
}
function confirmRemoval(){
  const node=get(draft.id);if(!node)return;
  const descendants=[...nodes.values()].filter(n=>n.id!==node.id&&ancestry(n.id).includes(node.id)).length;
  $('#delete-text').textContent='“'+node.title+'”'+(descendants?' en '+descendants+' onderliggend'+(descendants===1?' punt':'e punten'):'')+' van het bord verwijderen?';
  draft.removeExpected=revision();$('#delete-confirm').hidden=false;$('#delete-no').focus();
}
export function insertAt(id,button){
  if(!canEdit()||!get(id))return;
  anchorId=id;$('#insert-parent').textContent=get(id).title;
  $('#insert-child span').textContent=id===rootId?'Hoofdpunt toevoegen':'Subpunt toevoegen';
  $('#insert-next').hidden=$('#insert-edit').hidden=id===rootId;
  if(menu.matches(':popover-open'))menu.hidePopover();menu.showPopover();
  const a=button.getBoundingClientRect(),width=menu.offsetWidth,height=menu.offsetHeight;
  menu.style.left=Math.max(8,Math.min(innerWidth-width-8,a.left+a.width/2-20))+'px';
  menu.style.top=Math.max(8,a.bottom+7+height<innerHeight?a.bottom+7:a.top-height-7)+'px';
  $('#insert-child').focus();
}
export function mountEditor(selected,go){
  getSelected=selected;navigate=go;
  window.addEventListener('werkbord-bijgewerkt',refreshTools);
  window.addEventListener('werkbord-selectie',refreshTools);
  $('#edit-mode').onclick=()=>setEditMode(!canEdit());
  $('#new-topic').onclick=()=>start();
  $('#new-child').onclick=()=>start({parent:selected()});
  $('#edit-selected').onclick=()=>start({id:selected(),edit:true});
  $('#insert-child').onclick=()=>start({parent:anchorId});
  $('#insert-next').onclick=()=>start({parent:get(anchorId).parent,after:anchorId});
  $('#insert-edit').onclick=()=>start({id:anchorId,edit:true});
  $('#point-parent').onchange=e=>{fillPosition(e.target.value,'last');$('#point-path').textContent='Onder '+path(e.target.value);};
  form.onsubmit=submit;
  form.addEventListener('click',e=>{if(e.target.closest('[data-close]')&&!pending)dialog.close();});
  dialog.addEventListener('cancel',e=>{if(pending)e.preventDefault();});
  form.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();form.requestSubmit();}});
  $('#delete-point').onclick=confirmRemoval;
  $('#delete-no').onclick=()=>{$('#delete-confirm').hidden=true;};
  $('#delete-yes').onclick=async()=>{
    if(!draft||pending)return;const d=draft;pending=true;$('#delete-yes').disabled=true;
    try{await saveChange({op:'remove',id:d.id,expected:d.removeExpected});dialog.close();navigate(get(d.parent)?d.parent:rootId);toast('Punt verwijderd.');}
    catch(err){$('#point-feedback').textContent=err.message;$('#delete-confirm').hidden=true;}
    finally{pending=false;$('#delete-yes').disabled=false;}
  };
  $('#rights-toggle').onclick=async e=>{
    const button=e.currentTarget;button.disabled=true;
    try{await saveChange({op:'access',enabled:!sharedEditing()});toast(sharedEditing()?'Bewerken via de link is toegestaan.':'Bewerken is voor iedereen gepauzeerd.');}
    catch(err){$('#kopie-melding').textContent=err.message;}
    finally{button.disabled=false;}
  };
  refreshTools();
}
