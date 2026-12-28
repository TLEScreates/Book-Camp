const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),dir=path.join(root,'grades/3-4/sneezy-the-snowman');
const C=require(path.join(dir,'snow-core')),Q=require(path.join(dir,'snow-questions'));
let seed=142;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
assert.equal(Q.length,120);assert.equal(new Set(Q.map(q=>q.en)).size,120);
assert.deepEqual(Q.reduce((a,q)=>(a[q.difficulty]=(a[q.difficulty]||0)+1,a),{}),{easy:30,medium:60,hard:30});
assert.equal(new Set(Q.map(q=>q.topic)).size,6);
for(const q of Q){assert.equal(q.options.length,4);assert.equal(q.options.filter(o=>o.correct).length,1);assert.equal(new Set(q.options.map(o=>o.en)).size,4);assert.ok(q.translation?q.options.every(o=>!o.ko):q.options.every(o=>o.ko));assert.ok(q.ko);}
let locs=new Set(),positions=new Set(),last=null;
for(let i=0;i<600;i++){let r=C.createRound(i+1,rng,last);assert.notEqual(r.loc.id,last);last=r.loc.id;locs.add(last);positions.add(r.snowmen.map(s=>s.id).join(''));assert.deepEqual(r.snowmen.map(s=>s.id).sort(),[0,1,2,3,4,5]);assert.equal(r.terrain.length,C.W);
 for(const s of r.snowmen){assert.equal(s.hp,5);assert.equal(s.y,r.terrain[s.x]);assert.equal(r.terrain[s.x-25],s.y);assert.equal(r.terrain[s.x+25],s.y);assert.ok(s.x>=40&&s.x<C.W-40);}
}
assert.equal(locs.size,5);assert.ok(positions.size>100);
let m=C.createMatch(Q,rng);const ids=new Set();for(let i=0;i<120;i++){let q=C.nextQuestion(m,rng);ids.add(q.id);assert.equal(q.options.filter(o=>o.correct).length,1);}assert.equal(ids.size,120);assert.ok(C.nextQuestion(m,rng));assert.equal(m.questionIndex,121);
assert.deepEqual(C.qualify(m,[5,1,5,2],rng).sort(),[1,2,5]);assert.equal(C.qualify(m,[],rng).length,0);
function flat(){const r=C.createRound(1,rng);r.terrain.fill(320);r.snowmen=[0,1,2,3,4,5].map((id)=>({id,x:80+id*150,y:320,hp:5,shield:false,powers:[]}));return r;}
function launch(r,owner,vec){assert.ok(C.fire(r,owner,vec));const all=[];for(let i=0;i<1500;i++){let a=C.step(r,1/120);all.push(...a.events);if(a.done)return all;}throw Error('shot never settled');}
function aim(r,from,to,t=1){const a=r.snowmen[from],b=r.snowmen[to],p=C.muzzle(a);return {vx:(b.x-p.x)/t,vy:((b.y-27)-p.y-.5*C.GRAVITY*t*t)/t};}
let r=flat(),ev=launch(r,0,aim(r,0,1));assert.equal(r.snowmen[1].hp,4);assert.ok(ev.some(e=>e.type==='hit'&&e.team===1));
r=flat();r.snowmen[1].shield=true;ev=launch(r,0,aim(r,0,1));assert.equal(r.snowmen[1].hp,5);assert.equal(r.snowmen[1].shield,false);assert.ok(ev.some(e=>e.type==='blocked'));
r=flat();r.snowmen[0].powers=['triple'];const shot=C.fire(r,0,aim(r,0,1));assert.equal(shot.balls.length,3);assert.equal(r.snowmen[0].powers.length,0);
r=flat();r.snowmen[0].powers=['blast'];r.snowmen[2].x=273;ev=launch(r,0,aim(r,0,1));assert.ok(ev.some(e=>e.type==='blast'));assert.equal(r.snowmen[1].hp,3);assert.equal(r.snowmen[2].hp,4);
r=flat();r.snowmen[0].powers=['bounce'];ev=launch(r,0,{vx:80,vy:-230});assert.ok(ev.some(e=>e.type==='bounce'));
r=flat();r.snowmen[0].powers=['homing'];ev=launch(r,0,{vx:330,vy:-180});assert.ok(ev.some(e=>e.type==='hit'&&e.team!==0),'homing should reach an opponent on unobstructed terrain');
r=flat();r.snowmen[0].hp=3;for(const type of Object.keys(C.POWERS)){
 let gift={x:155,y:317-40-70,type};r.gifts=[gift];ev=[];C.grant(r,0,gift,ev);assert.equal(r.gifts.length,0);assert.equal(ev[0].power,type);
}
assert.equal(r.snowmen[0].hp,4);assert.equal(r.snowmen[0].shield,true);assert.deepEqual(r.snowmen[0].powers,['homing','bounce','blast','triple']);
r=flat();r.giftOwner=0;r.gifts=[{type:'shield',x:155,y:197},{type:'blast',x:600,y:100}];ev=launch(r,0,aim(r,0,1));assert.ok(ev.some(e=>e.type==='gift'));assert.equal(r.snowmen[0].shield,true);assert.equal(r.snowmen[1].hp,5);assert.equal(r.gifts.length,0);assert.equal(r.bonusGranted,true);
m=C.createMatch(Q,rng);m.round=flat();m.scores[0]=2;m.round.snowmen[1].hp=1;ev=launch(m.round,0,aim(m.round,0,1));assert.equal(m.round.ended,true);assert.equal(m.round.melted,1);assert.equal(C.settle(m),null);assert.equal(m.scores[0],4);C.settle(m);assert.equal(m.scores[0],4);
m=C.createMatch(Q,rng);m.round=flat();m.round.snowmen[0].hp=1;ev=launch(m.round,0,{vx:0,vy:-300});assert.equal(m.round.melted,0);assert.equal(m.round.scorer,null);assert.equal(C.settle(m),null);assert.equal(m.scores[0],0);m.scores[2]=2;const resetLayout=m.round.snowmen.map(s=>[s.id,s.x,s.y]);const resetTerrain=m.round.terrain;C.nextRound(m,rng);assert.deepEqual(m.round.snowmen.map(s=>[s.id,s.x,s.y]),resetLayout);assert.equal(m.round.terrain,resetTerrain);assert.equal(m.scores[2],2);assert.ok(m.round.snowmen.every(s=>s.hp===5&&!s.shield&&!s.powers.length));
for(let i=0;i<1500;i++){const r=C.createRound(i+1,rng,null,null,null,Object.keys(C.MAPS)[i%3]);let id=Math.floor(rng()*6);r.snowmen.find(s=>s.id===id).powers=[C.shuffle(['normal','triple','blast','bounce','homing'],rng)[0]];const v=C.vectorFor((rng()-.5)*300*r.map.scale,(rng()-.2)*180*r.map.scale,r.map);if(v)launch(r,id,v);assert.ok(r.snowmen.every(s=>s.hp>=0&&s.hp<=5));}
m=C.createMatch(Q,rng);const old=m.round;old.snowmen[0].hp=2;old.snowmen[0].shield=true;old.snowmen[0].powers=["blast"];const oldId=old.snowmen[0].id;m.scores[oldId]=2;C.nextQuestion(m,rng);assert.ok(m.round.snowmen.every((s,i)=>s.id!==old.snowmen[i].id));const moved=m.round.snowmen.find(s=>s.id===oldId);assert.equal(moved.hp,2);assert.ok(moved.shield);assert.deepEqual(moved.powers,["blast"]);assert.equal(m.scores[oldId],2);assert.equal(m.round.loc.id,old.loc.id);assert.notDeepEqual(m.round.terrain,old.terrain);assert.equal(m.round.gifts.length,0);
for(const size of Object.keys(C.MAPS)){
 let match=C.createMatch(Q,rng,size);assert.equal(match.round.map.id,size);
 for(let i=0;i<350;i++){
  const round=C.createRound(1,rng,null,null,null,size);const before=round.snowmen.map(s=>[s.id,s.x,s.y]);assert.equal(round.terrain.length,round.map.width);
  for(const shooter of round.snowmen){
   const gifts=C.spawnTurnGifts(round,shooter.id,rng);
   assert.equal(gifts.length,2);assert.notEqual(gifts[0].type,gifts[1].type);
   assert.ok(gifts.every(g=>Math.abs(g.x-shooter.x)>=round.map.width*.25));
   assert.ok(Math.abs(gifts[0].x-gifts[1].x)>=90*round.map.scale);
   assert.ok(gifts.every(g=>C.canReachGift(round,shooter,g.x,g.y)));
   C.clearGifts(round);assert.equal(round.gifts.length,0);
   assert.deepEqual(round.snowmen.map(s=>[s.id,s.x,s.y]),before);
  }
 }
 const prev=match.round;C.nextQuestion(match,rng);assert.equal(match.round.map.id,size);
 assert.ok(match.round.snowmen.every((s,i)=>s.id!==prev.snowmen[i].id));
 C.advanceTurn(match);assert.equal(match.round.gifts.length,0);
}
for(const f of ['winter-field.webp','winter-theme.mp3','korean.woff'])assert.ok(fs.existsSync(path.join(root,'assets/snowball',f)));
// Drive the actual browser controller against a minimal DOM/time harness.
// Canvas art is independently rendered via the real renderer in visual QA.
let clock=1000,raf=null,captured=null;
const els=new Map(),listeners={},canvasCtx={clearRect(){},save(){},scale(){},restore(){}};
function element(id){if(els.has(id))return els.get(id);
 const e={id,innerHTML:'',textContent:'',value:'',hidden:false,disabled:false,style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){},getContext(){return canvasCtx},getBoundingClientRect(){return {left:0,top:0,width:C.W,height:C.H}},setPointerCapture(){},releasePointerCapture(){},querySelector(){return element('mark-symbol')},addEventListener(type,fn){listeners[id+':'+type]=fn;}};
 els.set(id,e);return e;
}
const ui=element('snow-ui'),doc={querySelector(sel){return element(sel.startsWith('#')?sel.slice(1):sel)},getElementById:element,createElement(){return element('background')},querySelectorAll(){return []},addEventListener(type,fn){listeners['doc:'+type]=fn}};
const c2={...C,createMatch(q,random,size,count,limit){captured=C.createMatch(q,rng,size,count,limit);return captured;}};
const c={window:{SnowCore:c2,SnowQuestions:Q,SnowArt:{backdrop(){},scene(){},drawSnowman(){},gift(){}},confirm(){return true}},document:doc,performance:{now:()=>clock},requestAnimationFrame(fn){raf=fn},localStorage:{getItem(){return null},setItem(){}},console,Math};
vm.runInNewContext(fs.readFileSync(path.join(dir,'snow-game.js'),'utf8'),c);
function click(act,extra={}){const b={dataset:{act,...extra},disabled:false,classList:{toggle(){}},setAttribute(){},querySelector(){return element('symbol')}};listeners['snow-ui:click']({target:{closest(){return b;}}});}
function phase(){return ui.dataset.phase;}
function advance(ms){clock+=ms;raf(clock);}
assert.equal(phase(),'menu');click('tutorial');for(let i=1;i<=6;i++){assert.ok(ui.innerHTML.includes(i+' / 6'));if(i<6)click('tut-next');}
click('play');assert.equal(phase(),'map');assert.match(ui.innerHTML,/Small/);assert.match(ui.innerHTML,/Medium/);assert.match(ui.innerHTML,/Large/);click('choose-map',{map:'small'});assert.equal(phase(),'ready');assert.equal((element('scores').innerHTML.match(/class="score-tile /g)||[]).length,6);
click('question');assert.equal(phase(),'question');assert.match(element('snow-overlay').innerHTML,/snow-option/);click('reveal');assert.equal(phase(),'mark');assert.match(element('snow-overlay').innerHTML,/All Correct/);assert.match(element('snow-overlay').innerHTML,/All Wrong/);click('all-wrong');assert.equal(phase(),'ready');assert.equal(captured.round.gifts.length,0);
click('question');click('reveal');click('mark',{id:'3'});click('accept');assert.equal(phase(),'turn');assert.match(element('snow-overlay').innerHTML,/Team 4/);assert.equal(captured.round.gifts.length,2);advance(20000);assert.equal(phase(),'turn');click('ready-shot');assert.equal(phase(),'aim');advance(9999);assert.equal(phase(),'aim');advance(2);assert.equal(phase(),'settling');assert.equal(captured.round.gifts.length,2);advance(1000);assert.equal(phase(),'aim');advance(10001);assert.equal(phase(),'settling');assert.equal(captured.round.gifts.length,0);advance(1000);assert.equal(phase(),'ready');
click('question');click('reveal');click('all-correct');assert.equal(phase(),'turn');assert.equal(captured.queue.length,5);click('ready-shot');
let shooter=captured.round.snowmen.find(s=>!captured.queue.includes(s.id));
const evPtr=(x,y)=>({pointerId:1,clientX:x/C.mapOf(captured.round).scale,clientY:y/C.mapOf(captured.round).scale,preventDefault(){}});
// Aim at a deliberately placed gift, verify the same team immediately gets
// a full timer and the equipped special. Other teams stay in the queue.
captured.round.terrain.fill(320);
captured.round.snowmen.forEach((s,i)=>{s.x=90+i*195;s.y=320;});
shooter=captured.round.snowmen.find(s=>s.id===shooter.id);
const dirX=shooter.x>C.W/2?-1:1, dx=-dirX*50, dy=60, vec=C.vectorFor(dx,dy), muzzle=C.muzzle(shooter), t=.18;
captured.round.gifts=[{x:muzzle.x+vec.vx*t,y:muzzle.y+vec.vy*t+.5*C.GRAVITY*t*t,type:'blast'},{x:600,y:60,type:'triple'}];
listeners['arena:pointerdown'](evPtr(shooter.x,shooter.y-30));
listeners['arena:pointermove'](evPtr(shooter.x+dx,shooter.y-30+dy));
listeners['arena:pointerup'](evPtr(shooter.x+dx,shooter.y-30+dy));
assert.equal(phase(),'flight');
for(let i=0;i<900&&phase()==='flight';i++)advance(17);
assert.equal(phase(),'settling');assert.equal(shooter.powers[0],'blast');assert.equal(captured.round.gifts.length,0);
advance(710);assert.equal(phase(),'aim');assert.equal(captured.round.gifts.length,0);assert.equal(captured.round.bonusGranted,true);assert.equal(captured.queue.length,5);assert.match(element('snow-footer').innerHTML,new RegExp('Team '+(shooter.id+1)));
advance(1200);assert.equal(phase(),'aim');
listeners['arena:pointerdown'](evPtr(shooter.x,shooter.y-30));
listeners['arena:pointermove'](evPtr(shooter.x-70,shooter.y+40));
listeners['arena:pointerup'](evPtr(shooter.x-70,shooter.y+40));
assert.equal(phase(),'flight');assert.equal(captured.round.shot.type,'blast');
for(let i=0;i<900&&phase()==='flight';i++)advance(17);
assert.equal(phase(),'settling');advance(1200);assert.equal(phase(),'aim');advance(10001);advance(1200);assert.equal(phase(),'turn');assert.equal(captured.queue.length,4);assert.equal(captured.round.gifts.length,2);
// Every size starts and uses the correct touch-to-world transform.
for(const size of ['medium','large']){listeners['restart:click']();assert.equal(phase(),'menu');click('play');click('choose-map',{map:size});assert.equal(captured.round.map.id,size);assert.ok(ui.innerHTML.includes('width=\"'+captured.round.map.width+'\"'));click('question');click('reveal');click('all-correct');const s=captured.round.snowmen.find(s=>!captured.queue.includes(s.id));click('ready-shot');const p=C.muzzle(s),d=s.x>captured.round.map.width/2?1:-1;listeners['arena:pointerdown'](evPtr(p.x,p.y));listeners['arena:pointermove'](evPtr(p.x+50*d,p.y+50));listeners['arena:pointerup'](evPtr(p.x+50*d,p.y+50));assert.equal(phase(),'flight');assert.ok(captured.round.shot);}
console.log('PASS: 120 unique questions, five arenas, 600 randomized spawn layouts, all six power-ups, hit and melt scoring, self-melt, 1500 simulated shots, six tutorial steps, terrain re-roll/state preservation, three sizes, 12,600 reachable distant presents, position changes only on questions, one bonus shot, teacher reveal/mark/turn/timeout/touch-fire flow.');

// Every allowed team count works on every map, including question reshuffles and distant presents.
for(let count=2;count<=6;count++) for(const size of Object.keys(C.MAPS)){
 const game=C.createMatch(Q,rng,size,count);
 const ids=Array.from({length:count},(_,i)=>i);
 assert.equal(game.scores.length,count);
 for(let q=0;q<100;q++){
  const prev=game.round.snowmen.map(s=>s.id);
  game.round.snowmen.find(s=>s.id===0).hp=3;
  C.nextQuestion(game,rng);
  assert.deepEqual(game.round.snowmen.map(s=>s.id).sort(),ids);
  assert.ok(game.round.snowmen.every((s,i)=>s.id!==prev[i]));
  assert.equal(game.round.snowmen.find(s=>s.id===0).hp,3);
  for(const shooter of game.round.snowmen){
   const gifts=C.spawnTurnGifts(game.round,shooter.id,rng);
   assert.equal(gifts.length,2);
   assert.ok(gifts.every(g=>Math.abs(g.x-shooter.x)>=game.round.map.width*.25));
   assert.ok(gifts.every(g=>C.canReachGift(game.round,shooter,g.x,g.y)),JSON.stringify({count,size,shooter,gifts}));
   assert.ok(Math.abs(gifts[0].x-gifts[1].x)>=90*game.round.map.scale);
  }
  assert.deepEqual(C.qualify(game,[...ids,99,-1],rng).sort(),ids);
  C.nextRound(game);assert.equal(game.round.snowmen.length,count);
 }
}
for(let count=2;count<=6;count++){
 listeners['restart:click']();click('play');
 assert.match(ui.innerHTML,/Number of teams/);
 click('choose-teams',{n:String(count)});
 assert.ok(ui.innerHTML.includes('data-n="'+count+'" aria-pressed="true"'));
 click('choose-map',{map:'medium'});
 assert.equal(captured.scores.length,count);
 assert.equal((element('scores').innerHTML.match(/class="score-tile /g)||[]).length,count);
 click('question');click('reveal');
 assert.equal((element('snow-overlay').innerHTML.match(/data-act="mark"/g)||[]).length,count);
 click('all-correct');assert.equal(captured.queue.length,count-1);
}
console.log('PASS: all 2–6 team configurations on all three map sizes; team-specific scoreboards, marking, turn queues, reshuffles and distant presents.');

// Score hits exactly once, melt ends round, fixed round limits and endless mode.
for(const limit of [1,3,0]){
 const game=C.createMatch(Q,rng,'small',6,limit);
 const n=limit||5;
 for(let i=1;i<=n;i++){
   game.round=flat();game.round.number=i;
   C.hurt(game.round,game.round.snowmen[1],0,[],1); C.collectPoints(game);assert.equal(game.scores[0],(i-1)*3+1);
   C.collectPoints(game);assert.equal(game.scores[0],(i-1)*3+1);
   game.round.snowmen[1].hp=1;
   C.hurt(game.round,game.round.snowmen[1],0,[],1);C.settle(game);
   assert.equal(game.scores[0],i*3);assert.equal(game.finished,!!limit&&i===limit);
   if(!game.finished)C.nextRound(game);
 }
 if(!limit)C.finishMatch(game);
 assert.equal(game.winner,0);
}
console.log('PASS: 1/3/endless round limits, +1/+2 scoring and no duplicate scoring.');
