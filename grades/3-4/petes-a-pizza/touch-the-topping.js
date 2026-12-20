/* Teacher-paced reaction rounds, with a genuine locked countdown and
   shared victory screen. No automatic claim about which pupil won. */
(()=>{
 'use strict';
 const play=document.getElementById('touch-play'),restart=document.getElementById('touch-restart');
 const core=TouchCore,ingredients=PizzaCore.ingredients,byId=PizzaCore.byId,A='../../../assets/pizza/';
 const COUNTDOWN_MS=3000,BASE='pan-pizza';
 let phase='setup',ready=false,failed=false,roundCount=10,order=[],roundIndex=0,pieces=[],target=null,timer=null,deadline=0,winnerKey=null,wonAt=-Infinity,wins=0;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const img=(id,alt='')=>'<img src="'+A+id+'.webp" alt="'+esc(alt)+'" draggable="false">';
 const ko=s=>'<span class="korean" lang="ko">'+esc(s)+'</span>';
 function setPhase(value){phase=value;document.body.dataset.touchPhase=value;restart.hidden=value==='setup'||value==='done';}
 function setView(html){play.innerHTML=html;play.scrollTop=0;}
 function clearTimer(){if(timer!==null){clearInterval(timer);timer=null;}}
 function heading(targetMarkup){return '<div class="touch-heading"><h1>Touch the Topping</h1>'+targetMarkup+'<span class="pizza-round">Round '+(roundIndex+1)+' / '+roundCount+'</span></div>';}
 function pizza(locked,displayPieces=pieces){
  return '<div class="touch-pizza" style="--hit-size:'+core.hitSize+'%;--pizza-aspect:'+core.aspect+'" aria-label="Wide pizza with ten toppings on each side"><img class="touch-base" src="'+A+BASE+'.webp" alt="" draggable="false">'+displayPieces.map(p=>{
   const t=byId[p.id];
   return '<button class="touch-piece'+(p.key===winnerKey?' won-piece':'')+'" type="button" data-hit="'+esc(p.key)+'" aria-label="'+esc(t.en)+'" style="--px:'+p.x.toFixed(3)+'%;--py:'+p.y.toFixed(3)+'%;--turn:'+p.rotation+'deg" '+(locked?'disabled tabindex="-1"':'')+'>'+img(p.id)+'</button>';
  }).join('')+'</div>';
 }
 function setup(){
  clearTimer();setPhase('setup');winnerKey=null;const example=core.board();
  setView('<section class="touch-setup"><div class="touch-setup-art">'+pizza(true,example)+'</div><div class="touch-setup-copy"><h1>Touch the Topping</h1><p class="touch-instructions">One pupil on each side of the pizza. Wait for the countdown, then touch the correct topping first.</p><p class="touch-korean-instructions">'+ko('두 명이 화면 앞에 서세요. 숫자가 끝나면 같은 토핑을 먼저 터치하세요!')+'</p><div class="touch-round-label">Number of rounds</div><div class="time-settings" role="group" aria-label="Number of rounds">'+core.roundCounts.map(n=>'<button class="time-setting" data-action="round-count" data-value="'+n+'" aria-pressed="'+(roundCount===n)+'"><strong>'+n+'</strong><span>rounds</span></button>').join('')+'</div><button class="primary" data-action="start" '+(!ready?'disabled':'')+'>Play game →</button>'+(!ready?'<p class="touch-load">'+(failed?'Artwork could not load. Please refresh.':'Loading the pizza…')+'</p>':'')+'</div></section>');
 }
 function numberOfRounds(n){
  if(phase!=='setup'||!core.roundCounts.includes(n))return;
  roundCount=n;
  play.querySelectorAll('[data-action="round-count"]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.value)===n)));
 }
 function start(){
  if(phase!=='setup'||!ready)return;
  order=core.queue(roundCount);roundIndex=0;wins=0;begin();
 }
 function begin(){
  clearTimer();pieces=core.board();target=order[roundIndex];winnerKey=null;setPhase('countdown');
  setView(heading('<div class="touch-target waiting" aria-live="polite"><div><strong>Get ready!</strong> '+ko('준비하세요!')+'</div></div>')+'<div class="touch-arena"><div class="touch-board-stage">'+pizza(true)+'<div class="touch-countdown" id="touch-countdown" aria-live="assertive"><span id="touch-count">3</span></div></div><div class="touch-bottom"><span>Wait for the topping!</span><button type="button" class="secondary" data-action="skip">Skip round</button></div></div>');
  deadline=Date.now()+COUNTDOWN_MS;timer=setInterval(tick,40);tick();
 }
 function tick(){
  if(phase!=='countdown')return;
  const ms=Math.max(0,deadline-Date.now());
  if(ms===0){activate();return;}
  const el=document.getElementById('touch-count');
  if(el)el.textContent=String(Math.ceil(ms/1000));
 }
 function targetCard(){
  const item=byId[target];
  return '<div class="touch-target active" aria-live="polite">'+img(item.id,item.en)+'<div class="touch-target-text"><span class="touch-target-label">Touch!</span><span class="touch-target-name">'+esc(item.en)+' '+ko(item.ko)+'</span></div></div>';
 }
 function activate(){
  if(phase!=='countdown')return;
  clearTimer();setPhase('active');
  setView(heading(targetCard())+'<div class="touch-arena"><div class="touch-board-stage">'+pizza(false)+'</div><div class="touch-bottom"><span id="touch-feedback" aria-live="polite">Find the matching topping.</span><button type="button" class="secondary" data-action="skip">Skip round</button></div></div>');
 }
 function hit(key,button){
  if(phase!=='active')return;
  const piece=pieces.find(p=>p.key===key);if(!piece)return;
  if(piece.id!==target){
   if(button&&button.classList){button.classList.remove('wrong-touch');void button.offsetWidth;button.classList.add('wrong-touch');}
   const feedback=document.getElementById('touch-feedback');if(feedback)feedback.textContent='Try again!';
   return;
  }
  winnerKey=key;wins++;wonAt=Date.now();victory();
 }
 function confetti(){
  return '<div class="pepperoni-confetti" aria-hidden="true">'+Array.from({length:36},(_,i)=>{
   const x=(i*47.37)%100,delay=(i%9)*.095,duration=2.6+(i%6)*.27,size=20+(i%5)*8,spin=(i%2?1:-1)*(240+(i%6)*130);
   return '<img src="'+A+'pepperoni.webp" alt="" style="--fall-x:'+x.toFixed(1)+'%;--fall-delay:'+delay+'s;--fall-duration:'+duration+'s;--fall-size:'+size+'px;--fall-spin:'+spin+'deg;--fall-drift:'+((i%7)-3)*18+'px">';
  }).join('')+'</div>';
 }
 function victory(){
  clearTimer();setPhase('won');
  const item=byId[target];
  setView(heading(targetCard())+'<div class="touch-arena"><div class="touch-board-stage touch-victory-stage">'+pizza(true)+'<section class="touch-winner" role="status"><div class="winner-check" aria-hidden="true">✓</div><h2>We have a winner!</h2><p class="winner-name">'+esc(item.en)+' '+ko(item.ko)+'</p><p>Emma teacher decides who touched first.</p><button type="button" class="primary" data-action="next">'+(roundIndex===roundCount-1?'Finish game':'Next round')+' →</button></section></div><div class="touch-bottom"><span>Correct!</span><span>'+wins+' completed</span></div></div>'+confetti());
 }
 function skip(){
  if(!['countdown','active'].includes(phase))return;
  clearTimer();advance();
 }
 function advance(){
  if(roundIndex+1>=roundCount){finish();return;}
  roundIndex++;begin();
 }
 function finish(){
  clearTimer();setPhase('done');
  setView('<div class="pizza-finish">'+img(BASE,'A freshly baked pan pizza')+'<h2>Great job!</h2><p>'+ko('정말 잘했어요!')+'<br>'+wins+' of '+roundCount+' rounds completed.</p><div class="actions"><button class="primary" data-action="setup">Play again</button><a class="secondary" href="index.html">Back to book hub</a></div></div>');
 }
 // Pointer-down responds instantly on classroom touchscreens; the click
 // fallback supports mouse, keyboard and assistive input. Phase guards
 // prevent a second student or a double tap from advancing the round.
 play.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button[data-hit]');
  if(!b||b.disabled||(e.pointerType==='mouse'&&e.button!==0))return;
  e.preventDefault();hit(b.dataset.hit,b);
 });
 play.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.hit){hit(b.dataset.hit,b);return;}
  switch(b.dataset.action){
   case 'round-count':numberOfRounds(Number(b.dataset.value));break;
   case 'start':start();break;
   case 'skip':skip();break;
   case 'next':if(phase==='won'&&Date.now()-wonAt>=350)advance();break;
   case 'setup':setup();break;
  }
 });
 restart.addEventListener('click',()=>{if(confirm('Restart this game?'))setup();});
 window.addEventListener('pagehide',clearTimer);
 window.addEventListener('pageshow',e=>{if(e.persisted&&phase==='countdown'){deadline=Date.now()+COUNTDOWN_MS;timer=setInterval(tick,40);tick();}});
 setup();
 Promise.all([BASE,...ingredients.map(t=>t.id)].map(id=>new Promise((resolve,reject)=>{
  const art=new Image();art.onload=resolve;art.onerror=reject;art.src=A+id+'.webp';
 }))).then(()=>{ready=true;if(phase==='setup')setup();}).catch(()=>{failed=true;if(phase==='setup')setup();});
})();
