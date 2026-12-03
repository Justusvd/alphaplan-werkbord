import {priorityOverview,effectivePriority,priorityLabels} from './model/prioriteiten.js';
import {isPriorityView,isPriorityUrl,priorityLink,showPriorities,leavePriorities,mountPriorities} from './prioriteiten-paneel.js';
import {mountEditor,insertAt} from './punten-editor.js';
import {nodes,get,styleOf,named,codeOf,rootId,groupIds,actionIds,statuses,canFold,ancestry,defaults,layout,boundsOf,pathFor,search} from './model/kaart.js';
import {icon,mountIcons} from './iconen.js';
import {examples} from './voorbeelden.js';
import {formatPercent, tone} from './model/voortgang.js';
import {canEdit, isOwner, isReady, currentBoard, statusFor, percentOf, percentMark, lineMeter, shareBase, connectionText, openProgress, mountProgress} from './voortgang-paneel.js';

mountIcons();
const $=q=>document.querySelector(q);
const stage=$('#stage'),world=$('#world'),nodeLayer=$('#nodes'),wires=$('#wires'),tip=$('#tip'),mini=$('#mini'),details=$('#detail');
const small=matchMedia('(max-width: 700px)'),narrow=matchMedia('(max-width: 820px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const escapeText=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const displayTitle=s=>escapeText(s).replace('Verduurzamingsversneller','Verduurzamings&shy;versneller');
const ns='http://www.w3.org/2000/svg';
const svg=(kind,props)=>{const el=document.createElementNS(ns,kind);for(const [k,v] of Object.entries(props))el.setAttribute(k,String(v));return el;};
const mm=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const minZoom=.075,maxZoom=3;
let opened=defaults(),selected=rootId,drawerId=null,diagram=null,camera={x:0,y:0,k:1},motion=0,space=false,keyboard=false,miniTransform=null,miniHidden=false,skipClick=0,previousSize=null,searchHits=[],hitIndex=0,tipTimer=null,tipOwner=null;
const modified=new Map();const localKey=(id,field)=>`alphaplan.werkbord.v1.${id}.${field}`;
function readLocal(id,field){try{return localStorage.getItem(localKey(id,field));}catch{return null;}}
function loadAction(id){modified.set(id,{note:readLocal(id,'note')||''});}
actionIds.forEach(loadAction);

function writeLocal(id,field,value){const d=modified.get(id);d[field]=value;try{localStorage.setItem(localKey(id,field),value);return true;}catch{return false;}}
function announce(text){$('#live').textContent=text;}
function pathLabels(id){return ancestry(id).slice(1).map(a=>get(a).title).join(' / ');}
function introSteps(){
 const list=$('#start-list'),first=priorityOverview(currentBoard()).buckets.nu[0];
 list.innerHTML=first?`<button class="step-link" data-index="${escapeText(first.id)}" title="${escapeText(first.title)}"><span class="step-number">1</span><span>${escapeText(first.title)}</span></button>`:'';
 $('.start-title').hidden=list.hidden=!first;
}
function index(){const parent=isPriorityView()?null:get(selected).g,home=selected===rootId&&!isPriorityView();
 $('#home-index').classList.toggle('selected',home);$('#home-index').setAttribute('aria-current',home?'page':'false');
 $('#topic-index').innerHTML=groupIds.map(id=>{const n=get(id),c=styleOf(n);return `<button class="topic-link ${parent===id?'selected':''}" data-index="${id}" aria-current="${parent===id?'location':'false'}"><span class="topic-icon" style="background:${c.pale};color:${c.ink}">${icon(n.icon)}</span><span class="topic-label">${displayTitle(n.title)}</span><span class="topic-count" title="${n.count} acties">${percentMark(id)}</span></button>`;}).join('');
 const total=percentOf(rootId),count=actionIds.filter(id=>percentOf(id)===100).length;
 $('#global-percent').textContent=formatPercent(total);
 $('#progress-bar').style.width=total+'%';
 $('#progress-bar').parentElement.dataset.tone=tone(total);
 $('#progress-count').textContent=connectionText()||count+' van '+actionIds.length+' afgerond';
 $('#private-bestanden').hidden=!isOwner();

}
function header(){const n=get(selected),here=n.type==='action'?get(n.parent):n;const ancestors=ancestry(here.id).slice(0,-1);$('#crumbs').innerHTML=ancestors.map(id=>`<button data-index="${id}">${escapeText(id===rootId?'Werkkaart':get(id).title)}</button>${icon('right')}`).join('');$('#view-title').textContent=here.id===rootId?'Werkkaart':here.title;$('#view-subtitle').textContent=here.id===rootId?groupIds.length+' onderwerpen, '+[...nodes.values()].filter(n=>n.type==='branch').length+' vertakkingen en '+actionIds.length+' acties':here.summary;const value=percentOf(n.id);$('#heading-percent').textContent=formatPercent(value);$('#open-progress').dataset.tone=tone(value);$('#open-progress').setAttribute('aria-label','Voortgang '+n.title+', '+formatPercent(value));}
function hideTip(){clearTimeout(tipTimer);if(tipOwner){tipOwner.removeAttribute('aria-describedby');tipOwner=null;}tip.hidden=true;trace(null);}
function trace(id){if(!diagram)return;const chain=new Set(id?ancestry(id):[]);wires.classList.toggle('has-trace',chain.size>1);for(const link of wires.children)link.classList.toggle('trace',chain.has(link.dataset.to));}
function showTip(el,immediate=false){if(!el||el.closest('.map-dock,.mini-wrap')||stage.classList.contains('dragging'))return;hideTip();const id=el.closest('.node')?.dataset.id;if(!id)return;tipTimer=setTimeout(()=>{if(!el.isConnected||stage.classList.contains('dragging'))return;const n=get(id);const meta=n.type==='action'?n.owner+' · '+statusFor(id):n.type==='root'?groupIds.length+' onderwerpen':n.count+' acties';tip.innerHTML=`<strong>${escapeText(named(n))}</strong><p>${escapeText(n.summary)}</p><small>${escapeText(meta)} · ${formatPercent(percentOf(id))} gereed</small>`;tip.hidden=false;const sr=stage.getBoundingClientRect(),ar=el.closest('.node').getBoundingClientRect(),width=tip.offsetWidth,height=tip.offsetHeight;let x=(ar.left+ar.right)/2-sr.left-width/2,y=ar.top-sr.top-height-9;if(y<7)y=ar.bottom-sr.top+9;x=mm(x,8,Math.max(8,stage.clientWidth-width-8));y=mm(y,8,Math.max(8,stage.clientHeight-height-7));tip.style.left=x+'px';tip.style.top=y+'px';tipOwner=el;el.setAttribute('aria-describedby','tip');trace(id);},immediate?0:190);}
function paintNode(n,point){const el=document.createElement('div'),c=styleOf(n);el.className=`node ${n.type}-node${n.id==='m'?' main-group':''}${n.id===selected?' focused':''}`;el.dataset.id=n.id;el.style.cssText=`left:${point.x-point.w/2}px;top:${point.y-point.h/2}px;width:${point.w}px;height:${point.h}px;--node-edge:${c.edge};--node-bg:${c.pale};--node-ink:${c.ink}`;
 const main=document.createElement('button');main.type='button';main.className='node-main';main.dataset.open=n.id;main.setAttribute('aria-label',named(n)+(n.id===rootId?', hele werkkaart':canFold(n)?', inzoomen en vertakkingen bekijken':', details bekijken'));
 const value=percentOf(n.id);
 if(n.type==='root')main.innerHTML=`<img class="root-logo" src="./assets/alphaplan.png" alt="Alphaplan" draggable="false"><span class="node-title">Werkagenda</span><span class="root-total">Totaal ${percentMark(n.id)}</span>${lineMeter(value)}`;
 else if(n.type==='action'){const st=statusFor(n.id);el.dataset.status=st;main.innerHTML=`<span class="action-meta"><b>${escapeText(codeOf(n)||'Actie')}</b><span class="action-stat">${escapeText(st)}</span>${percentMark(n.id)}</span><span class="node-title">${displayTitle(n.title)}</span>${lineMeter(value)}`;}
 else {
   const priority=n.type==='group'&&(n.id==='m'||n.priority)?priorityLabels[effectivePriority(priorityOverview(currentBoard()).graph,n.id)]:'';
   const count=n.count+(n.count===1?' actie':' acties');
   main.innerHTML=`<span class="node-icon">${icon(n.icon)}</span><span class="node-copy">
     <span class="node-title">${displayTitle(n.title)}</span>
     <span class="node-sub node-count" title="${escapeText(priority?'Prioriteit '+priority.toLowerCase()+' · '+count:count)}">${escapeText(priority?count+' · '+priority:count)}</span>
     </span><span class="node-progress">${lineMeter(value)}${percentMark(n.id)}</span>`;
 }
 el.append(main);
 if(canFold(n)){const bt=document.createElement('button');bt.type='button';bt.className='fold-node';bt.dataset.fold=n.id;bt.setAttribute('aria-expanded',String(opened.has(n.id)));bt.setAttribute('aria-label',n.title+(opened.has(n.id)?' inklappen':' uitklappen'));bt.title=bt.getAttribute('aria-label');bt.innerHTML=icon(canEdit()?(opened.has(n.id)?'down':'right'):(opened.has(n.id)?'minus':'plus'));el.append(bt);}
 if(canEdit()){
   const add=document.createElement('button');add.type='button';add.className='node-add'+(point.side===-1?' on-left':'');
   add.dataset.insert=n.id;add.innerHTML=icon('plus');add.title=n.id===rootId?'Hoofdpunt toevoegen':'Punt invoegen bij '+n.title;
   add.setAttribute('aria-label',add.title);el.append(add);
 }
 return el;
}
function renderGraph(){hideTip();diagram=layout(opened,small.matches);const painted=document.createDocumentFragment(),paths=document.createDocumentFragment();for(const e of diagram.edges){const n=get(e.to),line=svg('path',{d:pathFor(diagram.points.get(e.from),diagram.points.get(e.to),diagram.mobile),stroke:styleOf(n).edge});line.dataset.to=n.id;if(n.type==='group')line.classList.add('spine');paths.append(line);}for(const [id,p] of diagram.points)painted.append(paintNode(get(id),p));wires.replaceChildren(paths);nodeLayer.replaceChildren(painted);drawMini();}
function renderChrome(){header();index();window.dispatchEvent(new Event('werkbord-selectie'));}
function safeArea(){const w=stage.clientWidth,h=stage.clientHeight;let right=16,bottom=small.matches?58:64,top=small.matches?14:49;if(drawerId&&innerWidth>600){right=details.getBoundingClientRect().width+29;if(w-right<245)right=16;}else if(drawerId&&innerWidth<=600){const sr=stage.getBoundingClientRect(),dr=details.getBoundingClientRect();bottom=Math.max(bottom,sr.bottom-dr.top+10);if(h-bottom<70)bottom=Math.max(0,h-70);}return {l:small.matches?14:22,r:Math.max(small.matches?70:120,w-right),t:top,b:Math.max(top+45,h-bottom)};}
function availableCenter(){const a=safeArea();return {x:(a.l+a.r)/2,y:(a.t+a.b)/2};}
function toWorld(x,y){return {x:(x-camera.x)/camera.k,y:(y-camera.y)/camera.k};}
function stopMotion(){if(motion){cancelAnimationFrame(motion);motion=0;}}
function apply(c){camera=c;world.style.transform=`translate(${c.x}px,${c.y}px) scale(${c.k})`;const grid=mm(22*c.k,13,35);stage.style.backgroundSize=grid+'px '+grid+'px';stage.style.backgroundPosition=(c.x%grid)+'px '+(c.y%grid)+'px';$('#zoom-value').textContent=Math.round(c.k*100)+'%';$('#zoom-minus').disabled=c.k<=minZoom+.001;$('#zoom-plus').disabled=c.k>=maxZoom-.001;updateMiniWindow();}
function moveTo(next,animate=true){stopMotion();if(!animate||reduce.matches){apply(next);return;}const before={...camera},start=performance.now(),ms=330;function frame(ts){const t=Math.min(1,(ts-start)/ms),f=1-(1-t)**3;apply({x:before.x+(next.x-before.x)*f,y:before.y+(next.y-before.y)*f,k:before.k+(next.k-before.k)*f});if(t<1)motion=requestAnimationFrame(frame);else motion=0;}motion=requestAnimationFrame(frame);}
function fitBounds(b,cap=1.35,animate=true){const a=safeArea();const factor=mm(Math.min((a.r-a.l)/Math.max(1,b.w+34),(a.b-a.t)/Math.max(1,b.h+26),cap),minZoom,maxZoom);moveTo({k:factor,x:(a.l+a.r)/2-(b.x0+b.x1)*factor/2,y:(a.t+a.b)/2-(b.y0+b.y1)*factor/2},animate);}
function fitAll(animate=true){fitBounds(diagram.bounds,1.14,animate);}
function homeMobile(animate){const p=diagram.points.get(rootId),a=safeArea(),k=mm((a.r-a.l)/(p.w+65),.74,1.05);moveTo({k,x:(a.l+a.r)/2-p.x*k,y:a.t+14-(p.y-p.h/2)*k},animate);}
function focusNode(id,animate=true){const n=get(id),p=diagram.points.get(id);if(!p)return;if(n.type==='root'){if(small.matches)homeMobile(animate);else fitAll(animate);return;}
 if(small.matches){if(n.type==='action'){const mid=availableCenter(),k=mm((stage.clientWidth-60)/p.w,.82,1.2);moveTo({k,x:mid.x-p.x*k,y:mid.y-p.y*k},animate);}else{const a=safeArea();const k=mm((a.r-a.l)/(p.w+65),.72,1.10);const direct=n.children.map(c=>diagram.points.get(c)).find(Boolean);const center=direct?(p.x+direct.x)/2:p.x;moveTo({k,x:(a.r+a.l)/2-center*k,y:a.t+12-(p.y-p.h/2)*k},animate);}return;}
 if(n.type==='action'){const mid=availableCenter();const k=mm(Math.min((safeArea().r-safeArea().l)/(p.w+40),1.2),.55,1.2);moveTo({k,x:mid.x-p.x*k,y:mid.y-p.y*k},animate);return;}
 const visible=[p,...n.children.map(c=>diagram.points.get(c)).filter(Boolean)];fitBounds(boundsOf(visible),n.type==='group'?1.26:1.34,animate);
}
function zoomAt(x,y,newK,animate=false){hideTip();const pos=toWorld(x,y),k=mm(newK,minZoom,maxZoom);moveTo({k,x:x-pos.x*k,y:y-pos.y*k},animate);}
function zoomFromControl(factor){const c=availableCenter();zoomAt(c.x,c.y,camera.k*factor,true);}
function drawMini(){if(!diagram)return;const b=diagram.bounds,sc=Math.min(146/Math.max(1,b.w),74/Math.max(1,b.h)),ox=80-(b.x0+b.x1)*sc/2,oy=42-(b.y0+b.y1)*sc/2;miniTransform={sc,ox,oy};const f=document.createDocumentFragment();for(const e of diagram.edges){const a=diagram.points.get(e.from),p=diagram.points.get(e.to);f.append(svg('line',{x1:a.x*sc+ox,y1:a.y*sc+oy,x2:p.x*sc+ox,y2:p.y*sc+oy,stroke:styleOf(get(e.to)).edge,'stroke-width':.85}));}for(const [id,p] of diagram.points){const c=styleOf(get(id));f.append(svg('rect',{x:(p.x-p.w/2)*sc+ox,y:(p.y-p.h/2)*sc+oy,width:Math.max(.7,p.w*sc),height:Math.max(.7,p.h*sc),rx:1,fill:id==='m'?'#f0c835':id===rootId?'#286468':c.pale,stroke:c.edge,'stroke-width':.65}));}const vr=svg('rect',{id:'mini-view',fill:'#28655d','fill-opacity':'.065',stroke:'#30685f','stroke-width':'1.4',rx:2});f.append(vr);mini.setAttribute('preserveAspectRatio','none');mini.replaceChildren(f);updateMiniWindow();}
function updateMiniWindow(){const vr=$('#mini-view');if(!vr||!miniTransform)return;const {sc,ox,oy}=miniTransform,a=safeArea();const top=toWorld(a.l,a.t),bot=toWorld(a.r,a.b);const x0=mm(ox+top.x*sc,.7,159.1),y0=mm(oy+top.y*sc,.7,83.1),x1=mm(ox+bot.x*sc,.9,159.3),y1=mm(oy+bot.y*sc,.9,83.3);Object.entries({x:x0,y:y0,width:Math.max(.8,x1-x0),height:Math.max(.8,y1-y0)}).forEach(([k,v])=>vr.setAttribute(k,v));}
function miniPosition(e){if(!miniTransform)return;const r=mini.getBoundingClientRect(),{sc,ox,oy}=miniTransform;const wx=((e.clientX-r.left)*160/r.width-ox)/sc,wy=((e.clientY-r.top)*84/r.height-oy)/sc,c=availableCenter();hideTip();moveTo({x:c.x-wx*camera.k,y:c.y-wy*camera.k,k:camera.k},false);}
mini.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();mini.setPointerCapture(e.pointerId);miniPosition(e);});mini.addEventListener('pointermove',e=>{if(mini.hasPointerCapture(e.pointerId))miniPosition(e);});mini.addEventListener('pointerup',e=>{if(mini.hasPointerCapture(e.pointerId))mini.releasePointerCapture(e.pointerId);});
function exampleFor(branch) {
  const example=examples[branch];
  if (!example) return '';
  const lines=example.rows.map(([heading,body])=>'<p><b>'+escapeText(heading)+'</b> '+escapeText(body)+'</p>').join('');
  return '<details class="action-example"><summary>Voorbeeld uit de presentatie</summary><h3>'+escapeText(example.label)+'</h3>'+lines+'</details>';
}
function detailFor(id){if(!id){details.hidden=true;details.replaceChildren();$('#workspace').classList.remove('detail-open');return;}const n=get(id);if(!modified.has(id))loadAction(id);const style=styleOf(n),local=modified.get(n.id);$('#workspace').classList.add('detail-open');details.hidden=false;details.style.setProperty('--sheet-tone',style.pale);
 const allowedSource=n.url&&(/^https:\/\//.test(n.url)||(isOwner()&&n.url.startsWith('./api/bron?')));
 const source=allowedSource?`<a class="source-link" href="${escapeText(n.url)}" rel="noopener noreferrer" target="_blank">${icon('external')}${escapeText(n.source||'Bron openen')}</a>`:'';

 details.innerHTML=`<div class="detail-top"><div>${icon(get(n.g).icon)}<span>${escapeText(get(n.g).title)}</span></div><button id="detail-close" class="icon-only" aria-label="Actiedetails sluiten" title="Sluiten (Esc)">${icon('close')}</button></div><div class="detail-body"><button class="detail-back" type="button" data-index="${n.parent}">${escapeText(get(n.parent).title)}</button><div class="action-code" style="margin-top:16px">${escapeText(codeOf(n)||'Actie')}</div><h2 id="detail-title" tabindex="-1">${escapeText(n.title)}</h2>${n.summary && n.summary!==n.done?'<p class="point-summary">'+escapeText(n.summary)+'</p>':''}<button class="detail-progress" id="detail-progress" data-progress="${n.id}"><span>Voortgang <b>${escapeText(statusFor(n.id))}</b></span>${percentMark(n.id)}${lineMeter(percentOf(n.id))}</button>${n.owner||n.phase?`<div class="facts">${n.owner?`<div><b>Voorgestelde trekker</b><span>${escapeText(n.owner)}</span></div>`:''}${n.phase?`<div><b>Volgorde</b><span>${escapeText(n.phase)}</span></div>`:''}</div>`:''}${n.done?`<h3>Klaar wanneer</h3><p class="target-outcome">${escapeText(n.done)}</p>`:''}${n.basis?`<h3>Wat er al is</h3><p>${escapeText(n.basis)}</p>`:''}${n.dependencies.length?`<h3>Afhankelijk van</h3><div class="dep-list">${n.dependencies.map(dep=>`<button data-index="${dep}" title="${escapeText(get(dep).title)}">${escapeText(codeOf(get(dep))||get(dep).title)}</button>`).join('')}</div>`:''}${source}${exampleFor(n.parent)}<div class="private-note" ${isOwner()?'':'hidden'}><label for="action-note">Eigen notitie</label><textarea id="action-note" rows="2" placeholder="Voeg een afspraak of vindplaats toe">${escapeText(isOwner()?local.note:'')}</textarea><p class="saved-hint" id="saved-hint">Je notitie blijft privé in deze browser.</p></div></div>`;details.scrollTop=0;
}
function hideSide(){if(narrow.matches){$('#sidebar').classList.remove('mobile-open');$('#side-veil').hidden=true;$('#sidebar-toggle').setAttribute('aria-expanded','false');}}
function closeMenus(){for(const [trigger,panel] of [['files-button','files-menu'],['branches-button','branches-menu']]){document.getElementById(trigger).setAttribute('aria-expanded','false');document.getElementById(panel).hidden=true;}}
function bindMenu(trigger,panel){const bt=document.getElementById(trigger),menu=document.getElementById(panel);bt.addEventListener('click',()=>{const was=!menu.hidden;closeMenus();menu.hidden=was;bt.setAttribute('aria-expanded',String(!was));if(!was&&keyboard)menu.querySelector('button,a')?.focus();});}
function setHash(id,mode='push'){
 if(mode==='none'||isPriorityView())return;
 const url=new URL(location.href);for(const field of ['weergave','onderwerp','lijst'])url.searchParams.delete(field);
 url.hash=id===rootId?'':id;
 if(url.href!==location.href)history[mode==='replace'?'replaceState':'pushState'](null,'',url);
}
function focusAfterNav(id){if(!keyboard)return;requestAnimationFrame(()=>{if(drawerId)$('#detail-title')?.focus({preventScroll:true});else nodeLayer.querySelector(`[data-open="${CSS.escape(id)}"]`)?.focus({preventScroll:true});});}
function navigate(id,{historyMode='push',animate=true,reset=false,keepPriorities=false}={}){if(!keepPriorities)leavePriorities();if(!nodes.has(id))id=rootId;const n=get(id);closeMenus();hideSide();hideTip();stopMotion();if(reset)opened=defaults();for(const pid of ancestry(id)){const a=get(pid);if(canFold(a))opened.add(pid);}selected=id;drawerId=n.leaf?id:null;detailFor(drawerId);renderGraph();renderChrome();setHash(id,historyMode);focusNode(id,animate);if(!keepPriorities){focusAfterNav(id);announce(n.title);}}
function closeDetail(){if(drawerId){const id=get(drawerId).parent;navigate(id);}}
function toggleNode(id){const n=get(id);if(!canFold(n))return;const anchor=diagram.points.get(id);const screen={x:camera.x+anchor.x*camera.k,y:camera.y+anchor.y*camera.k};const closing=opened.has(id);if(closing)opened.delete(id);else opened.add(id);if(closing&&selected!==id&&ancestry(selected).includes(id)){selected=id;drawerId=null;detailFor(null);setHash(id,'replace');}renderGraph();renderChrome();const now=diagram.points.get(id);moveTo({k:camera.k,x:screen.x-now.x*camera.k,y:screen.y-now.y*camera.k},false);if(keyboard)nodeLayer.querySelector(`[data-fold="${CSS.escape(id)}"]`)?.focus({preventScroll:true});announce(n.title+(closing?' ingeklapt':' uitgeklapt'));}
function allBranches(expand){closeMenus();hideTip();drawerId=null;selected=rootId;detailFor(null);opened=expand?new Set([...nodes.values()].filter(canFold).map(n=>n.id)):new Set();renderGraph();renderChrome();setHash(rootId);fitAll();announce(expand?'Alle takken uitgeklapt':'Alle takken ingeklapt');}
function pickHash(){try{return decodeURIComponent(location.hash.slice(1))||rootId;}catch{return rootId;}}
window.addEventListener('popstate',()=>{if(isPriorityUrl())showPriorities('none',true);else navigate(pickHash(),{historyMode:'none'});});

nodeLayer.addEventListener('click', event => {
  if (performance.now() < skipClick || space) { event.preventDefault(); return; }
  const add=event.target.closest('[data-insert]');if(add){hideTip();insertAt(add.dataset.insert,add);return;}
  const fold = event.target.closest('[data-fold]');
  const open = event.target.closest('[data-open]');
  if (fold) toggleNode(fold.dataset.fold);
  else if (open) navigate(open.dataset.open, {reset: open.dataset.open === rootId});
});
nodeLayer.addEventListener('pointerover', event => {
  if (event.pointerType === 'touch' || pointers.size) return;
  const node = event.target.closest('.node');
  if (node && !node.contains(event.relatedTarget)) showTip(node.querySelector('.node-main'));
});
nodeLayer.addEventListener('pointerout', event => {
  const node = event.target.closest('.node');
  if (node && !node.contains(event.relatedTarget)) hideTip();
});
nodeLayer.addEventListener('focusin', event => {
  if (keyboard && event.target.matches('.node-main')) {
    const id=event.target.dataset.open, rect=event.target.getBoundingClientRect(), view=stage.getBoundingClientRect();
    if (!drawerId && (rect.left<view.left || rect.top<view.top || rect.right>view.right || rect.bottom>view.bottom)) focusNode(id,false);
    showTip(event.target);
  }
});
nodeLayer.addEventListener('focusout', hideTip);
document.addEventListener('pointerdown', () => { keyboard = false; }, true);
document.addEventListener('click', event => {
  const scope=event.target.closest('[data-progress]');
  if(scope){hideTip();closeMenus();openProgress(scope.dataset.progress);return;}
  const link = event.target.closest('[data-index]');
  if (link) {
    navigate(link.dataset.index, {reset:link.dataset.index === rootId});
    return;
  }
  if (event.target.closest('#detail-close')) closeDetail();
  if (!event.target.closest('.files-wrap,.branches-wrap')) closeMenus();
});
bindMenu('files-button','files-menu');
bindMenu('branches-button','branches-menu');
for (const id of ['brand','home-index','restore']) {
  document.getElementById(id).addEventListener('click', () => navigate(rootId,{reset:true}));
}
$('#expand-all').addEventListener('click', () => allBranches(true));
$('#collapse-all').addEventListener('click', () => allBranches(false));
$('#zoom-plus').addEventListener('click', () => zoomFromControl(1.25));
$('#zoom-minus').addEventListener('click', () => zoomFromControl(.8));
function actualSize() {
  const center=availableCenter();
  zoomAt(center.x, center.y, 1, true);
}
$('#zoom-value').addEventListener('click',actualSize);
$('#fit-button').addEventListener('click', () => {hideTip();fitAll();});
function setMini(visible) {
  miniHidden=!visible;
  $('#mini-wrap').hidden=miniHidden;
  $('#mini-show').hidden=visible;
}
$('#mini-hide').addEventListener('click', () => setMini(false));
$('#mini-show').addEventListener('click', () => setMini(true));
function syncSide() {
  if (!narrow.matches) {
    $('#sidebar').classList.remove('mobile-open');
    $('#side-veil').hidden=true;
  }
  const visible=narrow.matches?$('#sidebar').classList.contains('mobile-open'):!document.body.classList.contains('side-hidden');
  $('#sidebar-toggle').setAttribute('aria-expanded',String(visible));
}
$('#sidebar-toggle').addEventListener('click', () => {
  if (narrow.matches) {
    const open=$('#sidebar').classList.toggle('mobile-open');
    $('#side-veil').hidden=!open;
  } else document.body.classList.toggle('side-hidden');
  syncSide();
});
$('#side-veil').addEventListener('click',hideSide);
$('#mobile-side-close').addEventListener('click',hideSide);
narrow.addEventListener('change',syncSide);
syncSide();

const fullButton=$('#full-button');
if (!document.fullscreenEnabled) fullButton.hidden=true;
fullButton.addEventListener('click',async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {announce('Volledig scherm is niet beschikbaar in deze weergave.');}
});
document.addEventListener('fullscreenchange', () => {
  const label=document.fullscreenElement?'Volledig scherm verlaten':'Volledig scherm';
  fullButton.title=label;
  fullButton.setAttribute('aria-label',label);
});
function savedFeedback(ok) {
  const feedback=$('#saved-hint');
  if (feedback) feedback.textContent=ok?'Opgeslagen in deze browser.':'Bewaard zolang dit tabblad open is. Browseropslag is hier niet beschikbaar.';
}
details.addEventListener('input', event => {
  if (isOwner() && drawerId && event.target.id==='action-note') savedFeedback(writeLocal(drawerId,'note',event.target.value));
});
window.addEventListener('storage',event => {
  if (event.key && !event.key.startsWith('alphaplan.werkbord.v1.')) return;
  actionIds.forEach(loadAction);
  if (drawerId && isOwner() && $('#action-note')) {
    if (document.activeElement!==$('#action-note')) $('#action-note').value=modified.get(drawerId).note;
  }
});

const searchDialog=$('#search-dialog'),helpDialog=$('#help-dialog'),searchInput=$('#search-input'),resultList=$('#search-results');
function highlightResult(scroll=false) {
  for (const [i,el] of [...resultList.children].entries()) el.setAttribute('aria-current',String(i===hitIndex));
  const el=resultList.children[hitIndex];
  if (el && scroll) el.scrollIntoView({block:'nearest'});
}
function listResults() {
  searchHits=searchInput.value.trim()?search(searchInput.value,statusFor):priorityOverview(currentBoard()).buckets.nu.slice(0,3).map(row=>get(row.id));
  hitIndex=0;
  const term=searchInput.value.trim();
  $('#search-caption').textContent=term?(searchHits.length===0?'Geen resultaten. Probeer een ander woord of actienummer.':searchHits.length+' '+(searchHits.length===1?'resultaat':'resultaten')):'Nu oppakken';
  resultList.innerHTML=searchHits.map(n=>{
    const style=styleOf(n);
    const path=ancestry(n.id).slice(1,-1).map(id=>get(id).title).join(' / ');
    const sub=n.type==='action'?[path,n.owner].filter(Boolean).join(' · '):[path,n.count+' acties'].filter(Boolean).join(' · ');
    return '<button type="button" class="result" data-result="'+escapeText(n.id)+'"><span class="res-icon" style="color:'+style.ink+';background:'+style.pale+'">'+icon(n.icon)+'</span><span><strong>'+escapeText(named(n))+'</strong><small>'+escapeText(sub)+'</small></span></button>';
  }).join('');
  resultList.scrollTop=0;highlightResult();
}
function openSearch() {
  if (helpDialog.open) helpDialog.close();
  closeMenus();hideTip();
  if (!searchDialog.open) {searchInput.value='';listResults();searchDialog.showModal();}
  searchInput.focus();searchInput.select();
}
function selectResult(id) {
  if (!nodes.has(id)) return;
  searchDialog.close();
  navigate(id,{reset:id===rootId});
}
$('#open-search').addEventListener('click',openSearch);
$('#open-progress').addEventListener('click',()=>{hideTip();closeMenus();openProgress(selected);});
$('#deel-knop').addEventListener('click',()=>{
  closeMenus();hideTip();
  const url=isPriorityView()?priorityLink(shareBase()):new URL(shareBase());
  if(!isPriorityView()){url.search='';url.hash=selected===rootId?'':selected;}
  $('#deel-adres').value=url.href;
  $('#deel-uitleg').textContent=isPriorityView()?'Deze link opent het prioriteitenoverzicht met de gekozen filters.':selected===rootId?'Met deze link deel je de hele werkkaart.':'Deze link opent direct bij '+get(selected).title+'.';
  $('#kopie-melding').textContent='';
  $('#deel-dialog').showModal();$('#deel-adres').select();
});
$('#kopieer').addEventListener('click',async()=>{
  const input=$('#deel-adres');
  try{await navigator.clipboard.writeText(input.value);$('#kopie-melding').textContent='Link gekopieerd.';}
  catch{input.focus();input.select();$('#kopie-melding').textContent='De link is geselecteerd. Kopieer hem met je toetsenbord.';}
});
searchInput.addEventListener('input',listResults);
searchDialog.addEventListener('keydown',event=>{
  if (event.key==='ArrowDown' || event.key==='ArrowUp') {
    event.preventDefault();
    if (searchHits.length) hitIndex=(hitIndex+(event.key==='ArrowDown'?1:-1)+searchHits.length)%searchHits.length;
    highlightResult(true);
  } else if (event.key==='Enter' && document.activeElement===searchInput && searchHits[hitIndex]) {
    event.preventDefault();selectResult(searchHits[hitIndex].id);
  }
});
resultList.addEventListener('click',event=>{const el=event.target.closest('[data-result]');if(el)selectResult(el.dataset.result);});
$('#open-help').addEventListener('click',()=>{closeMenus();hideTip();helpDialog.showModal();});
for (const dialog of [searchDialog,helpDialog,$('#progress-dialog'),$('#deel-dialog')]) {
  dialog.addEventListener('click',event=>{
    const rect=dialog.getBoundingClientRect();
    const outside=event.target===dialog && (event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom);
    if (event.target.closest('[data-close]') || outside) dialog.close();
  });
}
if (/Mac|iPhone|iPad/.test(navigator.platform||'')) $('#search-key').textContent='⌘ K';

const pointers=new Map();
let pan=null,pinch=null;
function stagePoint(event) {
  const rect=stage.getBoundingClientRect();
  return {x:event.clientX-rect.left,y:event.clientY-rect.top};
}
function midpoint(p,q) {return {x:(p.x+q.x)/2,y:(p.y+q.y)/2};}
function distance(p,q) {return Math.hypot(p.x-q.x,p.y-q.y);}
function capture(pointerId) {
  try {if (!stage.hasPointerCapture(pointerId)) stage.setPointerCapture(pointerId);} catch {}
}
function ordinaryTarget(target) {return !target.closest('.map-dock,.mini-wrap,#mini-show,#tip');}
stage.addEventListener('wheel',event=>{
  if (!ordinaryTarget(event.target)) return;
  event.preventDefault();hideTip();stopMotion();
  const unit=event.deltaMode===1?16:event.deltaMode===2?stage.clientHeight:1;
  const dx=event.deltaX*unit,dy=event.deltaY*unit;
  if (event.shiftKey || (!event.ctrlKey && Math.abs(dx)>Math.abs(dy)*1.5)) {
    const amount=dx||dy;
    apply({...camera,x:camera.x-amount,y:camera.y-(event.shiftKey?0:dy)});
  } else {
    const pos=stagePoint(event);
    zoomAt(pos.x,pos.y,camera.k*Math.exp(-mm(dy,-300,300)*(event.ctrlKey ? .009 : .0018)));
  }
},{passive:false});
stage.addEventListener('pointerdown',event=>{
  if (!ordinaryTarget(event.target) || (event.button!==0 && event.button!==1)) return;
  const p=stagePoint(event);pointers.set(event.pointerId,p);
  stopMotion();hideTip();
  if (pointers.size===2) {
    const [a,b]=[...pointers.values()],mid=midpoint(a,b);
    pinch={anchor:toWorld(mid.x,mid.y),k:camera.k,d:Math.max(1,distance(a,b))};
    pan=null;stage.classList.add('dragging');
    for (const id of pointers.keys())capture(id);
    event.preventDefault();
  } else if (pointers.size===1) {
    pan={p,origin:{...camera},moved:false};
    if (!event.target.closest('.node') || space || event.button===1) {
      stage.focus({preventScroll:true});capture(event.pointerId);event.preventDefault();
    }
  }
});
stage.addEventListener('pointermove',event=>{
  if (!pointers.has(event.pointerId)) return;
  const current=stagePoint(event);pointers.set(event.pointerId,current);
  if (pinch && pointers.size>=2) {
    const [a,b]=[...pointers.values()],mid=midpoint(a,b);
    const k=mm(pinch.k*distance(a,b)/pinch.d,minZoom,maxZoom);
    apply({k,x:mid.x-pinch.anchor.x*k,y:mid.y-pinch.anchor.y*k});
    return;
  }
  if (!pan) return;
  const dx=current.x-pan.p.x,dy=current.y-pan.p.y;
  if (!pan.moved && Math.hypot(dx,dy)<5) return;
  if (!pan.moved) {pan.moved=true;capture(event.pointerId);stage.classList.add('dragging');}
  apply({k:pan.origin.k,x:pan.origin.x+dx,y:pan.origin.y+dy});
});
function endPointer(event) {
  if (!pointers.has(event.pointerId)) return;
  const wasDrag=Boolean(pinch||pan?.moved);
  pointers.delete(event.pointerId);
  if (wasDrag) skipClick=performance.now()+240;
  if (!pointers.size) {
    pan=null;pinch=null;stage.classList.remove('dragging');
  } else if (pointers.size===1) {
    pinch=null;pan={p:[...pointers.values()][0],origin:{...camera},moved:wasDrag};
  }
}
stage.addEventListener('pointerup',endPointer);
stage.addEventListener('pointercancel',endPointer);
stage.addEventListener('lostpointercapture',event=>{if(event.target===stage)endPointer(event);});
window.addEventListener('pointerup',endPointer);
stage.addEventListener('dblclick',event=>{
  if (event.target!==stage && !event.target.matches('#world,#nodes')) return;
  const p=stagePoint(event);zoomAt(p.x,p.y,camera.k*1.35,true);
});
window.addEventListener('blur',()=>{space=false;pointers.clear();pan=null;pinch=null;stage.classList.remove('dragging');hideTip();});
const editable=el=>el instanceof HTMLElement&&(el.isContentEditable||el.matches('input,textarea,select'));
document.addEventListener('keydown', event=>{
  keyboard=true;
  if (!document.querySelector('dialog[open]')&&(event.ctrlKey||event.metaKey) && event.key.toLowerCase()==='k') {event.preventDefault();openSearch();return;}
  if (document.querySelector('dialog[open]')) return;
  if (event.key==='Escape') {
    if (!$('#branches-menu').hidden || !$('#files-menu').hidden) closeMenus();
    else if ($('#sidebar').classList.contains('mobile-open')) hideSide();
    else if (isPriorityView()) navigate(selected);
    else if (drawerId) closeDetail();
    else if (selected!==rootId) navigate(get(selected).parent);
    else hideTip();
    return;
  }
  if (editable(event.target)||event.ctrlKey||event.metaKey||event.altKey) return;
  if (event.key==='/') {event.preventDefault();openSearch();return;}
  if (isPriorityView()) return;
  if (event.key==='f' || event.key==='F') {event.preventDefault();hideTip();fitAll();return;}
  if (event.key==='+' || event.key==='=') {event.preventDefault();zoomFromControl(1.25);return;}
  if (event.key==='-') {event.preventDefault();zoomFromControl(.8);return;}
  if (event.key==='0') {event.preventDefault();actualSize();return;}
  if (event.key==='Home') {event.preventDefault();navigate(rootId,{reset:true});return;}
  if (!stage.contains(event.target)) return;
  if (event.code==='Space' && !event.target.closest('button')) {event.preventDefault();space=true;}
  const shift={ArrowLeft:[65,0],ArrowRight:[-65,0],ArrowUp:[0,65],ArrowDown:[0,-65]}[event.key];
  if (shift) {event.preventDefault();hideTip();stopMotion();apply({...camera,x:camera.x+shift[0],y:camera.y+shift[1]});}
});
document.addEventListener('keyup',event=>{if(event.code==='Space')space=false;});

mountPriorities(id=>navigate(id),()=>{closeMenus();hideSide();hideTip();stopMotion();});
introSteps();
const initial=pickHash(),initialPriorities=isPriorityUrl();let awaitingInitial=!initialPriorities&&!nodes.has(initial),selectedPath=[rootId],openedRights=false;
navigate(nodes.has(initial)?initial:rootId,{historyMode:'none',animate:false});
if(initialPriorities)showPriorities('none',true);
previousSize={w:stage.clientWidth,h:stage.clientHeight,small:small.matches};
new ResizeObserver(()=>{
  const next={w:stage.clientWidth,h:stage.clientHeight,small:small.matches},before=previousSize;
  previousSize=next;
  if (!next.w || !next.h || !before || (next.w===before.w && next.h===before.h && next.small===before.small)) return;
  if (before.small!==next.small || Math.abs(next.w-before.w)>80) {
    renderGraph();focusNode(selected,false);
  } else {
    stopMotion();apply({...camera,x:camera.x+(next.w-before.w)/2,y:camera.y+(next.h-before.h)/2});
  }
}).observe(stage);

mountEditor(()=>selected,id=>navigate(id));
mountProgress(()=>{
  introSteps();
  const fallback=selectedPath.filter(id=>nodes.has(id)).at(-1)||rootId;
  if(awaitingInitial && isReady()){
    awaitingInitial=false;
    navigate(nodes.has(pickHash())?pickHash():rootId,{historyMode:'replace',animate:false,keepPriorities:isPriorityView()});
  }else if(!nodes.has(selected)){
    navigate(fallback,{historyMode:'replace',animate:false,keepPriorities:isPriorityView()});
  }else{
    for(const id of ancestry(selected).slice(0,-1))opened.add(id);
    drawerId=get(selected).leaf?selected:null;
    const field=$('#action-note'),active=field&&field===document.activeElement;
    const start=field?.selectionStart,end=field?.selectionEnd,top=details.scrollTop;
    detailFor(drawerId);renderGraph();renderChrome();details.scrollTop=top;
    if(active && $('#action-note')){const next=$('#action-note');next.focus({preventScroll:true});next.setSelectionRange(start,end);}
  }
  selectedPath=ancestry(selected);
  if(searchDialog.open)listResults();
  if(!openedRights&&isOwner()&&new URLSearchParams(location.search).has('deelrechten')){openedRights=true;$('#deel-knop').click();}
},announce);
window.addEventListener('werkbord-selectie',()=>{selectedPath=ancestry(selected);});
