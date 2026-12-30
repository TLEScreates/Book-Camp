const assert=require('node:assert/strict'),test=require('node:test'),G=require('../exploration-quest-games.js'),P=require('../exploration-stage-games.js'),D=require('../exploration-activities-data.js'),E=require('../exploration-core.js'),C=require('../dungeon-core.js');
const rng=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
function trial(id,n,mode,seed=1){const d=D.byId[id],party=n<=3?Math.min(6,n*2):n,heroes=C.heroesFrom(C.CLASSES.map(c=>c.id).slice(0,party),n),s=E.newState({players:n,party,difficulty:mode},heroes);E.enterFloor(s,d.floor);D.ensure(s,rng(seed));D.demo(s);s.navigator=1;s.navigatorHero=heroes[0].id;return D.makeTrial(d,s,Array.from({length:E.countFor(d.mode,n)},(_,i)=>heroes.find(h=>h.owner===i+1)),rng(seed));}
function solve(s){
 const act=(type,o={})=>G.act(s,{type,...o});
 for(let i=0;i<s.rounds.length;i++){const q=G.current(s),m=s.mechanic;
  if(s.phase==='handoff')assert(act('ready'));
  if(s.phase==='arrow-ready')assert(act('begin'));
  if(m==='dial'){for(let k=0;k<3;k++){const j=q.wheels[k].indexOf(q.answer[k]);for(let v=0;v<j;v++)assert(act('turn',{i:k,dir:1}));}assert(act('unlock'));G.tick(s,1.0);}
  else if(m==='dodge'){assert(act('aim',{lane:q.items.findIndex(x=>x.id===q.answer[0])}));G.tick(s,s.waveSeconds+.01);assert.equal(s.phase,'volley');G.tick(s,.66);assert.equal(s.phase,'arrow-impact');G.tick(s,1.76);}
  else if(m==='bridge'){assert(act('drop',{id:q.answer[0]}));G.tick(s,1.56);}
  else if(m==='balance'){assert(act('hold',{id:q.answer[0]}));G.tick(s,.9);}
  else if(m==='guardians'){assert(act('hold',{id:'support'}));G.tick(s,.8);if(s.heroes.length===2)act('release',{id:'support'});assert(act('setting',{key:'a',id:q.a}));assert(act('execute',{id:q.answer[0]}));}
  else if(m==='overload'){assert(act('setting',{key:'a',id:q.a}));assert(act('setting',{key:'b',id:q.b}));assert(act('execute',{id:q.answer[0]}));}
  else if(m==='assemble'){assert(act('supply',{id:q.answer[0]}));assert(act('fit'));}
  else if(m==='rubbing'){assert(act('rub',{amount:1}));assert(act('choose',{id:q.answer[0]}));}
  else if(m==='story'){for(let slot=q.answer.length-1;slot>=0;slot--)assert(act('place',{slot,id:q.answer[slot]}));assert(act('check'));}
  else{
   if(q.read)assert(act('read'));
   if(['music','echo'].includes(m))G.tick(s,q.preview.length*.85+1.1);
   if(['fan','plug','seal'].includes(m)){assert(act('hold',{id:'support'}));G.tick(s,.4);}
   if(m==='hammer')assert(act('choose',{id:q.answer[0]}));
   const sequence=['type','music','echo','trace','pour','seal','wind'].includes(m)||q.sequence;
   for(const id of sequence?q.answer:[q.answer[0]])assert(act('choose',{id}),s.id+' '+id);
  }
  if(m==='type')G.tick(s,1.36);
  G.tick(s,.1);
 }
 assert(s.done,s.id);
}
test('each of 31 activities has a dedicated controller; 27 new rules are solvable for 2–10 students and all difficulty settings',()=>{
 assert.equal(Object.keys(G.spec).length,27);assert.equal(D.catalogue.length,31);
 for(const d of D.catalogue)assert.notEqual(G.has(d.id),P.has(d.id));
 for(const id of Object.keys(G.spec))for(let n=2;n<=10;n++)for(const diff of ['easy','medium','hard'])for(let seed=1;seed<=3;seed++){
  const s=G.create(trial(id,n,diff,seed),rng(seed));solve(s);const r=G.result(s);assert.equal(r.correct,r.total,id+' '+n+' '+diff);assert.equal(r.stars,5,id+' '+n+' '+diff);assert.equal(r.damage,0);assert.equal(r.lanes.length,s.heroes.length);
 }
});
test('timed hazards end with zero stars and damage when ignored',()=>{
 for(const id of Object.keys(G.spec)){const s=G.create(trial(id,4,'medium'),rng(1));if(s.duration){if(s.phase==='arrow-ready')G.act(s,{type:'begin'});G.tick(s,s.duration+1);assert(s.done);assert.equal(G.result(s).damage,25,id);}}
});
test('companions are necessary; secret responses are hidden, story requires full board',()=>{
 for(const id of ['fan','plug','seal','guardians','overload','assemble','rubbing','guide','pour','pollen','gas','curse','inscription','creatures','potion','workshop']){
  if(!G.has(id))continue;const s=G.create(trial(id,3,'medium'),rng(1)),q=G.current(s);
  const action=s.mechanic==='guardians'||s.mechanic==='overload'?{type:'execute',id:q.answer[0]}:s.mechanic==='assemble'?{type:'fit'}:{type:'choose',id:q.answer[0]};
  assert(!G.act(s,action));assert.equal(s.correct,0,id);
 }
 const secret=G.create(trial('oracle',10,'hard'),rng(3));assert(!G.act(secret,{type:'choose',id:G.current(secret).answer[0]}));assert(G.act(secret,{type:'ready'}));G.act(secret,{type:'choose',id:'wrong'});assert.equal(secret.phase,'handoff');assert.equal(secret.feedback,null);
 const story=G.create(trial('memories',5,'medium'),rng(1));assert(!G.act(story,{type:'check'}));assert.equal(story.correct,0);
});
test('all five library request tiers have distinct books, no seal and exact score',()=>{for(let seed=1;seed<=300;seed++){const s=P.create(trial('library',4,'medium',seed),rng(seed));assert.equal(s.total,5);assert.equal(new Set(s.requests.map(r=>r.id)).size,5);for(const req of s.requests){assert(P.action(s,{type:'page'}));assert(P.action(s,{type:'deliver',id:req.id}));P.tick(s,1.36);}assert(s.done);assert.equal(P.result(s).stars,5);}});
module.exports={trial,solve,rng};

test('castle bridge rejects a wrong plank, waits for visible feedback and allows a retry',()=>{
 const s=G.create(trial('bridge',4,'medium'),rng(72)),q=G.current(s),right=q.answer[0],wrong=q.items.find(x=>x.id!==right).id;
 assert.equal(s.rounds.length,5);
 assert.equal(new Set(s.rounds.map(x=>x.en)).size,5);
 assert.equal(G.act(s,{type:'drop',id:wrong}),false);
 assert.equal(s.phase,'bridge-settle');assert.equal(s.errors,1);assert.equal(s.correct,0);
 assert.equal(G.act(s,{type:'drop',id:right}),false);
 G.tick(s,1.54);assert.equal(s.phase,'bridge-settle');G.tick(s,.02);assert.equal(s.phase,'play');assert.equal(s.round,0);
 assert(G.act(s,{type:'drop',id:right}));assert.equal(s.correct,1);assert.equal(s.round,0);
 G.tick(s,1.56);assert.equal(s.round,1);assert.deepEqual(s.steps,[right]);
});
test('five arrow waves have distinct choices, a genuine scramble and no free points from inactivity',()=>{
 for(const diff of ['easy','medium','hard'])for(let seed=1;seed<=100;seed++){
  const s=G.create(trial('arrows',4,diff,seed),rng(seed));
  assert.equal(s.rounds.length,5);assert.equal(new Set(s.rounds.map(q=>q.answer[0])).size,5);
  for(const q of s.rounds){assert.equal(q.items.length,5);assert.equal(new Set(q.items.map(i=>i.id)).size,5);assert.notEqual(q.items[2].id,q.answer[0]);assert.notEqual(q.scrambled,q.answer[0]);assert.equal([...q.scrambled].sort().join(''),[...q.answer[0]].sort().join(''));}
  G.tick(s,100);assert.equal(s.elapsed,0);assert(G.act(s,{type:'begin'}));
  for(let i=0;i<5;i++){
   G.tick(s,s.waveSeconds+.001);assert.equal(s.phase,'volley');
   assert(!G.act(s,{type:'aim',lane:G.current(s).items.findIndex(it=>it.id===G.current(s).answer[0])}));
   G.tick(s,.651);assert.equal(s.steps.at(-1),'hit');assert.equal(s.correct,0);assert.equal(s.phase,'arrow-impact');
   G.tick(s,1.751);
  }
  assert(s.done);assert.equal(G.result(s).stars,0);assert.equal(G.result(s).damage,25);
 }
});
test('password privately records an answer without leaking correctness',()=>{
 const s=G.create(trial('password',4,'medium'),rng(5));assert(G.act(s,{type:'ready'}));
 G.act(s,{type:'unlock'});assert.equal(s.phase,'secret-recorded');assert.equal(s.feedback,null);
 assert(!G.act(s,{type:'turn',i:0,dir:1}));G.tick(s,.94);assert.equal(s.round,0);G.tick(s,.02);assert.equal(s.phase,'handoff');assert.equal(s.round,1);
});
