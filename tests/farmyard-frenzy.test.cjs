const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../grades/5-6/click-clack-moo');
const C=require(dir+'/frenzy-core.js'),script=fs.readFileSync(dir+'/frenzy-game.js','utf8'),css=fs.readFileSync(dir+'/frenzy.css','utf8');
const mapping=vm.runInNewContext('('+script.match(/const placeKeys=(\{[^;]+\});/)[1]+')');
const asset=(key)=>assert.ok(fs.statSync(path.join(dir,'../../../assets/farmyard',key+'.webp')).size>100,key);
for(const stage of C.STAGES){for(const name of [...stage.places,...stage.sort,stage.collection])asset(mapping[name]);for(const a of C.ANIMALS)asset(stage.id+'-'+a);for(const k of stage.items)asset(k);}
asset('typewriter');assert.equal(C.SCHEDULE.length,12);
function solve(t,fn=(a,id)=>a.kind==='switch'?C.toggle(t,a.key):a.kind==='tap'?C.tap(t,id):C.drop(t,id,a.to)){
 while(!t.solved){const line=C.pending(t)[0],a=line.actions.find(a=>a.left>0),p=t.pieces.find(p=>p.key===a.key&&!p.used);assert.ok(a.kind==='switch'||p,'solvable piece');const n=C.completedActions(t);assert.equal(fn(a,p?.id).status,'ok');assert.equal(C.completedActions(t),n+1);}
}
let tested=0;
for(let level=1;level<=5;level++)for(const kind of C.SCHEDULE)for(let seed=1;seed<=40;seed++){
 let total=null,lines=null,prompts=new Set();
 for(let team=0;team<3;team++){
  const t=C.buildTask(level,seed,seed,team,0,kind);
  assert.equal(t.kind,kind);assert.ok(t.steps.every(s=>s.text.endsWith('.')&&s.hint.trim()&&s.actions.length));
  assert.equal(t.pieces.length,new Set(t.pieces.map(p=>p.id)).size);
  assert.equal(t.targets.length,new Set(t.targets.map(p=>p.id)).size);
  assert.equal(t.stage,C.stageOf(level));
  assert.ok(t.pieces.length<=8);assert.ok(t.targets.length+t.switches.length<=4);
  const actions=C.totalActions(t);
  if(total===null){total=actions;lines=t.steps.length;}else{assert.equal(actions,total);assert.equal(t.steps.length,lines);}
  prompts.add(t.steps.map(s=>s.text).join(' '));
  if(t.kind==='touch'){const bad=t.pieces.find(p=>!t.steps.some(s=>s.actions.some(a=>a.key===p.key)));if(bad)assert.equal(C.tap(t,bad.id).status,'wrong');}
  if(t.kind==='switch'){const bad=t.switches.find(s=>!s.required);if(bad)assert.equal(C.toggle(t,bad.id).status,'wrong');}
  if(t.kind==='sequence'&&t.steps.length>1){const a=t.steps[1].actions[0],p=t.pieces.find(p=>p.key===a.key);assert.equal(C.drop(t,p.id,a.to).status,'wrong');}
  solve(t);assert.equal(C.pending(t).length,0);assert.equal(C.completedActions(t),actions);assert.equal(C.drop(t,t.pieces[0]?.id,t.targets[0]?.id).status,'ignored');tested++;
 }
 assert.equal(prompts.size,3,'different instructions '+kind+' level '+level+' seed '+seed);
}
function start(g){
 const ts=C.active(g);
 assert.equal(C.startHeat(g),false);
 for(const t of ts.slice(0,-1))assert.ok(C.ready(g,t));
 assert.equal(C.startHeat(g),false);
 assert.ok(C.ready(g,ts.at(-1)));assert.ok(C.allReady(g));assert.ok(C.startHeat(g));assert.equal(C.startHeat(g),false);
}
function solveFor(g,t){
 solve(t.task,(a,id)=>{const res=a.kind==='switch'?C.toggle(t.task,a.key):a.kind==='tap'?C.tap(t.task,id):C.drop(t.task,id,a.to);C.recordAction(t,res);return res;});
 return C.complete(g,t);
}
let configurations=0;
for(const mode of [1,2,3])for(const duration of [30,60])for(let seed=1;seed<=12;seed++){
 const counts=[2,3,4,2,5,1],g=C.game({mode,duration,playerCounts:counts,seed});assert.equal(g.num,mode*2);assert.equal(g.duration,duration);assert.equal(g.rounds,undefined);
 for(let cycle=1;cycle<=6;cycle++){
  assert.equal(g.cycle,cycle);const seen=[];
  for(let heat=0;heat<(mode===1?1:2);heat++){
   const ts=C.active(g);assert.equal(ts.length,mode===3?3:2);seen.push(...ts.map(t=>t.id));
   assert.ok(ts.every(t=>t.players.find(p=>p.number===t.player).turns===Math.min(...t.players.map(p=>p.turns))));
   assert.ok(ts.every(t=>t.state==='waiting'));start(g);
   const [first,other]=ts,otherScore=other.score;
   for(let i=0;i<2;i++)assert.ok(solveFor(g,first));
   assert.equal(first.level,C.levelOf(first.score));assert.equal(other.score,otherScore);
   const otherTime=other.remaining;for(let i=0;i<duration/2;i++)C.penalty(first);
   assert.equal(first.state,'sleeping');assert.equal(other.remaining,otherTime);assert.equal(other.state,'playing');assert.equal(C.complete(g,first),null);
   assert.equal(C.ready(g,first),false);assert.equal(C.next(g),false);
   for(const t of ts.slice(1)){C.tick(t,duration*1000);assert.equal(t.state,'sleeping');}
   assert.ok(C.allSleeping(g));
   const predicted=C.upcomingAssignments(g);assert.ok(C.next(g));
   assert.deepEqual(C.active(g).map(t=>({id:t.id,player:t.player})),predicted);
  }
  assert.equal(new Set(seen).size,g.num);
  for(const t of g.teams){assert.equal(t.turns,cycle);assert.ok(Math.max(...t.players.map(p=>p.turns))-Math.min(...t.players.map(p=>p.turns))<=1);}
 }
 // No arbitrary round limit. First to finish Capital Hill ends the match instantly.
 start(g);const winner=C.active(g)[0];while(!g.ended)assert.ok(solveFor(g,winner));
 assert.equal(winner.score,25);assert.equal(g.winner,winner.id);assert.equal(winner.level,5);assert.equal(winner.stage,3);assert.ok(C.active(g).every(t=>t.state==='finished'));assert.equal(C.next(g),false);
 configurations++;
}
assert.equal(C.game({duration:90}).duration,30);
// Known high and low teams. First full pass must precede the performance grouping.
const bracket=C.game({mode:3,playerCounts:[3,3,3,3,3,3],seed:11});
for(let heat=0;heat<2;heat++){
 assert.deepEqual(C.active(bracket).map(t=>t.id),heat?[3,4,5]:[0,1,2]);
 start(bracket);for(const t of C.active(bracket)){for(let i=0;i<([0,2,3].includes(t.id)?4:1);i++)solveFor(bracket,t);C.lock(t);}
 C.next(bracket);
}
assert.deepEqual(bracket.heats,[[0,2,3],[1,4,5]]);
// Calibrated 2v2: best match is 1/3 and 2/4, strong players first.
const pairs=C.game({mode:2,playerCounts:[2,2,2,2],seed:9});
for(let heat=0;heat<4;heat++){
 start(pairs);for(const t of C.active(pairs)){
  t.performance.correct=1;t.performance.work=[[9,8],[1,2],[10,9],[2,3]][t.id][t.player-1];C.lock(t);
 }
 C.next(pairs);
 if(heat===1)assert.deepEqual(pairs.heats,[[0,1],[2,3]]);
}
assert.deepEqual(pairs.heats,[[0,2],[1,3]]);
// Individual matching stays inactive until every student has played. When
// calibrated, closest eligible players are chosen instead of fixed numbers.
const duel=C.game({mode:1,playerCounts:[2,2],seed:3});
for(let i=0;i<2;i++){
 start(duel);assert.ok(C.active(duel).every(t=>t.player===i+1));
 for(const t of C.active(duel)){t.performance.correct=1;t.performance.work=[[10,1],[1,10]][t.id][i];C.lock(t);}
 C.next(duel);
}
assert.deepEqual(C.active(duel).map(t=>t.player),[1,2]);
start(duel);C.active(duel).forEach(C.lock);C.next(duel);
assert.deepEqual(C.active(duel).map(t=>t.player),[2,1]);
// Roster changes keep points and invalidate readiness; new players get priority.
const roster=C.game({mode:1,playerCounts:[2,3]});
start(roster);solveFor(roster,C.active(roster)[0]);C.active(roster).forEach(C.lock);C.next(roster);
const before=roster.teams[0];assert.equal(before.score,1);assert.ok(C.ready(roster,before));
assert.ok(C.resizeRoster(roster,before,3));assert.equal(before.score,1);assert.equal(before.ready,false);assert.equal(before.players.length,3);
assert.ok(C.resizeRoster(roster,before,1));assert.equal(before.players.length,1);assert.equal(before.player,1);assert.equal(before.score,1);
assert.match(script,/contextmenu.*preventDefault/);assert.match(script,/gesturestart.*preventDefault/);assert.match(script,/pointercancel/);assert.match(script,/setPointerCapture/);
assert.match(css,/\.farm-lane \.writer-paper/);assert.match(css,/flex-direction:column;flex-wrap:nowrap/);assert.doesNotMatch(css,/typed-line/);assert.match(css,/touch-action:none/);
assert.match(fs.readFileSync(dir+'/how-to-play.html','utf8'),/farmyard-frenzy.html\?practice=1/);
console.log('PASS: '+tested+' solvable varied tasks, '+configurations+' mode/time/seed configurations, six full rotation cycles, independent clocks, fair unequal rosters, immediate victory at 25, calibrated team/player matching and roster edits.');
// Deterministic DOM and pointer capture harness: exercise the actual browser
// controller with three simultaneous touch IDs, separate targets and clocks.
// A real Chromium executable is not required to run this regression suite.
function browserHarness(practice=false){
 let now=0,serial=0,gameRef=null,practiceRef=null;
 const events=new Map(),scheduled=new Map(),winEvents=new Map(),storage=new Map();
 const advance=ms=>{const end=now+ms;for(;;){const next=[...scheduled].filter(([id,x])=>x.at<=end).sort((a,b)=>a[1].at-b[1].at||a[0]-b[0])[0];if(!next)break;const[id,x]=next;now=x.at;if(x.repeat)x.at+=x.repeat;else scheduled.delete(id);x.fn();}now=end;};
 function later(fn,ms,repeat=0){const id=++serial;scheduled.set(id,{fn,at:now+ms,repeat});return id;}
 class El{
  constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.parentElement=null;this.dataset={};this.attrs={};this.listeners={};this._classes=new Set();this.style={setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}};this.classList={add:(...xs)=>xs.forEach(x=>this._classes.add(x)),remove:(...xs)=>xs.forEach(x=>this._classes.delete(x)),toggle:(x,b)=>{const v=b===undefined?!this._classes.has(x):b;v?this._classes.add(x):this._classes.delete(x);return v;},contains:x=>this._classes.has(x)};this.hidden=false;this.disabled=false;this._text='';this._html='';this.captured=new Set();this.scrollHeight=0;this.clientHeight=100;}
  set className(v){this._classes=new Set(v.split(/\s+/).filter(Boolean));}get className(){return [...this._classes].join(' ');}
  setAttribute(k,v){v=String(v);this.attrs[k]=v;if(k==='id')this.id=v;if(k==='value')this.value=v;if(k==='class')this.className=v;if(k==='disabled')this.disabled=true;if(k==='hidden')this.hidden=true;if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]=v;}
  removeAttribute(k){delete this.attrs[k];if(k.startsWith('data-'))delete this.dataset[k.slice(5)];}
  append(el){el.parentElement=this;this.children.push(el);}
  remove(){const p=this.parentElement;if(p){p.children=p.children.filter(c=>c!==this);this.parentElement=null;}}
  get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
  set textContent(v){this._text=String(v);this.children=[];this._html='';}
  get innerHTML(){return this._html;}
  set innerHTML(html){this._text='';this._html=String(html);this.children=[];const stack=[this];
   for(const token of html.matchAll(/<\/?[a-z][^>]*>|[^<]+/gi)){
    const str=token[0];if(!str.startsWith('<')){stack.at(-1)._text+=str;continue;}
    if(str.startsWith('</')){if(stack.length>1)stack.pop();continue;}
    const m=str.match(/^<([a-z][\w-]*)([\s\S]*?)>$/i);if(!m)continue;const el=new El(m[1]);
    for(const a of m[2].matchAll(/([\w:-]+)(?:="([^"]*)")?/g))el.setAttribute(a[1],a[2]??'');
    stack.at(-1).append(el);
    if(!['img','input','br','hr','meta','link'].includes(m[1].toLowerCase()))stack.push(el);
   }
  }
  matches(sel){
   if(sel.includes(','))return sel.split(',').some(s=>this.matches(s.trim()));
   const parts=sel.trim().split(/\s+/);if(parts.length>1){if(!this.matches(parts.pop()))return false;let a=this.parentElement;while(a){if(a.matches(parts.join(' ')))return true;a=a.parentElement;}return false;}
   const tag=sel.match(/^[a-z][\w-]*/i);if(tag&&this.tagName!==tag[0].toUpperCase())return false;
   const id=sel.match(/#([\w-]+)/);if(id&&this.id!==id[1])return false;
   for(const c of sel.matchAll(/\.([\w-]+)/g))if(!this.classList.contains(c[1]))return false;
   for(const a of sel.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)){if(!(a[1] in this.attrs)||(a[2]!==undefined&&this.attrs[a[1]]!==a[2]))return false;}
   return true;
  }
  querySelectorAll(sel){return this.children.flatMap(c=>[...(c.matches(sel)?[c]:[]),...c.querySelectorAll(sel)]);}
  querySelector(sel){return this.querySelectorAll(sel)[0]||null;}
  closest(sel){for(let a=this;a;a=a.parentElement)if(a.matches(sel))return a;return null;}
  contains(el){for(let a=el;a;a=a.parentElement)if(a===this)return true;return false;}
  addEventListener(type,fn){(this.listeners[type]||=[]).push(fn);}
  emit(type,e={}){e.target??=this;e.preventDefault??=()=>{};for(const fn of this.listeners[type]||[])fn(e);}
  focus(){}
  setPointerCapture(id){this.captured.add(id);}
  hasPointerCapture(id){return this.captured.has(id);}
  releasePointerCapture(id){this.captured.delete(id);this.emit('lostpointercapture',{pointerId:id});}
  getBoundingClientRect(){
   const lane=this.closest('[data-lane]'),field=this.closest('.lane-field'),offset=lane?+lane.dataset.lane*500:0;
   if(this===field)return {left:offset,top:0,right:offset+480,bottom:360,width:480,height:360};
   const isZone=this.matches('[data-zone]'),nodes=lane?.querySelectorAll(isZone?'[data-zone]':'[data-piece]')||[],i=nodes.indexOf(this),left=offset+10+Math.max(0,i%4)*110,top=isZone?20:200+Math.floor(Math.max(0,i)/4)*70;
   return {left,top,width:100,height:60,right:left+100,bottom:top+60};
  }
  cloneNode(deep){const x=new El(this.tagName);Object.entries(this.attrs).forEach(([k,v])=>x.setAttribute(k,v));x._text=this._text;if(deep)this.children.forEach(c=>x.append(c.cloneNode(true)));return x;}
  play(){return Promise.resolve();}pause(){}load(){}
 }
 const body=new El('body');body.innerHTML='<div id="app"></div><div id="overlay"></div><div id="announcer"></div><input id="music-volume"><input id="effect-volume"><button id="mute"></button><button id="pause-game"></button><button id="restart"></button>';
 const doc={body,hidden:false,querySelector:s=>body.querySelector(s),addEventListener:(k,f)=>events.set(k,f)};
 const api={...C,game:o=>(gameRef=C.game({...o,seed:12})),buildTask:(...args)=>(practiceRef=C.buildTask(...args))};
 const win={FarmFrenzy:api,location:{search:practice?'?practice=1':''},addEventListener:(k,f)=>winEvents.set(k,f)};
 vm.runInNewContext(script,{window:win,document:doc,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},performance:{now:()=>now},setTimeout:(fn,ms)=>later(fn,ms),clearTimeout:id=>scheduled.delete(id),setInterval:(fn,ms)=>later(fn,ms,ms),clearInterval:id=>scheduled.delete(id),requestAnimationFrame:fn=>fn(),Audio:El,Image:El,URLSearchParams,getComputedStyle:()=>({fontSize:'20px'}),Math});
 const get=s=>doc.querySelector(s),click=el=>{assert.ok(el);el.emit('click',{target:el,detail:1});},lane=id=>get('[data-lane="'+id+'"]'),field=id=>lane(id).querySelector('.lane-field');
 const pos=el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};};
 const q=(id,sel)=>lane(id).querySelector(sel);
 const emit=(type,id,el,p,xy=pos(el))=>field(id).emit(type,{target:el,button:0,pointerId:p,clientX:xy.x,clientY:xy.y});
 const pEl=(id,p)=>q(id,'[data-piece="'+p+'"]'),zEl=(id,z)=>q(id,'[data-zone="'+z+'"]');
 const down=(id,p,pointer)=>emit('pointerdown',id,pEl(id,p),pointer);
 const move=(id,z,pointer)=>emit('pointermove',id,zEl(id,z),pointer);
 const up=(id,z,pointer)=>emit('pointerup',id,zEl(id,z),pointer);
 const drag=(id,p,z,pointer=1)=>{down(id,p,pointer);move(id,z,pointer);up(id,z,pointer);};
 const tap=(id,a,pointer=1)=>{emit('pointerdown',id,a,pointer);emit('pointerup',id,a,pointer);};
 const setting=(k,v)=>click(get('[data-setting="'+k+'"][data-value="'+v+'"]'));
 return {get,click,setting,lane,field,q,pEl,zEl,down,move,up,drag,tap,advance,events,emit,game:()=>gameRef,practice:()=>practiceRef};
}
const ui=browserHarness();
ui.setting('mode',3);assert.equal(ui.get('#setup-rosters').querySelectorAll('[data-roster-input]').length,6);ui.get('[data-roster-input="0"]').value='3';ui.click(ui.get('#start'));let g=ui.game();
assert.equal(g.num,6);assert.equal(g.teams[0].players.length,3);assert.equal(ui.q(0,'.lane-player').textContent,'Player 1');assert.match(ui.q(0,'.lane-up-next').textContent,/Team 4 · Player 1/);assert.match(ui.q(0,'.typewriter-dock').style['--scene'],/farm-scene/);assert.equal(ui.q(0,'.lane-field').style['--scene'],undefined);ui.advance(10000);assert.ok(C.active(g).every(t=>t.state==='waiting'));
ui.click(ui.q(0,'.lane-ready'));ui.click(ui.q(1,'.lane-ready'));ui.advance(5000);assert.ok(C.active(g).every(t=>t.state==='waiting'));ui.click(ui.q(2,'.lane-ready'));assert.equal(ui.q(0,'.countdown-number').textContent,'3');ui.advance(3000);
assert.equal(C.active(g).length,3);assert.ok(C.active(g).every(t=>t.state==='playing'));
const [a,b,c]=C.active(g);
const pick=t=>{const ac=C.pending(t.task)[0].actions[0];return {p:t.task.pieces.find(p=>p.key===ac.key&&!p.used).id,z:ac.to};};
const aa=pick(a),bb=pick(b),cc=pick(c);
ui.down(a.id,aa.p,10);ui.down(b.id,bb.p,11);ui.down(c.id,cc.p,12);
assert.ok(ui.field(a.id).captured.has(10)&&ui.field(b.id).captured.has(11)&&ui.field(c.id).captured.has(12));
ui.move(a.id,aa.z,10);ui.move(b.id,bb.z,11);ui.move(c.id,cc.z,12);
ui.up(a.id,aa.z,10);assert.equal(a.score,1);assert.equal(b.score,0);assert.equal(c.score,0);
assert.ok(ui.field(b.id).captured.has(11));assert.ok(ui.field(c.id).captured.has(12));
ui.emit('pointercancel',b.id,ui.pEl(b.id,bb.p),11);assert.equal(b.score,0);assert.ok(!ui.field(b.id).captured.has(11));
ui.up(c.id,cc.z,12);assert.equal(c.score,1);ui.drag(b.id,bb.p,bb.z,13);assert.equal(b.score,1);
assert.equal(ui.q(a.id,'.lane-score').textContent,'1 pts');
// Next task is touch: spam a wrong animal 15 times. Only A sleeps.
const bad=a.task.pieces.find(p=>!a.task.steps.some(s=>s.actions.some(x=>x.key===p.key)));
assert.ok(bad);
for(let i=0;i<15;i++)ui.tap(a.id,ui.pEl(a.id,bad.id),20);
assert.equal(a.state,'sleeping');assert.equal(b.remaining,30000);assert.equal(c.remaining,30000);
assert.equal(ui.q(a.id,'.lane-next'),null);assert.equal(g.heat,0);
ui.advance(30000);assert.equal(g.heat,1);assert.equal(g.cycle,1);assert.deepEqual(C.active(g).map(t=>t.id),[3,4,5]);
ui.click(ui.get('[data-roster="3"][data-delta="1"]'));assert.equal(g.teams[3].players.length,5);assert.equal(a.score,1);for(const t of C.active(g))ui.click(ui.q(t.id,'.lane-ready'));ui.advance(3000);
ui.click(ui.get('#pause-game'));ui.advance(10000);assert.ok(C.active(g).every(t=>t.remaining===30000));
ui.click(ui.get('[data-modal="resume"]'));ui.advance(30000);
assert.equal(g.cycle,2);assert.equal(g.heat,0);assert.equal(a.score,1);
let prevented=false;ui.events.get('contextmenu')({preventDefault(){prevented=true;}});assert.ok(prevented);
const practice=browserHarness(true);let t=practice.practice();assert.equal(t.kind,'move');const p=pick({task:t});practice.drag(0,p.p,p.z);assert.ok(t.solved);practice.click(practice.q(0,'[data-practice-next]'));assert.equal(practice.practice().kind,'touch');
console.log('PASS: actual controller under simulated touch events: 3 simultaneous drags, lane isolation, pointer cancellation, 2-second penalties, early individual lockout, automatic handover, incoming Ready barrier, roster controls, pause, practice, and context-menu suppression.');
const preview=C.upcoming(g);assert.ok(Array.isArray(preview)&&preview.length===3);
for(let i=0;i<4;i++)practice.click(practice.get('#practice-skip'));
t=practice.practice();assert.equal(t.kind,'sequence');assert.equal(t.steps.length,2);
const completedLine=C.pending(t)[0],ac=completedLine.actions[0],piece=t.pieces.find(p=>p.key===ac.key);
practice.drag(0,piece.id,ac.to);
assert.equal(C.pending(t).length,1);
assert.equal(practice.q(0,'[data-step="'+completedLine.id+'"]'),null);
assert.equal(practice.q(0,'.instructions').querySelectorAll('[data-step]').length,1);assert.equal(practice.q(0,'.ink-line').textContent,C.pending(t)[0].text);
console.log('PASS: completed typewriter lines removed from the live paper; upcoming matchup preview.');

// Actual controller: a completing player at the end of Capital Hill wins
// immediately, with no timer expiration or Ready ceremony required.
const winningUI=browserHarness();winningUI.click(winningUI.get('#start'));const endGame=winningUI.game();
for(const team of C.active(endGame))winningUI.click(winningUI.q(team.id,'.lane-ready'));
winningUI.advance(3000);const finalTeam=C.active(endGame)[0];finalTeam.score=24;
const finalTask=pick(finalTeam);winningUI.drag(finalTeam.id,finalTask.p,finalTask.z,55);
assert.ok(endGame.ended);assert.equal(endGame.winner,finalTeam.id);
assert.match(winningUI.get('#overlay').textContent,/Team 1 wins!/);
assert.match(winningUI.get('#overlay').textContent,/Capital Hill completed!/);
winningUI.advance(60000);assert.equal(endGame.teams[1].score,0);
console.log('PASS: actual controller shows the winner immediately and stops all clocks.');
// Guide has one visible slide, no repeated footer lesson copy, and direct
// cache-busted links to the redesigned mode selector.
const guide=fs.readFileSync(dir+'/how-to-play.html','utf8');
assert.equal((guide.match(/<article class="guide-step"/g)||[]).length,5);
assert.equal((guide.match(/<article class="guide-step" hidden>/g)||[]).length,4);
assert.doesNotMatch(guide.match(/<footer class="guide-footer">[\s\S]*?<\/footer>/)[0],/<p>/);
assert.match(guide,/farmyard-frenzy\.html\?v=20261228-7/);
const hubCss=fs.readFileSync(dir+'/farm-hub.css','utf8');
assert.match(hubCss,/body\.farm-guide-page\.camp-game \.guide-content\{[^}]*overflow:hidden/);
assert.match(hubCss,/grid-template-rows:auto auto minmax\(0,1fr\)/);
console.log('PASS: five bilingual guide slides with viewport-constrained art and no secondary instruction footer.');
