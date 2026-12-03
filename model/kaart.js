import {agenda} from './agenda.js';

const styles={
 m:{ink:'#725406',edge:'#BF9117',pale:'#FFF3BD',icon:'forms'},
 a:{ink:'#096164',edge:'#39948F',pale:'#E2F2EE',icon:'people'},
 q:{ink:'#94452E',edge:'#CC7B5F',pale:'#F8E7DF',icon:'checklist'},
 f:{ink:'#885337',edge:'#B88760',pale:'#F5EBDD',icon:'foundation'},
 v:{ink:'#4C6740',edge:'#85A16D',pale:'#EAF1E3',icon:'leaf'},
 o:{ink:'#63557C',edge:'#9D8FAF',pale:'#F0EBF5',icon:'calc'}
};
const summaries={q:'Justus schat de EPA-auditlijst op 75% gereed. Rond de open onderdelen af en toets de werkwijze op één afgesloten audit.',a:'Vijf toepassingen voor de afdelingen. De EPA-W-assistent is al grotendeels gebouwd. Begin met een bekend dossier.',m:'Projectgegevens vooraf invullen en na een opname de originele pdf in de juiste map en de registratie in Excel terugvinden.',v:'Hergebruik quickscangegevens in de bestaande Verduurzamingsversneller en vergelijk de maatregelen en kosten van twee scenario’s.',f:'Koppel het dossieronderzoek aan meetpunten en foto’s. Zo ziet de funderingsadviseur wat op locatie nog moet worden uitgezocht.',o:'Leg twee aanbiedingen naast dezelfde uitvraag en begroting. Zoek per post uit wat is inbegrepen en wat het prijsverschil verklaart.'};
const branchIcons={map:'folder',excel:'sheet',form:'forms',data:'database',pilot:'pin',rap:'file',epw:'house',mjop:'calendar',cond:'inspect',sar:'search',audit:'checklist',fund:'foundation',vers:'leaf',off:'calc'};
const moreDescriptions={excel:'De bezoeklijst en de MoreApp-registratie komen per woning bij elkaar. Een ontbrekende pdf blijft zichtbaar.',form:'Gebruik een bestaand sjabloon voor een nieuw formulier. De inspecteur probeert het concept op telefoon en iPad.',data:'Kies voor ieder veld een bron. AI helpt kolomnamen koppelen en een medewerker kijkt naar de twijfelgevallen.',pilot:'Dunavie is voorgesteld als proefproject. Volg één inzending tot in de woningmap en Excel, ook als de pdf later komt.',map:'Spreek af hoe de mappen in MoreApp en het projectdossier aansluiten. Geef de originele pdf een herkenbare naam.',sar:'Laat Sarina twee eigen bestanden vergelijken en een bronstuk terugvinden bij een projectnummer.'};
export const rootId='root';
export const statuses=agenda.statuses;
const seeds=new Map();
const seed=(id,fields)=>seeds.set(id,{id,...fields,order:seeds.size});
seed(rootId,{title:'Werkagenda',summary:'De werkprocessen van Alphaplan. Kies een onderwerp om de bijbehorende punten te bekijken.',icon:'map'});
for(const [id,title,summary] of agenda.groups)
  seed(id,{title,summary:summaries[id]||summary,parent:rootId,icon:styles[id].icon});
for(const [id,parent,title,summary] of agenda.branches)
  seed(id,{parent,title,summary:moreDescriptions[id]||summary,icon:branchIcons[id]});
for(const [id,parent,title,status,phase,owner,dependencies,done,basis,source,url] of agenda.actions)
  seed(id,{parent,title,summary:done,status,phase,owner,dependencies,done,basis,source,url,icon:'task'});

const baseFields={priority:'',title:'',summary:'',owner:'',phase:'',done:'',basis:'',source:'',url:'',dependencies:[],status:'Open',version:0};
const seedStructure=Object.freeze({});
const graphCache=new WeakMap();
export const isCustom=id=>typeof id==='string' && id.startsWith('p-');
export const codeOf=n=>isCustom(n.id)?'':n.id;
export const named=n=>n.type==='action' && codeOf(n)?n.id+' · '+n.title:n.title;
export function graphFor(structure=seedStructure) {
  if(graphCache.has(structure))return graphCache.get(structure);
  const items=new Map();
  for(const id of new Set([...seeds.keys(),...Object.keys(structure)])){
    const patch=structure[id]||{};
    if(patch.deleted)continue;
    items.set(id,{...baseFields,...seeds.get(id),...patch,id,children:[],leaves:[]});
  }
  for(const n of items.values())if(n.id!==rootId){
    if(!items.has(n.parent))throw Error('Het bovenliggende punt bestaat niet meer.');
    items.get(n.parent).children.push(n.id);
  }
  const visited=new Set();
  function visit(id,depth,group){
    if(visited.has(id)||depth>32)throw Error('Deze indeling vormt een lus of heeft te veel niveaus.');
    const n=items.get(id);visited.add(id);
    n.children.sort((a,b)=>items.get(a).order-items.get(b).order||a.localeCompare(b));
    n.type=id===rootId?'root':depth===1?'group':n.children.length?'branch':'action';
    n.g=depth===1?id:group;n.depth=depth;n.leaf=id!==rootId && !n.children.length;
    n.icon=n.icon||(n.type==='group'?'branches':n.leaf?'task':'folder');
    n.dependencies=n.dependencies.filter(dep=>items.has(dep)&&dep!==id);
    n.leaves=n.leaf?[id]:n.children.flatMap(child=>visit(child,depth+1,n.g));
    n.count=n.leaves.length;return n.leaves;
  }
  visit(rootId,0,null);
  if(visited.size!==items.size)throw Error('Een punt kan niet onder zichzelf of zijn eigen subpunt staan.');
  const result={nodes:items,groupIds:items.get(rootId).children,actionIds:items.get(rootId).leaves};
  graphCache.set(structure,result);return result;
}
export let nodes,groupIds,actionIds,firstSteps;
export function installStructure(structure) {
  ({nodes,groupIds,actionIds}=graphFor(structure));
  firstSteps=agenda.start.filter(id=>nodes.has(id));
}
installStructure();
export const get=id=>nodes.get(id);
export const styleOf=n=>styles[n.g]||(n.type==='root'?{ink:'#154A4C',edge:'#638789',pale:'#F4F2E7',icon:'map'}:Object.values(styles)[Math.max(0,groupIds.indexOf(n.g))%6]);
export const canFold=n=>n.id!==rootId && n.children.length>0;
export const ancestry=id=>{const out=[];let n=get(id);while(n){out.unshift(n.id);n=get(n.parent);}return out;};
export const actionsOf=id=>get(id)?.leaves||[];
export const defaults=()=>new Set(get('m')?['m']:[]);
const sideFor=g=>['f','v','o'].includes(g)?-1:['m','a','q'].includes(g)?1:(groupIds.indexOf(g)%2===0?-1:1);
const columnAt=depth=>depth<3?[0,303,603][depth]:917+(depth-3)*318;
function nodeSize(n){switch(n.type){case 'root':return {w:222,h:163};case 'group':return {w:229,h:108};case 'branch':return {w:217,h:90};default:return {w:267,h:88};}}
function visibleChildren(id,opened){return (id===rootId||opened.has(id))?get(id).children:[];}
export function layout(opened,mobile=false){
  const points=new Map(),edges=[];
  if(mobile){
    let y=0;
    function walk(id,depth){const n=get(id),sz=nodeSize(n),w=n.type==='root'?215:n.type==='action'?253:224,h=n.type==='root'?143:sz.h;const left=depth*24;const p={id,x:left+w/2,y:y+h/2,w,h,side:1};points.set(id,p);y+=h+(depth?18:32);if(n.parent)edges.push({from:n.parent,to:id});for(const child of visibleChildren(id,opened))walk(child,depth+1);}
    walk(rootId,0);
  }else{
    const spans=new Map();
    function getSpan(id){if(spans.has(id))return spans.get(id);const n=get(id),kids=visibleChildren(id,opened),gap=n.type==='group'?15:12;const sum=kids.reduce((s,k)=>s+getSpan(k),0)+Math.max(kids.length-1,0)*gap;const span=Math.max(nodeSize(n).h,sum);spans.set(id,span);return span;}
    const root=get(rootId);points.set(root.id,{id:root.id,x:0,y:0,...nodeSize(root),side:0});
    function place(id,depth,side,mid){const n=get(id);points.set(id,{id,x:side*columnAt(depth),y:mid,...nodeSize(n),side});edges.push({from:n.parent,to:id});const kids=visibleChildren(id,opened);const gap=n.type==='group'?15:12;const span=kids.reduce((s,k)=>s+getSpan(k),0)+Math.max(0,kids.length-1)*gap;let top=mid-span/2;for(const k of kids){const h=getSpan(k);place(k,depth+1,side,top+h/2);top+=h+gap;}}
    for(const side of [-1,1]){const groups=groupIds.filter(g=>sideFor(g)===side);const gap=34;const sum=groups.reduce((s,g)=>s+getSpan(g),0)+(groups.length-1)*gap;let t=-sum/2;for(const id of groups){const h=getSpan(id);place(id,1,side,t+h/2);t+=h+gap;}}
  }
  return {points,edges,mobile,bounds:boundsOf([...points.values()])};
}
export function boundsOf(ps){if(!ps.length)return {x0:0,y0:0,x1:1,y1:1,w:1,h:1};const x0=Math.min(...ps.map(p=>p.x-p.w/2)),x1=Math.max(...ps.map(p=>p.x+p.w/2)),y0=Math.min(...ps.map(p=>p.y-p.h/2)),y1=Math.max(...ps.map(p=>p.y+p.h/2));return {x0,y0,x1,y1,w:x1-x0,h:y1-y0};}
export function pathFor(a,b,mobile){if(mobile){const x1=a.x-a.w/2+13,y1=a.y+a.h/2,x2=b.x-b.w/2,y2=b.y,r=7;return `M${x1} ${y1} V${y2-r} Q${x1} ${y2} ${x1+r} ${y2} H${x2}`;}const dir=b.side,x1=a.x+dir*a.w/2,x2=b.x-dir*b.w/2,dx=(x2-x1)*.52;return `M${x1} ${a.y} C${x1+dx} ${a.y},${x2-dx} ${b.y},${x2} ${b.y}`;}
export function normalize(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();}
export function search(q,statusFor=(_,n)=>n.status){const s=normalize(q);if(!s)return firstSteps.map(get);const terms=s.split(/\s+/);const matches=[];for(const n of nodes.values()){if(n.type==='root')continue;const title=normalize(n.title),id=normalize(n.id),parents=ancestry(n.id).slice(1,-1).map(a=>get(a).title).join(' ');const hay=normalize([n.title,n.id,n.owner,parents,n.type==='action'?statusFor(n.id,n):'',n.summary].filter(Boolean).join(' '));if(!terms.every(t=>hay.includes(t)))continue;let rank=id===s?0:title===s?1:title.startsWith(s)?2:title.includes(s)?3:id.startsWith(s)?4:5;if(n.type==='group')rank-=.4;matches.push({n,rank});}return matches.sort((a,b)=>a.rank-b.rank).map(a=>a.n);}
