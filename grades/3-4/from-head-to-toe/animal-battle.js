/* Teacher-operated turn-based classroom duel. No network or external services. */
(()=>{
'use strict';
const ui=document.getElementById('battle-play'), restart=document.getElementById('battle-restart'), soundButton=document.getElementById('sound-toggle');
const artPath='../../../assets/animal-battle/';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ko=s=>`<span class="wild-ko" lang="ko">${escape(s)}</span>`;
const art=(id,alt,cls='')=>`<img class="${cls}" src="${artPath+'pixel-'+id}.webp" alt="${escape(alt)}" draggable="false">`;
const button=(action,label,attrs='',cls='')=>`<button type="button" class="wild-btn ${cls}" data-action="${action}" ${attrs}>${label}</button>`;
const sideName=side=>side===0?'Blue':'Orange',sideKo=side=>side===0?'파랑':'주황';
const kinds=['Basic','Defence','Special','Ultimate'],kindsKo=['기본 공격','방어','특수 기술','필살기'];
let phase='menu',n=3,pickTeam=0,picks=Array(6).fill(null),preview=null,maxHp=100,state=null,correct=new Set(),choices={},cue='',cueKo='',manualEnd=false,epoch=0,arena=null,tutorialIndex=0,music=null,audio=null,singResolver=null,activeSide=null,castMoves=[];
function saved(key,def){try{const v=window.localStorage?.getItem(key);return v===null||v===undefined?def:Number(v);}catch(_){return def;}}
const volume=(key,d)=>{const v=saved(key,d);return Number.isFinite(v)?Math.max(0,Math.min(1,v)):d;};
let sound=saved('camp-battle-sound',1)!==0,musicVolume=volume('camp-battle-music',.22),effectsVolume=volume('camp-battle-effects',.65);
function persist(key,v){try{window.localStorage?.setItem(key,String(v));}catch(_){}}
const groupSide=i=>Math.floor(i/n),groupName=i=>n===1?sideName(groupSide(i)):sideName(groupSide(i))+' '+(i%n+1);
const groupKo=i=>n===1?sideKo(groupSide(i))+'팀':sideKo(groupSide(i))+' '+(i%n+1)+'팀';
const ARENAS=[['jungle','Jungle','정글'],['savanna','Savanna','사바나'],['tundra','Snowy mountains','눈 덮인 산'],['desert','Desert','사막'],['coast','Tropical coast','열대 해변']];
function randomArena(){const pool=ARENAS.filter(a=>a!==arena);arena=pool[Math.floor(Math.random()*pool.length)];}
function musicControl(){
 try{
  if(!window.Audio)return;const active=sound&&musicVolume>0&&['ready','question','mark','choose','coin','acting'].includes(phase);
  if(active){if(!music){music=new window.Audio(artPath+'battle-theme.mp3');music.loop=true;}music.volume=musicVolume;if(music.paused)music.play().catch(()=>{});}
  else if(music){music.pause();if(['menu','mode','setup','won'].includes(phase))music.currentTime=0;}
 }catch(_){}
}
const time=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const reduceMotion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
function playSound(kind){
 if(!sound||effectsVolume<=0)return;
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
  tones.forEach(([freq,d,delay,vol])=>{const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime+delay;o.type=kind==='impact'||kind==='earth'?'triangle':'square';o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(Math.max(25,freq*.72),now+d);g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(Math.max(.001,vol*effectsVolume),now+.015);g.gain.exponentialRampToValueAtTime(.001,now+d);o.connect(g).connect(audio.destination);o.start(now);o.stop(now+d+.025);});
 }catch(_){}
}
function setPhase(p){phase=p;document.body.dataset.phase=p;document.body.dataset.mode=String(n);restart.hidden=['menu','mode','tutorial','setup'].includes(p);restart.disabled=['coin','acting','sing'].includes(p);musicControl();}
function elementBadge(a){return `<span class="element-tag" style="--element:${a.elementColour}">${a.elementEn} ${ko(a.elementKo)}</span>`;}
function menu(){
 setPhase('menu');ui.innerHTML=`<section class="pixel-title"><div class="title-art">${art('gorilla','Gorilla','title-animal title-animal-left')}${art('parrot','Parrot','title-animal title-animal-right')}<div class="title-copy"><p>FROM HEAD TO TOE</p><h1>ANIMAL<br>BATTLE</h1><span lang="ko">동물 대결</span></div></div><div class="title-options">${button('tutorial','How to play '+ko('게임 방법'),'','title-choice')}${button('mode','Play → '+ko('시작'),'','primary title-choice')}</div></section>`;
}
function modeMenu(){
 setPhase('mode');ui.innerHTML=`<section class="mode-screen"><div class="mode-heading"><h1>Choose your battle</h1><p lang="ko">대결 방식을 선택하세요.</p></div><div class="mode-grid">${[1,3].map(size=>`<button class="mode-card" data-action="set-mode" data-value="${size}"><div class="mode-art" style="--count:${size}"><div class="mode-squad team-0">${(size===1?['gorilla']:['gorilla','elephant','monkey']).map(id=>art(id,id)).join('')}</div><b>VS</b><div class="mode-squad team-1">${(size===1?['penguin']:['crocodile','buffalo','parrot']).map(id=>art(id,id)).join('')}</div></div><h2>${size} VS ${size}</h2><strong>${size===1?'2 groups':'6 groups'} ${ko(size===1?'두 팀':'여섯 팀')}</strong><span>${size===1?'One animal each':'Three animals on each side'} ${ko(size===1?'각 팀 한 마리':'각 편 세 마리')}</span></button>`).join('')}</div><div class="mode-back">${button('menu','‹ Menu '+ko('메뉴'))}${button('tutorial','How to play '+ko('게임 방법'))}</div></section>`;
}
const demoOption=(n,en,k,cls='')=>`<div class="demo-option ${cls}"><b>${n}</b><strong>${en} ${ko(k)}</strong></div>`;
const gems=(count,charge,rainbow=true)=>`<span class="charge-diamonds ${rainbow&&charge>=count?'charged':''}" aria-label="${Math.min(count,charge)} of ${count} charge">${Array.from({length:count},(_,i)=>`<i class="${i<charge?'filled':''}" style="--gem:${i}"></i>`).join('')}</span>`;
const tutorialPair=(left,right)=>`<div class="tutorial-pair"><div class="team-0">${art(left,left)}</div><b>VS</b><div class="team-1">${art(right,right)}</div></div>`;
const TUTORIAL=[
 ['Make your teams','팀을 나누세요','1v1: two groups. 3v3: six groups, one animal per group.','1대1은 두 팀, 3대3은 여섯 팀이에요. 각 팀은 동물을 한 마리 골라요.',()=>`<div class="lesson-teams"><div class="lesson-mode"><h3>1 VS 1</h3>${tutorialPair('gorilla','penguin')}</div><div class="lesson-mode"><h3>3 VS 3</h3><div class="lesson-lanes">${tutorialPair('gorilla','crocodile')}${tutorialPair('elephant','buffalo')}${tutorialPair('monkey','parrot')}</div></div></div>`],
 ['Pick an animal','동물을 선택하세요','Choose any combination. No two identical animals on the same side. Tap your group to change a pick.','원하는 동물을 고르세요. 같은 편에는 같은 동물이 두 마리 있을 수 없어요. 팀을 눌러 다시 고를 수 있어요.',()=>`<div class="lesson-roles">${[['attacker','gorilla','Attacker','공격'],['tank','elephant','Tank','방어'],['support','parrot','Support','지원']].map(([r,id,en,k])=>`<div class="role-${r}">${art(id,id)}<strong>${en} ${ko(k)}</strong></div>`).join('')}</div>`],
 ['Answer together','함께 정답을 고르세요','Every group writes 1, 2, 3 or 4 on its board. Emma teacher marks the correct groups.','각 팀이 화이트보드에 정답 번호를 쓰세요. 선생님이 맞힌 팀을 선택해요.',()=>`<div class="demo-quiz"><h3>Which animal can fly? ${ko('어떤 동물이 날 수 있을까요?')}</h3><div class="demo-grid">${demoOption(1,'Buffalo','물소')}${demoOption(2,'Parrot','앵무새','right')}${demoOption(3,'Seal','물범')}${demoOption(4,'Gorilla','고릴라')}</div><div class="lesson-correct"><span class="team-0">Blue 1 ✓</span><span class="team-0">Blue 2 ✓</span><span class="team-1">Orange 1 ✓</span></div></div>`],
 ['Choose your action','기술을 선택하세요','Correct groups send one captain to select an action. Basic: 8 damage. Defence: block the next hit, then rest one round.','정답을 맞힌 팀의 대표가 기술을 고르세요. 기본 공격은 피해 8, 방어는 다음 피격을 막고 한 턴 쉬어요.',()=>`<div class="tutorial-move-board">${[1,2,3,4].map(i=>`<div class="lesson-move action-${i}"><span>${i}</span><strong>${kinds[i-1]} ${ko(kindsKo[i-1])}</strong>${i===1?'<b>8 HP</b>':i===2?'<b>BLOCK</b>':gems(i===3?2:4,0)}</div>`).join('')}</div>`],
 ['Charge your powers','특수 기술을 충전하세요','Two correct answers charge Special. Four charge Ultimate. Spend the diamonds when using a move. A wrong answer clears them.','두 번 연속 정답이면 특수 기술, 네 번이면 필살기! 기술을 쓰면 충전 칸을 사용하고 틀리면 모두 사라져요.',()=>`<div class="lesson-charges">${[0,1,2,3,4].map(c=>`<div><strong>${c} ✓</strong><div class="lesson-mini special-mini">S ${gems(2,c)}</div><div class="lesson-mini ultimate-mini">U ${gems(4,c)}</div></div>`).join('')}</div>`],
 ['One side attacks together','한 편이 동시에 행동해요','A coin toss decides which side goes first if both sides earned moves. Animals attack their opposite lane unless an ability changes the target.','두 편이 모두 맞히면 동전으로 순서를 정해요. 특별한 기술이 없으면 맞은편 동물을 공격해요.',()=>`<div class="lesson-order"><div class="lesson-lanes">${tutorialPair('gorilla','crocodile')}${tutorialPair('elephant','buffalo')}${tutorialPair('monkey','parrot')}</div><div class="demo-coin">1/2</div></div>`],
 ['Protect your teammates','아군을 보호하세요','In 3v3, protect the weakest teammate. The first side to lose any animal loses. All groups stay in the battle until then.','3대3에서는 체력이 낮은 아군을 보호하세요. 동물 한 마리가 먼저 쓰러지는 편이 패배해요.',()=>`<div class="lesson-finish">${['elephant','monkey','gorilla'].map((id,i)=>`<div class="${i===2?'lesson-ko':''}">${art(id,id)}<div class="demo-hp"><i style="width:${[75,46,0][i]}%"></i></div><strong>${[75,46,0][i]} HP</strong></div>`).join('')}<div class="lesson-result"><strong>0 HP = LOSS</strong>${ko('한 마리 쓰러지면 패배')}</div></div>`]
];
function tutorial(){
 setPhase('tutorial');const [title,k,desc,dko,visual]=TUTORIAL[tutorialIndex];
 ui.innerHTML=`<section class="tutorial"><div class="tutorial-heading"><div><h1>${title}</h1><p lang="ko">${k}</p></div><b class="tutorial-count">${tutorialIndex+1} / ${TUTORIAL.length}</b></div><div class="tutorial-visual">${visual()}</div><div class="tutorial-text"><strong>${desc}</strong><p lang="ko">${dko}</p></div><div class="tutorial-nav">${button('tutorial-back','‹ Back '+ko('뒤로'))}<div class="tutorial-dots">${TUTORIAL.map((_,i)=>`<i class="${i===tutorialIndex?'current':''}"></i>`).join('')}</div>${button('mode','Skip '+ko('건너뛰기'))}${button(tutorialIndex===TUTORIAL.length-1?'mode':'tutorial-next',tutorialIndex===TUTORIAL.length-1?'Play → '+ko('시작'):'Next → '+ko('다음'),'','primary')}</div></section>`;
}
function canPick(i){return !picks.some((p,g)=>g!==pickTeam&&groupSide(g)===groupSide(pickTeam)&&p===i);}
function explain(a,m){return n===1&&DuelMoveText[a.id]?.[m.id]||[m.text,m.textKo];}
function abilityBubbles(a){return `<div class="mini-abilities">${a.moves.map(m=>{const [en,k]=explain(a,m);return `<div class="mini-ability action-${m.id}"><b>${m.id} · ${m.en} ${ko(m.ko)}</b><span>${en} ${ko(k)}</span></div>`;}).join('')}</div>`;}
function setup(){
 setPhase('setup');
 const roles=['attacker','tank','support'];
 const roster=roles.map(role=>{const animals=BattleAnimals.map((a,i)=>({a,i})).filter(v=>v.a.role===role);const sample=animals[0].a;return `<section class="role-column role-${role}"><h2>${sample.roleEn} ${ko(sample.roleKo)}</h2><div class="role-animals">${animals.map(({a,i})=>{
  const used=picks.map((p,g)=>p===i?g:-1).filter(g=>g>=0),disabled=!canPick(i);
  return `<div class="new-animal-card ${disabled?'taken':''} ${picks[pickTeam]===i?'current-pick':''} ${preview===i?'inspecting':''}">${preview===i?`<div class="inspect-head"><strong>${a.en} ${ko(a.ko)}</strong>${button('inspect','×','data-value="'+i+'" aria-label="Close ability preview"','inspect-close')}</div>${abilityBubbles(a)}${button('animal','Choose '+ko('선택'),`data-value="${i}" ${disabled?'disabled':''}`,'choose-from-preview')}`:`<button class="animal-select" data-action="animal" data-value="${i}" ${disabled?'disabled':''} aria-label="Choose ${a.en} for ${groupName(pickTeam)}"><div class="new-roster-art">${art(a.id,a.en)}</div><div class="new-roster-name"><strong>${a.en}</strong>${ko(a.ko)}${elementBadge(a)}</div></button><button class="inspect-btn" data-action="inspect" data-value="${i}" aria-label="View ${a.en} moves">Moves ${ko('기술')}</button>`}${used.length?'<div class="picked-tags">'+used.map(g=>`<span class="team-${groupSide(g)}">${groupName(g)}</span>`).join('')+'</div>':''}</div>`;
 }).join('')}</div></section>`;}).join('');
 const slots=[0,1].map(side=>`<div class="slot-side team-${side}"><div class="slot-side-name">${sideName(side)} ${ko(sideKo(side))}</div><div class="slots">${Array.from({length:n},(_,j)=>side*n+j).map(g=>{const a=picks[g]===null?null:BattleAnimals[picks[g]];return `<button class="new-slot ${g===pickTeam?'active':''}" data-action="pick-team" data-value="${g}" aria-pressed="${g===pickTeam}"><span class="slot-number">${n===1?(side+1):(jFor(g))}</span>${a?art(a.id,a.en):'<span class="slot-empty">?</span>'}<span class="slot-name">${a?a.en:'Choose'} ${ko(a?a.ko:'선택')}</span></button>`;}).join('')}</div></div>`).join('');
 ui.innerHTML=`<section class="new-setup"><header class="new-setup-head"><div><h1>Choose an animal</h1><p class="active-group team-${groupSide(pickTeam)}">${groupName(pickTeam)} ${ko(groupKo(pickTeam))}</p></div><div class="new-slots">${slots}</div></header><div class="new-roster">${roster}</div><div class="setup-bottom"><div class="battle-length"><strong>Battle length ${ko('대결 길이')}</strong><div class="length-buttons">${[[50,'Quick','짧게'],[100,'Normal','보통'],[200,'Long','길게']].map(([hp,en,k])=>button('hp',`<strong>${en}</strong> ${ko(k)} <small>${hp} HP</small>`,`data-value="${hp}" aria-pressed="${maxHp===hp}"`,maxHp===hp?'chosen':'')).join('')}</div></div><div class="setup-actions">${button('mode','‹ Mode '+ko('방식'))}${button('start','Start battle → '+ko('대결 시작'),picks.every(x=>x!==null)?'':'disabled','primary')}</div></div></section>`;
}
const jFor=g=>g%n+1;
function pickAnimal(i){if(!canPick(i))return;picks[pickTeam]=i;const remaining=Array.from({length:picks.length},(_,k)=>(pickTeam+1+k)%picks.length).find(g=>picks[g]===null);if(remaining!==undefined)pickTeam=remaining;preview=null;playSound('pick');setup();}
const hpColour=f=>f.hp/f.maxHp>.5?'#71dd8c':f.hp/f.maxHp>.24?'#f0ca59':'#f7776a';
function statuses(f){
 const status=[];
 if(f.shield)status.push(['shield','Shield '+f.shield,'방패 '+f.shield]);
 if(f.guard)status.push(['guard','Guard','방어']);
 if(f.reflect)status.push(['reflect','Reflect '+f.reflect,'반사 '+f.reflect]);
 if(f.basicLock)status.push(['negative','Basic locked','기본 공격 금지']);
 if(f.nextBoost)status.push(['boost','+'+f.nextBoost+' ATK','공격 +'+f.nextBoost]);
 if(state.stun[f.side])status.push(['negative','Stunned','기절']);
 if(state.king[f.side]===f.id)status.push(['shield','King','왕']);
 if(state.focus[1-f.side]?.target===f.id)status.push(['negative','Target','표적']);
 return status.map(([cls,en,k])=>`<span class="status-chip ${cls}">${en} ${ko(k)}</span>`).join('');
}
function fighterHud(f){return `<div class="lane-hud team-${f.side}" data-hud="${f.id}"><div class="lane-group"><b>${groupName(f.id)}</b>${ko(groupKo(f.id))}</div><div class="lane-name"><strong>${f.animal.en}</strong> ${ko(f.animal.ko)}</div><div class="lane-hp"><div class="hp-track" role="meter" aria-label="${f.animal.en} health" aria-valuemin="0" aria-valuemax="${f.maxHp}" aria-valuenow="${f.hp}"><div class="hp-fill" style="--hp:${f.hp/f.maxHp*100}%;--hp-color:${hpColour(f)}"></div></div><span class="hp-number">${f.hp}/${f.maxHp}</span></div><div class="lane-status">${statuses(f)}</div></div>`;}
function statusIcons(f){const ids=[];if(state.king[f.side]===f.id)ids.push('king');if(state.stun[f.side])ids.push('stun');if(state.focus[1-f.side]?.target===f.id)ids.push('target');return ids.map(id=>`<img src="${artPath}icon-${id}.png" alt="" draggable="false">`).join('');}
function fighter(f){return `<div class="fighter new-fighter fighter-${f.side} ${f.hp===0?'defeated':''} ${f.guard||f.reflect||state.king[f.side]===f.id?'guarded':''} ${f.shield?'armoured':''}" data-fighter="${f.id}" data-element="${f.animal.element}" style="--animal:${f.animal.elementColour}"><div class="fighter-shadow"></div><div class="fighter-body">${art(f.animal.id,f.animal.en,'fighter-sprite')}<span class="shield-aura" aria-hidden="true"></span></div><div class="fighter-icons" aria-hidden="true">${statusIcons(f)}</div><div class="fighter-fx" aria-hidden="true"></div></div>`;}
function moveReason(f,id){
 if(!state.eligible.includes(f.id))return 'No correct answer';
 if(state.stun[f.side])return 'Stunned';
 if(id===1&&f.basicLock)return 'Basic locked';
 if(id===2&&(f.guard||state.round<f.defenceReady))return f.guard?'Guard active':'Defence cooling down';
 if(id===3&&f.charge<2)return 'Needs 2 charges';
 if(id===4&&f.charge<4)return 'Needs 4 charges';
 return '';
}
function movePanel(f){
 const eligible=state.eligible.includes(f.id),selecting=phase==='choose'&&eligible,chosen=choices[f.id];
 return `<div class="new-moves team-${f.side} ${selecting?'can-act':''}" aria-label="${groupName(f.id)} actions"><div class="action-status">${phase==='choose'?(eligible?(BattleCore.legal(state,f.id).length?(chosen?'✓ '+ko('선택 완료'):'Choose '+ko('선택하세요')):'No action '+ko('행동 없음')):'No move '+ko('행동 없음')):groupName(f.id)}</div><div class="four-actions">${[1,2,3,4].map(id=>{
  const able=phase==='choose'&&BattleCore.available(state,f.id,id);
  return `<button class="action-button action-${id} ${chosen===id?'selected':''} ${able?'':'locked'}" data-action="move" data-team="${f.id}" data-move="${id}" aria-pressed="${chosen===id}" aria-label="${groupName(f.id)} ${kinds[id-1]}${able?'':' unavailable: '+moveReason(f,id)}" ${able?'':'disabled'}><span class="action-number">${id}</span><span class="action-label"><b>${id===4?'Ult':kinds[id-1]}</b>${ko(kindsKo[id-1])}</span>${id===3||id===4?gems(id===3?2:4,f.charge):''}</button>`;
 }).join('')}</div></div>`;
}
function lane(l){
 const [a,b]=[0,1].map(side=>state.fighters.find(f=>f.side===side&&f.lane===l));
 return `<section class="battle-lane" data-lane="${l}"><div class="lane-label">${n===3?'LANE '+(l+1):'DUEL'} <span>·</span> ${arena[1]} ${ko(arena[2])}</div><div class="lane-huds">${fighterHud(a)}${fighterHud(b)}</div><div class="lane-arena" data-arena="${arena[0]}" style="--arena-image:url('${artPath}arena-${arena[0]}.webp')">${fighter(a)}${fighter(b)}</div><div class="lane-controls">${movePanel(a)}${movePanel(b)}</div></section>`;
}
function quiz(){
 const q=state.question,reveal=phase==='mark';
 return `<div class="arena-overlay new-overlay"><section class="battle-quiz new-quiz" aria-label="Question ${state.round}"><header class="quiz-head">${q.image?art(q.image,'Mystery animal','quiz-animal'):''}<div><span class="question-difficulty ${q.difficulty}">${q.difficulty[0].toUpperCase()+q.difficulty.slice(1)} · ${{easy:'쉬움',medium:'보통',hard:'어려움'}[q.difficulty]}</span><h2>${escape(q.q)}</h2><p lang="ko">${escape(q.ko)}</p></div></header><div class="battle-options">${q.options.map((o,i)=>`<div class="battle-option ${reveal?(o.correct?'correct':'incorrect'):''}"><span class="option-number">${i+1}</span><strong>${escape(o.en)} ${ko(o.ko)}</strong>${reveal&&o.correct?'<span class="answer-check">✓</span>':''}</div>`).join('')}</div>${reveal?`<div class="new-mark"><strong>Which groups got it right? ${ko('정답을 맞힌 팀은?')}</strong><div class="group-mark-grid">${[0,1].map(side=>`<div class="mark-side team-${side}">${state.fighters.filter(f=>f.side===side).map(f=>button('correct',`${art(f.animal.id,f.animal.en)}<span>${groupName(f.id)} ${ko(groupKo(f.id))}<small>${f.animal.en}</small></span><span class="mark-check">${correct.has(f.id)?'✓':'+'}</span>`,`data-team="${f.id}" aria-pressed="${correct.has(f.id)}"`,'mark-team team-'+side+(correct.has(f.id)?' marked':''))).join('')}</div>`).join('')}</div><div class="mark-go">${button('qualify',correct.size?'Choose moves → '+ko('기술 선택'):'Continue → '+ko('계속'),'','primary')}</div></div>`:`<div class="quiz-controls"><strong>Write 1, 2, 3 or 4. ${ko('정답 번호를 쓰세요.')}</strong>${button('reveal','Reveal answer → '+ko('정답 공개'),'','primary')}</div>`}</section></div>`;
}
function coinPanel(result=null){return `<div class="arena-overlay coin-overlay"><div class="coin-panel"><div class="battle-coin ${result===null?'spinning':'landed team-'+result}" aria-hidden="true"><span>${result===null?'?':result+1}</span></div><h2>${result===null?'Who goes first?':sideName(result)+' goes first!'}</h2><p lang="ko">${result===null?'동전 던지기':sideKo(result)+'팀이 먼저 행동해요!'}</p></div></div>`;}
let singer=null;
function singPanel(){const f=state.fighters[singer];return `<div class="arena-overlay sing-overlay"><section class="song-card">${art('parrot','Parrot','song-parrot')}<h2><img src="${artPath}icon-song.png" alt=""> Sad Song</h2><h3>${sideName(1-f.side)}: sing a line!</h3><p lang="ko">${sideKo(1-f.side)}팀, 신나게 노래 한 소절 불러 주세요!</p><p>Emma teacher: did they sing with energy?</p><div class="song-options">${button('sing-yes','Yes! 🎵 '+ko('성공'),'','song-yes')}${button('sing-no','Not this time '+ko('실패'),'','song-no')}</div></section></div>`;}
function winPanel(){
 const winners=manualEnd?BattleCore.leaders(state):state.winners,tie=winners.length===2;
 const animals=state.fighters.filter(f=>winners.includes(f.side));
 return `<div class="arena-overlay win-overlay"><div class="battle-confetti" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i style="--x:${(i*31)%100}%;--delay:${(i%7)*.1}s;--color:${['#f6d87b','#54d4a2','#8ecbff','#f6a480'][i%4]};--spin:${(i%2?1:-1)*(180+i*21)}deg"></i>`).join('')}</div><section class="battle-win new-win"><div class="win-animal">${animals.map(f=>art(f.animal.id,f.animal.en)).join('')}</div><h2>${tie?'It’s a tie!':sideName(winners[0])+' wins!'}</h2><p>${manualEnd||state.reason==='deck'?'Final total health':'Battle complete'} ${ko(tie?'무승부!':'대결 완료!')}</p><div class="win-health">${[0,1].map(side=>`<span class="team-${side}">${sideName(side)} · ${state.fighters.filter(f=>f.side===side).reduce((sum,f)=>sum+f.hp,0)}/${n*maxHp} HP</span>`).join('')}</div><div class="win-controls">${button('again','Play again → '+ko('다시 하기'),'','primary')}<a class="wild-btn" href="index.html">Book hub</a></div></section></div>`;
}
function footer(){
 if(phase==='ready')return `<div class="battle-footer"><div class="status-copy"><strong>${escape(cue||'Lanes are set. Ready for the first question!')}</strong> ${cueKo?ko(cueKo):''}</div><div class="footer-actions">${state.round?button('end','End battle'):''}${button('question',state.round?'Next question → '+ko('다음 문제'):'First question → '+ko('첫 문제'),'','primary')}</div></div>`;
 if(phase==='choose'){const ids=BattleCore.readyIds(state),locked=ids.every(i=>BattleCore.available(state,i,choices[i]));return `<div class="battle-footer"><div class="status-copy"><strong>Captains, select your move. ${ids.filter(i=>choices[i]).length}/${ids.length} ready</strong> ${ko('대표는 기술을 선택하세요.')}</div>${button('lock','Lock moves → '+ko('기술 결정'),locked?'':'disabled','primary')}</div>`;}
 if(phase==='acting')return `<div class="batch-caption" role="status"><div class="batch-side team-${activeSide??0}"><strong>${activeSide===null?'Ready':sideName(activeSide)+' acts'}</strong> ${activeSide===null?'':ko(sideKo(activeSide)+'팀 행동')}</div><div class="cast-chips">${castMoves.map(({actor,move})=>`<div class="cast-chip"><b>${groupName(actor)}</b><span>${move.en} ${ko(move.ko)}</span></div>`).join('')}${!castMoves.length?'<span>'+escape(cue||'No moves')+'</span>':''}</div></div>`;
 return '<div class="battle-footer placeholder-footer"></div>';
}
function render(coinResult=null){
 if(phase==='menu'){menu();return;}if(phase==='mode'){modeMenu();return;}if(phase==='tutorial'){tutorial();return;}if(phase==='setup'){setup();return;}
 ui.innerHTML=`<div class="new-battle-view"><div class="battle-topline"><div class="side-heading team-0"><span class="side-dot"></span>${sideName(0)} ${ko(sideKo(0))}</div><div class="round-tag">${state.round?'ROUND '+state.round:'READY'} <span>${n}V${n}</span></div><div class="side-heading team-1">${sideName(1)} ${ko(sideKo(1))}<span class="side-dot"></span></div></div><div class="new-battle-board" data-arena="${arena[0]}"><div class="battle-lanes" style="--lanes:${n}">${Array.from({length:n},(_,l)=>lane(l)).join('')}</div><div class="global-effects" aria-hidden="true"></div>${phase==='question'||phase==='mark'?quiz():phase==='coin'?coinPanel(coinResult):phase==='sing'?singPanel():phase==='won'?winPanel():''}</div>${footer()}</div>`;
}
function finishRound(){state=BattleCore.endRound(state);choices={};castMoves=[];activeSide=null;if(state.finished){setPhase('won');playSound('victory');render();}else{cue='Ready for the next question!';cueKo='다음 문제를 준비하세요!';setPhase('ready');render();}}
function newQuestion(){if(state.finished||!state.deck.length){manualEnd=true;setPhase('won');render();return;}state=BattleCore.next(state);correct.clear();choices={};cue='';cueKo='';setPhase('question');render();}
function selectTeams(){state=BattleCore.qualify(state,[...correct]);choices={};if(!state.eligible.length){state=BattleCore.endRound(state);if(state.finished){setPhase('won');playSound('victory');render();}else{cue='No groups earned a move.';cueKo='기술을 얻은 팀이 없어요.';setPhase('ready');render();}return;}setPhase('choose');render();}
function updateHud(){
 for(const f of state.fighters){
  const el=ui.querySelector(`[data-hud="${f.id}"]`);
  if(el){const fill=el.querySelector('.hp-fill');if(fill){fill.style.setProperty('--hp',f.hp/f.maxHp*100+'%');fill.style.setProperty('--hp-color',hpColour(f));}const number=el.querySelector('.hp-number');if(number)number.textContent=f.hp+'/'+f.maxHp;el.querySelector('.hp-track')?.setAttribute('aria-valuenow',String(f.hp));const statusesEl=el.querySelector('.lane-status');if(statusesEl)statusesEl.innerHTML=statuses(f);}
  const actor=ui.querySelector(`[data-fighter="${f.id}"]`);if(actor){actor.classList.toggle('guarded',!!(f.guard||f.reflect||state.king[f.side]===f.id));actor.classList.toggle('armoured',!!f.shield);actor.classList.toggle('defeated',f.hp===0);const icons=actor.querySelector('.fighter-icons');if(icons)icons.innerHTML=statusIcons(f);}
 }
}
const eventLabels={damage:e=>'−'+e.n,heal:e=>'+'+e.n+' HP',shield:e=>'+'+e.n+' SHIELD',guard:()=> 'GUARD',blocked:()=> 'BLOCKED',absorbed:e=>'−'+e.n+' SHIELD',stun:()=> 'STUN',stunned:()=> 'NO MOVE',locked:()=> 'LOCK',boost:e=>'+'+e.n+' ATK',marked:()=> 'TARGET', 'reflect-ready':()=> 'REFLECT',reflected:()=> 'REFLECT',king:()=> 'KING','king-block':()=> 'BLOCKED',stripped:()=> 'SHIELD OFF'};
function floatText(e,index){
 if((e.kind==='heal'||e.kind==='shield')&&!e.n)return;const el=ui.querySelector(`[data-fighter="${e.target}"] .fighter-fx`);if(!el)return;
 const label=eventLabels[e.kind]?.(e);if(!label)return;
 if(e.kind==='heal'&&e.n>0)el.insertAdjacentHTML('beforeend',`<img class="support-fx" src="${artPath}icon-heal.png" alt="">`);
 if(e.kind==='boost')el.insertAdjacentHTML('beforeend',`<img class="support-fx" src="${artPath}icon-song.png" alt="">`);const cls=e.kind==='damage'?'damage':e.kind==='heal'||e.kind==='boost'?'heal':'shield';
 el.insertAdjacentHTML('beforeend',`<span class="float-value ${cls}" style="--float-offset:${index%3*18}px;animation-delay:${index%3*.1}s">${escape(label)}</span>`);
}
function effectHtml(e,board,delay=0){
 const actor=ui.querySelector(`[data-fighter="${e.actor}"] .fighter-body`),target=ui.querySelector(`[data-fighter="${e.target}"] .fighter-body`);
 if(!actor?.getBoundingClientRect||!target?.getBoundingClientRect||!board?.getBoundingClientRect)return '';
 const a=actor.getBoundingClientRect(),b=target.getBoundingClientRect(),r=board.getBoundingClientRect();
 const x0=a.left+a.width/2-r.left,y0=a.top+a.height*.53-r.top,x1=b.left+b.width/2-r.left,y1=b.top+b.height*.53-r.top;
 const element=state.fighters[e.actor].animal.element,dir=x0<x1?1:-1;
 return `<div class="batch-fx fx-${element}" style="--x0:${x0}px;--y0:${y0}px;--x1:${x1}px;--y1:${y1}px;--dir:${dir};--delay:${delay}s"><div class="batch-travel"></div><div class="batch-burst"></div></div>`;
}
async function animateBatch(result,token){
 const speed=reduceMotion()?0:1;
 castMoves=result.moves;render();
 const board=ui.querySelector('.new-battle-board'),fx=ui.querySelector('.global-effects');
 for(const {actor,move} of result.moves){const el=ui.querySelector(`[data-fighter="${actor}"]`);const attacks=result.events.some(e=>e.actor===actor&&['damage','blocked','reflected','king-block'].includes(e.kind));el?.classList.add(move.id===2||!attacks?'defend-pose':'attack-pose');if(move.id===4)el?.classList.add('special-pose');}
 const paths=result.events.filter(e=>['damage','blocked','reflected','king-block'].includes(e.kind));if(fx)fx.innerHTML=paths.map((e,i)=>effectHtml(e,board,i%2*.1)).join('');
 const first=result.moves[0];if(first)playSound(first.move.id===2?'guard':first.move.effect);
 await time(500*speed);if(token!==epoch)return false;state=result.state;updateHud();
 const counters={};for(const e of result.events){const el=ui.querySelector(`[data-fighter="${e.target}"]`);if(e.kind==='damage'&&e.n)el?.classList.add('hit-pose');else if(['guard','blocked','shield','reflected','king-block'].includes(e.kind))el?.classList.add('block-pose');floatText(e,counters[e.target]||0);counters[e.target]=(counters[e.target]||0)+1;}
 if(result.events.some(e=>e.kind==='damage'&&e.n))playSound('impact');
 await time(1000*speed);if(token!==epoch)return false;return true;
}
function askSong(id){singer=id;setPhase('sing');render();return new Promise(resolve=>{singResolver=resolve;});}
async function resolve(){
 if(phase!=='choose'||!BattleCore.readyIds(state).every(i=>BattleCore.available(state,i,choices[i])))return;
 const token=++epoch,seq=BattleCore.order(state),speed=reduceMotion()?0:1,moves={...choices};
 const both=[0,1].every(side=>state.eligible.some(i=>state.fighters[i].side===side));
 if(both){setPhase('coin');render();playSound('coin');await time(800*speed);if(token!==epoch)return;render(seq[0]);playSound('reveal');await time(750*speed);if(token!==epoch)return;}
 setPhase('acting');render();
 for(const side of seq){
  if(token!==epoch||state.finished)break;activeSide=side;castMoves=[];cue=state.stun[side]?'Stunned — no actions':'No moves';
  const singing={};const parrot=state.fighters.find(f=>f.side===side&&f.animal.id==='parrot'&&moves[f.id]===4&&BattleCore.available(state,f.id,4));
  if(parrot){singing[parrot.id]=await askSong(parrot.id);if(token!==epoch)return;setPhase('acting');}
  const result=BattleCore.resolveSide(state,side,moves,singing);
  if(result.moves.length||result.events.length){if(!await animateBatch(result,token))return;}else state=result.state;
 }
 if(token===epoch)finishRound();
}
function reset(){epoch++;if(singResolver){singResolver(false);singResolver=null;}state=null;correct.clear();choices={};cue='';cueKo='';manualEnd=false;preview=null;castMoves=[];activeSide=null;menu();}
const musicSlider=document.getElementById('music-volume'),effectsSlider=document.getElementById('effects-volume');
if(musicSlider){musicSlider.value=Math.round(musicVolume*100);musicSlider.addEventListener('input',()=>{musicVolume=Number(musicSlider.value)/100;persist('camp-battle-music',musicVolume);musicControl();});}
if(effectsSlider){effectsSlider.value=Math.round(effectsVolume*100);effectsSlider.addEventListener('input',()=>{effectsVolume=Number(effectsSlider.value)/100;persist('camp-battle-effects',effectsVolume);});}
function syncSound(){soundButton.textContent=sound?'Sound on':'Sound off';soundButton.setAttribute('aria-pressed',String(sound));}
syncSound();soundButton.addEventListener('click',()=>{sound=!sound;persist('camp-battle-sound',sound?1:0);syncSound();musicControl();if(sound)playSound('pick');});
restart.addEventListener('click',()=>{if(!['coin','acting','sing'].includes(phase)&&window.confirm('Restart Animal Battle?'))reset();});
ui.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el||el.disabled)return;const a=el.dataset.action;
 if(a==='menu'&&['mode','setup'].includes(phase)){menu();return;}
 if(a==='mode'&&['menu','tutorial','setup'].includes(phase)){modeMenu();return;}
 if(a==='tutorial'&&['menu','mode'].includes(phase)){tutorialIndex=0;tutorial();return;}
 if(phase==='tutorial'){if(a==='tutorial-next'){tutorialIndex=Math.min(TUTORIAL.length-1,tutorialIndex+1);tutorial();}else if(a==='tutorial-back'){if(tutorialIndex===0)menu();else{tutorialIndex--;tutorial();}}return;}
 if(phase==='mode'&&a==='set-mode'){n=Number(el.dataset.value);picks=Array(n*2).fill(null);pickTeam=0;preview=null;setup();return;}
 if(phase==='setup'){
  if(a==='pick-team'){pickTeam=Number(el.dataset.value);preview=null;setup();}
  if(a==='inspect'){const i=Number(el.dataset.value);preview=preview===i?null:i;setup();}
  if(a==='animal')pickAnimal(Number(el.dataset.value));
  if(a==='hp'){maxHp=Number(el.dataset.value);setup();}
  if(a==='start'&&picks.every(x=>x!==null)){playSound('pick');state=BattleCore.create(picks.map(i=>BattleAnimals[i]),BattleQuestions,maxHp);manualEnd=false;randomArena();cue='Lane matchups are ready!';cueKo='대결 상대가 정해졌어요!';setPhase('ready');render();}
  return;
 }
 if(phase==='ready'&&a==='question')newQuestion();
 if(phase==='ready'&&a==='end'&&window.confirm('End the battle and show the results?')){manualEnd=true;setPhase('won');render();}
 if(phase==='question'&&a==='reveal'){setPhase('mark');playSound('reveal');render();}
 if(phase==='mark'){if(a==='correct'){const id=Number(el.dataset.team);if(correct.has(id))correct.delete(id);else correct.add(id);render();}if(a==='qualify')selectTeams();}
 if(phase==='choose'){if(a==='move'){const id=Number(el.dataset.team),m=Number(el.dataset.move);if(BattleCore.available(state,id,m)){choices[id]=m;playSound('pick');render();}}if(a==='lock')resolve();}
 if(phase==='sing'&&['sing-yes','sing-no'].includes(a)&&singResolver){const res=singResolver;singResolver=null;res(a==='sing-yes');}
 if(phase==='won'&&a==='again')reset();
});
document.addEventListener('keydown',e=>{if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||![' ','ArrowRight'].includes(e.key)||/^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''))return;if(phase==='ready'){e.preventDefault();newQuestion();}else if(phase==='question'){e.preventDefault();setPhase('mark');render();}});
menu();
})();
