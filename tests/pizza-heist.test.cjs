const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../grades/5-6/secret-pizza-party');
const C=require(dir+'/heist-core.js'),bank=require(dir+'/heist-questions.js');
assert.equal(bank.length,172);
assert.equal(new Set(bank.map(q=>q.question)).size,bank.length);
for(const q of bank){assert.ok(['easy','medium','hard'].includes(q.level));assert.equal(q.options.length,3);assert.equal(new Set([q.answer,...q.options]).size,4);assert.ok(q.question&&q.answer&&q.options.every(Boolean))}
for(const n of [1,3,5])for(let r=0;r<100;r++){
 const orders=C.orders(n);
 assert.equal(new Set(orders.flat().map(r=>r.name)).size,n*2);
 for(let p=0;p<n;p++){
  const a=orders[0][p],b=orders[1][p];
  assert.deepEqual(a.steps.map(x=>x.count),b.steps.map(x=>x.count));
  assert.equal(a.steps.length,4+(p%2));
  for(const order of [a,b]){
   assert.equal(order.steps[0].count,1);assert.ok(C.sauces.some(i=>i.id===order.steps[0].id));
   assert.equal(new Set(order.steps.map(x=>x.id)).size,order.steps.length);
   for(const item of order.steps.slice(1))assert.ok(C.toppings.some(x=>x.id===item.id)&&item.count>=2&&item.count<=5);
  }
 }
}
let actions=0;
for(const mode of ['solo','race'])for(const goal of [1,3,5])for(const difficulty of ['easy','mixed','challenge'])for(let r=0;r<40;r++){
 const g=C.create({mode,goal,difficulty,bank});
 assert.equal(g.stations.length,mode==='solo'?1:2);
 if(mode==='race'){assert.notEqual(g.stations[0].question.id,g.stations[1].question.id);assert.equal(g.stations[0].question.level,g.stations[1].question.level)}
 let guard=0;
 while(g.winner===null&&guard++<10000){
  const s=g.stations[Math.floor(Math.random()*g.stations.length)];const side=s.side;
  if(s.phase==='quiz'){
   assert.equal(g.add(side,'ham'),'ignored');
   if(Math.random()<.25){
    const q=s.question;assert.equal(g.answer(side,(s.question.correct+1)%4),'wrong');assert.equal(s.phase,'retry');assert.equal(g.answer(side,s.question.correct),'ignored');g.retry(side);assert.equal(s.phase,'quiz');assert.notEqual(s.question.id,q.id)
   }
   if(s.phase==='quiz'){assert.equal(g.answer(side,s.question.correct),'correct');assert.equal(g.answer(side,s.question.correct),'ignored')}
  }else if(s.phase==='ingredient'){
   const a=g.active(s);
   assert.equal(g.add(side,C.ingredients.find(x=>x.id!==a.id).id),'yuck');const old=s.added,placed=s.placed.length;
   assert.equal(g.add(side,a.id),old+1===a.count?'finished-step':'added');assert.equal(s.added,old+1);assert.equal(s.placed.length,placed+1);
   if(s.phase==='transition')assert.equal(g.add(side,a.id),'ignored');
  }else if(s.phase==='transition'){
   const old=s.step;assert.ok(['question','collect'].includes(g.advance(side)));assert.equal(s.step,old+1);assert.equal(s.added,0);
  }else if(s.phase==='collect'){
   const score=s.score;const count=g.recipe(s).steps.reduce((a,b)=>a+b.count,0);assert.equal(s.placed.length,count);
   const res=g.collect(side);assert.equal(s.score,score+1);
   if(res==='fresh'){assert.deepEqual(s.placed,[]);assert.equal(s.step,0);assert.equal(s.phase,'quiz')}
   else {assert.equal(res,'win');assert.equal(g.winner,side);assert.equal(s.score,goal)}
  }
  actions++;
 }
 assert.ok(guard<10000);assert.equal(g.stations[g.winner].score,goal);
 for(const s of g.stations){assert.equal(g.answer(s.side,0),'ignored');assert.equal(g.add(s.side,'ham'),'ignored');assert.equal(g.collect(s.side),'ignored')}
}
console.log('PASS: 172 distinct questions, 300 recipe pairs, 720 complete randomized games, '+actions+' simulated state transitions; fair counts, solo/race, goals, difficulty, wrong answers, sauce/topping taps, no overcount, scoring and lockout.');

// Verify the browser script on a deterministic lightweight DOM and timer harness.
// Core gameplay drives this integration test; it does not simulate actual CSS rendering.
function uiTest(){
 let now=0,id=0;const timeouts=new Map(),intervals=new Map(),listeners={};
 const advance=ms=>{const target=now+ms;for(;;){let ready=[...timeouts].filter(([_,t])=>t.at<=target).sort((a,b)=>a[1].at-b[1].at)[0];if(!ready)break;now=ready[1].at;timeouts.delete(ready[0]);ready[1].fn()}now=target;for(const fn of intervals.values())fn()};
 const el=()=>{let classes=new Set();return {dataset:{},style:{setProperty(){}},classList:{add(...x){x.forEach(a=>classes.add(a))},remove(...x){x.forEach(a=>classes.delete(a))},toggle(x,b){if(b)classes.add(x);else classes.delete(x)},contains(x){return classes.has(x)}},children:[],isConnected:true,hidden:false,innerHTML:'',textContent:'',setAttribute(){},removeAttribute(){},appendChild(x){this.children.push(x)},replaceChildren(){this.children=[]},remove(){},getBoundingClientRect(){return {left:20,top:30,width:200,height:200}},querySelectorAll(){return []},querySelector(){return el()},closest(){return null},set volume(x){},play(){return Promise.resolve()},pause(){}}};
 const roots=[el(),el()];for(let i=0;i<2;i++){roots[i].dataset.side=String(i);const children=new Map();roots[i].querySelector=(sel)=>{if(!children.has(sel))children.set(sel,el());return children.get(sel)};roots[i].querySelectorAll=(s)=>[]}
 const app=el();app.querySelector=sel=>roots[Number(sel.match(/data-side="(\d)"/)?.[1])||0];app.addEventListener=(n,fn)=>listeners[n]=fn;
 let body=el();const elements={'heist-app':app,'heist-restart':el(),'heist-track':el(),'music-toggle':el(),'music-volume':el()};
 const document={body,hidden:false,getElementById:id=>elements[id],addEventListener(n,fn){listeners['doc:'+n]=fn},querySelectorAll(){return []},createElement:()=>el()};
 const ctx={HeistCore:C,HeistQuestions:bank,document,localStorage:{getItem(){return null},setItem(){}},performance:{now:()=>now},setTimeout(fn,ms){const t=++id;timeouts.set(t,{fn,at:now+ms});return t},clearTimeout(t){timeouts.delete(t)},setInterval(fn){const t=++id;intervals.set(t,fn);return t},clearInterval(t){intervals.delete(t)},confirm:()=>true,Math};
 vm.runInNewContext(fs.readFileSync(dir+'/heist-game.js','utf8'),ctx);
 assert.equal(body.dataset.heistView,'setup');assert.match(app.innerHTML,/Head-to-head/);
 function click(dataset,side=0){const b=el();b.dataset=dataset;b.hasAttribute=n=>n==='data-answer'&&'answer'in dataset;b.closest=sel=>sel==='[data-side]'?roots[side]:null;listeners.click({target:{closest:()=>b}})}
 click({action:'guide'});assert.match(app.innerHTML,/Read your question/);for(let n=0;n<4;n++)click({action:'next-guide'});assert.match(app.innerHTML,/Complete the order/);
 click({action:'setup'});click({option:'goal',value:'1'});click({option:'mode',value:'solo'});click({action:'start'});assert.equal(body.dataset.heistView,'game');assert.match(app.innerHTML,/heist-race solo/);
 // Verify no early accidental input; then answer based on rendered quiz text.
 advance(400);
 function playStep(side=0,checkYuck=false){
  const root=roots[side];
  const quiz=root.querySelector('.quiz-content').innerHTML;const q=bank.find(q=>quiz.includes(q.question.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')))||bank.find(q=>quiz.includes(q.question));
  assert.ok(q,'Question rendered');
  const choices=[...quiz.matchAll(/data-answer="(\d)"[^>]*><span[^>]*>\d<\/span>(.*?)<\/button>/g)];
  const escaped=q.answer.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const correct=choices.find(x=>x[2]===escaped);assert.ok(correct);
  click({answer:correct[1]},side);assert.equal(root.dataset.phase,'ingredient');
  const ticket=root.querySelector('.recipe-list').innerHTML;
  const current=ticket.match(/recipe-line current">[\s\S]*?<span>(.*?)<\/span><b>(\d+)\/(\d+)<\/b>/);
  assert.ok(current,'Current ingredient and count shown');
  const item=C.ingredients.find(x=>x.name===current[1]);assert.ok(item);
  // A wrong bucket shows the yuck artwork and doesn't advance.
  if(checkYuck){click({ingredient:C.ingredients.find(x=>x.id!==item.id).id},side);assert.equal(root.querySelector('.pizza-reaction').hidden,false);
  advance(900);assert.equal(root.querySelector('.pizza-reaction').hidden,true);}
  for(let n=0;n<Number(current[3]);n++)click({ingredient:item.id},side);
  assert.equal(root.dataset.phase,'transition');advance(920);
 }
 let steps=0;const root=roots[0];
 while(body.dataset.heistView==='game'&&root.dataset.phase==='quiz'&&steps++<6)playStep(0,true);
 assert.equal(root.dataset.phase,'collect');assert.equal(root.querySelector('.station-celebration').hidden,false);
 assert.equal(root.querySelector('.celebration-total').textContent,'1 / 1 pizzas');assert.equal(root.querySelector('[data-score]').textContent,1);assert.equal(body.dataset.heistView,'game');
 advance(2400);
 assert.equal(body.dataset.heistView,'win');assert.match(app.innerHTML,/Order complete!/);
 click({action:'start'});assert.equal(body.dataset.heistView,'game');elements['heist-restart'].onclick();assert.equal(body.dataset.heistView,'setup');
 // Non-final celebration covers only its own station. Both can continue after separate waits.
 click({option:'mode',value:'race'});click({option:'goal',value:'3'});click({action:'start'});advance(400);
 for(let n=0;n<4;n++)playStep(0);
 assert.equal(roots[0].dataset.phase,'collect');assert.equal(roots[0].querySelector('.station-celebration').hidden,false);
 assert.equal(roots[0].querySelector('.celebration-total').textContent,'1 / 3 pizzas');assert.equal(roots[0].querySelector('[data-score]').textContent,1);
 assert.equal(roots[1].dataset.phase,'quiz');assert.equal(roots[1].querySelector('.station-celebration').hidden,true);
 // Team 2 can answer and add an ingredient while Team 1's celebration is displayed.
 playStep(1);assert.equal(roots[1].dataset.phase,'quiz');assert.equal(roots[0].dataset.phase,'collect');
 click({ingredient:'pepperoni'},0);assert.equal(roots[0].dataset.phase,'collect');
 advance(1480);
 assert.equal(roots[0].querySelector('.station-celebration').hidden,true);assert.equal(roots[0].dataset.phase,'quiz');
 assert.equal(roots[0].querySelector('[data-score]').textContent,1);assert.equal(roots[1].querySelector('[data-score]').textContent,0);
 elements['heist-restart'].onclick();
 let prevented=false;listeners['doc:contextmenu']({target:{closest:()=>null},preventDefault(){prevented=true}});assert.equal(prevented,true);
 console.log('PASS: game UI setup, five tutorial pages, quiz, manual ingredient taps, yuck overlay, full-station celebration, independent rival play, fresh-pizza collection, win, restart and context-menu prevention.');
}
uiTest();
