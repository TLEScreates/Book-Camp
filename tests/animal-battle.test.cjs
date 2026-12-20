const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),folder=path.join(root,'grades/3-4/from-head-to-toe');
const A=require(path.join(folder,'battle-animals.js')),Q=require(path.join(folder,'battle-questions.js')),C=require(path.join(folder,'battle-core.js'));
const get=id=>A.find(a=>a.id===id),asset=(f)=>assert.ok(fs.existsSync(path.join(root,'assets/animal-battle',f)),f);
assert.equal(A.length,9);for(const role of ['attacker','tank','support'])assert.equal(A.filter(a=>a.role===role).length,3);
for(const a of A){asset('pixel-'+a.id+'.webp');for(const fx of ['flight','burst','shield'])asset('fx-'+a.element+'-'+fx+'.png');assert.deepEqual(a.moves.map(m=>m.kind),['basic','defence','special','ultimate']);assert.ok(a.moves.every(m=>m.en&&m.ko&&m.textKo));}
for(const id of ['jungle','savanna','tundra','desert','coast']){asset('arena-'+id+'.webp');asset('field-'+id+'.webp');}asset('battle-theme.mp3');asset('pixel-formation-preview-v2.webp');asset('pixel-duel-preview-v2.webp');asset('icon-reflect.png');asset('icon-lock.png');
// Tutorial visual panels must not reintroduce the previous two-platform arena.
const tutoStyle=fs.readFileSync(path.join(folder,'pixel-battle.css'),'utf8').match(/\.tutorial-visual\{([^}]+)\}/)[1];assert.ok(tutoStyle.includes('background:#192c3d'));assert.ok(!tutoStyle.includes('url('));
// The shared field assigns each fighter only one position. Old duel geometry
// must be scoped to the legacy arena, not the nested fighter itself.
const squadStyle=fs.readFileSync(path.join(folder,'squad-battle.css'),'utf8');
assert.ok(!squadStyle.includes('body[data-mode="1"] .new-fighter.fighter-1{left:76%}'));
assert.ok(squadStyle.includes('body[data-mode="1"] .lane-arena .new-fighter.fighter-1{left:76%}'));
const formationStyle=fs.readFileSync(path.join(folder,'formation-battle.css'),'utf8');
assert.ok(formationStyle.includes('body[data-mode] .shared-field .field-unit .new-fighter{position:absolute;inset:0;width:100%;height:100%;transform:none}'));
assert.equal(Q.length,48);assert.equal(new Set(Q.map(q=>q.q)).size,48);assert.deepEqual(Q.reduce((a,q)=>(a[q.difficulty]=(a[q.difficulty]||0)+1,a),{}),{easy:12,medium:24,hard:12});
for(const q of Q){assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(o=>o[0])).size,4);assert.ok(q.options.every(o=>/[가-힣]/.test(o[1])));if(q.image)asset('pixel-'+q.image+'.webp');}
// Random lanes, both sides complete; duplicates prevented within a side,
 // allowed across sides; all three HP configurations.
for(const hp of [50,100,200]){
 const s=C.create([get('gorilla'),get('elephant'),get('monkey'),get('gorilla'),get('penguin'),get('seal')],Q,hp);
 for(const side of [0,1])assert.deepEqual(C.sideF(s,side).map(f=>f.lane),[0,1,2]);
 for(const f of s.fighters){assert.equal(f.hp,hp);assert.equal(C.opponent(s,f.id).lane,f.lane);assert.notEqual(C.opponent(s,f.id).side,f.side);}
}
assert.throws(()=>C.create([A[0],A[0],A[1],A[2],A[3],A[4]],Q),/Duplicate/);
let possibilities=new Set();for(let i=0;i<100;i++){const s=C.create(A.slice(0,6),Q,100);possibilities.add(s.fighters.map(f=>f.lane).join(','));}assert.ok(possibilities.size>=8);
// Every question is used at most once, tier pattern unchanged.
for(let run=0;run<10;run++){
 let s=C.create([A[0],A[1]],Q);const seen=new Set();
 for(let i=0;i<48;i++){s=C.next(s);assert.ok(!seen.has(s.question.q));seen.add(s.question.q);assert.equal(s.question.difficulty,['easy','medium','medium','hard'][i%4]);assert.equal(s.question.options.filter(o=>o.correct).length,1);}
 assert.equal(s.deck.length,0);assert.ok(C.endRound(s).finished);
}
const start=(ids=['gorilla','penguin'],hp=100)=>C.next(C.create(ids.map(get),Q,hp,()=>.999999));
const qualify=(s,ids=s.fighters.map(f=>f.id))=>C.qualify(s,ids);
const charged=(s,v=4)=>{for(const f of s.fighters)f.charge=v;return s;};
const act=(s,side,moves,singing)=>C.resolveSide(s,side,moves,singing);
const next=s=>C.next(C.endRound(s));
let s=start();s=qualify(s);assert.equal(s.fighters[0].charge,1);assert.equal(C.available(s,0,3),false);
s=act(s,0,{0:1}).state;assert.equal(s.fighters[1].hp,92);s=act(s,1,{1:2}).state;assert.equal(s.fighters[1].guard,true);
s=qualify(next(s));assert.equal(s.fighters[0].charge,2);assert.ok(C.available(s,0,3));assert.equal(C.available(s,1,2),false);
let r=act(s,0,{0:3});s=r.state;assert.equal(s.fighters[0].charge,0);assert.equal(s.fighters[1].hp,84); // first of two hits blocked
s=qualify(next(s),[1]);assert.equal(s.fighters[0].charge,0);assert.equal(s.fighters[1].charge,3);assert.ok(!C.available(s,0,1));
s=qualify(next(s),[1]);assert.equal(s.fighters[1].charge,4);assert.ok(C.available(s,1,4));s=act(s,1,{1:4}).state;assert.equal(s.fighters[1].charge,0);
s=qualify(next(s),[]);assert.equal(s.fighters[1].charge,0);
// Prevent double qualification and duplicate side actions.
s=qualify(start());assert.equal(qualify(s).fighters[0].charge,1);s=act(s,0,{0:1}).state;assert.equal(act(s,0,{0:1}).state.fighters[1].hp,92);
// Explicitly test every special and ultimate, shared HP independent.
const roster=(a)=>[a,'elephant'===a?'buffalo':'elephant','seal'===a?'parrot':'seal','gorilla','penguin','monkey'];
const test=(id)=>charged(qualify(start(roster(id))));
const opp=(s,id=0)=>C.opponent(s,id).id;
const weakest=(s,id=0)=>C.weakest(s,id).id;
// Gorilla: double hit and area ultimate.
s=test('gorilla');r=act(s,0,{0:3});assert.equal(r.state.fighters[opp(s)].hp,84);assert.equal(r.events.filter(e=>e.kind==='damage').length,2);
s=test('gorilla');r=act(s,0,{0:4});assert.ok(C.sideF(r.state,1).every(f=>f.hp===84));
// Crocodile: area hit, then concentrate all opposing hits on one target.
s=test('crocodile');r=act(s,0,{0:3});assert.ok(C.sideF(r.state,1).every(f=>f.hp===92));
s=test('crocodile');const target=opp(s);s=act(s,0,{0:4}).state;assert.equal(s.focus[0].target,target);s=qualify(next(s));s=act(s,0,{0:1,1:1,2:1}).state;assert.equal(s.fighters[target].hp,76);assert.ok(C.sideF(s,1).filter(f=>f.id!==target).every(f=>f.hp===100));assert.equal(s.focus[0],null);
// Giraffe: lock target's next basic, and friendly fire across all six.
s=test('giraffe');const gt=opp(s);s=act(s,0,{0:3}).state;assert.equal(s.fighters[gt].basicLock,1);assert.ok(!C.available(s,gt,1));assert.ok(C.available(s,gt,2));s=act(s,1,{[gt]:1}).state;assert.equal(s.fighters[0].hp,100);assert.equal(s.fighters[gt].basicLock,0);
s=test('giraffe');r=act(s,0,{0:4});assert.ok(r.state.fighters.every(f=>f.hp===92));
// Elephant: weakest ally's 15 shield lasts through two enemy turns.
s=test('elephant');s.fighters[2].hp=60;const low=weakest(s);s=act(s,0,{0:3}).state;assert.equal(s.fighters[low].shield,15);s=act(s,1,{}).state;assert.equal(s.fighters[low].shieldTurns,1);s=qualify(next(s));s=act(s,1,{}).state;assert.equal(s.fighters[low].shield,0);
s=test('elephant');s=act(s,0,{0:4}).state;assert.equal(s.stun[1],1);let before=s.fighters.map(f=>f.hp);r=act(s,1,{3:1,4:1,5:1});assert.deepEqual(r.state.fighters.map(f=>f.hp),before);assert.equal(r.state.stun[1],0);assert.equal(r.state.fighters[3].charge,4);
// Buffalo: shield for each enemy actually hit and allied damage.
s=test('buffalo');s=act(s,0,{0:3}).state;assert.equal(s.fighters[0].shield,12);assert.ok(C.sideF(s,1).every(f=>f.hp===92));
s=test('buffalo');s=act(s,0,{0:4,1:1,2:1}).state;assert.equal(s.fighters[1].shield,8);assert.equal(s.fighters[2].shield,8);assert.equal(s.fighters[opp(s)].hp,80);
// Penguin: protect weakest ally; reflection limited to itself, two enemy turns.
s=test('penguin');s.fighters[1].hp=60;s=act(s,0,{0:3}).state;assert.equal(s.fighters[1].guard,true);
s=test('penguin');const pt=opp(s);s=act(s,0,{0:4}).state;s=act(s,1,{[pt]:1}).state;assert.equal(s.fighters[pt].hp,92);assert.equal(s.fighters[0].hp,100);assert.equal(s.fighters[0].reflect,1);s=qualify(next(s));s=act(s,1,{[pt]:1}).state;assert.equal(s.fighters[pt].hp,84);assert.equal(s.fighters[0].reflect,0);
// Monkey: +5 first hit per ally; King protects all enemies' targets for one opposing phase.
s=test('monkey');s=act(s,0,{0:3,1:1,2:1}).state;assert.equal(s.fighters[opp(s,1)].hp,87);assert.equal(s.fighters[opp(s,2)].hp,87);
s=test('monkey');s=act(s,0,{0:4}).state;assert.equal(s.king[0],0);r=act(s,1,{3:1,4:1,5:1});s=r.state;assert.ok(C.sideF(s,0).every(f=>f.hp===100));assert.equal(s.king[0],null);assert.equal(r.events.filter(e=>e.kind==='king-block').length,3);assert.deepEqual(r.events.filter(e=>e.kind==='king-block').map(e=>e.actor).sort(),[3,4,5]);assert.ok(r.events.filter(e=>e.kind==='king-block').every(e=>e.target===0&&e.n===0));
// Seal: weak heal, team heal + remove enemy HP shields without removing guard.
s=test('seal');s.fighters[1].hp=50;s.fighters[2].hp=60;s=act(s,0,{0:3}).state;assert.equal(s.fighters[1].hp,65);assert.equal(s.fighters[2].hp,60);
s=test('seal');for(const f of C.sideF(s,0))f.hp=60;for(const f of C.sideF(s,1)){f.shield=15;f.guard=true;}s=act(s,0,{0:4}).state;assert.ok(C.sideF(s,0).every(f=>f.hp===72));assert.ok(C.sideF(s,1).every(f=>f.shield===0&&f.guard));
// Parrot: happy song, both outcomes of the singer challenge.
s=test('parrot');for(const f of C.sideF(s,0))f.hp=60;s=act(s,0,{0:3}).state;assert.ok(C.sideF(s,0).every(f=>f.hp===65));
for(const yes of [true,false]){s=test('parrot');s=act(s,0,{0:4},{0:yes}).state;assert.equal(s.fighters[opp(s)].hp,yes?90:70);assert.ok(C.sideF(s,0).every(f=>f.shield===5));}
// Song target previews use the same priority as the core attack resolver.
s=test('parrot');s.focus[0]={target:5,at:s.sideTurns[0]+1};assert.equal(C.attackTarget(s,0).id,5);r=act(s,0,{0:4},{0:false});assert.equal(r.events.find(e=>e.kind==='damage').target,5);
s=test('parrot');s.focus[0]={target:5,at:s.sideTurns[0]+1};s.king[1]=4;assert.equal(C.attackTarget(s,0).id,4);r=act(s,0,{0:4},{0:false});assert.equal(r.events.find(e=>e.kind==='king-block').target,4);
// First knockout, all simultaneous actions resolve; double KO is a tie.
s=test('gorilla');s.fighters[opp(s)].hp=5;r=act(s,0,{0:1,1:1,2:1});assert.ok(r.state.finished);assert.deepEqual(r.state.winners,[0]);assert.equal(r.moves.length,3);assert.equal(act(r.state,1,{3:1}).moves.length,0);
s=test('giraffe');s.fighters[0].hp=8;s.fighters[opp(s)].hp=8;s=act(s,0,{0:4}).state;assert.deepEqual(s.winners,[0,1]);
// 1v1 adapted abilities remain usable and self-target support safely.
s=charged(qualify(start(['seal','gorilla'])));s.fighters[0].hp=60;s=act(s,0,{0:3}).state;assert.equal(s.fighters[0].hp,75);
s=charged(qualify(start(['buffalo','gorilla'])));s=act(s,0,{0:4}).state;assert.equal(s.fighters[0].shield,15);
s=charged(qualify(start(['monkey','gorilla'])));s=act(s,0,{0:3}).state;assert.equal(s.fighters[0].nextBoost,5);s=qualify(next(s));s=act(s,0,{0:1}).state;assert.equal(s.fighters[1].hp,79);assert.equal(s.fighters[0].nextBoost,0);
// Randomized integration across both modes, all HP lengths, all roles,
// charge, durations, no out-of-range HP/charges/shields, no double actions.
for(let k=0;k<900;k++){
 const n=k%2?1:3,hp=[50,100,200][k%3],animals=[...C.shuffle(A).slice(0,n),...C.shuffle(A).slice(0,n)];
 let s=C.create(animals,Q,hp);
 for(let round=0;round<48&&!s.finished;round++){
  s=C.next(s);const ids=s.fighters.filter(()=>Math.random()<.72).map(f=>f.id);s=C.qualify(s,ids);
  const moves={};for(const i of C.readyIds(s)){const legal=C.legal(s,i);assert.ok(legal.length);moves[i]=legal[Math.floor(Math.random()*legal.length)];}
  const seq=C.order(s);assert.deepEqual([...seq].sort(),[0,1]);
  for(const side of seq){if(s.finished)break;const r=C.resolveSide(s,side,moves,{0:true,1:false,2:true,3:false,4:true,5:false});s=r.state;assert.equal(new Set(r.moves.map(m=>m.actor)).size,r.moves.length);assert.ok(r.moves.every(m=>s.fighters[m.actor].side===side));}
  s=C.endRound(s);
  for(const f of s.fighters){assert.ok(f.hp>=0&&f.hp<=hp);assert.ok(f.charge>=0&&f.charge<=4);assert.ok(f.shield>=0&&f.shield<=20);assert.ok(f.reflect>=0&&f.reflect<=2);}
 }
 assert.ok(s.finished);assert.ok(s.winners.length>0);
}
// DOM-stub UI integration: menu, seven tutorial slides, role roster,
// automatic pick order, no dupes, picks editable, 3v3, 1v1, marks, moves,
// coin, song challenge, restart and persisted volume controls.
async function uiTest(){
 const handlers={},store={},timers=new Map(),fxFrames=[],floatNodes=[],classOps=[];let timerId=0;
 const rect=(x,y,w,h)=>({left:x,top:y,width:w,height:h,right:x+w,bottom:y+h});
 const ui={innerHTML:'',addEventListener(k,f){handlers[k]=f;},querySelector(sel){
  if(sel==='.new-battle-board')return {getBoundingClientRect:()=>rect(0,0,1100,600)};
  if(sel==='.global-effects')return {set innerHTML(html){fxFrames.push(html);}};
  const id=Number(sel.match(/data-fighter="(\d+)"/)?.[1]);
  if(sel.endsWith('.fighter-sprite'))return {getBoundingClientRect:()=>rect(id*140+20,100,110,135),naturalWidth:110,naturalHeight:135};
  if(sel.endsWith('.fighter-fx'))return {insertAdjacentHTML(position,html){floatNodes.push({id,html});}};
  if(sel.startsWith('[data-fighter='))return {classList:{add(c){classOps.push({id,c});},toggle(){}},querySelector(){return null;}};
  return null;
 }};
 const control=id=>({hidden:false,disabled:false,textContent:'',value:'',setAttribute(){},addEventListener(k,f){handlers[id+':'+k]=f;}});
 const restart=control('restart'),sound=control('sound'),music=control('music'),effects=control('effects');
 const doc={body:{dataset:{}},getElementById:id=>({'battle-play':ui,'battle-restart':restart,'sound-toggle':sound,'music-volume':music,'effects-volume':effects})[id],addEventListener(k,f){handlers[k]=f;}};
 const FakeAudio=function(){this.paused=true;this.currentTime=0;this.volume=0;this.play=()=>{this.paused=false;return Promise.resolve();};this.pause=()=>{this.paused=true;};};
 let clock=1000;
 const context={BattleQuestions:Q,BattleCore:{...C,create:(actors,bank,hp)=>C.create(actors,bank,hp,()=>.1)},document:doc,window:{confirm:()=>true,matchMedia:()=>({matches:true}),Audio:FakeAudio,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v}},setTimeout:(f,ms)=>{const id=++timerId;if(ms===550)timers.set(id,f);else queueMicrotask(f);return id;},clearTimeout:id=>timers.delete(id),Date:{now:()=>clock}};
 vm.runInNewContext(fs.readFileSync(path.join(folder,'battle-animals.js'),'utf8')+'\n'+fs.readFileSync(path.join(folder,'animal-battle.js'),'utf8'),context);
 const click=(a,v={})=>handlers.click({target:{closest:()=>({dataset:{action:a,...v},disabled:false})}});
 const phase=()=>doc.body.dataset.phase;
 const pointer=(action,team,move)=>({pointerId:1,clientX:10,clientY:10,button:0,target:{closest:()=>({dataset:{action,team,move}})}});
 const settle=async()=>{for(let i=0;i<160;i++)await Promise.resolve();};
 assert.equal(phase(),'menu');click('tutorial');for(let i=1;i<=7;i++){assert.equal(phase(),'tutorial');assert.ok(ui.innerHTML.includes(i+' / 7'));if(i<7)click('tutorial-next');}
 click('mode');assert.equal(phase(),'mode');assert.ok(ui.innerHTML.includes('pixel-duel-preview-v2.webp'));assert.ok(ui.innerHTML.includes('pixel-formation-preview-v2.webp'));assert.equal((ui.innerHTML.match(/class="mode-preview"/g)||[]).length,2);assert.ok(!ui.innerHTML.includes('mode-squad'));click('set-mode',{value:'3'});assert.equal(phase(),'setup');assert.equal((ui.innerHTML.match(/class="new-animal-card /g)||[]).length,9);assert.equal((ui.innerHTML.match(/data-action="pick-team"/g)||[]).length,6);
 click('inspect',{value:'8'});assert.equal((ui.innerHTML.match(/class="mini-ability /g)||[]).length,4);click('inspect',{value:'8'});
 click('animal',{value:'0'});assert.ok(ui.innerHTML.includes('Team 2'));click('animal',{value:'0'}); // rejected duplicate
 click('animal',{value:'3'});click('animal',{value:'8'});click('animal',{value:'0'});click('animal',{value:'2'});click('animal',{value:'7'});
 click('pick-team',{value:'1'});click('animal',{value:'6'});click('start');assert.equal(phase(),'ready');assert.equal((ui.innerHTML.match(/data-lane="/g)||[]).length,6);assert.equal((ui.innerHTML.match(/data-action="move"/g)||[]).length,24);
 assert.equal((ui.innerHTML.match(/class="shared-field"/g)||[]).length,1);assert.ok(!ui.innerHTML.includes('class="battle-lane"'));assert.equal((ui.innerHTML.match(/data-unit="/g)||[]).length,6);
 const unitIds=[...ui.innerHTML.matchAll(/data-unit="(\d+)" data-lane="(\d+)"/g)].map(m=>[Number(m[1]),Number(m[2])]);assert.deepEqual(unitIds.map(x=>x[1]),[0,1,2,2,1,0]);assert.ok(unitIds.slice(0,3).every(x=>x[0]<3)&&unitIds.slice(3).every(x=>x[0]>=3));assert.deepEqual([...ui.innerHTML.matchAll(/data-action="move" data-team="(\d+)" data-move="1"/g)].map(m=>Number(m[1])),unitIds.map(x=>x[0]));
 handlers.pointerdown(pointer('move','2','4'));assert.equal(timers.size,1);for(const f of timers.values())f();assert.ok(ui.innerHTML.includes('Ability description'));assert.ok(ui.innerHTML.includes('Sad Song'));handlers.pointerup(pointer('move','2','4'));click('close-info');assert.ok(ui.innerHTML.includes('Ability description'));clock+=300;click('close-info');assert.ok(!ui.innerHTML.includes('Ability description'));
 assert.ok(ui.innerHTML.includes('aria-disabled="true"'));assert.ok(ui.innerHTML.includes('hp-shield'));
 const arena=ui.innerHTML.match(/data-arena="([^"]+)"/)[1];assert.ok(ui.innerHTML.includes('field-'+arena+'.webp'));
 for(let round=1;round<=4;round++){
  click('question');assert.equal(phase(),'question');assert.ok(ui.innerHTML.includes('data-arena="'+arena+'"'));
  const tier=['easy','medium','medium','hard'][round-1];assert.ok(ui.innerHTML.includes('difficulty-'+tier));
  click('reveal');assert.equal(phase(),'mark');assert.ok(ui.innerHTML.includes('difficulty-'+tier));assert.equal((ui.innerHTML.match(/data-action="correct"/g)||[]).length,6);
  assert.ok(ui.innerHTML.includes('data-action="all-correct"'));assert.ok(ui.innerHTML.includes('data-action="all-wrong"'));
  // A partial mark is superseded by All Correct; all six can act.
  click('correct',{team:'0'});click('all-correct');assert.equal(phase(),'choose');assert.ok(ui.innerHTML.includes('0/6 ready'));
  // Blue Gorilla uses special in rounds 2 and 4; Monkey and Parrot save up.
  click('move',{team:'0',move:round%2===0?'3':'1'});
  click('move',{team:'1',move:round===4?'4':'1'});
  click('move',{team:'2',move:round===4?'4':'1'});
  for(const team of ['3','4','5'])click('move',{team,move:'1'});
  click('lock');await settle();
  if(round===2){assert.equal(phase(),'power');assert.ok(ui.innerHTML.includes('special-card'));assert.ok(ui.innerHTML.includes('Double Punch'));assert.equal((ui.innerHTML.match(/class="ultimate-power action-3"/g)||[]).length,1);click('power-next');await settle();}
  if(round===4){
   assert.equal(phase(),'power');assert.ok(ui.innerHTML.includes('Special & Ultimate!'));assert.equal((ui.innerHTML.match(/class="ultimate-power action-3"/g)||[]).length,1);assert.equal((ui.innerHTML.match(/class="ultimate-power action-4"/g)||[]).length,2);assert.ok(ui.innerHTML.includes('Sad Song'));assert.ok(ui.innerHTML.includes('Monkey King'));assert.ok(ui.innerHTML.includes('Double Punch'));click('power-next');await settle();assert.equal(phase(),'sing');assert.ok(ui.innerHTML.includes('Sad Song'));assert.ok(/song-target team-1[^>]*><strong>Team [456]/.test(ui.innerHTML));assert.ok(ui.innerHTML.includes('Sing: 10 damage'));assert.ok(ui.innerHTML.includes('No song: 30 damage'));click('sing-yes');await settle();
   const blocked=fxFrames.find(h=>(h.match(/data-fx-kind="king-block"/g)||[]).length===3);assert.ok(blocked,'King receives three distinct projectile effects');assert.equal((blocked.match(/data-fx-target="1" data-fx-kind="king-block"/g)||[]).length,3);for(const id of [3,4,5])assert.ok(blocked.includes(`data-fx-actor="${id}" data-fx-target="1" data-fx-kind="king-block"`));assert.ok(floatNodes.some(x=>x.id===1&&x.html.includes('0 DAMAGE × 3')));assert.ok(classOps.some(x=>x.id===1&&x.c==='king-catching'));
  }
  assert.equal(phase(),'ready');
 }
 click('question');click('reveal');click('correct',{team:'1'});click('all-wrong');assert.equal(phase(),'ready');assert.ok(ui.innerHTML.includes('No groups earned a move.'));click('end');assert.equal(phase(),'won');click('again');assert.equal(phase(),'menu');click('mode');click('set-mode',{value:'1'});click('animal',{value:'0'});click('animal',{value:'0'});click('hp',{value:'50'});click('start');assert.equal(phase(),'ready');assert.equal((ui.innerHTML.match(/data-lane="/g)||[]).length,2);assert.equal((ui.innerHTML.match(/data-action="move"/g)||[]).length,8);assert.ok(/data-unit="0"[^>]*--field-x:24%/.test(ui.innerHTML));assert.ok(/data-unit="1"[^>]*--field-x:76%/.test(ui.innerHTML));assert.ok(ui.innerHTML.includes('50/50'));click('question');click('reveal');click('correct',{team:'0'});click('qualify');assert.equal(phase(),'choose');assert.ok(ui.innerHTML.includes('0/1 ready'));click('move',{team:'0',move:'1'});click('lock');await settle();assert.equal(phase(),'ready');handlers['sound:click']();assert.equal(sound.textContent,'Sound off');music.value='44';handlers['music:input']();effects.value='35';handlers['effects:input']();assert.equal(store['camp-battle-music'],'0.44');assert.equal(store['camp-battle-effects'],'0.35');handlers['restart:click']();assert.equal(phase(),'menu');
}
uiTest().then(()=>console.log('PASS: 9 animals, 18 powers, both singing outcomes, lane randomness, streaks, roles, shield/guard/taunt/stun/reflect, 900 complete battles, and both teacher UI modes.')).catch(e=>{console.error(e);process.exitCode=1;});
