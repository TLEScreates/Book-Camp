const assert=require('node:assert/strict'),test=require('node:test'),F=require('../exploration-cavern-games.js'),D=require('../exploration-activities-data.js'),E=require('../exploration-core.js'),C=require('../dungeon-core.js');
const rng=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
function trial(id,n,difficulty,seed=1){const def=D.byId[id],party=n<=3?Math.min(6,n*2):n,heroes=C.heroesFrom(C.CLASSES.map(c=>c.id).slice(0,party),n),s=E.newState({players:n,party,difficulty},heroes);E.enterFloor(s,3);D.ensure(s,rng(seed));s.navigator=1;s.navigatorHero=heroes[0].id;return D.makeTrial(def,s,Array.from({length:E.countFor(def.mode,n)},(_,i)=>heroes.find(h=>h.owner===i+1)),rng(seed));}
const a=(s,type,data={})=>F.action(s,{type,...data});
const tick=(s,n)=>F.tick(s,n);
function solve(s){
 for(const q of s.rounds){assert.equal(F.current(s),q,s.id);
 switch(s.id){
 case 'constellation':for(const index of q.seq)assert(a(s,'connect',{index}));break;
 case 'inscription':assert(!a(s,'offer',{id:q.answer}));for(let i=0;i<5;i++)assert(a(s,'rub',{amount:.2}));assert(a(s,'offer',{id:q.answer}));break;
 case 'echo':assert(a(s,'begin'));assert(!a(s,'echo',{index:q.seq[0]}));tick(s,1.51+q.seq.length*1.2);for(const index of q.seq){assert(a(s,'echo',{index}));if(s.phase==='step')tick(s,.66);}break;
 case 'workshop':for(const [id,n] of Object.entries(q.req))for(let j=0;j<n;j++){assert(a(s,'catch',{id}));assert(a(s,'work',{gesture:{wood:'slash',stone:'smash',gem:'carve',dirt:'shake'}[id],amount:1}));if(s.phase==='step')tick(s,.66);}break;
 case 'guardians':q.target.forEach((v,i)=>{while(s.towers[i]!==v)assert(a(s,'turn',{index:i}));});assert(a(s,'shield'));tick(s,.3);assert(a(s,'runeStart'));for(let index=0;index<4;index++)assert(a(s,'rune',{index}));tick(s,.72);assert.equal(s.phase,'settle');break;
 case 'oracle':assert(a(s,'begin'));assert(a(s,'offer',{id:q.answer}));break;
 case 'cavein':assert(a(s,'smash',{id:q.answer}));break;
 case 'lake':assert(a(s,'dock',q.to));break;
 case 'overload':assert(a(s,'color',{id:F.activeColor(s)}));assert(a(s,'shape',{id:F.activeShape(s)}));for(let i=0;i<5;i++)assert(a(s,'spin',{dir:q.dir,amount:.5}));tick(s,.65);assert.equal(s.phase,'settle');break;
 case 'stones':assert(a(s,'jump',{id:q.answer}));break;
 case 'gas':while(s.valve!==q.target)assert(a(s,'valve'));assert(a(s,'pump',{index:0}));assert(a(s,'pump',{index:1}));tick(s,.86);assert.equal(s.phase,'settle');break;
 case 'curse':assert(!a(s,'heal',{id:q.answer}));for(let index=0;index<q.count;index++)assert(a(s,'clear',{index}));assert(!a(s,'heal',{id:q.answer}));tick(s,.56);assert(a(s,'heal',{id:q.answer}));break;
 }
 assert.equal(s.phase,'settle',s.id);tick(s,1.51);
 }
}
test('all twelve cavern models solve for 2–10 students, 3 difficulties, 12 seeds',()=>{
 for(let n=2;n<=10;n++)for(const difficulty of ['easy','medium','hard'])for(const id of F.TYPES)for(let seed=1;seed<=12;seed++){const s=F.create(trial(id,n,difficulty,seed),rng(seed));if(id==='lake'){assert.equal(s.rounds.at(-1).to.x,4);for(const q of s.rounds){assert(q.to.x>=0&&q.to.x<5&&q.to.y>=0&&q.to.y<3);}}
 solve(s);assert(s.done,id);const r=F.result(s);assert.equal(r.correct,r.total,id);assert.equal(r.stars,5,id);assert.equal(r.damage,0);assert.equal(r.lanes.length,s.heroes.length);}
});
test('continuous mechanisms, privacy, wrong answers and timeouts',()=>{
 let s=F.create(trial('guardians',7,'medium'));F.current(s).target.forEach((v,i)=>{while(s.towers[i]!==v)a(s,'turn',{index:i});});a(s,'shield');tick(s,.3);a(s,'runeStart');a(s,'rune',{index:0});a(s,'rune',{index:1});a(s,'release',{which:'rune'});tick(s,.8);assert.equal(s.correct,0);
 s=F.create(trial('overload',7,'medium'));let q=F.current(s);a(s,'color',{id:F.activeColor(s)});a(s,'shape',{id:F.activeShape(s)});assert(!a(s,'spin',{dir:-q.dir}));tick(s,1);assert.equal(s.correct,0);tick(s,4.2);assert(!s.colorOK&&!s.shapeOK);assert.equal(s.epoch,1);
 s=F.create(trial('gas',7,'hard'));q=F.current(s);while(s.valve!==q.target)a(s,'valve');a(s,'pump',{index:0});tick(s,1);assert.equal(s.correct,0);a(s,'release',{which:'pump',index:0});tick(s,s.duration);assert(s.done);assert.equal(F.result(s).stars,0);
 s=F.create(trial('oracle',10,'hard'));assert(!a(s,'offer',{id:F.current(s).answer}));a(s,'begin');a(s,'offer',{id:F.current(s).options.find(k=>k!==F.current(s).answer)});assert.equal(s.scores[0].miss,1);assert.equal(s.fx,null);tick(s,1.51);assert.equal(s.phase,'handoff');
 s=F.create(trial('constellation',4,'medium'));q=F.current(s);assert(a(s,'connect',{index:q.seq[0]}));assert(!a(s,'connect',{index:(q.seq[1]+1)%6}));assert.equal(s.trace.length,0);assert.equal(s.errors,1);a(s,'connect',{index:q.seq[0]});a(s,'cross');assert.equal(s.errors,2);
 s=F.create(trial('workshop',4,'medium'));q=F.current(s);const k=Object.keys(q.req)[0];assert(a(s,'catch',{id:k}));assert(!a(s,'work',{gesture:'incorrect',amount:1}));assert.equal(s.correct,0);
 s=F.create(trial('cavein',7,'medium'));q=F.current(s);a(s,'smash',{id:q.options.find(k=>k!==q.answer)});assert.equal(s.errors,1);assert(!a(s,'smash',{id:q.answer}));tick(s,1.26);assert(a(s,'smash',{id:q.answer}));assert.equal(s.correct,1);
});
