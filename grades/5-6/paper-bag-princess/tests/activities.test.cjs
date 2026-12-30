const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),D=require('../exploration-activities-data.js'),E=require('../exploration-core.js'),C=require('../dungeon-core.js');
assert.equal(D.catalogue.length,31);
for(const f of E.FLOORS){const groups=new Set(D.catalogue.filter(d=>d.floor===f.number).map(d=>d.room));assert.equal(groups.size,[2,3,4,4][f.number-1]);for(const id of groups){assert(['puzzle','risk'].includes(f.byId[id].object));assert.equal(D.catalogue.filter(d=>d.floor===f.number&&d.room===id).length,f.number===4?1:3);}}
assert.equal(E.floor(4).doorRoom,'camp');
assert.equal(E.floor(4).rooms.length,10);
const ids=C.CLASSES.map(c=>c.id);
function party(n){const s=E.newState({players:n,party:C.partyBounds(n).def,difficulty:'medium',campfires:'standard'},C.heroesFrom(ids.slice(0,C.partyBounds(n).def),n));D.ensure(s);D.demo(s);return s;}
let cases=0;
for(let n=2;n<=10;n++)for(const d of D.catalogue)for(let run=0;run<8;run++){
 const s=party(n);let chosen=[];const need=E.countFor(d.mode,n);for(const h of s.heroes)if(E.canSelect(s,chosen.map(x=>x.owner),h.owner,d.mode))chosen.push(h);assert.equal(chosen.length,need);
 const tr=D.makeTrial(d,s,chosen);assert.equal(tr.lanes.length,d.mode==='party'?1:need);assert(tr.lanes.every(l=>l.steps.length>0));
 for(const l of tr.lanes)for(const q of l.steps){
  assert(q.en&&q.ko);assert(q.items.length>0&&q.answers.length>0);assert.equal(new Set(q.items.map(x=>x.id)).size,q.items.length);
  for(const a of q.answers)for(const v of a)assert(q.mode==='sort'&&!q.one?q.targets.includes(v):q.items.some(x=>x.id===v),d.id+' '+v);
  if(q.mode==='sort'&&!q.one)for(const x of q.items)assert(q.mapping[x.id]?.every(t=>q.targets.includes(t)));
 }
 const total=l=>l.steps.reduce((a,q)=>a+(q.mode==='sort'&&!q.one?q.items.length:q.answers.length),0),perfect=tr.lanes.map(l=>({owner:l.hero.owner,correct:total(l),total:total(l),miss:0,elapsed:2}));
 assert.equal(D.result(tr,perfect,2,true).stars,5);
 assert.equal(D.result(tr,perfect.map(l=>({...l,correct:0})),2,false).damage,25);
 assert.equal(D.result(tr,perfect,999,true).stars,4);
 cases++;
}
// Rollover exactly once without duplicating a physical student in an activity.
const state=party(4);state.used=[1,2,3];assert(!E.canSelect(state,[],1,'trio'));assert(E.canSelect(state,[],4,'trio'));assert(E.canSelect(state,[4],2,'trio'));E.record(state,[4,2,1],'trio');assert.deepEqual(state.used,[2,1]);
D.walk(state);assert.equal(state.activityStats[state.navigator].walk,9); // demo navigator value 8 + 1
const h=party(4);h.activityHistory=[];h.floorNumber=1;h.room='mob1';D.event(h,'monster',{id:'ghost'});D.event(h,'monster',{id:'ghost'});h.floorNumber=2;D.event(h,'monster',{id:'ghost'});assert.equal(h.activityHistory.length,2);
const windy=D.makeTrial(D.byId.windy,h,[h.heroes[0]]);assert.equal(windy.lanes[0].steps[0].items.length,2);assert(windy.lanes[0].steps[0].equivalent);
const easy=party(4);const d=D.byId.bridge;const chosen=[easy.heroes.find(x=>x.id==='knight')];const tr=D.makeTrial(d,easy,chosen);assert.equal(tr.lanes[0].steps.length,3);
console.log(cases+' generated trial configurations, all floor placements, star damage, roster rollover, actual history, and easier class rules passed.');
// Exercise the real activity engine through simulated button/pointer events.
function engine(trial,solve=true,dragFirst=false){
 let now=100,queue=[],result=null,skipped=false;const listeners={};
 class Node{
  constructor(dataset={},lane=null){this.dataset=dataset;this.lane=lane;this.hidden=false;this.style={};this.classList={add(){},remove(){}};this.innerHTML='';this.disabled=false;}
  closest(s){if(s==='button')return this;if(s==='[data-lane]')return this.lane;if(s==='[data-target]')return this.dataset.target!==undefined?this:null;if(s==='[data-piece]')return this.dataset.piece!==undefined?this:null;return null;}
  hasAttribute(k){return Object.hasOwn(this.dataset,k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase()));}
  querySelector(){return new Node();}setPointerCapture(){}remove(){}
 }
 const all=new Node(),clock=new Node(),pause=new Node(),lanes=trial.lanes.map((_,i)=>new Node({lane:String(i)})),container=new Node();let target=null;
 container.querySelector=x=>x==='[data-lanes]'?all:x==='[data-clock]'?clock:x==='.activity-pause'?pause:lanes[Number(x.match(/"([0-9]+)"/)?.[1])]||null;
 container.addEventListener=(k,f)=>listeners[k]=f;container.removeEventListener=()=>{};
 const root={ExploreActivities:D,performance:{now:()=>now},requestAnimationFrame:f=>(queue.push(f),queue.length),cancelAnimationFrame(){},setTimeout:f=>f(),document:{elementFromPoint:()=>target,createElement:()=>new Node(),body:{append(){}}},console};
 vm.runInNewContext(fs.readFileSync(require.resolve('../exploration-activities.js'),'utf8'),root);
 const controller=root.PaperActivity.start(container,trial,(r,s)=>{result=r;skipped=s});
 const click=(data,i)=>listeners.click({target:new Node(data,lanes[i])});
 const advance=(ms)=>{now+=ms;const f=queue.shift();if(f)f(now);};
 if(!solve){controller.finish(false);return {result,skipped};}
 let touched=false;
 for(let i=0;i<trial.lanes.length;i++){
  if(trial.secret)click({readySecret:''},i);
  for(const q of trial.lanes[i].steps){
   if(q.preview)advance(10000);
   if(q.mode==='hold'){
    const piece=new Node({piece:q.items[0].id},lanes[i]);listeners.pointerdown({target:piece,pointerId:i+1,preventDefault(){},clientX:0,clientY:0});
    advance(q.seconds*1000+20);
   }else if(q.mode==='sort'||q.mode==='order'){
    const moves=q.mode==='order'?q.answers.map((a,k)=>[a[0],String(k)]):q.one?[[q.answers[0][0],q.targets[0]]]:q.items.map(it=>[it.id,q.mapping[it.id][0]]);
    for(const [id,t] of moves){
     if(dragFirst&&!touched){
      const node=new Node({piece:id},lanes[i]);target=new Node({target:t},lanes[i]);listeners.pointerdown({target:node,pointerId:123,clientX:0,clientY:0});listeners.pointermove({pointerId:123,clientX:50,clientY:50});listeners.pointerup({pointerId:123,clientX:50,clientY:50});touched=true;
     }else{click({piece:id},i);click({target:t},i);}
    }
   }else for(const a of q.answers)click({piece:a[0]},i);
  }
 }
 assert(result,'Engine must finish '+trial.id);
 return {result,skipped};
}
for(const d of D.catalogue){const s=party(4);const chosen=s.heroes.filter((h,i)=>i<E.countFor(d.mode,4));const tr=D.makeTrial(d,s,chosen);const r=engine(tr,true,true).result;assert.equal(r.correct,r.total,d.id);assert.equal(r.miss,0,d.id);assert.equal(r.stars,5,d.id);assert.equal(engine(tr,false).result.stars,0,d.id);}
console.log('Real activity engine: each of the 31 activities completed with simulated touch/drag/hold, plus zero-action endings.');
