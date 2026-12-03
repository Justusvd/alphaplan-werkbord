import {agenda} from './agenda.js';
import {graphFor,rootId} from './kaart.js';
import {actionProgress} from './voortgang.js';

export const priorityLevels=['hoog','normaal','laag'];
export const priorityLabels={hoog:'Hoog',normaal:'Normaal',laag:'Laag'};
export const queueLabels={nu:'Nu oppakken',wachten:'Wacht op',toetsen:'Ter toetsing',afgerond:'Afgerond'};
const phaseOrder={start:0,hierna:1,vervolg:2,basis:3};
const cache=new WeakMap();

// A point may inherit a priority and prerequisites from a branch or topic.
export function effectivePriority(graph,id) {
  const node=graph.nodes.get(id);
  for(let n=node;n;n=graph.nodes.get(n.parent)){
    if(priorityLevels.includes(n.priority))return n.priority;
  }
  return node?.g==='m'?'hoog':'normaal';
}

export function priorityOverview(board) {
  if(cache.has(board))return cache.get(board);
  const graph=graphFor(board.structure),picked=graph.nodes.get(rootId).firstPick||null;
  const rows=new Map(), buckets={nu:[],wachten:[],toetsen:[],afgerond:[]};
  const unfinished=new Set(graph.actionIds.filter(id=>actionProgress(board,id).percent<100));
  const orderStart=new Map(agenda.start.map((id,i)=>[id,i]));

  for(const [index,id] of graph.actionIds.entries()){
    const n=graph.nodes.get(id),progress=actionProgress(board,id),deps=new Set();
    let phase='',path=[];
    for(let parent=n;parent&&parent.id!==rootId;parent=graph.nodes.get(parent.parent)){
      for(const dependency of parent.dependencies)deps.add(dependency);
      if(!phase&&parent.phase)phase=parent.phase;
      if(parent!==n)path.unshift(parent.title);
    }
    const waitingOn=[],remaining=new Set();
    for(const dep of deps){
      const needed=graph.nodes.get(dep).leaves.filter(leaf=>unfinished.has(leaf));
      if(needed.length)waitingOn.push(dep);
      for(const leaf of needed)remaining.add(leaf);
    }
    let bucket='nu';
    if(!unfinished.has(id))bucket='afgerond';
    else if(waitingOn.length || progress.status==='Geblokkeerd')bucket='wachten';
    else if(progress.status==='Ter toetsing')bucket='toetsen';
    const row={id,title:n.title,group:n.g,owner:n.owner,path,phase,status:progress.status,percent:progress.percent,
      priority:effectivePriority(graph,id),ownPriority:n.priority||'',version:n.version,bucket,waitingOn,unlocks:[],picked:id===picked,
      index,start:orderStart.get(id)??Infinity,solePrerequisite:remaining.size===1?[...remaining][0]:null};
    rows.set(id,row);buckets[bucket].push(row);
  }
  const phaseValue=s=>phaseOrder[s.trim().toLowerCase()]??1;
  function compare(a,b){
    if(a.bucket==='nu'&&b.bucket==='nu'&&a.picked!==b.picked)return a.picked?-1:1;
    return priorityLevels.indexOf(a.priority)-priorityLevels.indexOf(b.priority) ||
      phaseValue(a.phase)-phaseValue(b.phase) || Number(b.status==='In uitvoering')-Number(a.status==='In uitvoering') ||
      (a.start===b.start?0:a.start-b.start) || a.index-b.index;
  }
  for(const list of Object.values(buckets))list.sort(compare);
  for(const row of buckets.wachten){
    if(row.solePrerequisite && row.solePrerequisite!==row.id && !['Geblokkeerd','Ter toetsing'].includes(row.status)){
      rows.get(row.solePrerequisite).unlocks.push(row.id);
    }
  }
  for(const row of rows.values())row.unlocks.sort((a,b)=>compare(rows.get(a),rows.get(b)));
  const result={graph,rows,buckets,picked};
  cache.set(board,result);
  return result;
}
