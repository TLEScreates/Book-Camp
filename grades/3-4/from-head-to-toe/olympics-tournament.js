/* Tournament scheduler: qualification pairings, unique event draws, full placement tree. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./olympics-core.js'):root.OlympicsCore);if(typeof module==='object'&&module.exports)module.exports=api;else root.OlympicsTournament=api})(typeof globalThis!=='undefined'?globalThis:this,function(C){
'use strict';
const range=(n)=>Array.from({length:n},(_,i)=>i);
function matchLength(a,b){return Math.max(a.size,b.size)}
function upcoming(t){return t.wave?.matches[t.wave.index]||null}
function rank(t){return [...t.teams].sort((a,b)=>b.wins-a.wins||b.medals-a.medals||a.conceded-b.conceded||a.seed-b.seed)}
function title(m){return m.label}
function newMatch(t,a,b,label,kind,group=null){
 const len=matchLength(t.teams[a],t.teams[b]),pool=C.shuffle(C.EVENTS.map(e=>e.id),t.rand).sort((x,y)=>t.usage[x]-t.usage[y]);
 const events=pool.slice(0,len);events.forEach(x=>t.usage[x]++);
 return {id:++t.serial,a,b,label,kind,group,events,at:0,medals:[0,0],results:[],winner:null,loser:null,decided:false,sudden:null,skips:0};
}
function make(sizes,rounds=3,seed=Date.now()>>>0){
 if(sizes.length<2||sizes.length>8||sizes.some(n=>!Number.isInteger(n)||n<1||n>12))throw Error('Choose 2–8 teams, 1–12 students each.');
 const rand=C.rnd(seed),order=C.shuffle(range(sizes.length),rand);
 const t={teams:sizes.map((size,id)=>({id,size,wins:0,losses:0,medals:0,conceded:0,byes:0,seed:order.indexOf(id),played:[]})),rounds:C.clamp(Math.trunc(rounds)||3,1,3),round:0,seed,rand,usage:Object.fromEntries(C.EVENTS.map(e=>[e.id,0])),serial:0,phase:'qualification',wave:null,history:[],placements:[],qualRanks:[],finished:false};
 qualification(t);return t;
}
// Exhaustive pairing (at most eight teams). Prefer avoiding rematches, then competitive proximity.
function pairRanked(ids,t){
 if(!ids.length)return {cost:0,pairs:[]};
 let first=ids[0],best=null;
 for(let j=1;j<ids.length;j++){
  const second=ids[j],rest=pairRanked(ids.filter((_,i)=>i!==0&&i!==j),t);
  const cost=rest.cost+t.teams[first].played.filter(i=>i===second).length*100+j*3+Math.abs(t.teams[first].wins-t.teams[second].wins)*4;
  if(!best||cost<best.cost)best={cost,pairs:[[first,second],...rest.pairs]};
 }return best;
}
function qualification(t){
 t.round++;const sorted=rank(t);let ids=sorted.map(x=>x.id),bye=null;
 if(ids.length%2){bye=[...sorted].reverse().sort((a,b)=>a.byes-b.byes)[0].id;ids=ids.filter(i=>i!==bye);t.teams[bye].byes++;t.teams[bye].wins++}
 const label='Qualifier '+t.round+' / '+t.rounds;
 t.wave={label,kind:'qualification',index:0,bye,groups:[],matches:pairRanked(ids,t).pairs.map(([a,b])=>newMatch(t,a,b,label,'qualification'))}
}
function groupLabel(start,n){
 if(start===1)return n>4?'Quarter-final':n>2?'Semi-final':'Grand final';
 return n===2?ordinal(start)+' place match':'Placement · '+start+'–'+(start+n-1);
}
function ordinal(n){return n+(['th','st','nd','rd'][n%10]||'th')}
function knock(t,groups){
 t.phase='knockout';
 const matches=[],active=[];
 for(const g of groups){
  const ids=[...g.ids].sort((a,b)=>t.qualRanks.indexOf(a)-t.qualRanks.indexOf(b));
  if(!ids.length)continue;if(ids.length===1){t.placements[g.start-1]=ids[0];continue}
  const power=2**Math.ceil(Math.log2(ids.length)),byeCount=power-ids.length,byes=ids.slice(0,byeCount),remaining=ids.slice(byeCount),label=groupLabel(g.start,ids.length),group={start:g.start,ids,label,byes,matches:[]};
  while(remaining.length){const a=remaining.shift(),b=remaining.pop(),m=newMatch(t,a,b,label,'knockout',group.start);group.matches.push(m);matches.push(m)}
  active.push(group);
 }
 if(!matches.length){t.finished=true;t.phase='finished';t.wave=null;return}
 const mainElimination=matches.some(m=>m.label==='Semi-final'||m.label==='Quarter-final');
 matches.sort((a,b)=>mainElimination?a.group-b.group:b.group-a.group);
 t.wave={label:active[0].label,kind:'knockout',groups:active,matches,index:0,bye:null}
}
function record(t,m,ev,winner,{skip=false,zero=false,stats=null}={}){
 if(m!==upcoming(t)||m.decided)throw Error('Match not active');
 const sudden=m.at>=m.events.length;
 if(!sudden&&ev!==m.events[m.at])throw Error('Unexpected event');
 if(sudden&&ev!==m.sudden)throw Error('Unexpected sudden death');
 if(!skip&&!zero){if(winner===null&&!sudden){m.medals[0]++;m.medals[1]++}else if(winner===0||winner===1)m.medals[winner]++}
 m.results.push({ev,winner,skip,zero,sudden,stats});
 if(skip)m.skips++;
 if(!sudden)m.at++;
 if(sudden)m.sudden=null;
 if(m.at>=m.events.length&&m.medals[0]!==m.medals[1])decide(t,m,m.medals[0]>m.medals[1]?0:1);
 return m.decided;
}
function spinOptions(m){
 const used=new Set(m.results.map(r=>r.ev)),unused=C.EVENTS.filter(e=>!used.has(e.id));
 if(unused.length)return unused;
 return C.EVENTS.filter(e=>e.id!==m.results.at(-1)?.ev)
}
function spin(t,m){if(m!==upcoming(t)||m.decided||m.at<m.events.length||m.medals[0]!==m.medals[1])throw Error('No sudden death pending');if(m.sudden)return m.sudden;const options=spinOptions(m);m.sudden=options[Math.floor(t.rand()*options.length)].id;return m.sudden}
function decide(t,m,side){
 m.decided=true;m.winner=side===0?m.a:m.b;m.loser=side===0?m.b:m.a;
 const a=t.teams[m.a],b=t.teams[m.b];if(m.kind==='qualification'){
  t.teams[m.winner].wins++;t.teams[m.loser].losses++;
  a.medals+=m.medals[0];b.medals+=m.medals[1];a.conceded+=m.medals[1];b.conceded+=m.medals[0];a.played.push(b.id);b.played.push(a.id);
 }
 t.history.push(m);
}
function next(t){
 const m=upcoming(t);if(!m?.decided)throw Error('Finish match first');
 t.wave.index++;
 if(t.wave.index<t.wave.matches.length)return upcoming(t);
 if(t.wave.kind==='qualification'){
  if(t.round<t.rounds)qualification(t);
  else{t.qualRanks=rank(t).map(a=>a.id);knock(t,[{start:1,ids:t.qualRanks}])}
 }else{
  const groups=[];
  for(const g of t.wave.groups){const winners=[...g.byes,...g.matches.map(m=>m.winner)],losers=g.matches.map(m=>m.loser);groups.push({start:g.start,ids:winners},{start:g.start+winners.length,ids:losers})}
  knock(t,groups)
 }
 return upcoming(t)
}
function adjustSize(t,id,n){
 // Only future matches use a newly adjusted roster. Rebuild unstarted matches in the current wave.
 if(!Number.isInteger(n)||n<1||n>12||!t.teams[id])return false;
 t.teams[id].size=n;
 for(const m of t.wave?.matches.slice(t.wave.index)||[]){
  if(m.at||m.results.length||m.decided||m.sudden)continue;
  if(m.a!==id&&m.b!==id)continue;
  const len=matchLength(t.teams[m.a],t.teams[m.b]);
  while(m.events.length>len){t.usage[m.events.pop()]--}
  if(m.events.length<len){const pool=C.shuffle(C.EVENTS.map(e=>e.id).filter(e=>!m.events.includes(e)),t.rand).sort((a,b)=>t.usage[a]-t.usage[b]);while(m.events.length<len){const ev=pool.shift();m.events.push(ev);t.usage[ev]++}}
 }return true
}
function estimate(sizes,rounds){
 // Approximate number of races: average of pairing maxima, including the placement matches.
 const n=sizes.length,mean=sizes.reduce((a,b)=>a+b,0)/n,max=Math.max(...sizes),average=(mean+max)/2;
 const placement=(m)=>m<=1?0:(m-2**(Math.ceil(Math.log2(m))-1))+placement(2**(Math.ceil(Math.log2(m))-1))+placement(m-2**(Math.ceil(Math.log2(m))-1));
 const matches=Math.floor(n/2)*rounds+placement(n),events=Math.round(matches*average);
 return {matches,events,min:Math.ceil(events*.35),max:Math.ceil(events*.62)};
}
return {make,rank,upcoming,title,record,spin,spinOptions,next,adjustSize,estimate,ordinal,matchLength,groupLabel};
});
