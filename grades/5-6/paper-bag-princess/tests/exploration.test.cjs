const assert=require('node:assert/strict'),E=require('../exploration-core.js'),C=require('../dungeon-core.js');
for(let n=2;n<=10;n++)for(const party of C.partyBounds(n).choices){
 const h=C.heroesFrom(C.CLASSES.slice(0,party).map(h=>h.id),n),cfg={players:n,party,difficulty:'medium',campfires:'standard'},s=E.newState(cfg,h);E.applyLayout(s,['spider'],null);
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

// Campaign allocation: two mini-boss floors, one portal-only, no dragon and
// no repetition between the boss and the regular monsters on its floor.
for(let i=0;i<400;i++){const plan=E.generateCampaign();assert.equal(plan.length,3);assert.equal(plan.filter(f=>f.boss).length,2);for(const floor of plan){assert([1,2].includes(floor.regular.length));assert.equal(new Set(floor.regular).size,floor.regular.length);assert(floor.regular.every(m=>E.MOB_IDS.includes(m)));if(floor.boss){assert(E.MOB_IDS.includes(floor.boss));assert(!floor.regular.includes(floor.boss));}}}
const state=E.newState({players:4,party:4,campfires:'standard'},C.heroesFrom(['barbarian','rogue','knight','wizard'],4));E.applyLayout(state,['zombie','ghost'],'sorcerer');
assert.equal(E.walkingDistance('watch','bridge'),3);assert.equal(E.walkingDistance('watch','gate'),Infinity);
assert.equal(E.territoryFor(state,'watch').level,3);assert.equal(E.territoryFor(state,'junction').level,2);assert.equal(E.territoryFor(state,'key').level,1);
assert.equal(E.territoryFor(state,'hearth').monster,'zombie');assert.equal(E.territoryFor(state,'hall').monster,'ghost');assert.equal(E.territoryFor(state,'archive').level,3);
assert.equal(E.territoryFor(state,'gate').monster,'sorcerer');assert(E.territoryFor(state,'gate').boss);
E.travel(state,'archive');assert(!E.visitObject(state,'note'));assert(E.clearEncounter(state,'archive'));assert(E.visitObject(state,'note'));assert(!E.encounterAt(state,'archive'));assert.equal(E.territoryFor(state,'archive').monster,'ghost');
E.completeMap(state);assert(E.canPortal(state));assert(!state.visited.includes('gate'));state.keys.push('blue');E.unlock(state,'blue');E.travel(state,'gate',1);assert(!E.canContinue(state));assert(E.encounterAt(state,'gate').boss);assert(E.clearEncounter(state,'gate'));assert(E.canContinue(state));assert.equal(E.territoryFor(state,'gate').monster,'sorcerer');assert(!E.clearEncounter(state,'gate'));assert.equal(E.explorationCount(state),8);
const snapshot=JSON.parse(JSON.stringify(state));E.ensureLayout(snapshot);assert.deepEqual(snapshot.encounters,state.encounters);assert.deepEqual(snapshot.campaign,state.campaign);assert(E.canContinue(snapshot));
const legacy={...state,encounter:'troll',completed:['watch']};delete legacy.encounters;delete legacy.exitBoss;delete legacy.encounterCleared;E.ensureLayout(legacy);assert.equal(legacy.encounters[0].monster,'troll');assert(!E.encounterAt(legacy,'watch'));assert(E.portalRoom(legacy));
console.log('Random campaign allocations, fixed spawns, topology-based territories, separate envelope and mob completion, boss gate and old-save migration passed.');
// Changing a testing layout must not reset the floor or previously collected items.
const live=E.newState({players:4,party:4,campfires:'standard'},C.heroesFrom(['barbarian','rogue','knight','wizard'],4));
E.applyLayout(live,['zombie','ghost'],'sorcerer');E.travel(live,'key',0);assert(E.visitObject(live,'key'));E.unlock(live,'blue');
E.travel(live,'archive',3);E.clearEncounter(live,'archive');E.visitObject(live,'note');E.travel(live,'watch');E.clearEncounter(live,'watch');E.travel(live,'gate',1);E.clearEncounter(live,'gate');
E.completeMap(live);live.hp=39;live.used=[1,3];E.nextNavigator(live);
const stable=JSON.stringify(Object.fromEntries(Object.entries(live).filter(([k])=>!['encounters','exitBoss','encounterCleared'].includes(k))));
E.replaceLayout(live,['spider','ghost'],'troll');
assert.equal(E.territoryFor(live,'watch').monster,'spider');assert.equal(E.territoryFor(live,'hall').monster,'ghost');
assert.equal(E.encounterAt(live,'watch').monster,'spider');assert.equal(E.encounterAt(live,'archive'),null);assert.equal(E.encounterAt(live,'gate').monster,'troll');assert(!E.canContinue(live));
assert.equal(JSON.stringify(Object.fromEntries(Object.entries(live).filter(([k])=>!['encounters','exitBoss','encounterCleared'].includes(k)))),stable);
E.replaceLayout(live,['spider'],null);assert(!E.encounterAt(live,'archive',true));assert(E.canContinue(live));assert(live.completed.includes('archive'));assert(E.canPortal(live));
for(let i=0;i<100;i++){const b=E.resolveTestBoss(['spider','ghost'],'random');assert(E.MOB_IDS.includes(b));assert(!['spider','ghost'].includes(b));}assert.equal(E.resolveTestBoss(['spider'],'troll'),'troll');assert.equal(E.resolveTestBoss(['spider'],''),null);
console.log('Live layout changes preserve fog, loot, HP, doors, navigator and unaffected encounters. Random boss never duplicates.');
