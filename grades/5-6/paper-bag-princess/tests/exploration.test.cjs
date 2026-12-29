const assert=require('node:assert/strict'),E=require('../exploration-core.js'),C=require('../dungeon-core.js');
for(let n=2;n<=10;n++)for(const party of C.partyBounds(n).choices){
 const h=C.heroesFrom(C.CLASSES.slice(0,party).map(h=>h.id),n),cfg={players:n,party,difficulty:'medium',campfires:'standard'},s=E.newState(cfg,h);
 assert(E.valid(s));assert.equal(E.canPortal(s),false);
 assert.equal(E.moveInfo(s).to.id,'hall');assert.equal(E.moveInfo(s,true).type,'wall');
 E.travel(s,'hall',1);assert.equal(E.moveInfo(s).type,'locked');assert(!E.unlock(s,'blue'));
 E.travel(s,'key',0);assert(E.visitObject(s,'key'));assert(!E.visitObject(s,'key'));assert(E.unlock(s,'blue'));
 E.travel(s,'hall',1);assert.equal(E.moveInfo(s).type,'move');
 // The eight rooms before the locked door are the only completion requirement.
 assert(!E.canPortal(s));assert(!E.canContinue(s));for(const r of E.completionRooms)E.travel(s,r.id,0);assert(E.canPortal(s));assert.equal(E.explorationCount(s),8);assert(!s.visited.includes('gate'));assert(E.returnToDoor(s));assert.equal(s.room,'hall');assert.equal(s.facing,1);assert(E.canPortal(s));
 E.travel(s,'gate',1);assert(E.canContinue(s));assert.equal(E.explorationCount(s),8);assert.equal(s.visited.length,9);
 E.travel(s,'entry');assert(!E.canContinue(s));assert(E.canPortal(s));
 const fresh=E.newState(cfg,h);E.travel(fresh,'gate',1);assert(!E.canContinue(fresh));assert(!E.canPortal(fresh));assert.equal(E.explorationCount(fresh),1);E.completeMap(fresh);assert(E.canPortal(fresh));assert(E.returnToDoor(fresh));assert(!E.canContinue(fresh));
 E.travel(s,'hearth');s.hp=40;assert(E.visitObject(s,'campfire'));assert.equal(s.hp,70);assert(!E.visitObject(s,'campfire'));assert.equal(s.hp,70);
 E.travel(s,'archive');assert(E.visitObject(s,'note'));assert.equal(s.notes.length,1);assert(!E.visitObject(s,'note'));
 const first=s.navigator;for(let k=0;k<n;k++)E.nextNavigator(s);assert.equal(s.navigator,first);assert(s.heroes.some(h=>h.owner===s.navigator&&h.id===s.navigatorHero));
 for(let k=1;k<=n;k++){assert(E.canSelect(s,[],k,'solo'));E.record(s,[k],'solo');if(k<n)assert(!E.canSelect(s,[],k,'solo'));}assert.deepEqual(s.used,[]);
 // Carry remaining players across the cycle for a group challenge.
 s.used=Array.from({length:n-1},(_,i)=>i+1);assert(!E.canSelect(s,[],1,'duo'));assert(E.canSelect(s,[],n,'duo'));assert(E.canSelect(s,[n],1,'duo'));E.record(s,[n,1],'duo');assert.deepEqual(s.used,[1]);
 const before=s.used.slice();E.record(s,[1,2],'party');E.record(s,[1,2],'secret');assert.deepEqual(s.used,before);
 s.config.campfires='none';s.completed=[];E.travel(s,'hearth');assert(!E.visitObject(s,'campfire'));
 assert.equal(E.riskDamage(0,5),30);assert.equal(E.riskDamage(4,5),6);assert.equal(E.riskDamage(5,5),0);
}
for(const edge of E.edges){const [a,b]=edge;assert.equal(E.adjacent(a,E.direction(a,b)).id,b);assert.equal(E.adjacent(b,E.direction(b,a)).id,a);}
assert.equal(E.connection('archive','hearth'),undefined);
console.log('Exploration graph, blocked doors, persistent objects, one-use campfires, portal, player ownership, rotation and hazard damage passed for all party sizes.');
