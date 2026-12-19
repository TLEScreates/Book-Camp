const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const folder=path.join(__dirname,'../grades/3-4/petes-a-pizza');
const core=require(path.join(folder,'pizza-core.js'));
for(const mode of ['normal','hard']) for(let n=0;n<150;n++){
 const g=core.createGame(mode),start=mode==='normal'?2:5;
 assert.equal(g.rounds,11-start);
 let last=[];
 for(let i=0;i<g.rounds;i++){
  const r=core.makeRound(g,i);
  assert.equal(r.count,start+i); assert.equal(r.ids.length,r.count);
  assert.equal(r.missing.length,mode==='normal'?1:r.count<8?2:3);
  assert.equal(new Set(r.missing).size,r.missing.length);
  assert.ok(r.missing.every(id=>r.ids.includes(id)));
  assert.ok(last.every(id=>r.ids.includes(id)));
  assert.deepEqual([...r.options].sort(),[...r.ids].sort());
  assert.ok(r.ids.every(id=>r.pieces.filter(p=>p.id===id).length>=3));
  assert.ok(r.pieces.every(p=>Math.hypot(p.x-50,p.y-50)+p.size/2<41));
  assert.ok(r.pieces.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
  assert.equal(new Set(r.pieces.map(p=>p.x+','+p.y)).size,r.pieces.length);
  last=r.ids;
 }
}
const assets=path.join(__dirname,'../assets/pizza');
for(const id of ['cheese-pizza',...core.ingredients.map(t=>t.id)])assert.ok(fs.statSync(path.join(assets,id+'.webp')).size>500);
async function ui(mode,seconds){
 let clock=0,interval=null;
 const click={};
 const makeElement=()=>({style:{},textContent:'',hidden:false,addEventListener(name,fn){this[name]=fn;}});
 const play=makeElement(),restart=makeElement(),value=makeElement(),fill=makeElement(),pause=makeElement(),caption=makeElement(),badge={classList:{add(c){this[c]=true;}}};
 play.querySelectorAll=()=>[];
 const doc={body:{dataset:{}},getElementById:id=>({'pizza-play':play,'pizza-restart':restart,'timer-value':value,'timer-fill':fill,'pause-timer':pause,'timer-caption':caption,'answer-timer':badge})[id],addEventListener(){}};
 class MockImage{set src(x){this.onload();}}
 const ctx={PizzaCore:core,document:doc,window:{addEventListener(){}},Image:MockImage,Date:{now:()=>clock},setInterval:fn=>{interval=fn;return 1;},clearInterval:()=>{interval=null;},confirm:()=>true};
 vm.runInNewContext(fs.readFileSync(path.join(folder,'remember-the-toppings.js'),'utf8'),ctx);
 const phase=()=>doc.body.dataset.pizzaPhase;
 const fire=(action,id)=>play.click({target:{closest:()=>({dataset:{action,id},disabled:false})}});
 const sprites=()=>[...play.innerHTML.matchAll(/data-topping="([^"]+)"[^>]*style="([^"]+)"/g)].map(x=>[x[1],x[2]].join(':'));
 const kinds=s=>new Set(s.map(a=>a.split(':')[0]));
 const tick=ms=>{clock+=ms;if(interval)interval();};
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(phase(),'intro');assert.equal((play.innerHTML.match(/class="ingredient-card"/g)||[]).length,10);
 fire(mode);assert.equal(phase(),'setup');
 for(const option of [20,30,40])assert.ok(play.innerHTML.includes('data-id="'+option+'"'));
 fire('time',String(seconds));fire('start');
 for(let i=0;i<(mode==='normal'?9:6);i++){
  const count=(mode==='normal'?2:5)+i,missing=mode==='normal'?1:count<8?2:3;
  assert.equal(phase(),'memory');const before=sprites();assert.equal(kinds(before).size,count);
  if(i===0){tick(3500);fire('pause');tick(20000);assert.equal(phase(),'memory');fire('pause');tick(6499);assert.equal(phase(),'memory');tick(1);}
  else if(i===1)fire('hide');
  else{tick(9999);assert.equal(phase(),'memory');tick(1);}
  assert.equal(phase(),'question');
  assert.equal(Number(value.textContent),seconds);
  assert.ok(!/[\uac00-\ud7a3]/.test(play.innerHTML),'No Korean on the answering screen');
  const choices=play.innerHTML.slice(play.innerHTML.indexOf('class="answer-options"'),play.innerHTML.indexOf('class="toolbar"'));
  assert.ok(!choices.includes('<img'),'No picture hints in the options');
  const after=sprites(),gone=[...kinds(before)].filter(id=>!kinds(after).has(id));
  assert.equal(gone.length,missing);
  assert.deepEqual(after,before.filter(s=>!gone.includes(s.split(':')[0])));
  assert.equal((play.innerHTML.match(/data-action="choose"/g)||[]).length,count);
  fire('choose',gone[0]);assert.equal(phase(),'question');
  if(i===0){
   tick(3000);fire('pause');tick(60000);
   assert.equal(phase(),'question');assert.equal(Number(value.textContent),seconds-3);
   fire('pause');tick((seconds-3)*1000-1);assert.equal(phase(),'question');
   assert.equal(Number(value.textContent),1);tick(1);
   assert.equal(Number(value.textContent),0);assert.equal(caption.textContent,'Time’s up!');
   assert.equal(interval,null);assert.equal(phase(),'question','Teacher still controls reveal');
  }else{tick(1000);assert.equal(Number(value.textContent),seconds-1);}
  fire('reveal');assert.equal(interval,null);
  assert.equal(phase(),'revealed');assert.deepEqual(sprites(),before);
  assert.equal((play.innerHTML.match(/class="pizza-choice correct"/g)||[]).length,missing);
  fire('next');
 }
 assert.equal(phase(),'done');fire('intro');assert.equal(phase(),'intro');fire(mode);assert.equal(phase(),'setup');fire('start');assert.equal(phase(),'memory');restart.click();assert.equal(phase(),'intro');assert.equal(interval,null);
}
(async()=>{for(const seconds of [20,30,40]){await ui('normal',seconds);await ui('hard',seconds);}console.log('PASS: 150 runs per mode, asset paths, nine normal/six hard rounds, memory and answer countdowns (20/30/40), pause, expiry, manual reveal, no answer hints, identical positions, restart.');})().catch(err=>{console.error(err);process.exit(1);});
