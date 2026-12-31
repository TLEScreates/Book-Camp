const test=require('node:test'),assert=require('node:assert/strict'),E=require('../exploration-core'),D=require('../exploration-activities-data'),C=require('../dungeon-core'),L=require('../campaign-link');
const heroes=C.heroesFrom(['barbarian','wizard','knight','cleric','paladin','rogue','druid','bard'],8);
test('three lengths keep four coherent floors, every activity assigned, distinct monsters and collectable keys/clues',()=>{
 const counts=[];
 for(const length of ['short','normal','long']){
  let rooms=0,activities=0;
  for(let k=0;k<50;k++){
   const s=E.newState({players:8,party:8,length,campfires:'standard'},heroes);D.ensure(s);let totalRooms=0,totalActivities=0;
   const monsters=s.campaign.flatMap(f=>[...f.regular,...(f.boss?[f.boss]:[])]);
   assert.equal(monsters.length,new Set(monsters).size);assert.equal(monsters.length,{short:5,normal:7,long:8}[length]);
   for(let n=1;n<=4;n++){
    E.enterFloor(s,n);const f=E.floor(s);totalRooms+=f.completionRooms.length;totalActivities+=f.rooms.filter(r=>['puzzle','risk'].includes(r.object)).length;
    const queue=['entry'],seen=new Set(queue);while(queue.length){const r=queue.shift();for(let d=0;d<4;d++){const q=f.adjacent(r,d);if(q&&!seen.has(q.id)){seen.add(q.id);queue.push(q.id);}}}
    assert.equal(seen.size,f.rooms.length);
    for(const r of f.rooms.filter(r=>['puzzle','risk'].includes(r.object)))assert(D.get(s,r.id),r.id);
    if(n===4){assert.equal(f.rooms.filter(r=>r.object==='risk').length,4);continue;}
    const clues=f.rooms.filter(r=>r.object==='note').flatMap(r=>L.noteClues(s,E,r.id));
    if(s.exitBoss){assert.equal(clues.length,3);assert.equal(new Set(clues.map(c=>c[0])).size,3);}
    for(const e of s.encounters)E.clearEncounter(s,e.room);
    const key=n===1?'key':n===2?'mob1':s.keyRoom;assert(key);assert.equal(E.objectAt(s,key),'key');
    E.travel(s,key);E.visitObject(s,'key');assert(E.unlock(s,f.lock));E.completeMap(s);assert(E.canPortal(s));assert(E.returnToDoor(s));
   }
   rooms=totalRooms;activities=totalActivities;
  }
  counts.push([rooms,activities]);
 }
 assert(counts[0][0]<counts[1][0]&&counts[1][0]<counts[2][0]);assert(counts[0][1]<counts[1][1]&&counts[1][1]<counts[2][1]);
});
test('monster HP is independent of campaign length, boss HP higher and clues apply 20%',()=>{
 let previous;
 for(const length of ['short','normal','long']){
  const s=E.newState({players:8,party:8,difficulty:'medium',length},heroes);L.ensure(s);const p=L.pending(s,'combat',{monster:'golem',boss:true});
  const m=L.match(s,C);assert.equal(m.config.planSeconds,0);if(previous)assert.equal(previous,m.enemyMax);previous=m.enemyMax;
  assert(m.enemyMax>C.hpFor(C.byMonster.golem,heroes,'medium'));p.weakness=true;assert.equal(L.match(s,C).enemyMax,Math.ceil(m.enemyMax*.8));
 }
});
test('early lethal still gives every hero their first turn',()=>{
 const m=C.start({players:8,party:8,difficulty:'medium'},heroes.map(h=>h.id),'golem',()=>.25);m.enemyHP=1;
 const first=C.allSlots(m)[0];C.place(m,'barbarian',first.id);C.autofill(m);C.begin(m);
 let rounds=0;
 while(m.phase==='ready'&&rounds++<12){
  const scores=Object.fromEntries(C.current(m).filter(s=>s.hero).map(s=>[s.hero.id,1]));C.resolve(m,scores);
  if(m.last.final==='win'){assert.equal(m.acted.length,8);return;}
  C.advance(m);
 }
 assert.fail('No victory after all heroes took a turn');
});
