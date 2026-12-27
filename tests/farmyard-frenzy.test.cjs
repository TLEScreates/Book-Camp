const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../grades/5-6/click-clack-moo');
const C=require(dir+'/frenzy-core.js');
function solve(t){
 if(t.kind==='switch'){for(const s of t.switches.filter(s=>s.required)){assert.equal(C.toggle(t,s.id).status,'ok')}return;}
 for(const n of t.needs){while(C.remaining(t,n)>0){const p=t.pieces.find(p=>p.key===n.key&&!t.placed.some(x=>x.id===p.id));assert.ok(p,'enough matching pieces');assert.equal(C.drop(t,p.id,n.to).status,'ok');}}
}
const script=fs.readFileSync(dir+'/frenzy-game.js','utf8');
const mapping=vm.runInNewContext('('+script.match(/const placeKeys=(\{[^;]+\});/)[1]+')');
for(const stage of C.STAGES)for(const name of [...stage.places,...stage.sort,stage.collection]){
 assert.ok(mapping[name], name+' has its own destination illustration');
 assert.ok(fs.statSync(path.join(dir,'../../../assets/farmyard',mapping[name]+'.webp')).size>100, name+' artwork exists');
}
assert.ok(!C.SCHEDULE.includes('position')&&C.SCHEDULE.includes('queue'));
assert.doesNotMatch(script,/tray-art|class="setup-art"/);
assert.match(fs.readFileSync(dir+'/index.html','utf8'),/href="how-to-play.html"/);
assert.match(fs.readFileSync(dir+'/how-to-play.html','utf8'),/farmyard-frenzy.html\?practice=1/);
function overlaps(a,b){
 const [x,y,w,h]=a,[X,Y,W,H]=b;
 return Math.abs(x-X)<(w+W)/2-1e-7&&Math.abs(y-Y)<(h+H)/2-1e-7;
}
function checkLayout(task){
 const zones=C.flankLayout(task.targets.length,'zone');
 const pieces=C.flankLayout(task.pieces.length,'piece');
 const switches=C.flankLayout(task.switches.length,'switch');
 assert.equal(zones.length,task.targets.length);assert.equal(pieces.length,task.pieces.length);assert.equal(switches.length,task.switches.length);
 const rects=[...zones,...pieces,...switches];
 for(let i=0;i<rects.length;i++){
  const a=rects[i],[x,y,w,h]=a;
  assert.ok(x-w/2>=0&&x+w/2<=100&&y-h/2>=0&&y+h/2<=100,'inside board');
  assert.ok(x+w/2<=35||x-w/2>=65,'central writer space stays empty');
  for(let j=0;j<i;j++)assert.ok(!overlaps(a,rects[j]),'no stationary cards overlap');
 }
}
const css=fs.readFileSync(dir+'/frenzy.css','utf8');
assert.match(css,/\.board \.writer-machine\{[^}]*height:auto[^}]*object-fit:contain/);
assert.match(css,/\.board \.writer-paper \.instructions,\.board \.writer-paper \.instructions\.multi\{[^}]*flex-direction:column/);
let tested=0;
for(let s=0;s<4;s++)for(const d of Object.keys(C.LEVELS))for(const kind of C.SCHEDULE)for(let seed=1;seed<=25;seed++){
 let required=null;
 for(let team=0;team<6;team++){
  const t=C.buildTask(s,d,seed,seed,team,kind);checkLayout(t);
  assert.equal(t.kind,kind);if(kind==='queue'){assert.deepEqual(t.targets.map(z=>z.label),['1st','2nd','3rd','4th']);assert.ok(t.instructions.every(s=>!/left of|right of|between/.test(s)));}assert.ok(t.instructions.every(s=>typeof s==='string'&&s.endsWith('.')));assert.ok(t.instructions.length);
  assert.equal(t.pieces.length,new Set(t.pieces.map(p=>p.id)).size);assert.equal(t.targets.length,new Set(t.targets.map(z=>z.id)).size);
  const total=C.totalActions(t);assert.ok(total>0&&total<=5);
  if(required===null)required=total;else assert.equal(total,required,'same action count for each team');
  if(t.kind!=='switch'){for(const n of t.needs){assert.ok(t.targets.some(z=>z.id===n.to));assert.ok(t.pieces.some(p=>p.key===n.key));}
   const wrong=t.pieces.find(p=>!t.needs.some(n=>n.key===p.key));
   if(wrong){assert.equal(C.drop(t,wrong.id,t.targets[0].id).status,'wrong');assert.equal(t.placed.length,0);}
  }
  solve(t);assert.ok(t.solved);assert.equal(C.completedActions(t),total);
  if(t.kind==='switch')assert.equal(C.toggle(t,t.switches[0].id).status,'ignored');
  else assert.equal(C.drop(t,t.pieces[0].id,t.targets[0].id).status,'ignored');
  tested++;
 }
}
for(let n=1;n<=6;n++)for(let rounds of [1,3,5])for(let duration of [30,60,90,120]){
 const g=C.game({teams:n,rounds,duration,difficulty:'hard',seed:1});assert.equal(g.teams.length,n);assert.equal(g.duration,duration);
 for(let j=0;j<n*rounds;j++){assert.equal(g.active,j%n);assert.equal(g.round,Math.floor(j/n)+1);
  const t=C.active(g);for(let i=0;i<6;i++){solve(t.task);const result=C.complete(g);assert.ok(result);assert.equal(t.stage,Math.min(3,Math.floor(t.score/5)));}
  assert.equal(C.next(g),j<n*rounds-1);
 }
 assert.ok(g.ended);assert.ok(g.teams.every(t=>t.score===6*rounds));assert.equal(C.complete(g),null);
}
const sample=C.game({teams:2,difficulty:'hard',seed:5});
const t=C.active(sample),first=t.task;
C.skip(sample);assert.notEqual(t.task,first);assert.equal(t.score,0);
assert.ok(C.next(sample));assert.equal(C.active(sample).score,0);assert.equal(C.next(sample),true);assert.equal(C.active(sample),t);
console.log('PASS: '+tested+' generated tasks across four stages, three difficulties and six teams; equivalent complexity, valid instructions, all solvable, clear center lane with no overlapping cards; 72 match configurations, progression, solo, rounds, skipping and ranking.');

// Deterministic browser-script harness. Emulates pointer capture and DOM geometry
// so simultaneous drags, same-piece locking and cancellation can be tested without hardware.
function ui(){
 let now=0,id=0,gameRef,practiceRef;
 const timeouts=new Map(),intervals=new Map(),documentEvents=new Map(),elements=new Map();
 let rootApp,rootOverlay;
 const advance=ms=>{let target=now+ms;
  for(;;){const events=[...timeouts].map(([id,x])=>({id,...x,kind:'timeout'})).concat([...intervals].map(([id,x])=>({id,...x,kind:'interval'}))).filter(x=>x.at<=target).sort((a,b)=>a.at-b.at||a.id-b.id);
   if(!events.length)break;const e=events[0];now=e.at;if(e.kind==='timeout')timeouts.delete(e.id);else if(intervals.has(e.id))intervals.get(e.id).at+=e.ms;e.fn();}
  now=target;
 };
 function attr(s,key){return s.match(new RegExp('(?:^|\\s)'+key+'="([^"]*)"'))?.[1];}
 class El{
  constructor(role=''){this.role=role;this.events={};this.style={setProperty(k,v){this[k]=v}};this.dataset={};this.attrs={};this.children=[];this.classes=new Set();this.classList={add:(...xs)=>xs.forEach(x=>this.classes.add(x)),remove:(...xs)=>xs.forEach(x=>this.classes.delete(x)),toggle:(x,b)=>b===undefined?(this.classes.has(x)?(this.classes.delete(x),false):(this.classes.add(x),true)):b?(this.classes.add(x),true):(this.classes.delete(x),false),contains:x=>this.classes.has(x)};this.hidden=false;this.isConnected=true;this.captured=new Set();this._html='';this.textContent='';}
  set className(s){this.classes=new Set(s.split(/\s+/));}get className(){return [...this.classes].join(' ');}
  set innerHTML(html){this._html=html;this.children=[];
   if(this.role==='app'||this.role==='board'||this.role==='overlay'){
    if(this.role==='board'){for(const k of [...elements.keys()])if(k==='board-status')elements.delete(k);}
    // all IDs become reachable, individual interactive nodes additionally populate selectors
    for(const m of html.matchAll(/<([a-z][\w-]*)\b([^<>]*?)>/gi)){
     const tag=m[1],attrs=m[2],key=attr(attrs,'id'),d={};
     for(const match of attrs.matchAll(/data-([\w-]+)="([^"]*)"/g))d[match[1]]=match[2];
     if(!key&&!Object.keys(d).length)continue;
     const el=new El(key==='board'?'board':key==='board-status'?'status':tag==='button'?'button':'generic');el.dataset=d;el.tag=tag;el.id=key;el.className=attr(attrs,'class')||'';
     if(attr(attrs,'style'))for(const part of attr(attrs,'style').split(';')){const [k,v]=part.split(':');if(k&&v)el.style[k]=v;}
     if(key)elements.set(key,el);
     this.children.push(el);
    }
   }
  }
  get innerHTML(){return this._html;}
  setAttribute(k,v){this.attrs[k]=v;}addEventListener(n,f){this.events[n]=f;}focus(){}closest(s){return this.matches(s)?this:null;}
  matches(s){if(s==='button')return this.tag==='button'||this.role==='button';
   if(s.startsWith('.'))return this.classList.contains(s.slice(1));
   const m=s.match(/^\[data-([\w-]+)(?:="([^"]*)")?\]$/);return !!m&&m[1] in this.dataset&&(m[2]===undefined||this.dataset[m[1]]===m[2]);}
  querySelector(s){if(s.startsWith('.')){this._loc??=new Map();if(!this._loc.has(s))this._loc.set(s,new El('generic'));return this._loc.get(s);}return this.querySelectorAll(s)[0]||null;}
  querySelectorAll(s){return this.children.filter(c=>c.matches(s));}
  getBoundingClientRect(){if(this.role==='board')return {left:0,top:0,width:1000,height:500,right:1000,bottom:500};
   const w=parseFloat(this.style.width||'10')*10,h=parseFloat(this.style.height||'10')*5,x=parseFloat(this.style.left||'50')*10,y=parseFloat(this.style.top||'50')*5;return {width:w,height:h,left:x-w/2,top:y-h/2,right:x+w/2,bottom:y+h/2};}
  setPointerCapture(id){this.captured.add(id);}hasPointerCapture(id){return this.captured.has(id);}releasePointerCapture(id){this.captured.delete(id);this.events.lostpointercapture?.({pointerId:id,preventDefault(){}});}
  play(){return Promise.resolve();}pause(){}load(){}
 }
 const get=s=>elements.get(s.replace(/^#/,''));
 for(const key of ['app','overlay','announcer','music-volume','effect-volume','mute','restart'])elements.set(key,new El(key));
 rootApp=get('app');rootOverlay=get('overlay');
 const body=new El('body'),doc={body,hidden:false,querySelector:get,addEventListener:(type,f)=>documentEvents.set(type,f)};
 const api={...C,game:o=>(gameRef=C.game({...o,seed:1})),buildTask:(...a)=>(practiceRef=C.buildTask(...a))};
 const window={FarmFrenzy:api,location:{search:'?practice=1'}};
 const sandbox={window,URLSearchParams,document:doc,localStorage:{getItem(){return null},setItem(){}},performance:{now:()=>now},setTimeout(fn,ms){const n=++id;timeouts.set(n,{fn,at:now+ms});return n},clearTimeout:n=>timeouts.delete(n),setInterval(fn,ms){const n=++id;intervals.set(n,{fn,ms,at:now+ms});return n},clearInterval:n=>intervals.delete(n),Audio:El,Image:El,Math};
 vm.runInNewContext(fs.readFileSync(dir+'/frenzy-game.js','utf8'),sandbox);
 const click=(el)=>{assert.ok(el);el.events.click({target:el});};
 const modalClick=action=>click(rootOverlay.querySelector('[data-modal="'+action+'"]'));
 const setting=(k,v)=>click(rootApp.querySelectorAll('[data-setting="'+k+'"]').find(el=>el.dataset.value===String(v)));
 function pieceEl(p){return get('board').querySelector('[data-piece="'+p.id+'"]');}
 function zoneEl(z){return get('board').querySelector('[data-zone="'+z+'"]');}
 function center(el){const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};}
 function emit(type,el,pointer,x,y){const board=get('board');board.events[type]({target:el,button:0,pointerId:pointer,clientX:x,clientY:y,preventDefault(){}});}
 function startDrag(p,pointer){const e=pieceEl(p),xy=center(e);emit('pointerdown',e,pointer,xy.x,xy.y);return e;}
 function moveTo(z,pointer){const e=zoneEl(z),xy=center(e);emit('pointermove',e,pointer,xy.x,xy.y);return xy;}
 function release(z,pointer){const e=zoneEl(z),xy=center(e);emit('pointerup',e,pointer,xy.x,xy.y);}
 function drag(p,z,pointer=1){startDrag(p,pointer);moveTo(z,pointer);release(z,pointer);}
 function switchClick(id){const e=get('board').querySelector('[data-switch="'+id+'"]');get('board').events.click({target:e,detail:1});}
 function solveUI(t){
  if(t.kind==='switch'){for(const s of t.switches.filter(s=>s.required&&s.value===s.initial))switchClick(s.id);}
  else for(const n of t.needs){while(C.remaining(t,n)>0){const p=t.pieces.find(p=>p.key===n.key&&!t.placed.some(x=>x.id===p.id));drag(p,n.to);}}
 }
 assert.doesNotMatch(rootApp.innerHTML,/typewriter-dock/);assert.match(get("board").innerHTML,/typewriter-dock/);
 assert.equal(practiceRef.kind,'move');solveUI(practiceRef);advance(420);
 assert.equal(practiceRef.kind,'deliver');
 const first=practiceRef.needs[0],second=practiceRef.needs[1];
 const a=practiceRef.pieces.find(p=>p.key===first.key),b=practiceRef.pieces.find(p=>p.key===second.key);
 const elA=startDrag(a,10),elB=startDrag(b,11);assert.ok(elA.classList.contains('dragging')&&elB.classList.contains('dragging'));
 // A third finger cannot steal a piece that a student is already holding.
 startDrag(a,12);assert.equal(get('board').captured.has(12),false);
 moveTo(first.to,10);moveTo(second.to,11);release(first.to,10);
 assert.equal(practiceRef.placed.length,1);assert.ok(elB.classList.contains('dragging'));assert.ok(get('board').captured.has(11));
 // A canceled second gesture restores only its own piece. Student can try again.
 emit('pointercancel',elB,11,0,0);assert.equal(practiceRef.placed.length,1);assert.equal(elB.classList.contains('dragging'),false);
 drag(b,second.to,13);assert.ok(practiceRef.solved);advance(420);
 assert.equal(practiceRef.kind,'queue');assert.equal(practiceRef.targets.length,4);solveUI(practiceRef);advance(420);
 assert.equal(practiceRef.kind,'switch');solveUI(practiceRef);advance(420);assert.match(rootOverlay.innerHTML,/You’re ready!/);
 modalClick('back');assert.match(rootApp.innerHTML,/frz-setup-art/);assert.doesNotMatch(rootApp.innerHTML,/id="howto"/);setting('teams',3);setting('duration',120);setting('rounds',3);setting('difficulty','hard');click(get('start'));modalClick('go');
 assert.equal(gameRef.num,3);assert.equal(gameRef.duration,120);assert.equal(gameRef.rounds,3);
 // Wrong drop deducts two seconds, skip deducts five, correct tasks progress without changing team.
 let t=C.active(gameRef);let initial=t.task;click(get('skip'));assert.notEqual(t.task,initial);assert.equal(get('timer-text').textContent,'1:55');
 for(let i=0;i<15;i++){solveUI(t.task);advance(420);if((i+1)%5===0){assert.match(rootOverlay.innerHTML,/unlocked!/);advance(1650);}}
 assert.equal(t.stage,3);assert.equal(t.score,15);assert.equal(body.dataset.stage,'government');assert.equal(get('timer-text').textContent,'1:55');
 click(get('pause'));advance(10000);assert.equal(get('timer-text').textContent,'1:55');modalClick('resume');advance(115100);
 assert.match(rootOverlay.innerHTML,/Time’s up!/);modalClick('next');assert.equal(gameRef.active,1);assert.equal(C.active(gameRef).score,0);assert.equal(body.dataset.stage,'farm');modalClick('go');
 click(get('pause'));modalClick('end');modalClick('next');modalClick('go');click(get('pause'));modalClick('end');modalClick('next');
 assert.equal(gameRef.round,2);assert.equal(gameRef.active,0);assert.equal(C.active(gameRef).stage,3);assert.equal(C.active(gameRef).score,15);
 for(let i=0;i<6;i++){modalClick('go');click(get('pause'));modalClick('end');modalClick('next');}
 assert.equal(gameRef.ended,true);assert.match(rootOverlay.innerHTML,/Team 1 wins!/);
 modalClick('again');assert.match(rootApp.innerHTML,/Get ready to work/);
 let prevented=false;documentEvents.get('contextmenu')({preventDefault(){prevented=true}});assert.ok(prevented);
 console.log('PASS: UI tutorial, two simultaneous independent pointer captures, attempted duplicate lock, single-pointer cancellation, manual drag, skips, timer freeze, all three mid-turn promotions, three teams, turn/round persistence, pause/resume, results and restart.');
}
ui();
