const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),folder=path.join(root,'grades/3-4/from-head-to-toe');
const BattleAnimals=require(path.join(folder,'battle-animals.js'));
const BattleQuestions=require(path.join(folder,'battle-questions.js'));
const BattleCore=require(path.join(folder,'battle-core.js'));
const animal=id=>BattleAnimals.find(a=>a.id===id);
assert.equal(BattleAnimals.length,8);
assert.equal(new Set(BattleAnimals.map(a=>a.passive.kind)).size,8);
for(const a of BattleAnimals){assert.ok(fs.existsSync(path.join(root,'assets/animal-battle','pixel-'+a.id+'.webp')));assert.equal(a.moves.length,4);assert.ok(a.moves.every(m=>m.effect===(m.id===2?'shield':a.element)));for(const kind of ['flight','burst','shield'])assert.ok(fs.existsSync(path.join(root,'assets/animal-battle','fx-'+a.element+'-'+kind+'.png')));assert.deepEqual(a.moves.map(m=>m.id),[1,2,3,4]);assert.ok(a.moves.every(m=>m.en&&m.ko));}
assert.equal(BattleQuestions.length,48);
assert.equal(new Set(BattleQuestions.map(q=>q.q)).size,48);
assert.deepEqual(BattleQuestions.reduce((a,q)=>(a[q.difficulty]=(a[q.difficulty]||0)+1,a),{}),{easy:12,medium:24,hard:12});
for(const q of BattleQuestions){assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(o=>o[0])).size,4);assert.ok(q.options.every(o=>/[가-힣]/.test(o[1])));if(q.image)assert.ok(fs.existsSync(path.join(root,'assets/animal-battle','pixel-'+q.image+'.webp')));}
for(let run=0;run<20;run++){
 let s=BattleCore.create([animal('gorilla'),animal('penguin')],BattleQuestions);
 const seen=new Set();
 for(let i=0;i<48;i++){s=BattleCore.next(s);assert.ok(!seen.has(s.question.q));seen.add(s.question.q);assert.equal(s.question.difficulty,['easy','medium','medium','hard'][i%4]);assert.equal(s.question.options.filter(o=>o.correct).length,1);assert.equal(s.question.options.find(o=>o.correct).en,BattleQuestions.find(q=>q.q===s.question.q).options[0][0]);}
 assert.equal(s.deck.length,0);assert.ok(BattleCore.endRound(s).finished);
}
const start=(a='gorilla',b='penguin',rng=()=>.3,hp=100)=>BattleCore.next(BattleCore.create([animal(a),animal(b)],BattleQuestions,hp,rng));
const mark=(s,ids=[0,1])=>BattleCore.qualify(s,ids);
const hit=(s,i,move,pos=0)=>BattleCore.action(s,i,move,pos);
const next=s=>BattleCore.next(BattleCore.endRound(s));
// First-in-order defence blocks ALL incoming damage. Charge and cooldown.
let s=mark(start());assert.deepEqual(BattleCore.order(s),[0,1]);assert.equal(s.fighters[0].charge,1);
let r=hit(s,0,2);s=r.state;assert.equal(s.fighters[0].guardUntil,2);assert.equal(s.fighters[0].hp,100);
r=hit(s,1,1,1);s=r.state;assert.ok(r.event.blocked);assert.equal(s.fighters[0].hp,100);assert.equal(s.fighters[0].guardUntil,0);
s=mark(next(s));assert.equal(BattleCore.available(s,0,2),false);assert.equal(BattleCore.available(s,0,4),false);s=next(s);s=mark(s);assert.equal(BattleCore.available(s,0,2),true);assert.equal(BattleCore.available(s,0,4),true);
s=hit(s,0,4).state;assert.equal(s.fighters[0].charge,0);assert.equal(s.fighters[1].hp,60); // 36 + first hit
// Defence after an attack persists to the next round, but expires after it.
s=mark(start('monkey','seal',()=>.8));assert.deepEqual(BattleCore.order(s),[1,0]);
r=hit(s,0,1);s=r.state;s=hit(s,1,2,1).state;assert.ok(s.fighters[1].guardUntil===2);
s=mark(next(s),[0]);r=hit(s,0,1);assert.ok(r.event.blocked);s=r.state;
s=mark(next(s),[1]);assert.ok(BattleCore.available(s,1,2));
s=hit(s,1,2).state;s=next(s);s=next(s);assert.equal(s.fighters[1].guardUntil,0);
// Passive: elephant armour and gorilla first strike; unique rest.
s=mark(start('gorilla','elephant'),[0]);r=hit(s,0,3);assert.equal(r.event.damage,27);assert.equal(r.state.fighters[1].hp,73);
s=mark(next(r.state),[0]);assert.equal(BattleCore.available(s,0,3),false);assert.ok(BattleCore.available(s,0,1));
s=mark(next(s),[0]);assert.ok(BattleCore.available(s,0,3));
// Crocodile weakens the next opposing attack, Giraffe power-up, Seal heal.
s=mark(start('crocodile','giraffe'));r=hit(s,0,3);assert.equal(r.event.damage,24);s=r.state;assert.equal(s.fighters[1].weaken,3);r=hit(s,1,1,1);assert.equal(r.event.damage,15);
s=mark(start('giraffe','seal'),[0]);r=hit(s,0,3);s=mark(next(r.state),[0]);r=hit(s,0,1);assert.equal(r.event.damage,22);
s=mark(start('gorilla','seal'));s=hit(s,0,1).state;r=hit(s,1,2,1);assert.equal(r.event.heal,5);assert.equal(r.state.fighters[1].hp,85);
// Penguin recovers when an active shield is hit.
s=mark(start('monkey','penguin'),[0]);s=hit(s,0,1).state;s=mark(next(s));s=hit(s,1,2).state;r=hit(s,0,1,1);assert.equal(r.event.targetHeal,6);assert.equal(r.state.fighters[1].hp,90);
// KO immediately prevents the other queued move.
s=mark(start('gorilla','monkey',()=>.2,70));s.fighters[1].hp=20;r=hit(s,0,3);assert.ok(r.state.finished);assert.deepEqual(r.state.winners,[0]);assert.equal(hit(r.state,1,1,1).event,null);
// Randomized full fights: legal actions only, no negative HP or overcharge,
// no duplicate earned move and game always ends by question exhaustion.
for(let run=0;run<600;run++){
 const roster=[BattleAnimals[run%8],BattleAnimals[Math.floor(run/8)%8]];
 let b=BattleCore.create(roster,BattleQuestions,[70,100,130][run%3]);
 for(let round=0;round<48&&!b.finished;round++){
  b=BattleCore.next(b);b=BattleCore.qualify(b,[0,1].filter(()=>Math.random()<.68));
  const seq=BattleCore.order(b);
  for(let pos=0;pos<seq.length&&!b.finished;pos++){const i=seq[pos],moves=[1,2,3,4].filter(m=>BattleCore.available(b,i,m));assert.ok(moves.length);const m=moves[Math.floor(Math.random()*moves.length)];const out=BattleCore.action(b,i,m,pos);assert.ok(out.event);b=out.state;assert.equal(BattleCore.available(b,i,1),false);}
  b=BattleCore.endRound(b);
  for(const f of b.fighters){assert.ok(f.hp>=0&&f.hp<=f.maxHp);assert.ok(f.charge>=0&&f.charge<=3);}
 }
 assert.ok(b.finished);assert.ok(b.winners.length>0);
}
// DOM-stub integration: selects fighters, mark both, select moves,
// coin, resolve, next round, no-score, one team, restart and winner.
async function uiTest(){
 const handlers={};const ui={innerHTML:'',addEventListener(k,f){handlers[k]=f;},querySelector(){return null;}};
 const button=(id)=>({hidden:false,disabled:false,textContent:'',setAttribute(){},addEventListener(k,f){handlers[id]=f;}});
 const restart=button('restart'),sound=button('sound');
 const doc={body:{dataset:{}},getElementById:id=>id==='battle-play'?ui:id==='battle-restart'?restart:sound,addEventListener(k,f){handlers[k]=f;}};
 const context={BattleAnimals,BattleQuestions,BattleCore,document:doc,window:{confirm:()=>true,matchMedia:()=>({matches:true})},setTimeout:f=>{queueMicrotask(f);return 1;}};
 vm.runInNewContext(fs.readFileSync(path.join(folder,'animal-battle.js'),'utf8'),context);
 const click=(a,vals={})=>handlers.click({target:{closest:()=>({dataset:{action:a,...vals},disabled:false})}});
 const phase=()=>doc.body.dataset.phase;
 const settle=async()=>{for(let i=0;i<80;i++)await Promise.resolve();};
 assert.equal(phase(),'menu');click('tutorial');assert.equal(phase(),'tutorial');
 for(let i=1;i<=6;i++){assert.ok(ui.innerHTML.includes(i+' / 6'));if(i<6)click('tutorial-next');}
 click('tutorial-back');assert.ok(ui.innerHTML.includes('5 / 6'));click('setup');
 assert.equal(phase(),'setup');assert.equal((ui.innerHTML.match(/data-action="animal"/g)||[]).length,8);
 click('animal',{value:'0'});assert.equal((ui.innerHTML.match(/class="ability-bubble /g)||[]).length,5);
 assert.ok(ui.innerHTML.includes('Strong start'));click('animal',{value:'0'});assert.ok(!ui.innerHTML.includes('ability-bubbles'));
 click('pick-team',{value:'1'});click('animal',{value:'3'});assert.equal((ui.innerHTML.match(/class="ability-bubble /g)||[]).length,5);
 click('start');assert.equal(phase(),'ready');const firstArena=ui.innerHTML.match(/data-arena="([^"]+)"/)[1];assert.ok(['jungle','savanna','tundra','desert','coast'].includes(firstArena));
 assert.equal((ui.innerHTML.match(/data-action="move"/g)||[]).length,8);
 click('question');assert.ok(ui.innerHTML.includes('data-arena="'+firstArena+'"'));assert.equal(phase(),'question');assert.equal((ui.innerHTML.match(/class="battle-option /g)||[]).length,4);
 click('reveal');assert.equal(phase(),'mark');assert.equal((ui.innerHTML.match(/class="battle-option correct/g)||[]).length,1);
 click('correct',{team:'0'});click('correct',{team:'1'});click('qualify');assert.equal(phase(),'choose');
 click('move',{team:'0',move:'2'});click('move',{team:'1',move:'1'});click('lock');assert.equal(phase(),'coin');await settle();assert.equal(phase(),'ready');
 click('question');click('reveal');click('qualify');assert.equal(phase(),'ready');assert.ok(ui.innerHTML.includes('Neither team'));
 click('question');click('reveal');click('correct',{team:'0'});click('qualify');click('move',{team:'0',move:'1'});click('lock');await settle();assert.equal(phase(),'ready');
 click('end');assert.equal(phase(),'won');click('again');assert.equal(phase(),'menu');click('setup');click('start');assert.equal(phase(),'ready');assert.notEqual(ui.innerHTML.match(/data-arena="([^"]+)"/)[1],firstArena);
 for(const id of ['jungle','savanna','tundra','desert','coast'])assert.ok(fs.existsSync(path.join(root,'assets/animal-battle','arena-'+id+'.webp')));assert.ok(fs.existsSync(path.join(root,'assets/animal-battle','battle-theme.mp3')));handlers.sound();assert.equal(sound.textContent,'Sound off');
}
uiTest().then(()=>console.log('PASS: Animal Battle — 48 unique tiered questions, 8 animals, coin ordering, defence, cooldowns, charge, passives, effects state, 600 randomized complete battles and teacher UI.')).catch(e=>{console.error(e);process.exitCode=1;});
