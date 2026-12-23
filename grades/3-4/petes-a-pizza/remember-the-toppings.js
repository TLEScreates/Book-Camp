/* A teacher-led memory game. All media files are bundled and work offline. */
(() => {
 'use strict';
 const A='../../../assets/kawaii/pizza/';
 const core=PizzaCore, ingredients=core.ingredients, byId=core.byId;
 const play=document.getElementById('pizza-play'), restart=document.getElementById('pizza-restart');
 const MEMORY_DURATION=10000, ANSWER_TIMES=[20,30,40];
 let phase='intro',game=null,round=null,index=0,selected=new Set(),assetsReady=false,assetError=false,remaining=MEMORY_DURATION,deadline=0,timer=null,paused=false,mode='normal',answerSeconds=30,timedOut=false;
 const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const ko=text=>'<span class="korean" lang="ko">'+esc(text)+'</span>';
 const img=(id,alt='')=>'<img src="'+A+id+'.webp" alt="'+esc(alt)+'" draggable="false">';
 const label=(item)=>'<span class="en">'+esc(item.en)+'</span>'+ko(item.ko);
 function setPhase(value){phase=value;document.body.dataset.pizzaPhase=value;restart.hidden=value==='intro'||value==='done';}
 function setView(html){play.innerHTML=html;play.scrollTop=0;}
 function clearTimer(){if(timer!==null){clearInterval(timer);timer=null}}
 function status(){return '<span class="pizza-round">Round '+(index+1)+' / '+game.rounds+'</span>'}
 function heading(){return '<div class="pizza-header"><h1>Remember the Toppings</h1>'+status()+'</div>'}
 function canvas(visible,restored=[]){
  const restoredSet=new Set(restored);
  const pieces=round.pieces.filter(p=>visible.includes(p.id));
  return '<div class="pizza-canvas" role="img" aria-label="Pizza with '+visible.length+' topping types"><img class="pizza-base" src="'+A+'cheese-pizza.webp" alt="" draggable="false">'+pieces.map(p=>{
   const style='--px:'+p.x.toFixed(2)+'%;--py:'+p.y.toFixed(2)+'%;--piece-size:'+p.size.toFixed(2)+'%;--turn:'+p.angle+'deg';
   return '<img class="topping-sprite'+(restoredSet.has(p.id)?' restored':'')+'" data-topping="'+p.id+'" src="'+A+p.id+'.webp" alt="" style="'+style+'" draggable="false">';
  }).join('')+'</div>';
 }
 function intro(){
  clearTimer();setPhase('intro');
  setView('<div class="pizza-header"><h1>Remember the Toppings</h1></div><h2 class="pizza-prompt">Meet the 10 toppings! '+ko('토핑 10가지를 알아봐요!')+'</h2><div class="ingredient-grid">'+ingredients.map(t=>'<div class="ingredient-card"><div class="ingredient-art">'+img(t.id,t.en)+'</div><div class="ingredient-names">'+label(t)+'</div></div>').join('')+'</div><div class="mode-grid"><button class="mode-button" data-action="normal" '+(!assetsReady?'disabled':'')+'><span>Normal '+ko('보통')+'<span class="mode-info">2–10 toppings · 1 disappears · 10 seconds to memorise</span></span><span class="mode-arrow" aria-hidden="true">→</span></button><button class="mode-button hard" data-action="hard" '+(!assetsReady?'disabled':'')+'><span>Hard '+ko('어려움')+'<span class="mode-info">5–10 toppings · 2 or 3 disappear · 10 seconds to memorise</span></span><span class="mode-arrow" aria-hidden="true">→</span></button></div>'+(assetError?'<p class="pizza-asset-error">Some artwork could not load. Check the assets folder and refresh.</p>':!assetsReady?'<p class="pizza-asset-error" style="color:#675f71">Loading pizza artwork…</p>':''));
 }
 function setup(chosenMode){
  if(!assetsReady)return;
  clearTimer();mode=chosenMode;answerSeconds=30;setPhase('setup');showTimeSettings();
 }
 function showTimeSettings(){
  setView('<section class="pizza-time-setup"><div class="time-setup-art">'+img('cheese-pizza','Freshly baked pizza')+'</div><div class="time-setup-content"><p class="mode-label">'+(mode==='normal'?'Normal mode':'Hard mode')+'</p><h1>Answer time</h1><p>How long do pupils have to answer each question?</p><div class="time-settings" role="group" aria-label="Answer time">'+ANSWER_TIMES.map(seconds=>'<button class="time-setting" aria-pressed="'+(answerSeconds===seconds)+'" data-action="time" data-id="'+seconds+'"><strong>'+seconds+'</strong><span>seconds</span></button>').join('')+'</div><p class="time-explanation">10 seconds to remember the pizza. When the answer timer ends, reveal the answer when everyone is ready.</p><div class="time-setup-actions"><button class="secondary" data-action="intro">Back</button><button class="primary" data-action="start">Start game →</button></div></div></section>');
 }
 function setAnswerTime(seconds){
  if(phase!=='setup'||!ANSWER_TIMES.includes(seconds))return;
  answerSeconds=seconds;
  play.querySelectorAll('.time-setting').forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset.id)===answerSeconds)));
 }
 function start(){
  if(phase!=='setup'||!assetsReady)return;
  game=core.createGame(mode);index=0;beginRound();
 }
 function beginRound(){
  clearTimer();round=core.makeRound(game,index);selected=new Set();remaining=MEMORY_DURATION;paused=false;timedOut=false;setPhase('memory');
  setView('<div class="memory-stage"><div class="memory-hud"><div class="memory-instruction"><h1>Remember the toppings!</h1><p>'+ko('토핑을 기억하세요!')+'</p><p>'+round.count+' toppings '+ko('토핑 '+round.count+'개')+'</p></div>'+status()+'</div>'+canvas(round.ids)+'<div class="timer-cluster"><div class="timer-widget" aria-label="Time remaining"><div class="timer-value" id="timer-value">10</div><div class="timer-label">Seconds</div><div class="timer-bar"><div class="timer-fill" id="timer-fill"></div></div></div><div class="memory-controls"><button class="secondary" data-action="pause" id="pause-timer">Pause</button><button class="secondary" data-action="hide">Hide topping'+(round.missingCount>1?'s':'')+' now</button></div></div></div>');
  armTimer();
 }
 function armTimer(){
  clearTimer();deadline=Date.now()+remaining;
  timer=setInterval(tick,80);tick();
 }
 function tick(){
  if(!['memory','question'].includes(phase)||paused||timedOut)return;
  remaining=Math.max(0,deadline-Date.now());
  const value=document.getElementById('timer-value'), fill=document.getElementById('timer-fill');
  if(value)value.textContent=Math.ceil(remaining/1000);
  if(fill)fill.style.width=Math.min(100,remaining/(phase==='memory'?MEMORY_DURATION:answerSeconds*1000)*100)+'%';
  if(remaining===0){
   if(phase==='memory')showQuestion();
   else{
    clearTimer();timedOut=true;
    const caption=document.getElementById('timer-caption'),button=document.getElementById('pause-timer'),badge=document.getElementById('answer-timer');
    if(caption)caption.textContent="Time’s up!";
    if(button)button.disabled=true;
    if(badge)badge.classList.add('time-up');
   }
  }
 }
 function pause(){
  if(!['memory','question'].includes(phase)||timedOut)return;
  const btn=document.getElementById('pause-timer');
  if(paused){paused=false;if(btn)btn.textContent='Pause';armTimer();}
  else{remaining=Math.max(0,deadline-Date.now());if(remaining===0){tick();return;}paused=true;clearTimer();if(btn)btn.textContent='Resume';}
 }
 function choiceHTML(revealed){
  const cols=Math.min(5,round.options.length<=5?round.options.length:Math.ceil(round.options.length/2));
  return '<div class="answer-options" style="--cols:'+cols+'">'+round.options.map((id,n)=>{
   const item=byId[id],isCorrect=round.missing.includes(id),picked=selected.has(id);
   let classes='pizza-choice';
   if(revealed){classes+=isCorrect?' correct':picked?' wrong-selection':' dim';}
   else if(picked)classes+=' selected';
   return '<button class="'+classes+'" data-action="choose" data-id="'+id+'" aria-pressed="'+picked+'" '+(revealed?'disabled':'')+'><span class="choice-n">'+(n+1)+'</span>'+'<span class="choice-words"><span class="en">'+esc(item.en)+'</span>'+'</span></button>';
  }).join('')+'</div>';
 }
 function questionMarkup(revealed=false){
  const missing=round.missing, count=round.missingCount, visible=revealed?round.ids:round.ids.filter(id=>!missing.includes(id));
  const title=revealed?'The missing topping'+(count===1?'':'s')+'!':count===1?'Which topping is missing?':'Which '+count+' toppings are missing?';
  const answer=missing.map(id=>(round.options.indexOf(id)+1)+'. '+esc(byId[id].en)).join(' · ');
  const timerBadge=revealed?'':'<div class="answer-timer" id="answer-timer" role="timer" aria-label="Answer time"><div class="answer-timer-line"><span id="timer-caption">Time left</span><strong><span id="timer-value">'+answerSeconds+'</span>s</strong></div><div class="timer-bar"><div id="timer-fill" class="timer-fill"></div></div></div>';
  return heading()+'<div class="pizza-question"><div class="question-heading"><h2 class="pizza-prompt center">'+title+'</h2>'+timerBadge+'</div><div class="question-pizza-area">'+canvas(visible,revealed?missing:[])+'</div>'+choiceHTML(revealed)+'<div class="toolbar">'+(revealed?'<span class="answer-message">'+answer+'</span>':'<span class="hint">Write '+(count===1?'the missing number':count+' missing numbers')+' on your whiteboard.</span>')+'<div class="actions">'+(revealed?'':'<button class="secondary" data-action="pause" id="pause-timer">Pause</button>')+'<button class="primary" data-action="'+(revealed?'next':'reveal')+'">'+(revealed?(index===game.rounds-1?'Finish':'Next round'):'Reveal answer')+' <span aria-hidden="true">→</span></button></div></div></div>';
 }
 function showQuestion(){
  if(phase!=='memory')return;
  clearTimer();remaining=answerSeconds*1000;paused=false;timedOut=false;
  setPhase('question');setView(questionMarkup(false));armTimer();
 }
 function choose(id){
  if(phase!=='question'||!round.options.includes(id))return;
  if(selected.has(id))selected.delete(id);
  else if(round.missingCount===1){selected.clear();selected.add(id);}
  else if(selected.size<round.missingCount)selected.add(id);
  // Keep the pizza still and only change selected cards, never give away the answer.
  play.querySelectorAll('.pizza-choice').forEach(btn=>{
   const on=selected.has(btn.dataset.id);
   btn.classList.toggle('selected',on);btn.setAttribute('aria-pressed',String(on));
  });
 }
 function reveal(){
  if(phase!=='question')return;
  clearTimer();setPhase('revealed');setView(questionMarkup(true));
 }
 function next(){
  if(phase!=='revealed')return;
  if(index+1===game.rounds){finish();return}
  index++;beginRound();
 }
 function finish(){
  clearTimer();setPhase('done');
  setView('<div class="pizza-finish">'+img('cheese-pizza','A freshly baked pizza')+'<h2>Great memory!</h2><p>'+ko('정말 잘했어요!')+'<br>You completed all '+game.rounds+' rounds.</p><div class="actions"><button class="primary" data-action="intro">Play again</button><a class="secondary" href="index.html">Back to book hub</a></div></div>');
 }
 play.addEventListener('click',e=>{
  const button=e.target.closest('button[data-action]');if(!button||button.disabled)return;
  switch(button.dataset.action){
   case 'normal':case 'hard':setup(button.dataset.action);break;
   case 'time':setAnswerTime(Number(button.dataset.id));break;
   case 'start':start();break;
   case 'pause':pause();break;
   case 'hide':showQuestion();break;
   case 'choose':choose(button.dataset.id);break;
   case 'reveal':reveal();break;
   case 'next':next();break;
   case 'intro':intro();break;
  }
 });
 restart.addEventListener('click',()=>{if(confirm('Restart this game?'))intro()});
 document.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('button,a,input,select,textarea'))return;
  if(e.code==='Space'||e.key==='ArrowRight'){
   if(phase==='memory'){e.preventDefault();showQuestion()}
   else if(phase==='question'){e.preventDefault();reveal()}
   else if(phase==='revealed'){e.preventDefault();next()}
  }
 });
 window.addEventListener('pagehide',clearTimer);
 intro();
 const files=['cheese-pizza',...ingredients.map(t=>t.id)];
 Promise.all(files.map(id=>new Promise((resolve,reject)=>{
  const image=new Image();image.onload=resolve;image.onerror=reject;image.src=A+id+'.webp';
 }))).then(()=>{assetsReady=true;if(phase==='intro')intro();}).catch(()=>{assetError=true;if(phase==='intro')intro();});
})();
