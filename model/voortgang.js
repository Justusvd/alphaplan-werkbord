import { graphFor, statuses } from './kaart.js';

const formatter = new Intl.NumberFormat('nl-NL',{ maximumFractionDigits:2 });

export const emptyBoard = () => ({revision:0, actions:{},structure:{},sharedEditing:true});
export const formatPercent = value => formatter.format(value)+'%';
export const tone = value => value<=0?'open':value<50?'begonnen':value<100?'gevorderd':'gereed';

export function actionProgress(board, id) {
  const own=board.actions[id];
  if (own) return own;
  const n=graphFor(board.structure).nodes.get(id);
  const estimated=['AUD-01','AUD-02','AUD-03'].includes(id);
  return {percent:estimated?75:n?.status==='Gereed'?100:0, status:n?.status||'Open', version:0, estimated};
}

export function progressOf(board,id) {
  const ids=graphFor(board.structure).nodes.get(id)?.leaves||[];
  return ids.length?ids.reduce((sum,key)=>sum+actionProgress(board,key).percent,0)/ids.length:0;
}

export function versionOf(board,id) {
  const ids=graphFor(board.structure).nodes.get(id)?.leaves||[];
  if(ids.length===1 && ids[0]===id)return String(actionProgress(board,id).version);
  return ids.map(key=>key+'@'+actionProgress(board,key).version).join('|');
}

// Largest remainders give an exact integer total while keeping the change proportional.
function spread(values,indices,amount,up) {
  if (!amount || !indices.length) return;
  const capacities=indices.map(i=>up?100-values[i]:values[i]);
  const total=capacities.reduce((a,b)=>a+b,0);
  if (!total) return;
  const pieces=indices.map((i,j)=>{
    const numerator=capacities[j]*amount;
    return {i, change:Math.floor(numerator/total), rest:numerator%total};
  });
  const units=amount-pieces.reduce((sum,p)=>sum+p.change,0);
  pieces.sort((a,b)=>b.rest-a.rest||a.i-b.i);
  pieces.forEach((p,j)=>{values[p.i]+=(up?1:-1)*(p.change+(j<units?1:0));});
}

function apportion(original,target) {
  const next=original.slice(),indices=next.map((_,i)=>i);
  const diff=target*next.length-next.reduce((a,b)=>a+b,0);
  if (diff>0) spread(next,indices,diff,true);
  if (diff<0) {
    const unfinished=indices.filter(i=>original[i]<100 && original[i]>0);
    const available=unfinished.reduce((sum,i)=>sum+original[i],0);
    const first=Math.min(-diff,available);
    spread(next,unfinished,first,false);
    spread(next,indices.filter(i=>original[i]===100),-diff-first,false);
  }
  return next;
}

export function statusAt(percent,previous) {
  if (percent===100) return 'Gereed';
  if (previous==='Geblokkeerd'||previous==='Ter toetsing') return previous;
  if (percent===0) return 'Open';
  return 'In uitvoering';
}

export function planProgress(board,id,target,actionStatus=null) {
  const n=graphFor(board.structure).nodes.get(id);
  if (!n || n.type==='root' || !Number.isInteger(target) || target<0 || target>100) throw Error('Ongeldig percentage of onderdeel.');
  if (actionStatus!==null && (!n.leaf||!statuses.includes(actionStatus)||
      ((actionStatus==='Gereed')!==(target===100)) || (actionStatus==='Open' && target!==0)))
    throw Error('Status en percentage komen niet overeen.');
  const ids=graphFor(board.structure).nodes.get(id)?.leaves||[];
  const original=ids.map(key=>actionProgress(board,key));
  const next=apportion(original.map(x=>x.percent),target);
  const changed={};
  ids.forEach((key,i)=>{
    const before=original[i],percent=next[i];
    const explicitEstimate=Boolean(before.estimated && (n.leaf||target===progressOf(board,id)));
    if (percent===before.percent && (actionStatus===null||before.status===actionStatus) && !explicitEstimate) return;
    const status=actionStatus??statusAt(percent,before.status);
    changed[key]={percent,status,version:board.revision+1};
  });
  return {changed,board:Object.keys(changed).length?{...board,revision:board.revision+1,actions:{...board.actions,...changed}}:board};
}
