/* Self-contained exploration prototype; deliberately independent of combat saves. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ExploreCore=api;})(globalThis,()=>{
'use strict';
const rooms=[
 {id:'entry',x:0,z:2,name:'Castle entrance',ko:'성 입구'},
 {id:'hall',x:0,z:1,name:'Crossroads',ko:'갈림길'},
 {id:'archive',x:-1,z:1,name:'Lost library',ko:'잃어버린 도서관',object:'note'},
 {id:'gate',x:1,z:1,name:'Gate chamber',ko:'출구 방',object:'exit'},
 {id:'junction',x:0,z:0,name:'North passage',ko:'북쪽 통로'},
 {id:'hearth',x:-1,z:0,name:'Hearth room',ko:'모닥불 방',object:'campfire'},
 {id:'watch',x:1,z:0,name:'Watch chamber',ko:'망루 방',object:'encounter'},
 {id:'key',x:0,z:-1,name:'Key vault',ko:'열쇠 보관실',object:'key'},
 {id:'bridge',x:1,z:-1,name:'Broken bridge',ko:'부서진 다리',object:'risk'}
];
const edges=[['entry','hall'],['hall','archive'],['hall','gate','blue'],['hall','junction'],['junction','hearth'],['junction','watch'],['junction','key'],['key','bridge']];
const completionRooms=rooms.filter(r=>r.object!=='exit');
const nextFloor={name:'Floor 2',ko:'2층',color:'emerald',tint:[.60,1.58,.68]}; // Provisional transition palette, not a finished floor.
const byId=Object.fromEntries(rooms.map(r=>[r.id,r]));
const directions=[[0,-1],[1,0],[0,1],[-1,0]];
const connection=(a,b)=>edges.find(e=>e[0]===a&&e[1]===b||e[0]===b&&e[1]===a);
const direction=(a,b)=>directions.findIndex(([x,z])=>byId[b].x-byId[a].x===x&&byId[b].z-byId[a].z===z);
const adjacent=(id,d)=>{const r=byId[id],v=directions[(d+4)%4];return rooms.find(q=>q.x===r.x+v[0]&&q.z===r.z+v[1]&&connection(id,q.id))||null;};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function newState(config,heroes){return {version:1,config:{...config},heroes,room:'entry',facing:0,visited:['entry'],discoveredDoors:[],unlocked:[],completed:[],keys:[],notes:[],hp:100,used:[],navigator:1,navigatorHero:heroes.find(h=>h.owner===1).id,portal:false,finished:false,encounter:Math.random()<.5?'spider':'zombie'};}
function travel(s,room,facing=s.facing){if(!byId[room])return false;s.room=room;s.facing=(facing+4)%4;if(!s.visited.includes(room))s.visited.push(room);for(let d=0;d<4;d++){const to=adjacent(room,d),lock=to&&connection(room,to.id)[2];if(lock&&!s.discoveredDoors.includes(lock))s.discoveredDoors.push(lock);}s.portal=canPortal(s);return true;}
function moveInfo(s,reverse=false){const to=adjacent(s.room,(s.facing+(reverse?2:0))%4);if(!to)return {type:'wall'};const lock=connection(s.room,to.id)[2];return lock&&!s.unlocked.includes(lock)?{type:'locked',to,lock,canOpen:s.keys.includes(lock)}:{type:'move',to};}
function unlock(s,color){if(!s.keys.includes(color))return false;if(!s.unlocked.includes(color))s.unlocked.push(color);return true;}
function explorationCount(s){return completionRooms.filter(r=>s.visited.includes(r.id)).length;}
function canPortal(s){return explorationCount(s)===completionRooms.length;}
function returnToDoor(s){if(!canPortal(s)||s.finished)return false;return travel(s,'hall',direction('hall','gate'));}
function canContinue(s){return s.room==='gate'&&s.unlocked.includes('blue')&&!s.finished;}
function completeMap(s){for(const r of completionRooms)if(!s.visited.includes(r.id))s.visited.push(r.id);if(!s.discoveredDoors.includes('blue'))s.discoveredDoors.push('blue');s.portal=true;}
function complete(s,id){if(!s.completed.includes(id))s.completed.push(id);}
function visitObject(s,type){if(byId[s.room].object!==type||s.completed.includes(s.room))return false;switch(type){case 'key':if(!s.keys.includes('blue'))s.keys.push('blue');break;case 'note':if(!s.notes.includes('castle'))s.notes.push('castle');break;case 'campfire':if(s.config.campfires==='none')return false;s.hp=clamp(s.hp+(s.config.campfires==='generous'?50:30),0,100);break;default:return false;}complete(s,s.room);return true;}
function nextNavigator(s){s.navigator=s.navigator%s.config.players+1;const hs=s.heroes.filter(h=>h.owner===s.navigator);s.navigatorHero=hs[0].id;return hs;}
function countFor(mode,players){return mode==='solo'?1:mode==='duo'?Math.min(2,players):mode==='trio'?Math.min(3,players):players;}
function canSelect(s,selected,owner,mode){if(selected.includes(owner)||selected.length>=countFor(mode,s.config.players))return false;if(['party','secret'].includes(mode))return true;const unselectedUnused=s.heroes.map(h=>h.owner).filter(o=>!selected.includes(o)&&!s.used.includes(o));return !s.used.includes(owner)||unselectedUnused.length===0;}
function record(s,owners,mode){if(['party','secret'].includes(mode))return;for(const o of owners){if(s.used.length===s.config.players)s.used=[];if(!s.used.includes(o))s.used.push(o);}if(s.used.length===s.config.players)s.used=[];}
function riskDamage(passed,total){return Math.max(0,Math.round(30*(1-passed/total)));}
function valid(s){return !!(s?.version===1&&byId[s.room]&&Array.isArray(s.heroes)&&s.heroes.length&&s.config&&s.visited.every(id=>byId[id])&&s.facing>=0&&s.facing<4&&s.navigator>=1&&s.navigator<=s.config.players);}
return {rooms,completionRooms,nextFloor,edges,byId,directions,adjacent,connection,direction,newState,travel,moveInfo,unlock,explorationCount,canPortal,returnToDoor,canContinue,completeMap,complete,visitObject,nextNavigator,countFor,canSelect,record,riskDamage,valid};
});
