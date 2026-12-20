const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),folder=path.join(root,'grades/3-4/petes-a-pizza');
const DeliveryCore=require(path.join(folder,'delivery-core.js')),DeliveryQuestions=require(path.join(folder,'delivery-questions.js'));
assert.equal(DeliveryQuestions.length,40);
assert.equal(new Set(DeliveryQuestions.map(q=>q.q)).size,40,'Every prompt is unique');
assert.deepEqual(DeliveryQuestions.reduce((a,q)=>(a[q.difficulty]=(a[q.difficulty]||0)+1,a),{}),{easy:10,medium:20,hard:10});
for(const q of DeliveryQuestions){
 assert.ok(q.q&&q.ko);assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(o=>o[0])).size,4);
 q.options.forEach(o=>assert.ok(o[0]&&/[가-힣]/.test(o[1])));
 if(q.image)assert.ok(fs.existsSync(path.join(root,'assets/pizza',q.image+'.webp')));
}
for(let run=0;run<20;run++){
 let r=DeliveryCore.createRace(6,8,DeliveryQuestions);
 const seen=new Set();
 for(let i=0;i<DeliveryQuestions.length;i++){
  r=DeliveryCore.nextQuestion(r);assert.equal(r.question.difficulty,["easy","medium","medium","hard"][i%4]);assert.ok(!seen.has(r.question.source));seen.add(r.question.source);assert.equal(r.question.options.filter(o=>o.correct).length,1);assert.equal(r.question.options.find(o=>o.correct).en,r.question.source.options[0][0]);
 }
 assert.equal(r.deck.length,0);assert.equal(DeliveryCore.nextQuestion(r),r);
}
for(let count=1;count<=6;count++)for(const dist of [4,6,8]){
 let r=DeliveryCore.createRace(count,dist,DeliveryQuestions);
 for(let i=0;i<dist;i++){r=DeliveryCore.nextQuestion(r);const ids=r.teams.map(t=>t.id);r=DeliveryCore.award(r,[...ids,0,999]);assert.equal(r.teams[0].score,i+1);}
 assert.ok(r.finished);assert.equal(r.winners.length,count);assert.equal(DeliveryCore.award(r,[0]),r);
}
function runUI(count,dist){
 const handlers={},timers=new Map();let seq=0;
 const restart={hidden:false,addEventListener(n,fn){handlers.restart=fn;}};
 const play={innerHTML:'',addEventListener(n,fn){handlers[n]=fn;},querySelectorAll(){return[];},querySelector(){return {textContent:''};}};
 const document={body:{dataset:{}},getElementById:id=>id==='delivery-play'?play:restart,addEventListener(n,f){handlers[n]=f;}};
 const context={DeliveryCore,DeliveryQuestions,document,window:{confirm:()=>true},setTimeout(fn){timers.set(++seq,fn);return seq;},clearTimeout(id){timers.delete(id);}};
 vm.runInNewContext(fs.readFileSync(path.join(folder,'pizza-delivery.js'),'utf8'),context);
 const phase=()=>document.body.dataset.deliveryPhase;
 const click=(action,vals={})=>handlers.click({target:{closest:()=>({dataset:{action,...vals}})}});
 const tick=()=>{const [id,fn]=timers.entries().next().value;timers.delete(id);fn();};
 const scores=()=>[...play.innerHTML.matchAll(/data-score="\d+">(\d+) \/ \d+/g)].map(m=>+m[1]);
 click('count',{value:count});click('distance',{value:dist});click('start');
 assert.equal(phase(),'ready');assert.equal(scores().length,count);assert.deepEqual(scores(),Array(count).fill(0));
 click('next');assert.equal(phase(),'question');assert.equal((play.innerHTML.match(/class="delivery-option /g)||[]).length,4);
 click('reveal');assert.equal(phase(),'select');assert.equal((play.innerHTML.match(/delivery-option correct/g)||[]).length,1);
 click('all');click('clear');click('move');assert.equal(phase(),'ready');assert.deepEqual(scores(),Array(count).fill(0));
 for(let i=0;i<dist;i++){
  click('next');click('reveal');click('all');click('move');assert.equal(phase(),'moving');
  click('move');tick();tick();
  assert.deepEqual(scores(),Array(count).fill(i+1));
  assert.equal(phase(),i===dist-1?'won':'ready');
 }
 assert.ok(play.innerHTML.includes(count===1?'Team 1 wins!':'It’s a tie!'));
 click('again');assert.equal(phase(),'setup');click('start');click('next');click('reveal');click('team',{team:'0'});click('move');tick();tick();assert.deepEqual(scores(),[1,...Array(count-1).fill(0)]);
 click('end');assert.equal(phase(),'won');assert.ok(play.innerHTML.includes('Team 1 wins!'));handlers.restart();assert.equal(phase(),'setup');
 click('start');
 for(let i=0;i<40;i++){
  click('next');assert.equal(phase(),'question');click('reveal');click('move');
  assert.equal(phase(),i===39?'won':'ready');
 }
 assert.ok(play.innerHTML.includes('All 40 questions answered.'));
 assert.ok(play.innerHTML.includes('Race complete!'));
}
for(const n of [1,2,6])runUI(n,4);
console.log('Pizza Delivery: 40 distinct bilingual questions (10/20/10); all counts, race lengths, reveals, scoring, ties, no-score rounds, end and restart passed.');
