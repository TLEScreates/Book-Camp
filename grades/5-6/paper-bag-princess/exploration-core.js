/* Campaign graph from Tom's Maps.pdf. Door cells are edges; final room is
   deliberately excluded from return-portal completion. No combat saves. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ExploreCore=api;})(globalThis,()=>{
'use strict';
const directions=[[0,-1],[1,0],[0,1],[-1,0]],MOB_IDS=['zombie','skeleton','spider','troll','ghost','golem','sorcerer'];
const COLORS={blue:{name:'Blue',ko:'파란',hex:'#2860c8',tint:[.20,.65,2.8]},green:{name:'Green',ko:'초록',hex:'#319453',tint:[.40,1.7,.50]},purple:{name:'Purple',ko:'보라',hex:'#9854c7',tint:[1.25,.45,2.0]}};
const defs=[
 {name:'Abandoned Castle',ko:'버려진 성',theme:'castle',lock:'blue',tint:[.68,1.58,.72],music:'explore',
  // Four additional empty straight connector cells retired; ids preserved.
  removeRows:[3,5,8,10],
  rows:['K.G..','MnnnL','C.P..','..n..','..L..','..n..','..H..','..n..','..n..','..L..','..n..','..E..'],extra:'letter1',
  names:{entry:['Castle entrance','성 입구'],gate:['Sealed chamber','봉인된 방'],mob1:['Guard chamber','경비실'],key:['Key vault','열쇠 보관실'],hazard1:['Broken passage','무너진 통로'],puzzle1:['Rune hall','룬의 방'],camp:['Hearth room','모닥불 방']}},
 {name:'Enchanted Forest',ko:'마법의 숲',theme:'forest',lock:'green',tint:[.95,.58,1.9],music:'forest',
  rows:['..G..','..n..','..C..','..n..','LPn..','..n..','..nPL','..n.n','Mnn.n','n...n','nnLnn','..n..','..H..','..E..'],extra:'letter2',
  names:{entry:['Forest trail','숲길 입구'],gate:['Ancient tree gate','고대 나무 문'],mob1:['Wild grove','야생 숲'],hazard1:['Stream crossing','개울 건너기'],camp:['Woodland camp','숲 모닥불'],puzzle1:['Hidden glade','숨겨진 공터'],puzzle2:['Mushroom clearing','버섯 공터']}},
 {name:'Crystal Caverns',ko:'수정 동굴',theme:'cavern',lock:'purple',tint:[1.65,.75,.32],music:'cavern',removeRows:[6,10,12,14],
  rows:['...L.','...H.','...P.','.Gnn.','...n.','.nHnC','.n...','.nPn.','...n.','.Nnn.','.n...','.nnL.','...n.','.nnM.','.n...','.Ln..','..E..'],
  names:{entry:['Cavern mouth','동굴 입구'],gate:['Crystal seal chamber','수정 봉인 방'],mob1:['Lower cavern','아래 동굴'],mob2:['Deep cavern','깊은 동굴'],camp:['Crystal camp','수정 모닥불'],hazard1:['Upper chasm','위쪽 절벽'],hazard2:['Underground crossing','지하 건널목'],puzzle1:['Crystal shrine','수정 제단'],puzzle2:['Echo chamber','메아리 방']}},
 {name:'Dragon’s Mountain',ko:'드래곤의 산',theme:'mountain',lock:null,tint:null,music:'mountain',
  rows:['..D..','..n..','..n..','..n..','..n..','..C..','..n..','..n..','..n..','..E..'],
  names:{entry:['Mountain foothills','산기슭'],camp:['Last campfire','마지막 모닥불'],gate:['Volcanic arena','화산 결전장']}}
];
function makeFloor(def,i,length="normal"){
 let rooms=[];const counts={n:0,L:0,H:0,P:0},idFor={E:'entry',G:'gate',D:'gate',M:'mob1',N:'mob2',K:'key',C:'camp'},objects={G:'exit',D:'dragon',M:'encounter',N:'encounter',K:'key',C:'campfire',L:'note',H:'risk',P:'puzzle'},labels={L:['Letter','편지'],H:['Hazard','위험 구역'],P:['Puzzle','퍼즐'],n:[['Castle passage','성 통로'],['Forest path','숲길'],['Cavern passage','동굴 통로'],['Mountain trail','산길']][i]};
 for(let row=0;row<def.rows.length;row++)for(let col=0;col<5;col++){
  const symbol=def.rows[row][col];if(symbol==='.')continue;
  const seq=idFor[symbol]?0:++counts[symbol],id=idFor[symbol]||({L:'letter',H:'hazard',P:'puzzle',n:'path'})[symbol]+seq;
  const label=def.names[id]||[labels[symbol][0]+' '+seq,labels[symbol][1]+' '+seq];
  const z=row-def.rows.length+1;
  rooms.push({id,x:col-2,z,name:label[0],ko:label[1],object:objects[symbol]||null,elevation:0});
 }
 if(i===3){
  const camp=rooms.find(r=>r.id==='camp'),near=rooms.find(r=>r.id==='path1');[camp.z,near.z]=[near.z,camp.z];
  for(const [id,name,ko] of [['path7','Windy bridge','바람 부는 다리'],['path5','Burning gate','불타는 문'],['path3','Lava stones','용암 디딤돌'],['path2','Trial of memories','기억의 시험']]){const r=rooms.find(q=>q.id===id);Object.assign(r,{object:'risk',name,ko});}
 }
 const byId=Object.fromEntries(rooms.map(r=>[r.id,r]));let edges=[];
 for(const r of rooms)for(const [dx,dz] of [[1,0],[0,1]]){
  const q=rooms.find(a=>a.x===r.x+dx&&a.z===r.z+dz);if(!q)continue;
  const exit=r.id==='gate'||q.id==='gate';
  const pair=exit&&r.id==='gate'?[q.id,r.id]:[r.id,q.id];if(exit&&def.lock)pair.push(def.lock);edges.push(pair);
 }
 // Contract only degree-two, object-free connector cells. Keeping the
 // original adjacency list prevents unrelated branches from suddenly
 // becoming connected when the grid is compressed. Retired IDs are also
 // recognised when resuming a save created before the shorter routes.
 const retired={};
 for(const row of def.removeRows||[]){
  const z=row-def.rows.length+1,r=rooms.find(q=>q.z===z);
  if(!r||r.object||rooms.filter(q=>q.z===z).length!==1)throw Error('Only empty connector rows can be retired.');
  const links=edges.filter(e=>e.includes(r.id));if(links.length!==2||links.some(e=>e[2]))throw Error('Connector must have two unlocked neighbours.');
  const neighbours=links.map(e=>e[0]===r.id?e[1]:e[0]);retired[r.id]=neighbours;
  edges=edges.filter(e=>!e.includes(r.id));edges.push(neighbours);delete byId[r.id];rooms=rooms.filter(q=>q!==r);
 }
 for(const r of rooms){const originalRow=r.z+def.rows.length-1;r.z+=(def.removeRows||[]).filter(row=>row>originalRow).length;}
 for(const [a,b] of edges){const x=byId[a],y=byId[b];if(Math.abs(x.x-y.x)+Math.abs(x.z-y.z)!==1)throw Error('Shortened edge is not adjacent: '+a+' '+b);}
 if(length==='short'&&i<3){
  // Retain the shortest connected route to every required destination.
  const keep=new Set(['entry','gate','mob1','camp',i===0?'key':'letter3','letter3',i===2?'hazard2':'hazard1',i===1?'puzzle1':i===2?'puzzle2':'letter2']);
  const parents={entry:null},queue=['entry'];while(queue.length){const id=queue.shift();for(const e of edges.filter(e=>e[0]===id||e[1]===id)){const q=e[0]===id?e[1]:e[0];if(!(q in parents)){parents[q]=id;queue.push(q);}}}
  for(const id of [...keep])for(let q=parents[id];q;q=parents[q])keep.add(q);
  rooms=rooms.filter(r=>keep.has(r.id));edges=edges.filter(e=>keep.has(e[0])&&keep.has(e[1]));
  for(const id of Object.keys(byId))if(!keep.has(id))delete byId[id];
  const activities=i===0?['hazard1']:i===1?['hazard1','puzzle1']:['hazard2','puzzle2'];
  for(const r of rooms)if((['risk','puzzle'].includes(r.object)&&!activities.includes(r.id))||r.id==='mob2'){r.object=null;r.name=labels.n[0];r.ko=labels.n[1];}
 }
 if(length==='long'&&i===0){const r=byId.path4;if(r&&!r.object){r.object='puzzle';r.name='Secret archive';r.ko='비밀 기록실';}}
 const connection=(a,b)=>edges.find(e=>e[0]===a&&e[1]===b||e[0]===b&&e[1]===a);
 const direction=(a,b)=>directions.findIndex(([x,z])=>byId[b].x-byId[a].x===x&&byId[b].z-byId[a].z===z);
 const adjacent=(id,d)=>{const r=byId[id],v=directions[(d+4)%4];return r&&rooms.find(q=>q.x===r.x+v[0]&&q.z===r.z+v[1]&&connection(id,q.id))||null;};
 const parents={entry:null},queue=['entry'];while(queue.length){const id=queue.shift();for(const e of edges.filter(e=>e.includes(id))){const other=e.find(x=>x!==id);if(!(other in parents)){parents[other]=id;queue.push(other);}}}
 const approach=id=>parents[id]?(direction(id,parents[id])+2)%4:0;
 const gateEdge=edges.find(e=>e.includes('gate'));
 const spawns=i===3?[]:['mob1',i===2?'mob2':length==='long'&&i===1?'path7':def.extra];
 return {...def,number:i+1,rooms,byId,edges,retired,connection,adjacent,direction,approach,directions,spawns,gateRoom:'gate',doorRoom:gateEdge?.find(id=>id!=='gate'),completionRooms:rooms.filter(r=>r.id!=='gate'),bounds:{minX:Math.min(...rooms.map(r=>r.x)),maxX:Math.max(...rooms.map(r=>r.x)),minZ:Math.min(...rooms.map(r=>r.z)),maxZ:Math.max(...rooms.map(r=>r.z))}};
}
const FLOORS=defs.map((d,i)=>makeFloor(d,i)),ROUTES={normal:FLOORS,short:defs.map((d,i)=>makeFloor(d,i,'short')),long:defs.map((d,i)=>makeFloor({...d,removeRows:[]},i,'long'))};
const floor=s=>(ROUTES[typeof s==='number'?'normal':s.routeLength]||FLOORS)[(typeof s==='number'?s:s.floorNumber)-1];
const isMob=id=>MOB_IDS.includes(id);
const randomPick=(xs,rng)=>xs[Math.min(xs.length-1,Math.floor(rng()*xs.length))];
function generateCampaign(rng=Math.random,length="normal"){
 const selected=randomPick([1,2,3],rng),bossFloors=length==="short"?[selected]:[1,2,3].filter(n=>n!==selected);
 const available=MOB_IDS.slice();
 const draw=()=>available.splice(Math.min(available.length-1,Math.floor(rng()*available.length)),1)[0];
 return [1,2,3].map(n=>({floor:n,regular:Array.from({length:length==='short'?1:n===3||length==='long'&&n===2?2:1},draw),boss:bossFloors.includes(n)?draw():null})).concat({floor:4,regular:[],boss:'dragon'});
}
function applyLayout(s,regular,boss=null){
 const f=floor(s);
 if(f.number===4){s.encounters=[];s.exitBoss='dragon';s.encounterCleared=[];return s;}
 const ids=[...new Set(regular.filter(isMob))].slice(0,2);
 if(!ids.length||f.number===3&&s.routeLength!=='short'&&ids.length<2)throw Error('This floor needs '+(f.number===3?'two':'at least one')+' regular monsters.');
 if(boss!=null&&(!isMob(boss)||ids.includes(boss)))throw Error('Boss must be a different monster.');
 s.encounters=ids.map((monster,i)=>({room:f.spawns[i],monster}));s.exitBoss=boss||null;s.encounterCleared=[];return s;
}
function replaceLayout(s,regular,boss=null){
 const previous=[...s.encounters,...(s.exitBoss?[{room:'gate',monster:s.exitBoss}]:[])],cleared=s.encounterCleared.slice();
 applyLayout(s,regular,boss);s.encounterCleared=cleared.filter(room=>{const old=previous.find(e=>e.room===room),next=encounterAt(s,room,true);return old&&next&&old.monster===next.monster;});return s;
}
function resolveTestBoss(regular,boss,rng=Math.random){return boss==='random'?randomPick(MOB_IDS.filter(id=>!regular.includes(id)),rng):boss||null;}
function enterFloor(s,n,layout=s.campaign[n-1]){
 if(!FLOORS[n-1])return false;
 s.floorNumber=n;s.room='entry';s.facing=0;s.visited=['entry'];s.discoveredDoors=[];s.unlocked=[];s.completed=[];s.finished=false;s.portal=false;s.keyRoom=null;
 applyLayout(s,layout.regular,layout.boss);travel(s,'entry',0);return true;
}
function newState(config,heroes,rng=Math.random){
 const routeLength=['short','normal','long'].includes(config.length)?config.length:'normal';
 const s={version:2,routeLength,config:{...config,planSeconds:0},heroes,keys:[],notes:[],hp:100,used:[],navigator:1,navigatorHero:heroes.find(h=>h.owner===1).id,campaign:generateCampaign(rng,routeLength)};
 enterFloor(s,1);return s;
}
function ensureLayout(s){
 const f=floor(s);if(!f)return s;
 if(f.retired[s.room]){
  const candidates=f.retired[s.room].filter(id=>f.byId[id]);
  s.room=candidates.find(id=>s.visited.includes(id))||candidates[0]||'entry';
 }
 s.visited=s.visited.filter(id=>f.byId[id]);if(!s.visited.includes(s.room))s.visited.push(s.room);
 s.portal=canPortal(s);return s;
}
function encounterAt(s,id,includeCleared=false){
 const item=id==='gate'&&s.exitBoss?{room:'gate',monster:s.exitBoss,boss:true}:s.encounters.find(e=>e.room===id);
 return !item||!includeCleared&&s.encounterCleared.includes(id)?null:{...item,boss:!!item.boss};
}
function clearEncounter(s,id){
 const item=encounterAt(s,id);if(!item)return false;s.encounterCleared.push(id);
 if(!item.boss&&s.floorNumber===3&&s.encounters.every(e=>s.encounterCleared.includes(e.room)))s.keyRoom=id;
 return true;
}
function resetEncounter(s,id){s.encounterCleared=s.encounterCleared.filter(r=>r!==id);}
function portalRoom(s){return s.floorNumber<4&&(!s.exitBoss||s.encounterCleared.includes('gate'));}
function walkingDistance(s,from,to){
 if(from===to)return 0;const seen=new Set([from]),queue=[[from,0]];
 while(queue.length){const [id,n]=queue.shift();for(const edge of floor(s).edges){if(edge[2]||!edge.includes(id))continue;const other=edge[0]===id?edge[1]:edge[0];if(seen.has(other))continue;if(other===to)return n+1;seen.add(other);queue.push([other,n+1]);}}
 return Infinity;
}
function territoryFor(s,id){
 if(id==='gate')return {monster:s.exitBoss||'portal',room:'gate',distance:0,level:4,boss:!!s.exitBoss};
 let nearest=null;for(const e of s.encounters){const distance=walkingDistance(s,id,e.room);if(!nearest||distance<nearest.distance)nearest={...e,distance};}
 return nearest?{...nearest,level:nearest.distance===0?3:nearest.distance===1?2:nearest.distance<=3?1:0,boss:false}:null;
}
function travel(s,room,facing=s.facing){
 const f=floor(s);if(!f.byId[room])return false;s.room=room;s.facing=(facing+4)%4;
 if(!s.visited.includes(room))s.visited.push(room);
 for(let d=0;d<4;d++){const to=f.adjacent(room,d),lock=to&&f.connection(room,to.id)[2];if(lock&&!s.discoveredDoors.includes(lock))s.discoveredDoors.push(lock);}
 s.portal=canPortal(s);return true;
}
function moveInfo(s,reverse=false){
 const f=floor(s),to=f.adjacent(s.room,(s.facing+(reverse?2:0))%4);if(!to)return {type:'wall'};
 const lock=f.connection(s.room,to.id)[2];return lock&&!s.unlocked.includes(lock)?{type:'locked',to,lock,canOpen:s.keys.includes(lock)}:{type:'move',to};
}
function unlock(s,color){if(floor(s).lock!==color||!s.keys.includes(color))return false;if(!s.unlocked.includes(color))s.unlocked.push(color);return true;}
function explorationCount(s){return floor(s).completionRooms.filter(r=>s.visited.includes(r.id)).length;}
function canPortal(s){return !!floor(s).lock&&explorationCount(s)===floor(s).completionRooms.length;}
function returnToDoor(s){const f=floor(s);if(!canPortal(s)||s.finished)return false;return travel(s,f.doorRoom,f.direction(f.doorRoom,'gate'));}
function canContinue(s){return s.floorNumber<4&&s.room==='gate'&&s.unlocked.includes(floor(s).lock)&&portalRoom(s)&&!s.finished;}
function completeMap(s){const f=floor(s);for(const r of f.completionRooms)if(!s.visited.includes(r.id))s.visited.push(r.id);if(f.lock&&!s.discoveredDoors.includes(f.lock))s.discoveredDoors.push(f.lock);s.portal=canPortal(s);}
function complete(s,id){if(!s.completed.includes(id))s.completed.push(id);}
function objectAt(s,id){
 const f=floor(s),r=f.byId[id];if(!r||encounterAt(s,id))return null;
 const keyRoom=s.floorNumber===1?'key':s.floorNumber===2?'mob1':s.keyRoom;
 const allowed=(s.floorNumber===1||s.floorNumber===2)&&s.encounterCleared.includes('mob1')||s.floorNumber===3&&s.encounters.every(e=>s.encounterCleared.includes(e.room));
 if(f.lock&&!s.keys.includes(f.lock)&&id===keyRoom&&allowed)return 'key';
 if(r.object==='exit'&&portalRoom(s))return 'exit';
 if(!s.completed.includes(id)&&['note','campfire','puzzle','risk'].includes(r.object)&&!(r.object==='campfire'&&s.config.campfires==='none'))return r.object;
 return null;
}
function visitObject(s,type){
 if(objectAt(s,s.room)!==type)return false;
 if(type==='key'){s.keys.push(floor(s).lock);return true;}
 if(type==='note')s.notes.push({floor:s.floorNumber,room:s.room});
 else if(type==='campfire')s.hp=Math.min(100,s.hp+({generous:100,standard:50,limited:25,none:0}[s.config.campfires]??50));
 else return false;
 complete(s,s.room);return true;
}
function nextNavigator(s){s.navigator=s.navigator%s.config.players+1;const hs=s.heroes.filter(h=>h.owner===s.navigator);s.navigatorHero=hs[0].id;return hs;}
function countFor(mode,players){return mode==='solo'?1:mode==='duo'?Math.min(2,players):mode==='trio'?Math.min(3,players):players;}
function canSelect(s,selected,owner,mode){if(selected.includes(owner)||selected.length>=countFor(mode,s.config.players))return false;if(['party','secret'].includes(mode))return true;const unselectedUnused=s.heroes.map(h=>h.owner).filter(o=>!selected.includes(o)&&!s.used.includes(o));return !s.used.includes(owner)||unselectedUnused.length===0;}
function record(s,owners,mode){if(['party','secret'].includes(mode))return;for(const o of owners){if(s.used.length===s.config.players)s.used=[];if(!s.used.includes(o))s.used.push(o);}if(s.used.length===s.config.players)s.used=[];}
function riskDamage(passed,total){return Math.max(0,Math.round(30*(1-passed/total)));}
function valid(s){return !!(s?.version===2&&(floor(s)?.byId[s.room]||floor(s)?.retired[s.room])&&Array.isArray(s.heroes)&&s.heroes.length&&s.config&&Array.isArray(s.campaign)&&s.campaign.length===4&&Array.isArray(s.visited)&&s.visited.every(id=>floor(s).byId[id]||floor(s).retired[id])&&s.facing>=0&&s.facing<4&&s.navigator>=1&&s.navigator<=s.config.players);}
return {FLOORS,ROUTES,floor,COLORS,MOB_IDS,directions,generateCampaign,applyLayout,replaceLayout,resolveTestBoss,ensureLayout,enterFloor,newState,encounterAt,clearEncounter,resetEncounter,portalRoom,walkingDistance,territoryFor,travel,moveInfo,unlock,explorationCount,canPortal,returnToDoor,canContinue,completeMap,complete,objectAt,visitObject,nextNavigator,countFor,canSelect,record,riskDamage,valid};
});
