const assert=require('node:assert/strict'),test=require('node:test'),F=require('../exploration-forest-games.js'),D=require('../exploration-activities-data.js'),E=require('../exploration-core.js'),C=require('../dungeon-core.js');
const rng=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
function trial(id,n,difficulty,seed=1){const def=D.byId[id],party=n<=3?Math.min(6,n*2):n,heroes=C.heroesFrom(C.CLASSES.map(c=>c.id).slice(0,party),n),s=E.newState({players:n,party,difficulty},heroes);E.enterFloor(s,2);D.ensure(s,rng(seed));s.navigator=1;s.navigatorHero=heroes[0].id;return D.makeTrial(def,s,Array.from({length:E.countFor(def.mode,n)},(_,i)=>heroes.find(h=>h.owner===i+1)),rng(seed));}
const a=(s,type,id)=>F.action(s,{type,id});
function solve(s){
 for(const q of s.rounds){
  assert.equal(F.current(s),q);
  if(s.id==='mushrooms'){assert(a(s,'begin'));assert(!a(s,'choose',q.sequence[0]));F.tick(s,1.31+q.sequence.length*1.2);for(const k of q.sequence){assert(a(s,'choose',k));F.tick(s,s.phase==='settle'?1.56:.73);}}
  else if(s.id==='creatures'){assert(!a(s,'deliver',q.answer));assert(a(s,'open'));assert(!a(s,'deliver',q.answer));assert(a(s,'hold'));F.tick(s,.3);assert(a(s,'deliver',q.answer));F.tick(s,1.56);}
  else if(s.id==='post'){assert(!a(s,'deliver',q.answer));assert(a(s,'open'));assert(a(s,'deliver',q.answer));F.tick(s,1.56);}
  else if(s.id==='potion'){assert(a(s,'open'));for(const k of q.sequence){assert(!a(s,'pour'));assert(a(s,'send',k));assert(a(s,'pour'));F.tick(s,s.phase==='settle'?1.56:.73);}}
  else if(s.id==='pollen'){assert(!a(s,'collect',q.answer));assert(a(s,'wave'));assert(!a(s,'collect',q.answer));assert(a(s,'wave'));assert(a(s,'collect',q.answer));F.tick(s,1.56);}
  else {assert(a(s,s.id==='river'?'dock':'feed',q.answer));F.tick(s,1.56);}
 }
}
test('seven forest controllers solve for 2–10 students and three difficulty levels',()=>{
 for(let n=2;n<=10;n++)for(const diff of ['easy','medium','hard'])for(const id of F.TYPES)for(let seed=1;seed<=9;seed++){
  const s=F.create(trial(id,n,diff,seed),rng(seed));solve(s);const r=F.result(s);assert(s.done,id);assert.equal(r.correct,r.total,id);assert.equal(r.stars,5,id);assert.equal(r.damage,0,id);assert.equal(r.lanes.length,s.heroes.length);
 }
});
test('misses, timeouts, pause windows and cooperation cannot be bypassed',()=>{
 let s=F.create(trial('creatures',7,'medium'));const q=F.current(s);a(s,'open');a(s,'hold');F.tick(s,.3);a(s,'release');assert(!a(s,'deliver',q.answer));a(s,'hold');F.tick(s,.3);a(s,'deliver',q.answer);assert(!a(s,'deliver',q.answer));assert.equal(s.correct,1);
 s=F.create(trial('pollen',7,'medium'));a(s,'wave');a(s,'wave');F.tick(s,1.8);assert(!a(s,'collect',F.current(s).answer));F.tick(s,s.duration);assert(s.done);assert.equal(F.result(s).stars,0);
 s=F.create(trial('river',7,'hard'));assert(!a(s,'rock'));assert.equal(s.errors,1);assert(!a(s,'dock',F.current(s).answer));F.tick(s,1.31);assert(a(s,'dock',F.current(s).answer));assert.equal(s.correct,1);F.tick(s,1.56);assert.equal(s.round,1);
 s=F.create(trial('mushrooms',7,'medium'));const first=F.current(s);a(s,'begin');F.tick(s,1.31+first.sequence.length*1.2);assert(!a(s,'choose',first.options.find(x=>x!==first.sequence[0])));assert.equal(s.correct,0);F.tick(s,1.31);assert(a(s,'choose',first.sequence[0]));assert(!a(s,'choose',first.sequence[0]));assert.equal(s.correct,1);
});
module.exports={trial,rng};
