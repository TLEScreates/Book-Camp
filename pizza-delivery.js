/* Whole-class whiteboard game. Only the teacher awards points. */
(() => {
'use strict';
const ui=document.getElementById('delivery-play');
const restart=document.getElementById('delivery-restart');
const path='../../../assets/kawaii/delivery/';
const teamColors=['#2479bd','#ce3e32','#287f53','#b47b08','#8644b7','#cc601e'];
let count=6,distance=6,race=null,phase='setup',selected=new Set(),message='',timer=null,manualEnd=false;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const art=(name,alt,cls='')=>`<img class="${cls}" src="${path+name}.webp${name==='preview'?'?v=20261220-2':''}" alt="${esc(alt)}" draggable="false">`;
const teamName=id=>`Team ${id+1}`;
const teamNames=ids=>ids.map(teamName).join(', ');
const ko=s=>`<span class="delivery-ko" lang="ko">${esc(s)}</span>`;
const btn=(action,content,extra='',cls='')=>`<button type="button" class="delivery-btn ${cls}" data-action="${action}" ${extra}>${content}</button>`;
const chip=(t,pressed)=>btn('team',`<span class="team-dot"></span><span>Team ${t.id+1} ${ko((t.id+1)+'팀')}</span><span class="selection-mark">${pressed?'✓':'+'}</span>`,`data-team="${t.id}" aria-pressed="${pressed}" style="--team:${teamColors[t.id]}"`,'delivery-team'+(pressed?' selected':''));
function setPhase(p){phase=p;document.body.dataset.deliveryPhase=p;restart.hidden=p==='setup';}
function setup(){
  setPhase('setup');
  ui.innerHTML=`<section class="delivery-setup">
    <div class="delivery-setup-art">${art('preview','Scooters racing from the pizza shop to a house')}<h1>Pizza Delivery</h1><p>Answer questions. Race to the house!</p><p lang="ko">문제를 맞히고 피자를 배달하세요!</p></div>
    <div class="delivery-setup-controls"><h2>Set up your race</h2>
    <div class="delivery-field"><h3>Teams ${ko('팀 수')}</h3><div class="team-count-grid">${Array.from({length:6},(_,i)=>btn('count',`${i+1} ${ko('팀')}`,`data-value="${i+1}" aria-pressed="${count===i+1}"`,count===i+1?'chosen':'' )).join('')}</div></div>
    <div class="delivery-field"><h3>Race length ${ko('경주 길이')}</h3><div class="distance-grid">${[4,6,8].map(n=>btn('distance',`<strong>${n} points</strong>${ko(n+'점')}`,`data-value="${n}" aria-pressed="${distance===n}"`,distance===n?'chosen':'')).join('')}</div><p>Correct answers move each team one step.</p></div>
    ${btn('start','Start race →','', 'primary start-race')}
    <p class="delivery-teacher-note">Emma teacher: students write 1, 2, 3 or 4 on their whiteboards. Reveal the answer and award all correct teams.</p></div></section>`;
}
function track(){
  const steps=Array.from({length:race.distance},(_,i)=>i+1);
  return `<div class="delivery-track" style="--team-count:${race.teams.length}">
    <div class="arcade-scenery" aria-hidden="true"></div>
    <div class="delivery-destination shop">${art('shop','Pizza shop')}<div class="destination-plaque"><strong>Pizza shop</strong>${ko('피자 가게')}</div></div>
    <div class="arcade-course"><div class="course-marquee"><span class="start-marker">START</span><span class="marquee-lights" aria-hidden="true">${Array.from({length:24},()=>'<i></i>').join('')}</span><span class="finish-marker">FINISH</span></div>
    <div class="delivery-lanes" aria-label="Race positions">${race.teams.map(t=>`<div class="delivery-lane${phase==='moving'&&selected.has(t.id)?' lane-moving':''}" data-lane="${t.id}" style="--team:${teamColors[t.id]}">
      <div class="lane-label"><strong>${teamName(t.id)}</strong><span class="lane-score" data-score="${t.id}">${t.score} / ${race.distance}</span>${phase==='moving'&&selected.has(t.id)?'<span class="point-flash" aria-hidden="true">+1</span>':''}</div>
      <div class="lane-road"><div class="lane-grid" style="--steps:${race.distance}"></div><div class="lane-start"></div><div class="lane-finish"></div>
      <div class="lane-progress" data-progress="${t.id}" style="--progress:${t.score/race.distance}"><div class="progress-fill"></div><div class="progress-lights">${steps.map(x=>`<span class="${t.score>=x?'lit':''}" style="--step:${x};--steps:${race.distance}"></span>`).join('')}</div></div>
      <div class="lane-scooter" data-scooter="${t.id}" style="--progress:${t.score/race.distance}"><span class="speed-trail" aria-hidden="true"></span>${art('scooter-'+t.colour,teamName(t.id)+' scooter')}</div></div>
    </div>`).join('')}</div><div class="arcade-base" aria-hidden="true"></div></div>
    <div class="delivery-destination house">${art('house','Delivery house')}<div class="destination-plaque"><strong>House</strong>${ko('집')}</div></div></div>`;
}
function quiz(){
 const q=race.question, revealed=phase==='select';
 const image=q.image?`<img class="quiz-ingredient" src="../../../assets/kawaii/pizza/${q.image}.webp" alt="Mystery pizza topping">`:'';
 return `<div class="delivery-overlay"><section class="delivery-quiz" aria-label="Question ${race.round}"><div class="delivery-question">${image}<div><span class="difficulty-label ${q.difficulty}">${esc(q.difficulty[0].toUpperCase()+q.difficulty.slice(1))} ${ko(({easy:"쉬움",medium:"보통",hard:"어려움"})[q.difficulty])}</span><h2>${esc(q.q)}</h2><p lang="ko">${esc(q.ko)}</p></div></div>
 <div class="delivery-options">${q.options.map((o,i)=>`<div class="delivery-option ${revealed?(o.correct?'correct':'incorrect'):''}"><span class="option-no">${i+1}</span><span class="option-text"><strong>${esc(o.en)}</strong>${ko(o.ko)}</span>${revealed&&o.correct?'<span class="answer-tick" aria-label="Correct">✓</span>':''}</div>`).join('')}</div>
 ${revealed?`<div class="delivery-award"><div class="award-heading"><h3>Which teams got it right? ${ko('어떤 팀이 맞혔나요?')}</h3><div class="award-shortcuts">${btn('all','All correct')}${btn('clear','Clear')}</div></div><div class="delivery-team-grid" style="--count:${race.teams.length}">${race.teams.map(t=>chip(t,selected.has(t.id))).join('')}</div><div class="quiz-actions"><span id="selection-count" aria-live="polite">${selected.size} selected</span>${btn('move',selected.size?'Move scooters →':'Continue — no points','id="move-scooters"','primary')}</div></div>`:`<div class="quiz-actions"><span>Write 1, 2, 3 or 4. ${ko('정답 번호를 쓰세요.')}</span>${btn('reveal','Reveal answer →','','primary')}</div>`}
 </section></div>`;
}
function finalPanel(){
 const ids=manualEnd?DeliveryCore.leaders(race):race.winners;
 const title=ids.length?(ids.length===1?teamName(ids[0])+' wins!':'It’s a tie!'):'Race complete!';
 const subtitle=manualEnd?'Final standings':ids.length>1?'The pizzas arrived together!':'Pizza delivered!';
 return `<div class="delivery-overlay winner-overlay">${!manualEnd&&ids.length?`<div class="delivery-confetti" aria-hidden="true">${Array.from({length:30},(_,i)=>`<i style="--x:${(i*37)%100}%;--delay:${(i%7)*.09}s;--turn:${(i%2?1:-1)*(240+i*13)}deg;--c:${teamColors[i%6]}"></i>`).join('')}</div>`:''}<section class="delivery-winner"><div class="winner-vehicles">${(ids.length?ids:[0]).map(id=>art('scooter-'+race.teams[id].colour,teamName(id))).join('')}</div><h2>${title}</h2><p class="winner-subtitle">${subtitle} ${ko(manualEnd?'최종 결과':'피자 배달 완료!')}</p>${ids.length>1?`<p class="winner-teams">${teamNames(ids)}</p>`:''}
 <div class="final-standings">${[...race.teams].sort((a,b)=>b.score-a.score).map(t=>`<div style="--team:${teamColors[t.id]}" class="final-score ${ids.includes(t.id)?'final-winner':''}"><span class="team-dot"></span><strong>${teamName(t.id)}</strong><span>${t.score} / ${race.distance}</span></div>`).join('')}</div><div class="winner-actions"><a class="delivery-btn" href="index.html">Book hub</a>${btn('again','Play again →','','primary')}</div></section></div>`;
}
function render(){
  if(phase==='setup'){setup();return;}
  const overlay=phase==='question'||phase==='select';
  const status=phase==='won'?'Race complete':phase==='moving'?'Delivering…':race.round===0?'Ready to race':`Question ${race.round}`;
  ui.innerHTML=`<div class="delivery-race"><div class="delivery-heading"><h1>Pizza Delivery</h1><span class="race-round">${status}</span><span class="race-goal">Finish: ${race.distance} points</span></div>
  <div class="delivery-stage">${track()}${overlay?quiz():phase==='won'?finalPanel():''}</div>
  <div class="delivery-footer"><p role="status">${esc(message||'First to the house wins!')}</p><div class="delivery-footer-controls">${phase==='ready'?(race.round?btn('end','End race'):'')+btn('next',race.round?'Next question →':'First question →','','primary'):phase==='moving'?'<span class="moving-label">Scooters on the move…</span>':''}</div></div></div>`;
}
function question(){if(!race.deck.length){manualEnd=true;setPhase('won');render();return;}race=DeliveryCore.nextQuestion(race);selected.clear();message='';setPhase('question');render();}
function updateSelection(){
 ui.querySelectorAll('[data-action="team"]').forEach(el=>{
   const on=selected.has(Number(el.dataset.team));el.classList.toggle('selected',on);el.setAttribute('aria-pressed',String(on));el.querySelector('.selection-mark').textContent=on?'✓':'+';
 });
 ui.querySelector('#selection-count').textContent=selected.size+' selected';
 ui.querySelector('#move-scooters').textContent=selected.size?'Move scooters →':'Continue — no points';
}
function move(){
 if(phase!=='select')return;
 const ids=[...selected];
 const next=DeliveryCore.award(race,ids);
 message=ids.length?teamNames(ids)+(ids.length===1?' moves':' move')+' forward!':'No teams moved this round.';
 if(!ids.length){race=next;finishRound();return;}
 setPhase('moving');render();
 timer=setTimeout(()=>{
   timer=null;race=next;
   ui.querySelectorAll('[data-scooter]').forEach(el=>{
     const t=race.teams[Number(el.dataset.scooter)];
     el.style.setProperty('--progress',String(t.score/race.distance));
   });
   ui.querySelectorAll('[data-progress]').forEach(el=>{
     const t=race.teams[Number(el.dataset.progress)];el.style.setProperty('--progress',String(t.score/race.distance));
   });
   ui.querySelectorAll('[data-score]').forEach(el=>{
     const t=race.teams[Number(el.dataset.score)];el.textContent=t.score+' / '+race.distance;
   });
   timer=setTimeout(()=>{timer=null;finishRound();},1650);
 },60);
}
function finishRound(){
  if(!race.finished&&!race.deck.length){manualEnd=true;message='All 40 questions answered.';}
  setPhase(race.finished||!race.deck.length?'won':'ready');render();
}
function reset(){clearTimeout(timer);timer=null;race=null;selected.clear();message='';manualEnd=false;setup();}
restart.addEventListener('click',()=>{if(phase!=='setup'&&phase!=='moving'&&window.confirm('Restart Pizza Delivery?'))reset();});
ui.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');if(!el||el.disabled)return;
  const a=el.dataset.action;
  if(phase==='setup'){
    if(a==='count'){count=Number(el.dataset.value);setup();}
    if(a==='distance'){distance=Number(el.dataset.value);setup();}
    if(a==='start'){race=DeliveryCore.createRace(count,distance,DeliveryQuestions);manualEnd=false;setPhase('ready');render();}
    return;
  }
  if(a==='reveal'&&phase==='question'){setPhase('select');render();return;}
  if(phase==='select'){
    if(a==='team'){const id=Number(el.dataset.team);if(selected.has(id))selected.delete(id);else selected.add(id);updateSelection();}
    if(a==='all'){selected=new Set(race.teams.map(t=>t.id));updateSelection();}
    if(a==='clear'){selected.clear();updateSelection();}
    if(a==='move')move();
    return;
  }
  if(phase==='ready'&&a==='next')question();
  if(phase==='ready'&&race.round&&a==='end'&&window.confirm('Finish the race and show the final scores?')){manualEnd=true;setPhase('won');render();}
  if(phase==='won'&&a==='again')reset();
});
document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||![' ','ArrowRight'].includes(e.key)||/^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''))return;
 if(phase==='question'){e.preventDefault();setPhase('select');render();}
 else if(phase==='ready'){e.preventDefault();question();}
});
setup();
})();
