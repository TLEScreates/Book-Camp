const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const folder=path.join(__dirname,'../grades/3-4/petes-a-pizza');
const PizzaCore=require(path.join(folder,'pizza-core.js')),TouchCore=require(path.join(folder,'touch-core.js'));
for(let n=0;n<300;n++){
 const b=TouchCore.board();
 assert.equal(b.length,20);
 for(const id of TouchCore.ids){
  const pair=b.filter(p=>p.id===id);assert.equal(pair.length,2);
  assert.ok(Math.abs(pair[0].x+pair[1].x-100)<1e-9);
  assert.ok(Math.abs(pair[0].y-pair[1].y)<1e-9);
  assert.equal(pair.filter(p=>p.x<50).length,1);
  assert.equal(pair.filter(p=>p.x>50).length,1);
 }
 for(const p of b){
  assert.ok(p.x-TouchCore.hitSize/2>=3&&p.x+TouchCore.hitSize/2<=97);
  assert.ok(p.y-TouchCore.hitSize*TouchCore.aspect/2>=8&&p.y+TouchCore.hitSize*TouchCore.aspect/2<=92);
  for(const q of b.filter(q=>q.key!==p.key))assert.ok(Math.hypot(p.x-q.x,(p.y-q.y)/TouchCore.aspect)>TouchCore.hitSize,'Hit targets must not overlap');
 }
 for(const count of TouchCore.roundCounts){
  const q=TouchCore.queue(count);assert.equal(q.length,count);
  assert.equal(new Set(q.slice(0,10)).size,Math.min(10,count));
  if(count===20){assert.equal(new Set(q.slice(10)).size,10);assert.notEqual(q[9],q[10]);}
 }
}
async function ui(count,firstSide=0){
 let now=0,interval=null,winEvents={};
 const makeEl=()=>({textContent:'',hidden:false,classList:{add(){},remove(){}},addEventListener(name,fn){this[name]=fn;},setAttribute(){}});
 const play=makeEl(),restart=makeEl(),counter=makeEl(),feedback=makeEl();
 play.querySelectorAll=()=>[];
 const document={body:{dataset:{}},getElementById:id=>({'touch-play':play,'touch-restart':restart,'touch-count':counter,'touch-feedback':feedback})[id]};
 class FakeImage{set src(s){this.onload();}}
 const context={PizzaCore,TouchCore,document,window:{addEventListener(n,f){winEvents[n]=f;}},Date:{now:()=>now},setInterval:fn=>{interval=fn;return 1},clearInterval:()=>{interval=null},Image:FakeImage,confirm:()=>true};
 vm.runInNewContext(fs.readFileSync(path.join(folder,'touch-the-topping.js'),'utf8'),context);
 const phase=()=>document.body.dataset.touchPhase;
 const tally=()=>[...play.innerHTML.matchAll(/data-team="(\d+)" data-score="(\d+)"/g)].sort((a,b)=>Number(a[1])-Number(b[1])).map(m=>Number(m[2]));
 const expected=[0,0];
 const tick=ms=>{now+=ms;if(interval)interval()};
 const trigger=(dataset,type='click')=>play[type]({target:{closest:()=>({dataset,disabled:false,classList:{add(){},remove(){}},offsetWidth:50})},pointerType:'touch',button:0,preventDefault(){}});
 const action=(a,value)=>trigger({action:a,value});
 const hit=(key,type='pointerdown')=>trigger({hit:key},type);
 const keys=()=>[...play.innerHTML.matchAll(/data-hit="([^"]+)"/g)].map(m=>m[1]);
 const targets=()=>[...play.innerHTML.matchAll(/data-hit="([^"]+)"[^>]*style="([^"]+)"/g)].map(m=>m[1]+':'+m[2]);
 await new Promise(r=>setImmediate(r));
 assert.equal(phase(),'setup');
 assert.ok(play.innerHTML.includes('data-value="'+count+'"'));
 action('round-count',String(count));action('start');
 for(let i=0;i<count;i++){
  assert.equal(phase(),'countdown');
  assert.equal(counter.textContent,'3');assert.deepEqual(tally(),expected);
  assert.equal(keys().length,20);
  assert.ok(play.innerHTML.includes('pan-pizza.webp'));
  const arranged=targets();
  assert.equal(play.innerHTML.includes('touch-target-name'),false,'Target hidden until go');
  hit(keys()[0]);assert.equal(phase(),'countdown');
  tick(1000);assert.equal(counter.textContent,'2');
  tick(1000);assert.equal(counter.textContent,'1');
  tick(999);assert.equal(phase(),'countdown');tick(1);
  assert.equal(phase(),'active');assert.equal(interval,null);
  assert.deepEqual(targets(),arranged);
  const text=play.innerHTML.match(/class="touch-target-name">([^<]+) </)[1];
  const item=PizzaCore.ingredients.find(i=>i.en===text);assert.ok(item);
  const side=(i+firstSide)%2,correct=keys().find(k=>k===item.id+'-'+side),other=keys().find(k=>k===item.id+'-'+(1-side));
  const wrong=keys().find(k=>!k.startsWith(item.id+'-'));
  hit(wrong);assert.equal(phase(),'active');assert.equal(feedback.textContent,'Try again!');assert.deepEqual(tally(),expected);
  hit(correct,i%2?'click':'pointerdown');assert.equal(phase(),'won');
  assert.equal((play.innerHTML.match(/--fall-x:/g)||[]).length,36);
  expected[side]++;
  assert.ok(play.innerHTML.includes('Team '+(side+1)+' wins!'));
  assert.deepEqual(tally(),expected);
  hit(other);hit(correct);assert.equal(phase(),'won','Double touch cannot progress');assert.deepEqual(tally(),expected);
  action('next');assert.equal(phase(),'won','Immediate click cannot progress');
  tick(400);action('next');
 }
 assert.equal(phase(),'done');assert.ok(play.innerHTML.includes(count+' of '+count+' rounds scored.'));assert.deepEqual(tally(),expected);assert.ok(play.innerHTML.includes(count%2?'Team '+(firstSide+1)+' wins!':'It’s a tie!'));
 action('setup');assert.equal(phase(),'setup');action('start');assert.deepEqual(tally(),[0,0]);tick(1000);action('skip');assert.equal(phase(),'countdown');assert.equal(counter.textContent,'3');assert.deepEqual(tally(),[0,0]);
 tick(3000);assert.equal(phase(),'active');action('skip');assert.equal(phase(),'countdown');assert.deepEqual(tally(),[0,0]);
 restart.click();assert.equal(phase(),'setup');assert.equal(interval,null);
}
(async()=>{for(const n of TouchCore.roundCounts)await ui(n);await ui(5,1);console.log('PASS: 300 wide mirrored boards, no overlapping hits, 5/10/20 round queues, countdown lock, incorrect and correct touches, confetti, automatic left/right points, no double scoring, ties, final winners, skip and restart.');})().catch(e=>{console.error(e);process.exit(1)});
