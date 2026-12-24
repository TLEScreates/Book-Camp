const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.join(__dirname,'../grades/5-6/big-pumpkin'),C=require(path.join(base,'garden-core.js')),Q=require(path.join(base,'garden-questions.js'));
const seed=(n=7)=>()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296);
assert.equal(Q.length,120);assert.equal(new Set(Q.map(q=>q.en)).size,120);
assert.deepEqual(Q.reduce((a,q)=>(a[q.level]=(a[q.level]||0)+1,a),{}),{E:24,M:66,H:30});
assert.ok(Q.every(q=>q.ko&&q.options.length===4&&new Set(q.options).size===4&&q.options.every(o=>!/[가-힣]/.test(o))));
for(const n of [2,3,4,5,6])for(const r of C.LENGTHS){
 const m=C.createMatch(n,r,Q,seed(n+r));const ids=[];while(C.nextQuestion(m)){const q=m.question;ids.push(q.id);assert.equal(q.options[q.correct],Q.find(x=>x.id===q.id).options[0]);}
 assert.equal(ids.length,r);assert.equal(new Set(ids).size,r);assert.equal(m.teams.length,n);
}
function fresh(teamCount=3){let m=C.createMatch(teamCount,5,Q,seed());C.nextQuestion(m);C.mark(m,[0]);C.beginTurn(m);m.teams[0].score=200;m.turn.tokens.length=0;return m;}
function put(m,type,id=0,part=null){let t=m.teams[m.turn.team],g=C.field(m,t),p=g.plots[id];p.depth=0;p.max=5;p.closed=false;m.turn.tokens.unshift({type,part,plot:id,depth:1});return C.dig(m,id);}
let m=fresh();assert.equal(C.dig(m,0).remaining,2);assert.equal(m.start.plots[0].depth,1);assert.equal(m.teams[1].score,0);assert.ok(C.timeout(m));assert.equal(m.turn.remaining,1);assert.ok(C.timeout(m));assert.equal(C.dig(m,1),null);C.endTurn(m);C.mark(m,[1]);C.beginTurn(m);assert.equal(m.start.plots[0].depth,1);assert.equal(m.turn.team,1);assert.equal(m.teams[1].powers.length,0);
m=fresh();let r=put(m,'zombie');assert.equal(r.delta,-30);assert.equal(m.teams[0].zombies,2);assert.equal(m.turn.tokens.filter(x=>x.type==='zombie').length,2);assert.equal(C.danger(m.teams[0],m.start,m.start.plots[0]),1);assert.equal(m.teams[1].zombies,1);
m.teams[0].powers.push('zombie');assert.equal(Object.values(C.markers(m)).flat().filter(x=>x==='zombie').length,1);
for(let count=1;count<=9;count++){m=fresh();const t=m.teams[0];t.zombies=count;t.powers=['zombie'];m.turn.tokens=Array.from({length:count},(_,i)=>({type:'zombie',plot:i,depth:1}));assert.equal(Object.values(C.markers(m)).flat().filter(x=>x==='zombie').length,Math.max(1,Math.floor(count/2)));}
m=fresh();r=put(m,'bat');assert.equal(m.turn.remaining,1);m=fresh();m.turn.remaining=1;put(m,'bat');assert.ok(m.teams[0].skipNext);C.endTurn(m);C.mark(m,[0]);assert.equal(C.beginTurn(m).remaining,2);
m=fresh();m.teams[0].powers=['bat'];r=put(m,'bat');assert.ok(r.protected);assert.equal(m.turn.remaining,2);
m=fresh();r=put(m,'ghost');assert.equal(r.delta,-30);assert.equal(m.teams[0].ghostShallow,true);assert.ok(m.turn.tokens.filter(x=>x.type==='ghost').every(x=>x.depth<=2));m.teams[0].powers=['ghost'];const marked=Object.keys(C.markers(m)).filter(k=>C.markers(m)[k].includes('ghost'));assert.equal(marked.length,4);assert.ok(marked.includes(String(m.turn.tokens.find(x=>x.type==='ghost').plot)));
m=fresh();r=put(m,'vampire');assert.equal(r.delta,-50);assert.equal(r.scoreBefore,200);assert.equal(r.scoreAfter,150);assert.equal(r.targetBefore,0);assert.equal(r.targetAfter,50);assert.equal(m.teams[r.target].score,50);assert.equal(m.teams.reduce((n,t)=>n+t.score,0),200);
m=fresh();m.teams[0].powers=['vampire'];r=put(m,'vampire');assert.ok(r.chooseTeam);assert.equal(C.dig(m,1),null);assert.equal(C.transfer(m,0),null);const x=C.transfer(m,2);assert.equal(x.amount,25);assert.equal(x.scoreBefore,200);assert.equal(x.scoreAfter,175);assert.equal(x.targetBefore,0);assert.equal(x.targetAfter,25);assert.equal(m.teams[2].score,25);assert.equal(m.teams[0].score,175);assert.equal(m.turn.awaiting,null);
m=fresh();put(m,'spider');assert.equal(m.start.plots[0].closed,true);assert.equal(C.canDig(m.start.plots[0],m.teams[1]),false);m.teams[2].powers=['spider'];assert.equal(C.canDig(m.start.plots[0],m.teams[2]),true);assert.equal(m.communal.plots[0].closed,false);
m=fresh();m.rng=()=>.99;m.teams[0].score=0;r=C.dig(m,1);assert.equal(r.kind,'loot');const earned=r.delta;put(m,'witch',0);assert.equal(m.teams[0].score,Math.ceil(earned/2));m.turn.tokens.length=0;const prev=m.teams[0].score;r=C.dig(m,2);assert.equal(m.teams[0].score,prev+r.delta);assert.equal(m.teams[0].score,Math.ceil(m.turn.earned/2));
m=fresh();m.teams[0].powers=['witch'];put(m,'witch');assert.equal(m.teams[0].boost,true);m.turn.tokens.length=0;m.rng=()=>.99;r=C.dig(m,1);assert.equal(r.delta,r.base*2);assert.equal(m.teams[0].boost,false);
m=fresh();m.turn.cursed=true;m.teams[0].boost=true;r=put(m,'skeleton',0,'head');assert.equal(r.delta,150);assert.equal(r.boneAward,150);assert.equal(r.scoreBefore,200);assert.equal(r.scoreAfter,350);assert.equal(m.teams[0].boost,true);
m=fresh();m.teams[0].bones=['head','shoulders','knees'];r=put(m,'skeleton',0,'toes');assert.ok(r.wipe);assert.equal(r.boneAward,150);assert.equal(r.beforeWipe,350);assert.equal(r.wipeAmount,350);assert.equal(r.scoreAfter,0);assert.equal(m.teams[0].score,0);assert.deepEqual(m.teams[0].bones,[]);assert.deepEqual(m.turn.tokens.filter(x=>x.type==='skeleton').map(x=>x.part).sort(),C.BONES.slice().sort());
m=fresh();m.teams[0].powers=['skeleton'];m.teams[0].bones=['head'];m.turn.tokens=[{type:'skeleton',plot:4,depth:1,part:'knees'},{type:'skeleton',plot:9,depth:2,part:'toes'}];assert.deepEqual(C.markers(m),{4:['skeleton'],9:['skeleton']});
m=fresh();m.rng=()=>0;r=C.dig(m,0);assert.equal(r.kind,'power');assert.equal(r.base,50);assert.equal(r.delta,50);assert.deepEqual(m.teams[0].powers,['zombie']);r=C.dig(m,1);assert.equal(r.kind,'power');assert.equal(m.teams[0].powers.length,2);assert.equal(m.teams[1].powers.length,0);
m=fresh();const t=m.teams[0];t.powers=['ghost'];t.bones=['head'];for(const p of m.start.plots)p.depth=p.max;
assert.equal(C.advanceGardenIfNeeded(m),true);assert.equal(t.location,'communal');assert.equal(t.score,200);assert.deepEqual(t.powers,['ghost']);assert.deepEqual(t.bones,['head']);const tokens=t.communalTokens;C.endTurn(m);C.mark(m,[0]);C.beginTurn(m);assert.equal(m.turn.tokens,tokens);assert.equal(m.turn.tokens,t.communalTokens);
C.endTurn(m);C.mark(m,[1]);C.beginTurn(m);assert.equal(m.teams[1].location,'communal');assert.notEqual(m.turn.tokens,tokens);assert.equal(C.field(m,t),C.field(m,m.teams[1]));
for(const p of m.communal.plots)p.depth=p.max;const old=m.communal;assert.ok(C.advanceGardenIfNeeded(m));assert.notEqual(m.communal,old);assert.equal(m.communal.generation,1);assert.equal(t.score,200);
let total=0,counts={},communalVisits=0;
for(let run=0;run<180;run++){
 const rng=seed(run+30),m=C.createMatch(2+run%5,C.LENGTHS[run%3],Q,rng);
 while(C.nextQuestion(m)){
 C.mark(m,m.teams.filter(()=>rng()>.1).map(t=>t.id));
 while(C.beginTurn(m)){
 const t=m.teams[m.turn.team];while(m.turn.remaining){C.advanceGardenIfNeeded(m);if(rng()<.06){C.timeout(m);continue;}const g=C.field(m,t),p=g.plots.filter(p=>C.canDig(p,t));assert.ok(p.length);const r=C.dig(m,p[Math.floor(rng()*p.length)].id);assert.ok(r);total++;counts[r.kind]=(counts[r.kind]||0)+1;if(r.chooseTeam){assert.ok(C.transfer(m,m.teams.find(x=>x.id!==t.id).id));}assert.ok(m.teams.every(x=>x.score>=0&&x.powers.length===new Set(x.powers).size&&x.bones.length<4));assert.ok(g.plots.every(p=>p.depth<=p.max));}
 if(t.location==='communal')communalVisits++;
 assert.ok(C.endTurn(m));}
 }
 assert.ok(C.winners(m).every(w=>w.score===Math.max(...m.teams.map(t=>t.score))));
}
assert.ok(total>5000&&counts.monster>100&&counts.power>50&&communalVisits>0);
console.log('Core: configurations, 120 questions, shared depths, private powers/monsters, all 7 counters, timers, skeleton reset, communal migration/fixed tokens, '+total+' randomized digs, '+communalVisits+' communal turns.');
// Run actual teacher UI controller against a small deterministic DOM/event harness.
let captured,now=500,interval;const listeners={},elements=new Map();
function el(id){if(!elements.has(id))elements.set(id,{id,innerHTML:'',dataset:{},classList:{toggle(){},add(){},remove(){}},textContent:'',hidden:false,value:0,addEventListener(ev,fn){listeners[id+':'+ev]=fn;},setAttribute(){}});return elements.get(id);}
const c={...C,createMatch(...args){captured=C.createMatch(...args.slice(0,3),seed(82));return captured;}};
const document={hidden:false,querySelector:s=>el(s.slice(1)),addEventListener:(ev,fn)=>listeners['document:'+ev]=fn};
const sandbox={document,window:{GardenCore:c,GardenQuestions:Q,addEventListener(){},confirm:()=>true},localStorage:{getItem:()=>null,setItem(){}},performance:{now:()=>now},setInterval:fn=>(interval=fn,1),confirm:()=>true,console};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(path.join(base,'garden-game.js'),'utf8'),sandbox);
const ui=el('garden-ui'),phase=()=>ui.dataset.phase,click=(act,extra={})=>listeners['garden-ui:click']({target:{closest:()=>({dataset:{act,...extra},disabled:false})}}),advance=ms=>{now+=ms;interval();};
assert.equal(phase(),'menu');click('tutorial');for(let i=0;i<9;i++)click('tutorial-next');assert.equal(phase(),'setup');click('teams',{n:4});click('rounds',{n:5});click('start');assert.equal(captured.teams.length,4);assert.equal(captured.rounds,5);assert.equal(phase(),'ready');
assert.equal((ui.innerHTML.match(/data-plot="/g)||[]).length,48);click('question');assert.equal(phase(),'question');assert.match(el('overlay').innerHTML,/question-ko/);click('reveal');assert.equal(phase(),'mark');click('all-correct');assert.equal(phase(),'turn-ready');assert.equal(captured.queue.length,3);click('dig-ready');assert.equal(phase(),'dig');assert.equal(captured.turn.remaining,3);captured.turn.tokens.length=0;click('dig',{plot:0});assert.equal(phase(),'result');assert.equal(captured.start.plots[0].depth,1);assert.equal(captured.turn.remaining,2);click('dig',{plot:1});assert.equal(captured.start.plots[1].depth,0);click('continue');assert.equal(phase(),'dig');advance(10000);assert.equal(phase(),'result');assert.equal(captured.turn.remaining,1);advance(1501);assert.equal(phase(),'dig');advance(10000);advance(1501);assert.equal(phase(),'turn-ready');assert.equal(captured.queue.length,2);
// Restart, no-answer shortcuts and end-of-match rankings.
listeners['restart:click']();assert.equal(phase(),'setup');click('start');for(let i=0;i<5;i++){click('question');click('reveal');click('all-wrong');}assert.equal(phase(),'end');assert.match(el('overlay').innerHTML,/It’s a tie!/);
console.log('UI: 9 tutorial slides, setup, 48 plots, question/reveal/mark, all-correct/incorrect, 10-second timeout, overlay lock, turn flow, restart and rankings passed.');

// Controlled UI discoveries and pausable inventory.
function startOne(){listeners['restart:click']();click('start');click('question');click('reveal');click('mark',{team:0});click('accept');click('dig-ready');assert.equal(phase(),'dig');captured.teams[0].score=200;captured.turn.tokens.length=0;}
function force(type,part){captured.turn.tokens=[{type,plot:0,depth:1,part}];click('dig',{plot:0});assert.equal(phase(),'result');}
startOne();advance(3000);click('inspect-team',{team:0});assert.match(el('overlay').innerHTML,/Wiener Dogs/);assert.match(el('overlay').innerHTML,/Skeleton bones/);advance(40000);assert.equal(captured.turn.remaining,3);click('dig',{plot:0});assert.equal(captured.start.plots[0].depth,0);click('close-inventory');advance(6900);assert.equal(phase(),'dig');advance(101);assert.equal(phase(),'result');assert.equal(captured.turn.remaining,2);
startOne();force('zombie');assert.match(el('overlay').innerHTML,/200 → 170/);assert.doesNotMatch(el('overlay').innerHTML,/passline/);advance(60000);assert.equal(phase(),'result');click('continue');assert.equal(phase(),'dig');
startOne();captured.rng=()=>0;click('dig',{plot:0});assert.match(el('overlay').innerHTML,/Permanent treasure/);advance(60000);assert.equal(phase(),'result');click('continue');assert.equal(phase(),'dig');
startOne();force('vampire');assert.match(el('overlay').innerHTML,/vampire-wheel/);assert.match(el('overlay').innerHTML,/200 → 150/);assert.match(el('overlay').innerHTML,/receives 50/);click('continue');assert.equal(phase(),'result');advance(3001);assert.equal(phase(),'result');assert.equal(el('result-details').hidden,false);advance(60000);assert.equal(phase(),'result');assert.equal(captured.teams.reduce((s,t)=>s+t.score,0),200);click('continue');assert.equal(phase(),'dig');
startOne();captured.teams[0].powers=['vampire'];force('vampire');assert.match(el('overlay').innerHTML,/garlic-target/);click('garlic-target',{team:2});assert.doesNotMatch(el('overlay').innerHTML,/vampire-wheel/);assert.match(el('overlay').innerHTML,/200 → 175/);assert.match(el('overlay').innerHTML,/Team 3 receives 25/);assert.equal(captured.teams[2].score,25);advance(60000);assert.equal(phase(),'result');click('continue');assert.equal(phase(),'dig');
startOne();force('skeleton','head');assert.match(el('overlay').innerHTML,/200 → 350/);assert.match(el('overlay').innerHTML,/\(\+150\)/);advance(60000);assert.equal(phase(),'result');click('continue');assert.equal(phase(),'dig');
startOne();captured.teams[0].bones=['head','shoulders','knees'];force('skeleton','toes');assert.match(el('overlay').innerHTML,/bone-assembly/);assert.match(el('overlay').innerHTML,/Skeleton curse −350/);click('continue');assert.equal(phase(),'result');advance(2101);assert.equal(phase(),'result');assert.equal(el('result-details').hidden,false);assert.equal(captured.teams[0].score,0);advance(60000);assert.equal(phase(),'result');click('continue');assert.equal(phase(),'dig');
console.log('Polish: inventory pauses timer, monsters/powers/bones wait for Next, 150-point bones, fourth-bone assembly and wipe, vampire wheel and manual garlic transfers passed.');

// Voluntary one-way migration begins after half the questions are completed.
for(const rounds of C.LENGTHS){
 const m=C.createMatch(3,rounds,Q,seed(91));const half=Math.ceil(rounds/2);
 for(let n=1;n<=rounds;n++){
  C.nextQuestion(m);C.mark(m,[0]);const a=C.beginTurn(m);const t=m.teams[0];
  if(n<=half){assert.equal(C.canMoveToCommunal(m),false);assert.equal(C.moveToCommunal(m),false);assert.equal(t.location,'start');}
  else if(n===half+1){
   assert.equal(C.canMoveToCommunal(m),true);
   t.score=475;t.powers=['skeleton','vampire'];t.bones=['head','knees'];t.zombies=3;t.ghostShallow=true;t.boost=true;
   const depth=m.start.plots.map(p=>p.depth),digs=a.remaining;
   assert.ok(C.moveToCommunal(m));assert.equal(t.location,'communal');assert.equal(a.garden,'communal');assert.equal(a.remaining,digs);assert.equal(t.score,475);
   assert.deepEqual(t.powers,['skeleton','vampire']);assert.deepEqual(t.bones,['head','knees']);assert.equal(t.zombies,3);assert.ok(t.ghostShallow&&t.boost);
   assert.deepEqual(m.start.plots.map(p=>p.depth),depth);assert.equal(a.tokens,t.communalTokens);
   assert.equal(C.canMoveToCommunal(m),false);assert.equal(C.moveToCommunal(m),false);assert.equal(t.location,'communal');
  }else{assert.equal(t.location,'communal');assert.equal(C.canMoveToCommunal(m),false);assert.equal(a.tokens,t.communalTokens);}
  C.endTurn(m);
 }
}
for(const action of ['dig','timeout']){
 const m=C.createMatch(2,8,Q,seed(65));
 for(let i=0;i<5;i++)C.nextQuestion(m);
 C.mark(m,[0]);C.beginTurn(m);assert.equal(C.canMoveToCommunal(m),true);
 if(action==='dig')C.dig(m,0);else C.timeout(m);
 assert.equal(C.canMoveToCommunal(m),false);assert.equal(C.moveToCommunal(m),false);
}
// Another team's communal progress and fixed token layout survive joining.
{
 const m=C.createMatch(2,8,Q,seed(66));m.teams[1].location='communal';C.nextQuestion(m);C.mark(m,[1]);C.beginTurn(m);const tokens=m.turn.tokens;C.endTurn(m);m.communal.plots[0].depth=1;
 while(m.questionIndex<5)C.nextQuestion(m);C.mark(m,[0]);C.beginTurn(m);assert.ok(C.moveToCommunal(m));assert.equal(m.communal.plots[0].depth,1);assert.equal(m.teams[1].communalTokens,tokens);assert.notEqual(m.turn.tokens,tokens);
}
// UI: no timer in decision screen, cancel without moving, commit irreversible.
listeners['restart:click']();click('rounds',{n:8});click('start');
for(let i=0;i<4;i++){click('question');click('reveal');click('all-wrong');}
click('question');click('reveal');click('mark',{team:0});click('accept');
assert.equal(phase(),'turn-ready');assert.match(el('overlay').innerHTML,/Move to communal garden/);
click('offer-move');assert.equal(phase(),'confirm-move');assert.match(el('overlay').innerHTML,/cannot return/);advance(100000);assert.equal(captured.turn.remaining,3);
click('cancel-move');assert.equal(phase(),'turn-ready');assert.equal(captured.teams[0].location,'start');click('offer-move');click('commit-move');
assert.equal(phase(),'turn-ready');assert.equal(captured.teams[0].location,'communal');assert.match(ui.innerHTML,/garden-field communal/);assert.doesNotMatch(el('overlay').innerHTML,/Move to communal garden/);click('offer-move');assert.equal(phase(),'turn-ready');click('dig-ready');assert.equal(phase(),'dig');assert.equal(captured.turn.remaining,3);
assert.equal(C.POWERS.bat.name,'Golden Face Mask');assert.equal(C.POWERS.vampire.name,'Stinky Garlic');
const hub=fs.readFileSync(path.join(base,'../index.html'),'utf8');assert.equal((hub.match(/class="story-card /g)||[]).length,5);assert.match(hub,/<a class="story-card story-pumpkin" href="big-pumpkin\/index\.html">/);assert.match(hub,/<a class="story-card story-secret-pizza" href="secret-pizza-party\/index\.html">/);assert.match(hub,/hub-theme-toggle/);
const book=fs.readFileSync(path.join(base,'index.html'),'utf8');assert.match(book,/pumpkin-hub.css/);assert.match(book,/garden-dig.html/);assert.match(book,/Monster Hunt/);
for(const [html,dir] of [[hub,path.join(base,'..')],[book,base]])for(const [,src] of html.matchAll(/(?:src|href)="([^"#]+)"/g)){const file=path.resolve(dir,src.split('?')[0]);assert.ok(fs.existsSync(file),'Missing '+src);}
console.log('Halfway move: all three match lengths, transfer preservation, no return, shared communal progress, cancel/commit, timer protection and new hub assets verified.');
