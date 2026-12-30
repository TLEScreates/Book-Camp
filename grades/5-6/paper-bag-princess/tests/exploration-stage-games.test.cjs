const assert=require('node:assert/strict'),test=require('node:test'),G=require('../exploration-stage-games.js'),D=require('../exploration-activities-data.js'),E=require('../exploration-core.js'),C=require('../dungeon-core.js');
const rng=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
function trial(id,n,mode,seed=1){
 const def=D.byId[id],party=n<=3?Math.min(6,n*2):n,ids=C.CLASSES.map(c=>c.id),heroes=C.heroesFrom(ids.slice(0,party),n);
 const s=E.newState({players:n,party,difficulty:mode},heroes);E.enterFloor(s,def.floor);D.ensure(s,rng(seed));s.navigator=1;s.navigatorHero=heroes[0].id;
 const selected=Array.from({length:E.countFor(def.mode,n)},(_,i)=>heroes.find(h=>h.owner===i+1));
 return D.makeTrial(def,s,selected,rng(seed));
}
const act=(s,type,id,more={})=>G.action(s,{type,id,...more});
test('each prototype completes cleanly across player counts and difficulty',()=>{
 for(let n=2;n<=10;n++)for(const difficulty of ['easy','medium','hard'])for(const id of G.TYPES)for(let seed=1;seed<4;seed++){
  const s=G.create(trial(id,n,difficulty,seed),rng(seed));
  if(id==='vines'){for(const i of s.order){assert(act(s,'cut',i));G.tick(s,.6);}assert(s.vines.every(v=>v.cut));}
  if(id==='library'){for(const r of s.requests){assert(act(s,'page'));assert(act(s,'select',r.id));assert(act(s,'deliver',r.id));assert(act(s,'stamp',r.seal));G.tick(s,1);}}
  if(id==='ceiling'){assert.equal(s.latchAssist,n===2);for(const r of s.rounds){assert(act(s,'hold',r.beam));G.tick(s,.8);if(n===2)assert(act(s,'release',r.beam));assert(G.supportReady(s));assert(act(s,'dial',r.dial));assert(act(s,'pull',r.lever));G.tick(s,.5);}}
  if(id==='giant'){for(let col=0;col<s.total;col++)assert(act(s,'plan',null,{col,row:s.route[col].row}));assert(act(s,'go'));for(let i=0;i<=s.total;i++)G.tick(s,.9);}
  assert(s.done,id);const r=G.result(s);assert.equal(r.stars,5,id);assert.equal(r.damage,0,id);assert.equal(r.correct,r.total,id);assert.equal(r.lanes.length,s.heroes.length);
 }
});
test('zero effort, mistakes and timeouts reduce stars and cost real HP',()=>{
 const s=G.create(trial('vines',3,'hard'),rng(1));const wrong=s.vines.find(v=>v.id!==s.order[0]);assert(!act(s,'cut',wrong.id));assert.equal(s.errors,1);G.tick(s,s.duration+1);assert(s.done);assert.equal(G.result(s).damage,25);
 const l=G.create(trial('library',4,'medium'),rng(2));assert(act(l,'page'));assert(!act(l,'deliver',l.books.find(b=>b.id!==l.requests[0].id).id));for(const r of l.requests){if(l.phase==='page')act(l,'page');act(l,'deliver',r.id);act(l,'stamp',r.seal);}assert.equal(G.result(l).stars,4);assert.equal(G.result(l).damage,5);
});
test('trio physically depends on all three roles, duo latch expires',()=>{
 for(const n of [2,3,7]){const s=G.create(trial('ceiling',n,'medium'),rng(3)),q=s.rounds[0];assert(!act(s,'pull',q.lever));assert(act(s,'dial',q.dial));assert(!act(s,'pull',q.lever));assert(act(s,'hold',q.beam));assert(!act(s,'pull',q.lever));G.tick(s,.7);assert(G.supportReady(s));act(s,'release',q.beam);if(n===2){assert(G.supportReady(s));G.tick(s,9.2);assert(!G.supportReady(s));}else assert(!G.supportReady(s));assert(!act(s,'pull',q.lever));assert(act(s,'hold',q.beam));G.tick(s,.8);assert(act(s,'pull',q.lever));assert.equal(s.correct,1);}
});
test('party can only plan connected paths, and can undo, then walk',()=>{
 const s=G.create(trial('giant',10,'medium'),rng(3));assert(!act(s,'go'));assert(!act(s,'plan',null,{col:4,row:2}));assert(act(s,'plan',null,{col:0,row:0}));assert(!act(s,'plan',null,{col:1,row:2}));assert(act(s,'undo'));assert.equal(s.chosen.length,0);
 let prior=1;for(let col=0;col<s.total;col++){const wrong=[0,1,2].find(r=>Math.abs(r-prior)<=1&&r!==s.route[col].row);assert(act(s,'plan',null,{col,row:wrong}));prior=wrong;}
 act(s,'go');for(let i=0;i<=s.total;i++)G.tick(s,.9);assert(s.done);assert.equal(s.noise,5);assert.equal(G.result(s).stars,0);
});

test('actual canvas controller handles independent fingers and returns score',async()=>{
 const originalRandom=Math.random,oldPerformance=global.performance;let now=0,raf=null,callback=null,seed=7;
 const saved={};for(const k of ['Image','requestAnimationFrame','cancelAnimationFrame','document','addEventListener','removeEventListener','devicePixelRatio'])saved[k]=global[k];
 const ctx=new Proxy({measureText:t=>({width:t.length*14})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 class El{constructor(){this.listeners={};this.style={};this.width=1440;this.height=760;this.hidden=false;}getBoundingClientRect(){return {left:0,top:0,width:1440,height:760};}getContext(){return ctx;}setPointerCapture(){}addEventListener(k,f){this.listeners[k]=f;}removeEventListener(k){delete this.listeners[k];}}
 const nodes=new Map(),container=new El();container.querySelector=k=>{if(!nodes.has(k))nodes.set(k,new El());return nodes.get(k);};
 global.Image=class{constructor(){this.width=240;this.height=240;}set src(v){queueMicrotask(()=>this.onload());}decode(){return Promise.resolve();}};
 global.performance={now:()=>now};global.requestAnimationFrame=f=>(raf=f,1);global.cancelAnimationFrame=()=>{raf=null;};global.document={hidden:false};global.addEventListener=()=>{};global.removeEventListener=()=>{};global.devicePixelRatio=1;
 let session;
 try{
  const t=trial('ceiling',3,'medium',seed),model=G.create(t,rng(seed));Math.random=rng(seed);
  session=G.start(container,t,(r,skip)=>callback={r,skip});await new Promise(resolve=>setImmediate(resolve));assert(raf);
  const canvas=container.querySelector('canvas');const press=(type,id,x,y)=>canvas.listeners[type]({pointerId:id,clientX:x,clientY:y,preventDefault(){}});
  const step=(ms=100)=>{now+=ms;const f=raf;assert(f);f(now);};
  for(const q of model.rounds){
   const bx=q.beam==='left'?160:363,dp=({open:[720,373],lift:[605,550],lock:[835,550]})[q.dial],lx=({red:1035,blue:1180,yellow:1320})[q.lever];
   press('pointerdown',11,bx,450);
   press('pointerdown',22,...dp);press('pointerup',22,...dp);
   for(let i=0;i<5;i++)step();
   press('pointerdown',33,lx,425);press('pointermove',33,lx,525);step();press('pointerup',33,lx,525);
   press('pointerup',11,bx,450);step();
  }
  for(let i=0;i<12&&raf;i++)step();
  assert(callback);assert.equal(callback.r.stars,5);assert(!callback.skip);assert.equal(callback.r.correct,model.total);
 }finally{session?.destroy();Math.random=originalRandom;global.performance=oldPerformance;for(const [k,v] of Object.entries(saved)){if(v===undefined)delete global[k];else global[k]=v;}}
});
