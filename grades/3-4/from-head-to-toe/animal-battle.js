/* Teacher-operated turn-based classroom duel. No network or external services. */
(()=>{
'use strict';
const ui=document.getElementById('battle-play'), restart=document.getElementById('battle-restart'), soundButton=document.getElementById('sound-toggle');
const artPath='../../../assets/animal-battle/';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ko=s=>`<span class="wild-ko" lang="ko">${escape(s)}</span>`;
const art=(id,alt,cls='')=>`<img class="${cls}" src="${artPath+'pixel-'+id}.webp" alt="${escape(alt)}" draggable="false">`;
const button=(action,label,attrs='',cls='')=>`<button type="button" class="wild-btn ${cls}" data-action="${action}" ${attrs}>${label}</button>`;
const teamName=i=>'Team '+(i+1), teamKo=i=>(i+1)+'팀';
const kinds=['Basic','Defence','Unique','Special'], kindsKo=['기본 공격','방어','고유 공격','필살기'];
let phase='menu',expanded=null,tutorialIndex=0,arena=null,music=null,pickTeam=0,picks=[null,null],maxHp=100,state=null,correct=new Set(),choices={},cue='',cueKo='',manualEnd=false,epoch=0,sound=true,audio=null;
const ARENAS=[['jungle','Jungle','정글'],['savanna','Savanna','사바나'],['tundra','Snowy mountains','눈 덮인 산'],['desert','Desert','사막'],['coast','Tropical coast','열대 해변']];
function randomArena(){const pool=ARENAS.filter(a=>a!==arena);arena=pool[Math.floor(Math.random()*pool.length)];}
function musicControl(){
 try{
  if(!window.Audio)return;
  const active=sound&&['ready','question','mark','choose','coin','acting'].includes(phase);
  if(active){if(!music){music=new window.Audio(artPath+'battle-theme.mp3');music.loop=true;music.volume=.22;}if(music.paused)music.play().catch(()=>{});}
  else if(music){music.pause();if(['menu','setup','won'].includes(phase))music.currentTime=0;}
 }catch(_){}
}
const time=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const reduceMotion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
function playSound(kind){
 if(!sound)return;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  audio=audio||new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});
  const tones={
    pick:[[490,.09,0,.05]],reveal:[[500,.10,0,.045],[680,.1,.1,.045]],
    coin:[[290,.07,0,.04],[440,.07,.1,.04],[650,.12,.2,.04]],
    guard:[[330,.17,0,.07],[560,.16,.06,.04]],
    impact:[[120,.15,0,.10],[75,.15,.03,.06]],
    ice:[[880,.13,0,.035],[660,.15,.09,.045],[440,.15,.19,.035]],
    water:[[340,.15,0,.055],[220,.2,.12,.06]],
    thunder:[[75,.25,0,.10],[110,.18,.1,.08]],
    earth:[[105,.18,0,.09],[75,.21,.09,.08]],wind:[[720,.12,0,.04],[430,.18,.09,.045]],nature:[[610,.09,0,.04],[440,.12,.08,.05]],
    victory:[[392,.17,0,.08],[523,.17,.17,.08],[659,.19,.34,.08],[784,.38,.53,.07]]
  }[kind]||[[180,.12,0,.06],[95,.12,.04,.06]];
  tones.forEach(([freq,d,delay,vol])=>{const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime+delay;o.type=kind==='impact'||kind==='earth'?'triangle':'square';o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(Math.max(25,freq*.72),now+d);g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(vol,now+.015);g.gain.exponentialRampToValueAtTime(.001,now+d);o.connect(g).connect(audio.destination);o.start(now);o.stop(now+d+.025);});
 }catch(_){}
}
function setPhase(p){phase=p;document.body.dataset.phase=p;restart.hidden=['menu','tutorial','setup'].includes(p);restart.disabled=['coin','acting'].includes(p);musicControl();}
function elementBadge(a){return `<span class="element-tag" style="--element:${a.elementColour}">${a.elementEn} ${ko(a.elementKo)}</span>`;}
function menu(){
 setPhase('menu');
 ui.innerHTML=`<section class="pixel-title"><div class="title-art">${art('gorilla','Gorilla','title-animal title-animal-left')}${art('penguin','Penguin','title-animal title-animal-right')}<div class="title-copy"><p>FROM HEAD TO TOE</p><h1>ANIMAL<br>BATTLE</h1><span lang="ko">동물 대결</span></div></div><div class="title-options">${button('tutorial','How to play '+ko('게임 방법'),'','title-choice')}${button('setup','Choose animals → '+ko('동물 선택'),'','primary title-choice')}</div></section>`;
}
const demoOption=(n,en,k,cls='')=>`<div class="demo-option ${cls}"><b>${n}</b><strong>${en} ${ko(k)}</strong></div>`;
const TUTORIAL=[
 ['Choose your animal','동물을 선택하세요','Each team chooses one animal. Tap an animal to see its passive and four moves.','각 팀은 동물을 한 마리 선택하세요. 동물을 누르면 고유 능력과 네 가지 기술을 볼 수 있어요.',()=>`<div class="demo-fighters"><div class="team-0"><b>TEAM 1</b>${art('gorilla','Gorilla')}<strong>Gorilla ${ko('고릴라')}</strong></div><div class="demo-vs">VS</div><div class="team-1"><b>TEAM 2</b>${art('penguin','Penguin')}<strong>Penguin ${ko('펭귄')}</strong></div></div>`],
 ['Answer the question','질문에 답하세요','Write 1, 2, 3 or 4 on your whiteboard.','화이트보드에 1, 2, 3, 4 중 정답을 쓰세요.',()=>`<div class="demo-quiz"><h3>Where does a penguin live? ${ko('펭귄은 어디에 살까요?')}</h3><div class="demo-grid">${demoOption(1,'Desert','사막')}${demoOption(2,'Antarctica','남극')}${demoOption(3,'Jungle','정글')}${demoOption(4,'Farm','농장')}</div></div>`],
 ['Correct answers earn moves','정답을 맞히면 기술을 사용해요','Emma teacher reveals the answer and selects every team that got it right. Both teams can earn a move!','정답을 공개하고 맞힌 팀을 선택해요. 두 팀 모두 기술을 사용할 수 있어요!',()=>`<div class="demo-quiz"><div class="demo-grid">${demoOption(1,'Desert','사막')}${demoOption(2,'Antarctica','남극','right')}${demoOption(3,'Jungle','정글')}${demoOption(4,'Farm','농장')}</div><div class="demo-mark"><b class="team-0">TEAM 1 ✓</b><b class="team-1">TEAM 2 ✓</b></div></div>`],
 ['Pick one move','기술을 하나 선택하세요','Write your move number. Defence blocks the next hit; defence and unique attacks rest one round. Three correct answers charge your special.','기술 번호를 쓰세요. 방어는 다음 공격을 막아요. 방어와 고유 공격은 한 턴 쉬어요. 정답 세 개를 맞히면 필살기를 사용할 수 있어요.',()=>`<div class="demo-grid demo-moves">${demoOption(1,'Basic attack','기본 공격')}${demoOption(2,'Defence','방어')}${demoOption(3,'Unique attack','고유 공격')}${demoOption(4,'Special ◆◆◆','필살기')}</div>`],
 ['Who goes first?','누가 먼저 공격할까요?','If both teams are correct, a coin decides the order. Defend first to block the next attack.','두 팀 모두 맞히면 동전으로 순서를 정해요. 먼저 방어하면 다음 공격을 막을 수 있어요.',()=>`<div class="demo-fighters"><div class="team-0">${art('elephant','Elephant')}<strong>1</strong></div><div class="demo-coin">?</div><div class="team-1">${art('crocodile','Crocodile')}<strong>2</strong></div></div>`],
 ['Win the battle!','대결에서 이기세요!','Keep answering questions and using moves. Bring the other animal’s HP to zero to win.','질문에 답하고 기술을 사용하세요. 상대 동물의 체력을 0으로 만들면 승리해요!',()=>`<div class="demo-fighters"><div class="team-0"><span class="demo-hp"><i style="width:76%"></i></span>${art('buffalo','Buffalo')}<b>76 HP</b></div><div class="demo-vs">WIN!</div><div class="team-1 defeated"><span class="demo-hp"><i style="width:0%"></i></span>${art('monkey','Monkey')}<b>0 HP</b></div></div>`]
];
function tutorial(){
 setPhase('tutorial');const [title,k,desc,dko,visual]=TUTORIAL[tutorialIndex];
 ui.innerHTML=`<section class="tutorial"><div class="tutorial-heading"><div><h1>${title}</h1><p lang="ko">${k}</p></div><b class="tutorial-count">${tutorialIndex+1} / ${TUTORIAL.length}</b></div><div class="tutorial-visual">${visual()}</div><div class="tutorial-text"><strong>${desc}</strong><p lang="ko">${dko}</p></div><div class="tutorial-nav">${button('tutorial-back','‹ Back '+ko('뒤로'))}<div class="tutorial-dots">${TUTORIAL.map((_,i)=>`<i class="${i===tutorialIndex?'current':''}"></i>`).join('')}</div>${button('setup','Skip '+ko('건너뛰기'))}${button(tutorialIndex===TUTORIAL.length-1?'setup':'tutorial-next',tutorialIndex===TUTORIAL.length-1?'Choose animals → '+ko('동물 선택'):'Next → '+ko('다음'),'','primary')}</div></section>`;
}
function abilityBubbles(a){return `<div class="ability-bubbles"><div class="ability-bubble passive-bubble"><b>Passive · ${a.passive.en} ${ko(a.passive.ko)}</b><span>${a.passive.text} ${ko(a.passive.textKo)}</span></div>${a.moves.map(m=>`<div class="ability-bubble bubble-${m.kind}"><b>${m.id} · ${kinds[m.id-1]} ${ko(kindsKo[m.id-1])}</b><strong>${m.en} ${ko(m.ko)}</strong><small>${m.id===2?'BLOCK':(m.power+(m.id===1&&a.passive.kind==='basicPlus'?2:0))+' DMG'}${m.id===4?' · ◆◆◆':''}</small></div>`).join('')}</div>`;}
function setup(){
 setPhase('setup');
 const roster=BattleAnimals.map((a,i)=>`<button class="animal-pick ${picks[pickTeam]===i?'chosen':''} ${expanded===i?'expanded':''}" data-action="animal" data-value="${i}" aria-pressed="${picks[pickTeam]===i}" aria-expanded="${expanded===i}" style="--animal:${a.elementColour}">${expanded===i?`<div class="expanded-name"><strong>${a.en} ${ko(a.ko)}</strong>${elementBadge(a)}</div>${abilityBubbles(a)}`:`<div class="roster-art">${art(a.id,a.en)}</div><div class="roster-name"><strong>${a.en}</strong>${ko(a.ko)}</div>${elementBadge(a)}`}${picks[0]===i||picks[1]===i?`<div class="roster-tags">${[0,1].filter(t=>picks[t]===i).map(t=>`<span class="team-tag team-${t}">T${t+1}</span>`).join('')}</div>`:''}</button>`).join('');
 ui.innerHTML=`<section class="battle-setup"><div class="setup-heading"><div><h1>Choose your animal</h1><p lang="ko">동물을 선택하세요.</p></div><div class="team-pickers">${[0,1].map(i=>button('pick-team',`<span class="picker-number">${i+1}</span>${picks[i]===null?`<span>${teamName(i)} ${ko(teamKo(i))}<small>Choose animal ${ko('동물 선택')}</small></span>`:`${art(BattleAnimals[picks[i]].id,BattleAnimals[picks[i]].en)}<span>${teamName(i)}<small>${BattleAnimals[picks[i]].en} ${ko(BattleAnimals[picks[i]].ko)}</small></span>`}`,`data-value="${i}" aria-pressed="${pickTeam===i}"`,'team-picker team-'+i+(pickTeam===i?' active':''))).join('')}</div></div>
 <div class="roster-grid">${roster}</div>
 <div class="setup-bottom"><div class="battle-length"><strong>Battle length ${ko('대결 길이')}</strong><div class="length-buttons">${[[70,'Quick','짧게'],[100,'Standard','보통'],[130,'Long','길게']].map(([n,en,k])=>button('hp',`<strong>${en}</strong>${ko(k)} <small>${n} HP</small>`,`data-value="${n}" aria-pressed="${maxHp===n}"`,maxHp===n?'chosen':'')).join('')}</div></div><div class="setup-start"><div class="setup-actions">${button('menu','‹ Menu '+ko('메뉴'))}${button('start','Start battle → '+ko('대결 시작'),picks.every(x=>x!==null)?'':'disabled','primary')}</div><p>Select each team above, then tap an animal.</p></div></div></section>`;
}
function hpColour(f){const ratio=f.hp/f.maxHp;return ratio>.5?'#58dc85':ratio>.24?'#f0c94e':'#fa766a';}
function hud(f){
 const a=f.animal;
 return `<div class="fighter-hud team-${f.id}" data-hud="${f.id}"><div class="hud-top"><span class="team-label">${teamName(f.id)} ${ko(teamKo(f.id))}</span><span class="hud-name">${a.en} ${ko(a.ko)} ${elementBadge(a)}</span></div>
 <div class="hp-row"><strong>HP</strong><div class="hp-track" role="meter" aria-label="${a.en} health" aria-valuemin="0" aria-valuemax="${f.maxHp}" aria-valuenow="${f.hp}"><div class="hp-fill" style="--hp:${f.hp/f.maxHp*100}%;--hp-color:${hpColour(f)}"></div></div><span class="hp-number">${f.hp} / ${f.maxHp}</span></div>
 <div class="hud-bottom"><span class="charge-label">Special ${ko('필살기')}</span><div class="charge-gems" aria-label="${f.charge} of 3 special charge">${Array.from({length:3},(_,i)=>`<span class="charge-gem ${i<f.charge?'lit':''}"></span>`).join('')}</div><span class="statuses">${f.guardUntil?'Guard ▲ ':''}${f.armor?'Armour +4 ':''}${f.boost?'Power +4 ':''}${f.weaken?'Power −3':''}</span></div></div>`;
}
function fighter(f){
 return `<div class="fighter fighter-${f.id}${f.hp===0?' defeated':''}${f.guardUntil?' guarded':''}${f.armor?' armoured':''}" data-fighter="${f.id}" data-element="${f.animal.element}" style="--animal:${f.animal.colour}">
 <div class="fighter-shadow"></div><div class="fighter-body">${art(f.animal.id,f.animal.en,'fighter-sprite')}<span class="shield-aura" aria-hidden="true"></span></div><div class="fighter-fx" aria-hidden="true"></div></div>`;
}
function movePanel(f){
 const eligible=state.eligible.includes(f.id), able=phase==='choose'&&eligible;
 return `<section class="move-panel team-${f.id}${able?' active-panel':''}" aria-label="${teamName(f.id)} moves"><div class="panel-head"><strong>${teamName(f.id)} · ${f.animal.en}</strong><div class="passive-info"><b>Passive · ${f.animal.passive.en} ${ko(f.animal.passive.ko)}</b><span>${f.animal.passive.text} ${ko(f.animal.passive.textKo)}</span></div><span class="panel-state">${phase==='choose'?(eligible?'Choose a move':'No move'):phase==='acting'?'Battle in progress':'Moves'}</span></div>
 <div class="move-grid">${f.animal.moves.map(m=>{
   const cooldown=m.id===2&&(state.round<f.defenceReady||f.guardUntil)||m.id===3&&state.round<f.uniqueReady;
   const charged=m.id!==4||f.charge>=3;
   const possible=able&&BattleCore.available(state,f.id,m.id);
   const blockedText=cooldown?(m.id===2&&f.guardUntil?'Guard active':'Resting'):!charged?`${f.charge}/3 charge`:'';
   const selected=choices[f.id]===m.id;
   const effectText=m.id===2?['Block next hit','다음 공격 막기']:({heal4:['Heal 4 HP','체력 4 회복'],heal6:['Heal 6 HP','체력 6 회복'],weaken:['Foe’s next hit −3','상대의 다음 피해 -3'],armor4:['Next hit taken −4','다음 받는 피해 -4'],boost4:['Your next hit +4','다음 공격 피해 +4']})[m.extra];
   return `<button class="move-card move-${m.kind}${selected?' selected':''}${(cooldown||!charged)?' unavailable':''}" data-action="move" data-team="${f.id}" data-move="${m.id}" aria-pressed="${selected}" ${possible?'':'disabled'}><span class="move-number">${m.id}</span><span class="move-copy"><span class="move-kind">${kinds[m.id-1]} ${ko(kindsKo[m.id-1])}</span><strong>${m.en} ${ko(m.ko)}</strong>${effectText?`<span class="move-desc">${effectText[0]} ${ko(effectText[1])}</span>`:''}</span><span class="move-value">${blockedText?`<small>${blockedText}</small>`:m.id===2?'GUARD':`${m.power+(m.id===1&&f.animal.passive.kind==='basicPlus'?2:0)}<small>DMG</small>`}</span></button>`;
 }).join('')}</div></section>`;
}
function quiz(){
 const q=state.question,reveal=phase==='mark';
 return `<div class="arena-overlay"><section class="battle-quiz" aria-label="Question ${state.round}"><header class="quiz-head">${q.image?art(q.image,'Mystery animal','quiz-animal'):''}<div><span class="question-difficulty ${q.difficulty}">${q.difficulty[0].toUpperCase()+q.difficulty.slice(1)} · ${{easy:'쉬움',medium:'보통',hard:'어려움'}[q.difficulty]}</span><h2>${escape(q.q)}</h2><p lang="ko">${escape(q.ko)}</p></div></header>
 <div class="battle-options">${q.options.map((o,i)=>`<div class="battle-option ${reveal?(o.correct?'correct':'incorrect'):''}"><span class="option-number">${i+1}</span><strong>${escape(o.en)} ${ko(o.ko)}</strong>${reveal&&o.correct?'<span class="answer-check">✓</span>':''}</div>`).join('')}</div>
 ${reveal?`<div class="mark-row"><strong>Who got it right? ${ko('누가 맞혔나요?')}</strong><div class="mark-buttons">${[0,1].map(i=>button('correct',`${teamName(i)} ${ko(teamKo(i))} <span class="mark-check">${correct.has(i)?'✓':'+'}</span>`,`data-team="${i}" aria-pressed="${correct.has(i)}"`,'mark-team team-'+i+(correct.has(i)?' marked':''))).join('')}</div>${button('qualify',correct.size?'Choose moves →':'Continue — neither team','id="qualify-button"','primary')}</div>`:`<div class="quiz-controls"><strong>Write 1, 2, 3 or 4. ${ko('정답 번호를 쓰세요.')}</strong>${button('reveal','Reveal answer →','','primary')}</div>`}</section></div>`;
}
function coinPanel(result=null){return `<div class="arena-overlay coin-overlay"><div class="coin-panel"><div class="battle-coin ${result===null?'spinning':'landed team-'+result}" aria-hidden="true"><span>${result===null?'?':result+1}</span></div><h2>${result===null?'Who goes first?':teamName(result)+' goes first!'}</h2><p lang="ko">${result===null?'동전 던지기':teamKo(result)+'이 먼저 공격해요!'}</p></div></div>`;}
function winPanel(){
 const winners=manualEnd?BattleCore.leaders(state):state.winners;
 const tie=winners.length===2;
 const subtitle=manualEnd?'Final health':'Battle complete';
 return `<div class="arena-overlay win-overlay"><div class="battle-confetti" aria-hidden="true">${Array.from({length:26},(_,i)=>`<i style="--x:${(i*31)%100}%;--delay:${(i%7)*.1}s;--color:${['#f6d87b','#54d4a2','#8ecbff','#f6a480'][i%4]};--spin:${(i%2?1:-1)*(180+i*21)}deg"></i>`).join('')}</div><section class="battle-win"><div class="win-animal">${winners.map(i=>art(state.fighters[i].animal.id,state.fighters[i].animal.en)).join('')}</div><h2>${tie?'It’s a tie!':teamName(winners[0])+' wins!'}</h2><p>${subtitle} ${ko(tie?'무승부!':'대결 완료!')}</p><div class="win-health">${state.fighters.map(f=>`<span class="team-${f.id}">${teamName(f.id)} · ${f.hp}/${f.maxHp} HP</span>`).join('')}</div><div class="win-controls">${button('again','Play again →','','primary')}<a class="wild-btn" href="index.html">Book hub</a></div></section></div>`;
}
function footer(){
 if(phase==='ready')return `<div class="battle-footer"><div class="status-copy"><strong>${escape(cue||'Get ready for the first question!')}</strong></div><div class="footer-actions">${state.round?button('end','End battle'):''}${button('question',state.round?'Next question →':'First question →','','primary')}</div></div>`;
 if(phase==='choose'){
  const locked=state.eligible.every(i=>Number.isInteger(choices[i])&&BattleCore.available(state,i,choices[i]));
  return `<div class="battle-footer"><div class="status-copy"><strong>Write a move number. Emma teacher selects each team’s move.</strong> ${ko('공격 번호를 쓰세요.')}</div>${button('lock','Lock actions →',locked?'':'disabled','primary')}</div>`;
 }
 if(phase==='coin')return `<div class="battle-footer"><div class="status-copy" role="status"><strong id="combat-cue">${escape(cue||'Battle in progress…')}</strong></div></div>`;
 if(phase==='acting')return '<div class="battle-footer action-footer" aria-hidden="true"></div>';
 return '';
}
function render(coinResult=null){
 if(phase==='menu'){menu();return;}if(phase==='tutorial'){tutorial();return;}if(phase==='setup'){setup();return;}
 ui.innerHTML=`<div class="battle-view"><div class="battle-stage"><div class="arena-scene" data-arena="${arena[0]}" style="--arena-image:url('${artPath}arena-${arena[0]}.webp')"><div class="arena-hud">${state.fighters.map(hud).join('')}<div class="battle-round">${state.round?'ROUND '+state.round:'READY'}<small>${state.question?escape(state.question.difficulty.toUpperCase()):arena[1]}</small></div></div>${state.fighters.map(fighter).join('')}<div class="arena-effects" aria-hidden="true"></div>${phase==='acting'?`<div class="battle-announcer" role="status"><strong id="arena-cue">${escape(cue)}</strong><span lang="ko" id="arena-cue-ko">${escape(cueKo)}</span></div>`: ''}</div>
 ${phase==='question'||phase==='mark'?quiz():phase==='coin'?coinPanel(coinResult):phase==='won'?winPanel():''}</div><div class="battle-moves">${state.fighters.map(movePanel).join('')}</div>${footer()}</div>`;
}
function newQuestion(){
 if(state.finished)return;
 if(!state.deck.length){manualEnd=true;setPhase('won');render();return;}
 state=BattleCore.next(state);correct.clear();choices={};cue='';cueKo='';setPhase('question');render();
}
function mark(){setPhase('mark');playSound('reveal');render();}
function selectTeams(){
 state=BattleCore.qualify(state,[...correct]);choices={};
 if(!state.eligible.length){cue='Neither team earned a move.';finishRound();return;}
 cue='';cueKo='';setPhase('choose');render();
}
function finishRound(){
 state=BattleCore.endRound(state);choices={};
 if(state.finished){if(state.fighters.every(f=>f.hp>0))manualEnd=true;setPhase('won');playSound('victory');render();}
 else{setPhase('ready');render();}
}
function setCue(text,korean=''){cue=text;cueKo=korean;const el=ui.querySelector('#combat-cue'),banner=ui.querySelector('#arena-cue'),translation=ui.querySelector('#arena-cue-ko');if(el)el.textContent=text;if(banner)banner.textContent=text;if(translation)translation.textContent=korean;}
function updateHud(){
 for(const f of state.fighters){
  const el=ui.querySelector(`[data-hud="${f.id}"]`);if(el){
   const fill=el.querySelector('.hp-fill');fill.style.setProperty('--hp',f.hp/f.maxHp*100+'%');fill.style.setProperty('--hp-color',hpColour(f));
   el.querySelector('.hp-number').textContent=f.hp+' / '+f.maxHp;
   el.querySelector('.hp-track').setAttribute('aria-valuenow',String(f.hp));
   el.querySelectorAll('.charge-gem').forEach((g,i)=>g.classList.toggle('lit',i<f.charge));
   el.querySelector('.statuses').textContent=(f.guardUntil?'Guard ▲ ':'')+(f.armor?'Armour +4 ':'')+(f.boost?'Power +4 ':'')+(f.weaken?'Power −3':'');
  }
  const actor=ui.querySelector(`[data-fighter="${f.id}"]`);
  if(actor){actor.classList.toggle('guarded',!!f.guardUntil);actor.classList.toggle('armoured',!!f.armor);actor.classList.toggle('defeated',f.hp===0);}
 }
}
function floatText(id,label,kind){
 const target=ui.querySelector(`[data-fighter="${id}"] .fighter-fx`);if(target)target.insertAdjacentHTML('beforeend',`<span class="float-value ${kind}">${escape(label)}</span>`);
}
function effectHtml(effect,actor,target){
 const direction=actor===0?1:-1;
 const particles='';
 return `<div class="attack-fx fx-${effect}" style="--dir:${direction};--origin:${actor===0?'24%':'76%'};--target:${target===0?'24%':'76%'}"><div class="fx-travel"></div><div class="fx-burst"><span></span>${particles}</div></div>`;
}
async function animateEvent(result,token){
 const e=result.event;if(!e)return true;
 const duration=reduceMotion()?0:1;
 const attacker=ui.querySelector(`[data-fighter="${e.actor}"]`),target=ui.querySelector(`[data-fighter="${e.target}"]`);
 const scene=ui.querySelector('.arena-scene'),fx=scene?.querySelector('.arena-effects');
 setCue(`${teamName(e.actor)} · ${state.fighters[e.actor].animal.en} uses ${e.move.en}!`,`${teamKo(e.actor)} · ${e.move.ko}!`);
 if(e.move.kind==='defence'){
   attacker?.classList.add('defend-pose');playSound('guard');
   await time(230*duration);if(token!==epoch)return false;
   state=result.state;updateHud();floatText(e.actor,'GUARD','shield');if(e.heal)floatText(e.actor,'+'+e.heal+' HP','heal');
   await time(850*duration);
 }else{
   const special=e.move.kind==='special';
   attacker?.classList.add('attack-pose');if(special){scene?.classList.add('special-cast');attacker?.classList.add('special-pose');}
   if(fx)fx.innerHTML=effectHtml(e.move.effect,e.actor,e.target);
   playSound(e.move.effect);
   await time(490*duration);if(token!==epoch)return false;
   state=result.state;updateHud();
   if(e.blocked){target?.classList.add('block-pose');floatText(e.target,'BLOCKED','shield');playSound('guard');}
   else{target?.classList.add('hit-pose');floatText(e.target,'−'+e.damage,'damage');playSound('impact');}
   if(e.heal)floatText(e.actor,'+'+e.heal+' HP','heal');
   if(e.targetHeal)floatText(e.target,'+'+e.targetHeal+' HP','heal');
   const notes=e.notes.filter(n=>n!=='Blocked!');setCue(e.blocked?`${teamName(e.target)} blocked the attack!`:`${teamName(e.target)} takes ${e.damage} damage.${notes.length?' '+notes.join(' '):''}`,e.blocked?`${teamKo(e.target)}이 공격을 막았어요!`:`${teamKo(e.target)} · 피해 ${e.damage}`);
   await time(970*duration);
 }
 if(token!==epoch)return false;
 render();return true;
}
async function resolve(){
 if(phase!=='choose'||!state.eligible.every(i=>BattleCore.available(state,i,choices[i])))return;
 const token=++epoch,seq=BattleCore.order(state),moves={...choices},speed=reduceMotion()?0:1;
 if(seq.length===2){
  cue='Flipping for turn order…';cueKo='';setPhase('coin');render();playSound('coin');
  await time(850*speed);if(token!==epoch)return;
  render(seq[0]);playSound('reveal');await time(850*speed);if(token!==epoch)return;
 }
 setPhase('acting');render();
 for(let pos=0;pos<seq.length;pos++){
  if(token!==epoch||state.finished)break;
  const id=seq[pos],result=BattleCore.action(state,id,moves[id],pos);
  if(!await animateEvent(result,token))return;
  await time(120*speed);
 }
 if(token===epoch)finishRound();
}
function reset(){epoch++;state=null;correct.clear();choices={};cue='';cueKo='';manualEnd=false;expanded=null;menu();}
soundButton.addEventListener('click',()=>{sound=!sound;soundButton.textContent=sound?'Sound on':'Sound off';soundButton.setAttribute('aria-pressed',String(sound));musicControl();if(sound)playSound('pick');});
restart.addEventListener('click',()=>{if(!['coin','acting'].includes(phase)&&window.confirm('Restart Animal Battle?'))reset();});
ui.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el||el.disabled)return;
 const a=el.dataset.action;
 if(a==='menu'&&phase==='setup'){menu();return;}
 if((phase==='menu'||phase==='tutorial')&&a==='setup'){expanded=null;setup();return;}
 if(phase==='menu'&&a==='tutorial'){tutorialIndex=0;tutorial();return;}
 if(phase==='tutorial'){if(a==='tutorial-next'){tutorialIndex=Math.min(TUTORIAL.length-1,tutorialIndex+1);tutorial();}if(a==='tutorial-back'){if(tutorialIndex===0)menu();else{tutorialIndex--;tutorial();}}return;}
 if(phase==='setup'){
  if(a==='pick-team'){pickTeam=Number(el.dataset.value);expanded=picks[pickTeam];setup();}
  if(a==='animal'){const i=Number(el.dataset.value);expanded=expanded===i?null:i;picks[pickTeam]=i;playSound('pick');setup();}
  if(a==='hp'){maxHp=Number(el.dataset.value);setup();}
  if(a==='start'&&picks.every(x=>x!==null)){playSound('pick');state=BattleCore.create(picks.map(i=>BattleAnimals[i]),BattleQuestions,maxHp);manualEnd=false;randomArena();setPhase('ready');render();}
  return;
 }
 if(phase==='ready'&&a==='question')newQuestion();
 if(phase==='ready'&&a==='end'&&window.confirm('End the battle and show the results?')){manualEnd=true;setPhase('won');render();}
 if(phase==='question'&&a==='reveal')mark();
 if(phase==='mark'){
  if(a==='correct'){const id=Number(el.dataset.team);if(correct.has(id))correct.delete(id);else correct.add(id);render();}
  if(a==='qualify')selectTeams();
 }
 if(phase==='choose'){
  if(a==='move'){const id=Number(el.dataset.team),m=Number(el.dataset.move);if(BattleCore.available(state,id,m)){choices[id]=m;playSound('pick');render();}}
  if(a==='lock')resolve();
 }
 if(phase==='won'&&a==='again')reset();
});
document.addEventListener('keydown',e=>{if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||![' ','ArrowRight'].includes(e.key)||/^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''))return;if(phase==='ready'){e.preventDefault();newQuestion();}else if(phase==='question'){e.preventDefault();mark();}});
menu();
})();
