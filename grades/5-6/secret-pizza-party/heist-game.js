(function(){
'use strict';
const C=HeistCore,A='../../../assets/pizza-heist/',app=document.getElementById('heist-app'),restart=document.getElementById('heist-restart');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pref={mode:'race',goal:3,difficulty:'mixed',labels:'Team'};
let game=null,session=0,view='setup',guide=0,states=[],timers=new Set(),nextHint=null;
const track=document.getElementById('heist-track'),toggle=document.getElementById('music-toggle'),vol=document.getElementById('music-volume');
let music=true,volume=25;
try{const saved=JSON.parse(localStorage.getItem('pizza-heist-audio')||'null');if(saved){music=saved.enabled!==false;volume=Math.max(0,Math.min(100,+saved.volume||0))}}catch(e){}
function syncMusic(){track.volume=volume/100;vol.value=volume;toggle.textContent=music?'♫ Music on':'♫ Music off';toggle.setAttribute('aria-pressed',String(music));try{localStorage.setItem('pizza-heist-audio',JSON.stringify({enabled:music,volume}))}catch(e){}}
function playMusic(){if(music&&volume&&!document.hidden)track.play().catch(()=>{});else track.pause()}
toggle.onclick=()=>{music=!music;syncMusic();playMusic()};vol.oninput=()=>{volume=Number(vol.value);if(volume)music=true;syncMusic();playMusic()};syncMusic();
let classroomMusicUnlocked=false;document.addEventListener('pointerdown',()=>{classroomMusicUnlocked=true;playMusic()},{once:true});document.addEventListener('visibilitychange',()=>document.hidden?track.pause():classroomMusicUnlocked&&playMusic());globalThis.window?.addEventListener?.('pagehide',()=>track.pause());
// Browser context menu / selection / drag protection in the entire game. Native OS menus outside the page are beyond website control.
for(const event of ['contextmenu','dragstart','selectstart','gesturestart','gesturechange','gestureend','dblclick']){
 document.addEventListener(event,e=>{if(event==='contextmenu'||!e.target.closest('input[type=range]'))e.preventDefault()},{passive:false});
}
document.addEventListener('touchmove',e=>{if(view==='game'&&e.touches.length>1&&!e.target.closest('input'))e.preventDefault()},{passive:false});
function later(ms,fn){const id=session,t=setTimeout(()=>{timers.delete(t);if(id===session)fn()},ms);timers.add(t);return t}
function clear(){session++;for(const t of timers)clearTimeout(t);timers.clear();clearInterval(nextHint);nextHint=null;document.querySelectorAll('.heist-flight').forEach(e=>e.remove())}
function setView(v){view=v;document.body.dataset.heistView=v;restart.hidden=v!=='game';if(classroomMusicUnlocked)playMusic()}
function label(i){return pref.mode==='solo'?'Player':pref.labels+' '+(i+1)}
function asset(id){return A+id+'.webp'}
function ingredientIcon(id){const x=C.byId[id];return x.color?'<span class="sauce-swatch" style="--sauce:'+x.color+'" aria-hidden="true"></span>':'<img src="'+asset(id)+'" alt="" draggable="false">'}
function optionButtons(key,items){return items.map(([value,title,sub])=>'<button type="button" class="heist-option '+(String(pref[key])===String(value)?'selected':'')+'" data-option="'+key+'" data-value="'+value+'" aria-pressed="'+(String(pref[key])===String(value))+'"><strong>'+title+'</strong>'+(sub?'<small>'+sub+'</small>':'')+'</button>').join('')}
function setup(){
 clear();game=null;setView('setup');
 app.innerHTML='<section class="heist-setup"><div class="heist-setup-art"><img src="'+asset('chef')+'" alt="A friendly raccoon chef"><h1>Pizza Heist</h1><p>Answer, add toppings, and make the order!<span lang="ko" class="camp-translation">문제를 풀고 토핑을 넣어 주문을 완성하세요!</span></p><div class="setup-pizza"><img src="'+asset('dough')+'" alt=""><img class="setup-top" src="'+asset('pepperoni')+'" alt=""></div></div><div class="setup-settings"><h2>Get ready to cook!</h2><fieldset><legend>Game mode</legend><div class="option-row">'+optionButtons('mode',[['race','Head-to-head','Two players or two groups'],['solo','Solo practice','One player or group']])+'</div></fieldset><fieldset '+(pref.mode==='solo'?'hidden':'')+'><legend>Station names</legend><div class="option-row">'+optionButtons('labels',[['Player','Players'],['Team','Teams']])+'</div></fieldset><fieldset><legend>Pizza goal</legend><div class="option-row">'+optionButtons('goal',[[1,'1 pizza','Quick'],[3,'3 pizzas','Normal'],[5,'5 pizzas','Long']])+'</div></fieldset><fieldset><legend>Question difficulty</legend><div class="option-row">'+optionButtons('difficulty',[['easy','Easy'],['mixed','Mixed'],['challenge','Challenge']])+'</div></fieldset><div class="setup-actions"><button class="heist-small guide-button" data-action="guide">How to play</button><button class="heist-primary" data-action="start">Start cooking →</button></div></div></section>';
}
const guideSlides=[
 {title:'1. Read your question',body:'Each station has its own question. Touch the correct answer to unlock the next item on your order.',art:()=>'<div class="guide-quiz"><strong>What is the past tense of go?</strong><div><span class="guide-correct">went ✓</span><span>goes</span><span>going</span><span>gone</span></div></div>'},
 {title:'2. Add the sauce',body:'Look at the recipe ticket. Tap the correct sauce once. It spreads over the dough, and your next question appears.',art:()=>'<div class="guide-demo"><div class="guide-bucket">'+ingredientIcon('tomato-sauce')+'<b>Tomato sauce</b></div><span class="guide-arrow">→</span><div class="guide-pizza"><img src="'+asset('dough')+'" alt=""><span class="guide-sauce"></span></div></div>'},
 {title:'3. Tap the right amount',body:'After every correct answer, add the required topping. If the ticket says 5 pepperoni, tap it five times! The next question waits until all five pieces are added.',art:()=>'<div class="guide-demo"><div class="guide-bucket">'+ingredientIcon('pepperoni')+'<b>Pepperoni × 5</b></div><span class="guide-arrow">→</span><div class="guide-pizza"><img src="'+asset('dough')+'" alt=""><span class="guide-sauce"></span>'+Array.from({length:5},(_,i)=>'<img class="demo-topping" src="'+asset('pepperoni')+'" alt="" style="left:'+(35+22*Math.cos(i*2*Math.PI/5))+'%;top:'+(38+22*Math.sin(i*2*Math.PI/5))+'%">').join('')+'</div></div>'},
 {title:'4. Wrong topping? Yuck!',body:'Any bucket can be touched. A wrong ingredient makes the raccoon pull a funny face and costs a moment. If you get stuck, watch for the correct bucket to gently flash.',art:()=>'<div class="guide-demo"><div class="guide-bucket demo-wrong">'+ingredientIcon('olives')+'<b>Not in the order!</b></div><img class="guide-raccoon" src="'+asset('yuck')+'" alt="Disgusted raccoon"></div>'},
 {title:'5. Complete the order',body:'The raccoon steals the finished pizza. Your side celebrates the extra point before fresh dough arrives. The first side to complete the chosen number of pizzas wins. Swap your group’s player after each order, or whenever you like.',art:()=>'<div class="guide-demo"><img class="guide-raccoon" src="'+asset('collect')+'" alt="Raccoon collecting a completed pizza"><span class="guide-arrow">→</span><div class="guide-pizza"><img src="'+asset('dough')+'" alt="New pizza base"></div></div>'}
];
const guideKo=["각 팀에 문제가 나와요. 정답을 터치하면 주문의 다음 재료를 넣을 수 있어요.", "주문표를 보세요. 알맞은 소스를 한 번 터치하면 반죽에 퍼지고 다음 문제가 나와요.", "정답을 맞힌 뒤 주문에 맞는 토핑을 넣어요. 페퍼로니 5개라면 다섯 번 터치하세요! 모두 넣으면 다음 문제가 나와요.", "다른 재료를 터치하면 너구리가 재미있는 표정을 짓고 시간이 조금 늦어져요. 막히면 반짝이는 재료를 보세요.", "너구리가 완성된 피자를 가져가면 1점을 얻고 새 반죽이 나와요. 먼저 목표 피자 수를 완성한 팀이 이겨요. 주문마다 대표를 바꿔도 좋아요."];
function tutorial(){setView('guide');const g=guideSlides[guide];app.innerHTML='<section class="heist-guide"><div class="guide-header"><h1>'+g.title+'</h1><b>'+String(guide+1)+' / '+guideSlides.length+'</b></div><div class="guide-art">'+g.art()+'</div><p>'+g.body+'<span lang="ko" class="camp-translation">'+guideKo[guide]+'</span></p><div class="guide-nav"><button class="heist-small" data-action="'+(guide?'previous-guide':'setup')+'">‹ '+(guide?'Back':'Setup')+'</button><div class="guide-dots">'+guideSlides.map((_,i)=>'<i class="'+(guide===i?'active':'')+'"></i>').join('')+'</div><button class="heist-primary" data-action="'+(guide===guideSlides.length-1?'start':'next-guide')+'">'+(guide===guideSlides.length-1?'Start cooking':'Next')+' →</button></div></section>'}
function bucket(x){return '<button class="ingredient-bin '+(x.color?'sauce-bin':'topping-bin')+'" type="button" data-ingredient="'+x.id+'" aria-label="'+x.name+'">'+(x.color?ingredientIcon(x.id):'<span class="bin-fill" aria-hidden="true">'+Array.from({length:4},()=>ingredientIcon(x.id)).join('')+'</span>')+'<span>'+x.name+'</span></button>'}
function station(s){
 return '<section class="heist-station side-'+s.side+'" data-side="'+s.side+'"><div class="station-score"><span class="team-name">'+label(s.side)+'</span><div class="score-count"><span data-score>0</span> / '+game.goal+' <small>pizzas</small></div><div class="pizza-pips">'+Array.from({length:game.goal},()=>'<i></i>').join('')+'</div></div><div class="prep-board"><div class="pizza-work"><div class="pizza-stage"><img class="pizza-dough" src="'+asset('dough')+'" alt="Pizza base" draggable="false"><div class="pizza-surface"></div><div class="pizza-reaction" hidden><img src="'+asset('yuck')+'" alt="Yuck!"><b>Yuck!</b></div></div></div><aside class="recipe-ticket" aria-label="Recipe order"><div class="ticket-top"><span>ORDER</span><span class="order-no"></span></div><h2 class="recipe-name"></h2><div class="recipe-list"></div></aside></div><div class="ingredient-counter"><section class="sauce-group"><h3>Sauces</h3><div class="sauces">'+C.sauces.map(bucket).join('')+'</div></section><section class="topping-group"><h3>Toppings</h3><div class="toppings">'+C.toppings.map(bucket).join('')+'</div></section></div><section class="quiz-panel"><div class="quiz-head"><span class="phase-label">Answer the question</span><span class="quiz-level"></span></div><div class="quiz-content"></div><div class="ingredient-prompt" hidden></div></section><div class="station-celebration" role="status" aria-live="polite" hidden><div class="celebration-heading"><span class="celebration-team">'+label(s.side)+'</span><h2>Pizza stolen!</h2></div><div class="celebration-art"><span class="celebration-star star-left" aria-hidden="true">✦</span><img src="'+asset('collect')+'" alt="Raccoon running away with the pizza"><span class="celebration-star star-right" aria-hidden="true">✦</span></div><div class="celebration-result"><strong>+1 pizza</strong><span class="celebration-total"></span><p class="celebration-next"></p></div><div class="celebration-progress" aria-hidden="true"><i></i></div></div></section>'
}
function start(){
 clear();setView('game');game=C.create({goal:Number(pref.goal),mode:pref.mode,difficulty:pref.difficulty,bank:HeistQuestions});
 app.innerHTML='<div class="heist-race '+(pref.mode==='solo'?'solo':'')+'">'+game.stations.map(station).join('')+'</div>';
 states=game.stations.map(s=>({station:app.querySelector('[data-side="'+s.side+'"]'),serial:0,readyAt:performance.now()+400,hintAt:Infinity,yuckUntil:0,stageCount:0,lastHint:null,celebrating:false}));
 for(const s of game.stations){render(s);resetPizza(s)}
 playMusic();
 nextHint=setInterval(()=>{if(view!=='game'||!game||game.winner!==null)return;for(const s of game.stations){const ui=states[s.side];const active=game.active(s);if(!ui.celebrating&&s.phase==='ingredient'&&active&&performance.now()>=ui.hintAt){ui.station.querySelector('[data-ingredient="'+active.id+'"]').classList.add('hint')}else ui.station.querySelectorAll('.ingredient-bin.hint').forEach(x=>x.classList.remove('hint'))}},250)
}
function render(s){
 const ui=states[s.side],root=ui.station,recipe=game.recipe(s);
 root.dataset.phase=s.phase;
 root.querySelector('[data-score]').textContent=s.score;
 root.querySelectorAll('.pizza-pips i').forEach((el,i)=>el.classList.toggle('done',i<s.score));
 // On the final, scored order there is no further recipe.
 if(recipe){root.querySelector('.order-no').textContent=(s.score+1)+' / '+game.goal;root.querySelector('.recipe-name').textContent=recipe.name;
 root.querySelector('.recipe-list').innerHTML=recipe.steps.map((a,i)=>{
 const done=i<s.step,active=i===s.step&&s.phase!=='collect',count=done?a.count:active?s.added:0;
 return '<div class="recipe-line '+(done?'done':active?'current':'')+'">'+ingredientIcon(a.id)+'<span>'+C.byId[a.id].name+'</span><b>'+ (done?'✓':count+'/'+a.count)+'</b></div>'
 }).join('')}
 const quiz=root.querySelector('.quiz-content'),prompt=root.querySelector('.ingredient-prompt'),head=root.querySelector('.phase-label'),level=root.querySelector('.quiz-level');
 if(s.phase==='quiz'){
  if(ui.serial!==s.serial){ui.serial=s.serial;quiz.innerHTML='<h2 class="question-text">'+escape(s.question.question)+'</h2><p class="heist-question-ko" lang="ko">'+escape(s.question.ko||'')+'</p><div class="answer-grid">'+s.question.answers.map((a,i)=>'<button type="button" data-answer="'+i+'"><span class="choice-number">'+(i+1)+'</span>'+escape(a)+'</button>').join('')+'</div>'; ui.readyAt=performance.now()+350;}
  head.textContent='Answer the question';level.textContent=s.question.level;level.dataset.level=s.question.level;quiz.hidden=false;prompt.hidden=true;
 }else if(s.phase==='retry'){head.textContent='Try another question';quiz.hidden=false;prompt.hidden=true}
 else{
  quiz.hidden=true;prompt.hidden=false;level.textContent='';level.removeAttribute('data-level');
  if(s.phase==='ingredient'||s.phase==='transition'){
    const a=game.active(s);head.textContent=s.phase==='transition'?'Nice work!':'Add the ingredient';
    prompt.innerHTML='<div class="prompt-icon">'+ingredientIcon(a.id)+'</div><div><h2>'+ (s.phase==='transition'?'Added!':C.byId[a.id].name)+'</h2><p>'+ (s.phase==='transition'?'Get ready for the next question.':'Tap the bucket '+(a.count===1?'once':a.count+' times')+'.')+'</p></div><strong class="topping-count">'+s.added+' / '+a.count+'</strong>';
  }else if(s.phase==='collect'){head.textContent='Order complete';prompt.innerHTML='<h2>Here comes the raccoon!</h2>';}
 }
}
function resetPizza(s){const ui=states[s.side],root=ui.station;root.querySelector('.pizza-surface').replaceChildren();root.querySelector('.station-celebration').hidden=true;root.querySelector('.pizza-reaction').hidden=true;root.querySelector('.pizza-stage').classList.remove('wrong');ui.stageCount=0;ui.yuckUntil=0;ui.hintAt=Infinity;ui.celebrating=false}
function answer(s,btn){
 const ui=states[s.side];if(performance.now()<ui.readyAt)return;
 const result=game.answer(s.side,Number(btn.dataset.answer));if(result==='ignored')return;
 btn.classList.add(result==='correct'?'answer-correct':'answer-wrong');
 if(result==='correct'){ui.hintAt=performance.now()+3500;ui.readyAt=0;render(s)}
 else{render(s);later(650,()=>{game.retry(s.side);render(s)})}
}
function yuck(s){
 const ui=states[s.side],root=ui.station;if(performance.now()<ui.yuckUntil)return;ui.yuckUntil=performance.now()+850;
 const el=root.querySelector('.pizza-reaction'),stage=root.querySelector('.pizza-stage');el.hidden=false;stage.classList.add('wrong');later(850,()=>{el.hidden=true;stage.classList.remove('wrong')})
}
function positions(n){
 // Golden-angle spread avoids clusters; fixed safe inner-radius bounds.
 const r=11+30*Math.sqrt((n%20)/20),a=(n+1)*2.39996323;
 return {x:50+r*Math.cos(a),y:50+r*Math.sin(a),rotate:((n*53)%66)-33}
}
function fly(s,button,id){
 const ui=states[s.side],surface=ui.station.querySelector('.pizza-surface'),item=C.byId[id],p=item.color?{x:50,y:50,rotate:0}:positions(ui.stageCount++),b=button.getBoundingClientRect(),d=surface.getBoundingClientRect();
 const targetX=d.left+d.width*p.x/100,targetY=d.top+d.height*p.y/100;
 const flyer=document.createElement('div');flyer.className='heist-flight';flyer.innerHTML=ingredientIcon(id);flyer.style.left=b.left+b.width/2+'px';flyer.style.top=b.top+b.height/2+'px';flyer.style.width=Math.min(88,b.height*.9)+'px';flyer.style.height=flyer.style.width;document.body.appendChild(flyer);
 const dx=targetX-b.left-b.width/2,dy=targetY-b.top-b.height/2;
 if(flyer.animate)flyer.animate([{transform:'translate(-50%,-50%) scale(.9)'},{transform:'translate(calc(-50% + '+dx*.55+'px),calc(-50% + '+(dy*.5-40)+'px)) scale(1.12)',offset:.55},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale(.65)'}],{duration:340,easing:'ease-in-out',fill:'forwards'});
 const node=document.createElement(item.color?'span':'img');
 if(item.color){node.className='pizza-sauce';node.style.setProperty('--sauce',item.color)}else{node.className='pizza-topping';node.src=asset(id);node.alt='';node.draggable=false;node.style.left=p.x+'%';node.style.top=p.y+'%';node.style.setProperty('--rotation',p.rotate+'deg')}
 later(340,()=>{flyer.remove();if(surface.isConnected)surface.appendChild(node)})
}
function add(s,btn){
 const ui=states[s.side];if(performance.now()<ui.yuckUntil)return;
 const id=btn.dataset.ingredient;
 if(s.phase==='quiz'||s.phase==='retry'){const panel=ui.station.querySelector('.quiz-panel');panel.classList.remove('nudge');void panel.offsetWidth;panel.classList.add('nudge');return}
 const result=game.add(s.side,id);
 if(result==='yuck'){yuck(s);return}if(result==='ignored')return;
 ui.hintAt=performance.now()+3500;ui.station.querySelectorAll('.ingredient-bin.hint').forEach(x=>x.classList.remove('hint'));
 fly(s,btn,id);render(s);
 if(result==='finished-step')later(520,()=>{
  const r=game.advance(s.side);if(r==='ignored')return;render(s);
  if(r==='collect'){
   const root=ui.station,overlay=root.querySelector('.station-celebration');
   // Award the point at once, so a close race is decided by completion,
   // not by the end of an animation. Only display the next order after the break.
   const scored=game.collect(s.side);if(scored==='ignored')return;
   ui.celebrating=true;
   root.querySelector('[data-score]').textContent=s.score;
   root.querySelectorAll('.pizza-pips i').forEach((el,i)=>el.classList.toggle('done',i<s.score));
   root.querySelector('.celebration-total').textContent=s.score+' / '+game.goal+' pizzas';
   root.querySelector('.celebration-next').textContent=scored==='win'?'Pizza goal reached!':'Next order coming…';
   overlay.hidden=false;
   later(2800,()=>{
    if(scored==='win'){win(s.side)}
    else if(game.winner===null){resetPizza(s);render(s)}
   });
  }
 })
}
function win(side){
 clear();setView('win');playMusic();
 const summary=game.stations.map(s=>'<div class="result-score result-'+s.side+'"><span>'+label(s.side)+'</span><strong>'+s.score+' / '+game.goal+'</strong><span>pizzas</span></div>').join('');
 app.innerHTML='<section class="heist-win"><div class="win-sparkles" aria-hidden="true">✦ ✧ ✦</div><img src="'+asset('collect')+'" alt="Happy raccoon with pizza"><h1>'+(pref.mode==='solo'?'Order complete!':label(side)+' wins!')+'</h1><p>'+(pref.mode==='solo'?'You made all your pizzas.':'The raccoon has enough pizzas for the party!')+'</p><div class="result-scores">'+summary+'</div><div class="win-actions"><button class="heist-small" data-action="setup">Game setup</button><button class="heist-primary" data-action="start">Play again →</button></div></section>';
}
app.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.option){const key=b.dataset.option;pref[key]=key==='goal'?Number(b.dataset.value):b.dataset.value;setup();return}
 const action=b.dataset.action;if(action){if(action==='setup')setup();else if(action==='start')start();else if(action==='guide'){guide=0;tutorial()}else if(action==='next-guide'){guide++;tutorial()}else if(action==='previous-guide'){guide--;tutorial()}return}
 if(view!=='game'||!game||game.winner!==null)return;
 const root=b.closest('[data-side]');if(!root)return;const s=game.stations[Number(root.dataset.side)];
 if(states[s.side].celebrating)return;
 if(b.hasAttribute('data-answer'))answer(s,b);else if(b.dataset.ingredient)add(s,b)
});
restart.onclick=()=>{if(view!=='game'||confirm('Return to game setup? Current scores will be cleared.'))setup()};
setup();
})();
