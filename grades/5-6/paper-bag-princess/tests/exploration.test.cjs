const assert=require('node:assert/strict'),E=require('../exploration-core.js'),C=require('../dungeon-core.js');
const config={players:4,party:4,difficulty:'medium',campfires:'standard'};
const heroes=C.heroesFrom(['barbarian','rogue','knight','wizard'],4);
assert.deepEqual(E.FLOORS.map(f=>f.rooms.length),[14,27,27,10]);
assert.deepEqual(E.FLOORS.map(f=>f.edges.length),[13,27,26,9]);
for(const f of E.FLOORS){
 assert.equal(f.completionRooms.length,f.rooms.length-1);
 assert.equal(f.edges.filter(e=>e[2]).length,f.lock?1:0);
 assert(f.byId.entry);assert(f.byId.gate);assert(f.byId.camp);
 assert.equal(f.rooms.filter(r=>r.object==='note').length,f.number<4?3:0);
 for(const [a,b] of f.edges){assert.equal(f.adjacent(a,f.direction(a,b)).id,b);assert.equal(f.adjacent(b,f.direction(b,a)).id,a);}
 const seen=new Set(['entry']),queue=['entry'];while(queue.length){const id=queue.shift();for(const edge of f.edges.filter(e=>e.includes(id))){const next=edge.find(x=>x!==id);if(!seen.has(next)){seen.add(next);queue.push(next);}}}
 assert.equal(seen.size,f.rooms.length);
}
for(let i=0;i<500;i++){
 const plan=E.generateCampaign();assert.equal(plan.length,4);assert.equal(plan.slice(0,3).filter(f=>f.boss).length,2);assert.deepEqual(plan.map(f=>f.regular.length),[1,1,2,0]);
 for(const f of plan.slice(0,3)){assert(f.regular.every(m=>E.MOB_IDS.includes(m)));assert.equal(new Set(f.regular).size,f.regular.length);assert(!f.regular.includes(f.boss));assert(!f.boss||E.MOB_IDS.includes(f.boss));}assert.equal(plan[3].boss,'dragon');
}
const s=E.newState(config,heroes);
assert(E.valid(s));assert.equal(s.room,'entry');assert.equal(E.explorationCount(s),1);
s.hp=64;s.used=[1];E.nextNavigator(s);
for(let n=1;n<=3;n++){
 const f=E.floor(s);assert.equal(f.number,n);assert(!E.canPortal(s));assert.equal(s.room,'entry');assert.equal(s.hp,64);assert.equal(s.navigator,2);
 E.travel(s,f.doorRoom,f.direction(f.doorRoom,'gate'));assert.equal(E.moveInfo(s).type,'locked');assert(!E.unlock(s,f.lock));
 if(n===1){E.travel(s,'key');assert(!E.visitObject(s,'key'));E.travel(s,'mob1');E.clearEncounter(s,'mob1');E.travel(s,'key');}
 else if(n===2){E.travel(s,'mob1');assert(!E.visitObject(s,'key'));E.clearEncounter(s,'mob1');}
 else{E.travel(s,'mob2');E.clearEncounter(s,'mob2');assert(!E.visitObject(s,'key'));E.travel(s,'mob1');E.clearEncounter(s,'mob1');assert.equal(s.keyRoom,'mob1');}
 assert(E.visitObject(s,'key'));assert(!E.visitObject(s,'key'));assert(s.keys.includes(f.lock));assert(E.unlock(s,f.lock));
 E.travel(s,'letter1');assert(E.visitObject(s,'note'));assert(!E.visitObject(s,'note'));assert.equal(s.notes.length,n);
 E.completeMap(s);assert(E.canPortal(s));assert(!s.visited.includes('gate'));assert.equal(E.explorationCount(s),f.rooms.length-1);
 assert(E.returnToDoor(s));assert.equal(s.room,f.doorRoom);assert.equal(E.moveInfo(s).to.id,'gate');E.travel(s,'gate',f.approach('gate'));
 if(s.exitBoss){assert(!E.canContinue(s));assert(E.encounterAt(s,'gate').boss);assert(E.clearEncounter(s,'gate'));}assert(E.canContinue(s));assert(E.enterFloor(s,n+1));
}
assert.equal(s.floorNumber,4);assert.deepEqual(s.keys,['blue','green','purple']);assert.equal(s.hp,64);assert.equal(s.notes.length,3);assert.equal(s.exitBoss,'dragon');assert(!E.canPortal(s));
E.travel(s,'camp');assert(E.visitObject(s,'campfire'));assert.equal(s.hp,100);assert(!E.visitObject(s,'campfire'));E.travel(s,'gate');assert.equal(E.encounterAt(s,'gate').monster,'dragon');E.clearEncounter(s,'gate');assert(!E.canContinue(s));
const live=E.newState(config,heroes);E.enterFloor(live,3,{regular:['zombie','ghost'],boss:'sorcerer'});E.travel(live,'mob1');E.clearEncounter(live,'mob1');E.travel(live,'mob2');E.clearEncounter(live,'mob2');E.visitObject(live,'key');E.travel(live,'letter1');E.visitObject(live,'note');live.hp=31;E.completeMap(live);
const old=JSON.stringify({room:live.room,visited:live.visited,keys:live.keys,notes:live.notes,hp:live.hp,used:live.used});
E.replaceLayout(live,['spider','ghost'],'troll');assert.equal(E.encounterAt(live,'mob1').monster,'spider');assert(!E.encounterAt(live,'mob2'));assert.equal(E.territoryFor(live,'mob1').monster,'spider');assert.equal(E.territoryFor(live,'mob2').monster,'ghost');assert.equal(E.territoryFor(live,'gate').monster,'troll');
assert.equal(JSON.stringify({room:live.room,visited:live.visited,keys:live.keys,notes:live.notes,hp:live.hp,used:live.used}),old);
assert.throws(()=>E.applyLayout(live,['spider'],null));assert.throws(()=>E.applyLayout(live,['spider','ghost'],'spider'));
for(const n of [2,3,4,5,6,7,8,9,10])for(const party of C.partyBounds(n).choices){const st=E.newState({players:n,party,campfires:'none'},C.heroesFrom(C.CLASSES.slice(0,party).map(h=>h.id),n));assert(E.valid(st));for(let k=0;k<n;k++)E.nextNavigator(st);assert.equal(st.navigator,1);for(let k=1;k<=n;k++){assert(E.canSelect(st,[],k,'solo'));E.record(st,[k],'solo');if(k<n)assert(!E.canSelect(st,[],k,'solo'));}assert.deepEqual(st.used,[]);}
console.log('All four layouts, key gates, 500 campaign allocations, return portals, two-monster key, persistent party and live DM edits passed.');

for(const n of [1,3]){
 const st=E.newState(config,heroes),f=E.floor(n);E.enterFloor(st,n);
 const old=Object.keys(f.retired)[0],near=f.retired[old].find(id=>f.byId[id]);
 st.room=old;st.visited.push(old,near);st.hp=39;
 E.ensureLayout(st);assert.equal(st.room,near);assert(!st.visited.includes(old));assert.equal(st.hp,39);assert(E.valid(st));
 const counts=Object.fromEntries(['risk','puzzle','note','campfire','encounter','exit','key'].map(k=>[k,f.rooms.filter(r=>r.object===k).length]));
 assert.deepEqual(Object.values(counts),n===1?[1,1,3,1,1,1,1]:[2,2,3,1,2,1,0]);
}
console.log('Shortened layouts preserve all activities and migrate existing saves.');
