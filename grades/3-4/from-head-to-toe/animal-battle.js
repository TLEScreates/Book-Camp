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
let phase='menu',n=3,pickTeam=0,picks=Array(6).fill(null),preview=null,maxHp=100,state=null,correct=new Set(),choices={},cue='',cueKo='',manualEnd=false,epoch=0,arena=null,tutorialIndex=0,music=null,audio=null,singResolver=null,activeSide=null,castMoves=[],powerUsers=[],powerResolver=null,abilityInfo=null,hold=null,suppressUntil=0;
function saved(key,def){try{const v=window.localStorage?.getItem(key);return v===null||v===undefined?def:Number(v);}catch(_){return def;}}
const volume=(key,d)=>{const v=saved(key,d);return Number.isFinite(v)?Math.max(0,Math.min(1,v)):d;};
let classroomMusicUnlocked=false;
let sound=saved('camp-battle-sound',1)!==0,musicVolume=volume('camp-battle-music',.22),effectsVolume=volume('camp-battle-effects',.65);
function persist(key,v){try{window.localStorage?.setItem(key,String(v));}catch(_){}}
const groupSide=i=>Math.floor(i/n),groupName=i=>'Team '+(i+1);
const groupKo=i=>(i+1)+'팀';
const ARENAS=[['jungle','Jungle','정글'],['savanna','Savanna','사바나'],['tundra','Snowy mountains','눈 덮인 산'],['desert','Desert','사막'],['coast','Tropical coast','열대 해변']];
function randomArena(){const pool=ARENAS.filter(a=>a!==arena);arena=pool[Math.floor(Math.random()*pool.length)];}
function musicControl(){
 try{
  if(!window.Audio)return;const active=classroomMusicUnlocked&&!document.hidden&&sound&&musicVolume>0;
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
function setPhase(p){phase=p;document.body.dataset.phase=p;document.body.dataset.mode=String(n);restart.hidden=['menu','mode','tutorial','setup'].includes(p);restart.disabled=['coin','acting','power','sing'].includes(p);musicControl();}
function elementBadge(a){return `<span class="element-tag" style="--element:${a.elementColour}">${a.elementEn} ${ko(a.elementKo)}</span>`;}
function menu(){
 setPhase('menu');ui.innerHTML=`<section class="pixel-title"><div class="title-art">${art('gorilla','Gorilla','title-animal title-animal-left')}${art('parrot','Parrot','title-animal title-animal-right')}<div class="title-copy"><p>FROM HEAD TO TOE</p><h1>ANIMAL<br>BATTLE</h1><span lang="ko">동물 대결</span></div></div><div class="title-options">${button('tutorial','How to play '+ko('게임 방법'),'','title-choice')}${button('mode','Play → '+ko('시작'),'','primary title-choice')}</div></section>`;
}
function modeMenu(){
 setPhase('mode');ui.innerHTML=`<section class="mode-screen"><div class="mode-heading"><h1>Choose your battle</h1><p lang="ko">대결 방식을 선택하세요.</p></div><div class="mode-grid">${[1,3].map(size=>`<button class="mode-card" data-action="set-mode" data-value="${size}"><div class="mode-art"><img class="mode-preview" src="${artPath}${size===1?'pixel-duel-preview-v2.webp':'pixel-formation-preview-v2.webp'}" alt="${size===1?'Two animals facing each other':'Six animals facing each other on one battlefield'}" draggable="false"></div><h2>${size} VS ${size}</h2><strong>${size===1?'2 groups':'6 groups'} ${ko(size===1?'두 팀':'여섯 팀')}</strong><span>${size===1?'One animal each':'Three animals on each side'} ${ko(size===1?'각 팀 한 마리':'각 편 세 마리')}</span></button>`).join('')}</div><div class="mode-back">${button('menu','‹ Menu '+ko('메뉴'))}${button('tutorial','How to play '+ko('게임 방법'))}</div></section>`;
}
const demoOption=(n,en,k,cls='')=>`<div class="demo-option ${cls}"><b>${n}</b><strong>${en} ${ko(k)}</strong></div>`;
const gems=(count,charge,rainbow=true)=>`<span class="charge-diamonds ${rainbow&&charge>=count?'charged':''}" aria-label="${Math.min(count,charge)} of ${count} charge">${Array.from({length:count},(_,i)=>`<i class="${i<charge?'filled':''}" style="--gem:${i}"></i>`).join('')}</span>`;
const lessonFormation=()=>`<img class="lesson-formation" src="${artPath}pixel-formation-preview-v2.webp" alt="Three blue animals face three orange animals on one field">`;
const tutorialPair=(left,right)=>`<div class="tutorial-pair"><div class="team-0">${art(left,left)}</div><b>VS</b><div class="team-1">${art(right,right)}</div></div>`;
const TUTORIAL=[
 ['Make your teams','팀을 나누세요','1v1: two groups. 3v3: six groups, one animal per group.','1대1은 두 팀, 3대3은 여섯 팀이에요. 각 팀은 동물을 한 마리 골라요.',()=>`<div class="lesson-teams"><div class="lesson-mode"><h3>1 VS 1</h3><img class="lesson-formation" src="${artPath}pixel-duel-preview-v2.webp" alt="Two animals face each other"></div><div class="lesson-mode"><h3>3 VS 3</h3>${lessonFormation()}</div></div>`],
 ['Pick an animal','동물을 선택하세요','Choose any combination. No two identical animals on the same side. Tap your group to change a pick.','원하는 동물을 고르세요. 같은 편에는 같은 동물이 두 마리 있을 수 없어요. 팀을 눌러 다시 고를 수 있어요.',()=>`<div class="lesson-roles">${[['attacker','gorilla','Attacker','공격'],['tank','elephant','Tank','방어'],['support','parrot','Support','지원']].map(([r,id,en,k])=>`<div class="role-${r}">${art(id,id)}<strong>${en} ${ko(k)}</strong></div>`).join('')}</div>`],
 ['Answer together','함께 정답을 고르세요','Every group writes 1, 2, 3 or 4 on its board. Emma teacher marks the correct groups, or chooses All Correct / All Wrong.','각 팀이 화이트보드에 정답 번호를 쓰세요. 선생님이 맞힌 팀을 선택하거나 모두 정답 또는 모두 오답을 눌러요.',()=>`<div class="demo-quiz"><h3>Which animal can fly? ${ko('어떤 동물이 날 수 있을까요?')}</h3><div class="demo-grid">${demoOption(1,'Buffalo','물소')}${demoOption(2,'Parrot','앵무새','right')}${demoOption(3,'Seal','물범')}${demoOption(4,'Gorilla','고릴라')}</div><div class="lesson-correct"><span class="team-0">Team 1 ✓</span><span class="team-0">Team 2 ✓</span><span class="team-1">Team 4 ✓</span></div></div>`],
 ['Choose your action','기술을 선택하세요','Correct groups send one captain to select an action. Basic: 8 damage. Defence blocks the next hit. Hold a button to learn what it does.','정답을 맞힌 팀의 대표가 기술을 고르세요. 기본 공격은 피해 8, 방어는 다음 공격을 막아요. 버튼을 길게 눌러 기술을 확인해요.',()=>`<div class="tutorial-move-board">${[1,2,3,4].map(i=>`<div class="lesson-move action-${i}"><span>${i}</span><strong>${kinds[i-1]} ${ko(kindsKo[i-1])}</strong>${i===1?'<b>8 HP</b>':i===2?'<b>BLOCK</b>':gems(i===3?2:4,0)}</div>`).join('')}</div>`],
 ['Charge your powers','특수 기술을 충전하세요','Two correct answers charge Special. Four charge Ultimate. Spend the diamonds when using a move. A wrong answer clears them.','두 번 연속 정답이면 특수 기술, 네 번이면 필살기! 기술을 쓰면 충전 칸을 사용하고 틀리면 모두 사라져요.',()=>`<div class="lesson-charges">${[0,1,2,3,4].map(c=>`<div><strong>${c} ✓</strong><div class="lesson-mini special-mini">S ${gems(2,c)}</div><div class="lesson-mini ultimate-mini">U ${gems(4,c)}</div></div>`).join('')}</div>`],
 ['One side attacks together','한 편이 동시에 행동해요','A coin toss decides which side goes first if both sides earned moves. Animals aim at the animal opposite them, unless a power changes their target.','두 편이 모두 맞히면 동전으로 순서를 정해요. 특별한 기술이 없으면 맞은편 동물을 공격해요.',()=>`<div class="lesson-order">${lessonFormation()}<div class="demo-coin">1/2</div></div>`],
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
 const slots=[0,1].map(side=>`<div class="slot-side team-${side}"><div class="slot-side-name">${sideName(side)} ${ko(sideKo(side))}</div><div class="slots">${Array.from({length:n},(_,j)=>side*n+j).map(g=>{const a=picks[g]===null?null:BattleAnimals[picks[g]];return `<button class="new-slot ${g===pickTeam?'active':''}" data-action="pick-team" data-value="${g}" aria-pressed="${g===pickTeam}"><span class="slot-number" aria-label="${groupName(g)}">${g+1}</span>${a?art(a.id,a.en):'<span class="slot-empty">?</span>'}<span class="slot-name">${a?a.en:'Choose'} ${ko(a?a.ko:'선택')}</span></button>`;}).join('')}</div></div>`).join('');
 ui.innerHTML=`<section class="new-setup"><header class="new-setup-head"><div><h1>Choose an animal</h1><p class="active-group team-${groupSide(pickTeam)}">${groupName(pickTeam)} ${ko(groupKo(pickTeam))}</p></div><div class="new-slots">${slots}</div></header><div class="new-roster">${roster}</div><div class="setup-bottom"><div class="battle-length"><strong>Battle length ${ko('대결 길이')}</strong><div class="length-buttons">${[[50,'Quick','짧게'],[100,'Normal','보통'],[200,'Long','길게']].map(([hp,en,k])=>button('hp',`<strong>${en}</strong> ${ko(k)} <small>${hp} HP</small>`,`data-value="${hp}" aria-pressed="${maxHp===hp}"`,maxHp===hp?'chosen':'')).join('')}</div></div><div class="setup-actions">${button('mode','‹ Mode '+ko('방식'))}${button('start','Start battle → '+ko('대결 시작'),picks.every(x=>x!==null)?'':'disabled','primary')}</div></div></section>`;
}
function pickAnimal(i){if(!canPick(i))return;picks[pickTeam]=i;const remaining=Array.from({length:picks.length},(_,k)=>(pickTeam+1+k)%picks.length).find(g=>picks[g]===null);if(remaining!==undefined)pickTeam=remaining;preview=null;playSound('pick');setup();}
const hpColour=f=>f.hp/f.maxHp>.5?'#71dd8c':f.hp/f.maxHp>.24?'#f0ca59':'#f7776a';
function statuses(f){
 const status=[];
 if(f.reflect)status.push(['reflect','Reflect '+f.reflect,'반사 '+f.reflect]);
 if(f.basicLock)status.push(['negative','Basic locked','기본 공격 금지']);
 if(f.nextBoost)status.push(['boost','+'+f.nextBoost+' ATK','공격 +'+f.nextBoost]);
 if(state.stun[f.side])status.push(['negative','Stunned','기절']);
 if(state.king[f.side]===f.id)status.push(['shield','King','왕']);
 if(state.focus[1-f.side]?.target===f.id)status.push(['negative','Target','표적']);
 return status.map(([cls,en,k])=>`<span class="status-chip ${cls}">${en} ${ko(k)}</span>`).join('');
}
function hpStyle(f){
 const total=Math.max(f.maxHp,f.hp+f.shield);
 return `--hp:${f.hp/total*100}%;--shield-width:${f.shield/total*100}%;--hp-color:${hpColour(f)}`;
}
function shieldNumber(f){return f.shield?`+${f.shield}`:'';}
function fighterHud(f){return `<div class="lane-hud field-hud team-${f.side}" data-hud="${f.id}"><div class="lane-group"><b>${groupName(f.id)}</b>${ko(groupKo(f.id))}</div><div class="lane-name"><strong>${f.animal.en}</strong> ${ko(f.animal.ko)}</div><div class="lane-hp"><span class="hp-number">${f.hp}/${f.maxHp}</span><span class="shield-number">${shieldNumber(f)}</span></div><div class="hp-track ${f.guard?'block-active':''}" style="${hpStyle(f)}" role="meter" aria-label="${f.animal.en} health" aria-valuemin="0" aria-valuemax="${f.maxHp}" aria-valuenow="${f.hp}" aria-valuetext="${f.hp} of ${f.maxHp} HP, ${f.shield} shield${f.guard?', block active':''}"><div class="hp-fill"></div><div class="hp-shield"></div></div><div class="lane-status">${statuses(f)}</div></div>`;}
function statusIcons(f){const ids=[];if(state.king[f.side]===f.id)ids.push('king');if(state.stun[f.side])ids.push('stun');if(state.focus[1-f.side]?.target===f.id)ids.push('target');if(f.reflect)ids.push('reflect');if(f.basicLock)ids.push('lock');return ids.map(id=>`<img src="${artPath}icon-${id}.png" alt="" draggable="false">`).join('');}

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
 return `<div class="new-moves team-${f.side} ${selecting?'can-act':''}" aria-label="${groupName(f.id)} actions"><div class="action-status"><b>${groupName(f.id)} ${ko(groupKo(f.id))}</b>${phase==='choose'?'<span class="move-state">'+(eligible?(BattleCore.legal(state,f.id).length?(chosen?'✓':'?'):'—'):'—')+'</span>':''}</div><div class="four-actions">${[1,2,3,4].map(id=>{
  const able=phase==='choose'&&BattleCore.available(state,f.id,id);
  return `<button class="action-button action-${id} ${chosen===id?'selected':''} ${able?'':'locked'}" data-action="move" data-team="${f.id}" data-move="${id}" aria-pressed="${chosen===id}" aria-disabled="${!able}" aria-label="${groupName(f.id)} ${kinds[id-1]}${able?'':' unavailable: '+moveReason(f,id)}" ><span class="action-number">${id}</span><span class="action-label"><b>${id===4?'Ult':kinds[id-1]}</b>${ko(kindsKo[id-1])}</span>${id===3||id===4?gems(id===3?2:4,f.charge):''}</button>`;
 }).join('')}</div></div>`;
}
function fieldUnit(f){
 const x=n===1?(f.side===0?24:76):(f.side===0?8.65+16.5*f.lane:91.35-16.5*f.lane);
 const bottom=n===1?10:[7,26,49][f.lane],height=n===1?81:[57,51,45][f.lane];
 return `<div class="field-unit team-${f.side}" data-unit="${f.id}" data-lane="${f.lane}" style="--field-x:${x}%;--field-bottom:${bottom}%;--field-height:${height}%;--depth:${3-f.lane}">${fighterHud(f)}<div class="unit-sprite">${fighter(f)}</div></div>`;
}
function sharedField(){
 const sides=[BattleCore.sideF(state,0),BattleCore.sideF(state,1).slice().reverse()];
 return `<div class="shared-layout" style="--lanes:${n}"><div class="shared-field" data-arena="${arena[0]}" style="--arena-image:url('${artPath}field-${arena[0]}.webp')">${sides.flat().map(fieldUnit).join('')}</div><div class="shared-controls">${sides.map((fs,side)=>`<div class="shared-side-controls team-${side}">${fs.map(movePanel).join('')}</div>`).join('')}</div></div>`;
}

function quiz(){
 const q=state.question,reveal=phase==='mark';
 return `<div class="arena-overlay new-overlay"><section class="battle-quiz new-quiz difficulty-${q.difficulty}" aria-label="Question ${state.round}"><header class="quiz-head">${q.image?art(q.image,'Mystery animal','quiz-animal'):''}<div><span class="question-difficulty ${q.difficulty}">${q.difficulty[0].toUpperCase()+q.difficulty.slice(1)} · ${{easy:'쉬움',medium:'보통',hard:'어려움'}[q.difficulty]}</span><h2>${escape(q.q)}</h2><p lang="ko">${escape(q.ko)}</p></div></header><div class="battle-options">${q.options.map((o,i)=>`<div class="battle-option ${reveal?(o.correct?'correct':'incorrect'):''}"><span class="option-number">${i+1}</span><strong>${escape(o.en)} ${ko(o.ko)}</strong>${reveal&&o.correct?'<span class="answer-check">✓</span>':''}</div>`).join('')}</div>${reveal?`<div class="new-mark"><strong>Which groups got it right? ${ko('정답을 맞힌 팀은?')}</strong><div class="group-mark-grid">${[0,1].map(side=>`<div class="mark-side team-${side}">${state.fighters.filter(f=>f.side===side).map(f=>button('correct',`${art(f.animal.id,f.animal.en)}<span>${groupName(f.id)} ${ko(groupKo(f.id))}<small>${f.animal.en}</small></span><span class="mark-check">${correct.has(f.id)?'✓':'+'}</span>`,`data-team="${f.id}" aria-pressed="${correct.has(f.id)}"`,'mark-team team-'+side+(correct.has(f.id)?' marked':''))).join('')}</div>`).join('')}</div><div class="mark-go"><div class="mark-shortcuts">${button('all-wrong','All Wrong '+ko('모두 오답'))}${button('all-correct','All Correct '+ko('모두 정답'))}</div>${button('qualify','Accept → '+ko('확인'),correct.size?'':'disabled','primary')}</div></div>`:`<div class="quiz-controls"><strong>Write 1, 2, 3 or 4. ${ko('정답 번호를 쓰세요.')}</strong>${button('reveal','Reveal answer → '+ko('정답 공개'),'','primary')}</div>`}</section></div>`;
}
function coinPanel(result=null){return `<div class="arena-overlay coin-overlay"><div class="coin-panel"><div class="battle-coin ${result===null?'spinning':'landed team-'+result}" aria-hidden="true"><span>${result===null?'?':result+1}</span></div><h2>${result===null?'Who goes first?':sideName(result)+' goes first!'}</h2><p lang="ko">${result===null?'동전 던지기':sideKo(result)+'팀이 먼저 행동해요!'}</p></div></div>`;}
let singer=null,songTarget=null;
function singPanel(){
 const f=state.fighters[singer],t=state.fighters[songTarget];
 return `<div class="arena-overlay sing-overlay"><section class="song-card" role="dialog" aria-modal="true" aria-label="Sad Song challenge">${art('parrot','Parrot','song-parrot')}<h2><img src="${artPath}icon-song.png" alt=""> Sad Song ${ko('슬픈 노래')}</h2><div class="song-target team-${t.side}"><strong>${groupName(t.id)} ${ko(groupKo(t.id))}</strong> · ${t.animal.en} ${ko(t.animal.ko)}</div><h3>Sing one line with energy!</h3><p lang="ko">신나게 노래 한 소절 불러 주세요!</p><div class="song-outcomes"><div><b>Sing: 10 damage</b>${ko('성공: 피해 10')}</div><div><b>No song: 30 damage</b>${ko('실패: 피해 30')}</div></div><p class="song-shield">${sideName(f.side)} gains +5 shield each, either way. ${ko(sideKo(f.side)+'팀 모두 방패 5를 얻어요.')}</p><p>Emma teacher: did they sing with energy?</p><div class="song-options">${button('sing-yes','Yes! '+ko('성공'),'','song-yes')}${button('sing-no','Not this time '+ko('실패'),'','song-no')}</div></section></div>`;
}
function moveDescription(f,id){
 const m=f.animal.moves[id-1],[en,k]=explain(f.animal,m);
 return `<div class="power-trainer team-${f.side}">${groupName(f.id)} ${ko(groupKo(f.id))} · ${f.animal.en} ${ko(f.animal.ko)}</div>${art(f.animal.id,f.animal.en,'power-animal')}<h3>${m.en} ${ko(m.ko)}</h3><p class="power-en">${escape(en)}</p><p lang="ko" class="power-ko">${escape(k)}</p>`;
}
function infoPanel(){
 const {id,move}=abilityInfo,f=state.fighters[id];
 return `<div class="arena-overlay power-overlay"><section class="power-card ability-info action-${move}" role="dialog" aria-modal="true" aria-label="Ability description"><h2>${kinds[move-1]} ${ko(kindsKo[move-1])}</h2>${moveDescription(f,move)}${button('close-info','Close '+ko('닫기'),'','primary')}</section></div>`;
}
function powerPanel(){
 const special=powerUsers.some(p=>p.move===3),ult=powerUsers.some(p=>p.move===4);
 const title=special&&ult?'Special & Ultimate!':ult?'Ultimate!':'Special!';
 const titleKo=special&&ult?'특수 기술 · 필살기!':ult?'필살기!':'특수 기술!';
 return `<div class="arena-overlay power-overlay"><section class="power-card ultimate-card ${!ult?'special-card':''}" role="dialog" aria-modal="true" aria-label="${title}"><h2>${sideName(activeSide)} · ${title} ${ko(titleKo)}</h2><div class="ultimate-grid" style="--ult-count:${powerUsers.length}">${powerUsers.map(({id,move})=>`<article class="ultimate-power action-${move}"><div class="power-kind">${kinds[move-1]} ${ko(kindsKo[move-1])}</div>${moveDescription(state.fighters[id],move)}</article>`).join('')}</div>${button('power-next','Next → '+ko('다음'),'','primary')}</section></div>`;
}

function winPanel(){
 const winners=manualEnd?BattleCore.leaders(state):state.winners,tie=winners.length===2;
 const animals=state.fighters.filter(f=>winners.includes(f.side));
 return `<div class="arena-overlay win-overlay"><div class="battle-confetti" aria-hidden="true">${Array.from({length:28},(_,i)=>`<i style="--x:${(i*31)%100}%;--delay:${(i%7)*.1}s;--color:${['#f6d87b','#54d4a2','#8ecbff','#f6a480'][i%4]};--spin:${(i%2?1:-1)*(180+i*21)}deg"></i>`).join('')}</div><section class="battle-win new-win"><div class="win-animal">${animals.map(f=>art(f.animal.id,f.animal.en)).join('')}</div><h2>${tie?'It’s a tie!':sideName(winners[0])+' wins!'}</h2><p>${manualEnd||state.reason==='deck'?'Final total health':'Battle complete'} ${ko(tie?'무승부!':'대결 완료!')}</p><div class="win-health">${[0,1].map(side=>`<span class="team-${side}">${sideName(side)} · ${state.fighters.filter(f=>f.side===side).reduce((sum,f)=>sum+f.hp,0)}/${n*maxHp} HP</span>`).join('')}</div><div class="win-controls">${button('again','Play again → '+ko('다시 하기'),'','primary')}<a class="wild-btn" href="index.html">Book hub</a></div></section></div>`;
}
function footer(){
 if(phase==='ready')return `<div class="battle-footer"><div class="status-copy"><strong>${escape(cue||'Matchups are set. Ready for the first question!')}</strong> ${cueKo?ko(cueKo):''}</div><div class="footer-actions">${state.round?button('end','End battle'):''}${button('question',state.round?'Next question → '+ko('다음 문제'):'First question → '+ko('첫 문제'),'','primary')}</div></div>`;
 if(phase==='choose'){const ids=BattleCore.readyIds(state),locked=ids.every(i=>BattleCore.available(state,i,choices[i]));return `<div class="battle-footer"><div class="status-copy"><strong>Captains, select your move. ${ids.filter(i=>choices[i]).length}/${ids.length} ready</strong> ${ko('대표는 기술을 선택하세요.')}<span class="hold-hint">Hold any move for details. ${ko('길게 눌러 기술 확인')}</span></div>${button('lock','Lock moves → '+ko('기술 결정'),locked?'':'disabled','primary')}</div>`;}
 if(phase==='acting')return `<div class="batch-caption" role="status"><div class="batch-side team-${activeSide??0}"><strong>${activeSide===null?'Ready':sideName(activeSide)+' acts'}</strong> ${activeSide===null?'':ko(sideKo(activeSide)+'팀 행동')}</div><div class="cast-chips">${castMoves.map(({actor,move})=>`<div class="cast-chip team-${groupSide(actor)}"><b>${groupName(actor)}</b><span>${move.en} ${ko(move.ko)}</span></div>`).join('')}${!castMoves.length?'<span>'+escape(cue||'No moves')+'</span>':''}</div></div>`;
 return '<div class="battle-footer placeholder-footer"></div>';
}
function render(coinResult=null){
 if(phase==='menu'){menu();return;}if(phase==='mode'){modeMenu();return;}if(phase==='tutorial'){tutorial();return;}if(phase==='setup'){setup();return;}
 ui.innerHTML=`<div class="new-battle-view"><div class="battle-topline"><div class="side-heading team-0"><span class="side-dot"></span>${sideName(0)} ${ko(sideKo(0))}</div><div class="round-tag">${state.round?'ROUND '+state.round:'READY'} <span>${n}V${n}</span><span class="round-location">· ${arena[1]} ${ko(arena[2])}</span></div><div class="side-heading team-1">${sideName(1)} ${ko(sideKo(1))}<span class="side-dot"></span></div></div><div class="new-battle-board" data-arena="${arena[0]}">${sharedField()}<div class="global-effects" aria-hidden="true"></div>${abilityInfo?infoPanel():phase==='question'||phase==='mark'?quiz():phase==='coin'?coinPanel(coinResult):phase==='power'?powerPanel():phase==='sing'?singPanel():phase==='won'?winPanel():''}</div>${footer()}</div>`;
}
function finishRound(){state=BattleCore.endRound(state);choices={};castMoves=[];activeSide=null;if(state.finished){setPhase('won');playSound('victory');render();}else{cue='Ready for the next question!';cueKo='다음 문제를 준비하세요!';setPhase('ready');render();}}
function newQuestion(){if(state.finished||!state.deck.length){manualEnd=true;setPhase('won');render();return;}state=BattleCore.next(state);correct.clear();choices={};cue='';cueKo='';setPhase('question');render();}
function selectTeams(){state=BattleCore.qualify(state,[...correct]);choices={};if(!state.eligible.length){state=BattleCore.endRound(state);if(state.finished){setPhase('won');playSound('victory');render();}else{cue='No groups earned a move.';cueKo='기술을 얻은 팀이 없어요.';setPhase('ready');render();}return;}setPhase('choose');render();}
function updateHud(){
 for(const f of state.fighters){
  const el=ui.querySelector(`[data-hud="${f.id}"]`);
  if(el){const track=el.querySelector('.hp-track');if(track){track.setAttribute('style',hpStyle(f));track.classList.toggle('block-active',!!f.guard);track.setAttribute('aria-valuenow',String(f.hp));track.setAttribute('aria-valuetext',`${f.hp} of ${f.maxHp} HP, ${f.shield} shield${f.guard?', block active':''}`);}const number=el.querySelector('.hp-number');if(number)number.textContent=f.hp+'/'+f.maxHp;const shield=el.querySelector('.shield-number');if(shield)shield.textContent=shieldNumber(f);const statusesEl=el.querySelector('.lane-status');if(statusesEl)statusesEl.innerHTML=statuses(f);}
  const actor=ui.querySelector(`[data-fighter="${f.id}"]`);if(actor){actor.classList.toggle('guarded',!!(f.guard||f.reflect||state.king[f.side]===f.id));actor.classList.toggle('armoured',!!f.shield);actor.classList.toggle('defeated',f.hp===0);const icons=actor.querySelector('.fighter-icons');if(icons)icons.innerHTML=statusIcons(f);}
 }
}
const eventLabels={damage:e=>'−'+e.n,heal:e=>'+'+e.n+' HP',shield:e=>'+'+e.n+' SHIELD',guard:()=> 'GUARD',blocked:()=> 'BLOCKED',absorbed:e=>'−'+e.n+' SHIELD',stun:()=> 'STUN',stunned:()=> 'NO MOVE',locked:()=> 'LOCK',boost:e=>'+'+e.n+' ATK',marked:()=> 'TARGET', 'reflect-ready':()=> 'REFLECT',reflected:()=> 'REFLECT',king:()=> 'KING','king-block':e=>'0 DAMAGE'+(e.count>1?' × '+e.count:''),stripped:()=> 'SHIELD OFF'};
function floatText(e,index){
 if((e.kind==='heal'||e.kind==='shield')&&!e.n)return;const el=ui.querySelector(`[data-fighter="${e.target}"] .fighter-fx`);if(!el)return;
 const label=eventLabels[e.kind]?.(e);if(!label)return;
 if(e.kind==='heal'&&e.n>0)el.insertAdjacentHTML('beforeend',`<img class="support-fx" src="${artPath}icon-heal.png" alt="">`);
 if(e.kind==='boost')el.insertAdjacentHTML('beforeend',`<img class="support-fx" src="${artPath}icon-song.png" alt="">`);const cls=e.kind==='king-block'?'shield king-zero':e.kind==='damage'?'damage':e.kind==='heal'||e.kind==='boost'?'heal':'shield';
 el.insertAdjacentHTML('beforeend',`<span class="float-value ${cls}" style="--float-offset:${index%3*18}px;animation-delay:${index%3*.1}s">${escape(label)}</span>`);
}
function spriteCentre(id,board){
 const el=ui.querySelector(`[data-fighter="${id}"] .fighter-sprite`),r=board?.getBoundingClientRect();
 if(!el?.getBoundingClientRect||!r)return null;
 const b=el.getBoundingClientRect(),h=el.naturalWidth&&el.naturalHeight?Math.min(b.height,b.width*el.naturalHeight/el.naturalWidth):b.height;
 return {x:b.left+b.width/2-r.left,y:b.bottom-h*.48-r.top};
}
function effectHtml(e,board,delay=0){
 const a=spriteCentre(e.actor,board),b=spriteCentre(e.target,board);if(!a||!b)return '';
 const element=state.fighters[e.actor].animal.element,dir=a.x<b.x?1:-1;
 return `<div class="batch-fx fx-${element} ${e.kind==='king-block'?'king-block-fx':''}" data-fx-actor="${e.actor}" data-fx-target="${e.target}" data-fx-kind="${e.kind}" style="--x0:${a.x}px;--y0:${a.y}px;--x1:${b.x}px;--y1:${b.y}px;--dir:${dir};--delay:${delay}s"><div class="batch-travel"></div><div class="batch-burst"></div></div>`;
}
const hitKinds=['damage','blocked','reflected','king-block','absorbed'];
function aimLine(e,board){
 const a=spriteCentre(e.actor,board),b=spriteCentre(e.target,board);
 if(!a||!b||e.actor===e.target)return '';
 const dx=b.x-a.x,dy=b.y-a.y;
 return `<i class="aim-line team-${state.fighters[e.actor].side} ${e.kind==='king-block'?'king-aim':''}" style="--x:${a.x}px;--y:${a.y}px;--length:${Math.hypot(dx,dy)}px;--angle:${Math.atan2(dy,dx)}rad"></i>`;
}

async function animateBatch(result,token){
 const speed=reduceMotion()?0:1;
 castMoves=result.moves;render();
 const board=ui.querySelector('.new-battle-board'),fx=ui.querySelector('.global-effects');
 const aims=[...new Map(result.events.filter(e=>hitKinds.includes(e.kind)&&state.fighters[e.actor].side===activeSide&&e.actor!==e.target).map(e=>[e.actor+':'+e.target,e])).values()];
 if(aims.length){
  for(const e of aims){ui.querySelector(`[data-unit="${e.actor}"]`)?.classList.add('aim-attacker');ui.querySelector(`[data-unit="${e.target}"]`)?.classList.add('aim-target');}
  if(fx)fx.innerHTML=aims.map(e=>aimLine(e,board)).join('');
  await time(speed?480:600);if(token!==epoch)return false;
  for(const e of aims){ui.querySelector(`[data-unit="${e.actor}"]`)?.classList.remove('aim-attacker');ui.querySelector(`[data-unit="${e.target}"]`)?.classList.remove('aim-target');}
 }

 for(const {actor,move} of result.moves){const el=ui.querySelector(`[data-fighter="${actor}"]`);const attacks=result.events.some(e=>e.actor===actor&&['damage','blocked','reflected','king-block'].includes(e.kind));el?.classList.add(move.id===2||!attacks?'defend-pose':'attack-pose');if(move.id===4)el?.classList.add('special-pose');}
 const paths=result.events.filter(e=>['damage','blocked','reflected','king-block'].includes(e.kind));
 const kingHits=paths.filter(e=>e.kind==='king-block'),kingCounts=new Map();
 let stagger=0,lastDelay=0;
 const effects=paths.map((e,i)=>{
  // Each deflected attack is a separate visible projectile, even though it deals zero HP damage.
  const delay=e.kind==='king-block'?stagger++*.23:i%2*.1;lastDelay=Math.max(lastDelay,delay);
  if(e.kind==='king-block')kingCounts.set(e.target,(kingCounts.get(e.target)||0)+1);
  return effectHtml(e,board,delay);
 }).join('');
 if(fx)fx.innerHTML=(speed?'':aims.map(e=>aimLine(e,board)).join(''))+effects;
 for(const id of kingCounts.keys())ui.querySelector(`[data-fighter="${id}"]`)?.classList.add('king-catching');
 const first=result.moves[0];if(first)playSound(first.move.id===2?'guard':first.move.effect);
 // Keep the King aura active until the last projectile reaches him.
 await time(speed?Math.max(500,550+lastDelay*1000):750);if(token!==epoch)return false;state=result.state;updateHud();
 const counters={},shownKings=new Set();
 for(const e of result.events){const el=ui.querySelector(`[data-fighter="${e.target}"]`);
  if(e.kind==='damage'&&e.n)el?.classList.add('hit-pose');else if(['guard','blocked','shield','reflected','king-block'].includes(e.kind))el?.classList.add('block-pose');
  if(e.kind==='king-block'){if(shownKings.has(e.target))continue;shownKings.add(e.target);floatText({...e,count:kingCounts.get(e.target)},counters[e.target]||0);}else floatText(e,counters[e.target]||0);
  counters[e.target]=(counters[e.target]||0)+1;
 }
 if(result.events.some(e=>e.kind==='damage'&&e.n))playSound('impact');else if(kingHits.length)playSound('guard');
 await time(speed?1100:750);if(token!==epoch)return false;return true;
}
function askSong(id){singer=id;songTarget=BattleCore.attackTarget(state,id).id;setPhase('sing');render();return new Promise(resolve=>{singResolver=resolve;});}
function announcePowers(powers){powerUsers=powers;setPhase('power');render();return new Promise(resolve=>{powerResolver=resolve;});}
async function resolve(){
 if(phase!=='choose'||!BattleCore.readyIds(state).every(i=>BattleCore.available(state,i,choices[i])))return;
 const token=++epoch,seq=BattleCore.order(state),speed=reduceMotion()?0:1,moves={...choices};
 const both=[0,1].every(side=>state.eligible.some(i=>state.fighters[i].side===side));
 if(both){setPhase('coin');render();playSound('coin');await time(800*speed);if(token!==epoch)return;render(seq[0]);playSound('reveal');await time(750*speed);if(token!==epoch)return;}
 setPhase('acting');render();
 for(const side of seq){
  if(token!==epoch||state.finished)break;activeSide=side;castMoves=[];cue=state.stun[side]?'Stunned — no actions':'No moves';
  const powers=BattleCore.sideF(state,side).filter(f=>[3,4].includes(moves[f.id])&&BattleCore.available(state,f.id,moves[f.id])).map(f=>({id:f.id,move:moves[f.id]}));
  if(powers.length){await announcePowers(powers);if(token!==epoch)return;powerUsers=[];setPhase('acting');}
  const singing={};const parrot=state.fighters.find(f=>f.side===side&&f.animal.id==='parrot'&&moves[f.id]===4&&BattleCore.available(state,f.id,4));
  if(parrot){singing[parrot.id]=await askSong(parrot.id);if(token!==epoch)return;setPhase('acting');}
  const result=BattleCore.resolveSide(state,side,moves,singing);
  if(result.moves.length||result.events.length){if(!await animateBatch(result,token))return;}else state=result.state;
 }
 if(token===epoch)finishRound();
}
function reset(){epoch++;abilityInfo=null;cancelHold();powerUsers=[];if(powerResolver){powerResolver();powerResolver=null;}if(singResolver){singResolver(false);singResolver=null;}state=null;correct.clear();choices={};cue='';cueKo='';manualEnd=false;preview=null;castMoves=[];activeSide=null;menu();}
const musicSlider=document.getElementById('music-volume'),effectsSlider=document.getElementById('effects-volume');
if(musicSlider){musicSlider.value=Math.round(musicVolume*100);musicSlider.addEventListener('input',()=>{musicVolume=Number(musicSlider.value)/100;persist('camp-battle-music',musicVolume);musicControl();});}
if(effectsSlider){effectsSlider.value=Math.round(effectsVolume*100);effectsSlider.addEventListener('input',()=>{effectsVolume=Number(effectsSlider.value)/100;persist('camp-battle-effects',effectsVolume);});}
function syncSound(){soundButton.textContent=sound?'Sound on':'Sound off';soundButton.setAttribute('aria-pressed',String(sound));}
document.addEventListener('pointerdown',()=>{classroomMusicUnlocked=true;musicControl();},{once:true});document.addEventListener('visibilitychange',musicControl);window.addEventListener?.('pagehide',()=>music?.pause());
syncSound();soundButton.addEventListener('click',()=>{sound=!sound;persist('camp-battle-sound',sound?1:0);syncSound();musicControl();if(sound)playSound('pick');});
restart.addEventListener('click',()=>{if(!['coin','acting','power','sing'].includes(phase)&&window.confirm('Restart Animal Battle?'))reset();});
function openAbility(el){if(!state||!['ready','choose'].includes(phase)||abilityInfo)return;const id=Number(el.dataset.team),move=Number(el.dataset.move);if(!state.fighters[id]||![1,2,3,4].includes(move))return;abilityInfo={id,move};render();ui.querySelector('[data-action="close-info"]')?.focus();}
function cancelHold(){if(hold){clearTimeout(hold.timer);hold=null;}}
ui.addEventListener('pointerdown',e=>{
 const el=e.target.closest('[data-action="move"]');if(!el||!['ready','choose'].includes(phase)||abilityInfo||e.button>0)return;
 cancelHold();hold={id:e.pointerId,x:e.clientX,y:e.clientY,el,timer:setTimeout(()=>{if(!hold)return;suppressUntil=Date.now()+800;openAbility(el);},550)};
});
document.addEventListener('pointermove',e=>{if(hold&&hold.id===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>12)cancelHold();});
document.addEventListener('pointerup',e=>{if(hold&&hold.id===e.pointerId){if(abilityInfo)suppressUntil=Date.now()+280;cancelHold();}});
document.addEventListener('pointercancel',()=>{if(hold&&abilityInfo)suppressUntil=Date.now()+280;cancelHold();});
ui.addEventListener('contextmenu',e=>{const el=e.target.closest('[data-action="move"]');if(el){e.preventDefault();cancelHold();openAbility(el);}});
ui.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el||el.disabled)return;const a=el.dataset.action;
 if(Date.now()<suppressUntil&&['move','close-info'].includes(a))return;
 if(abilityInfo){if(a==='close-info'){abilityInfo=null;render();}return;}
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
  if(a==='start'&&picks.every(x=>x!==null)){playSound('pick');state=BattleCore.create(picks.map(i=>BattleAnimals[i]),BattleQuestions,maxHp);manualEnd=false;randomArena();cue='Matchups are ready!';cueKo='대결 상대가 정해졌어요!';setPhase('ready');render();}
  return;
 }
 if(phase==='ready'&&a==='question')newQuestion();
 if(phase==='ready'&&a==='end'&&window.confirm('End the battle and show the results?')){manualEnd=true;setPhase('won');render();}
 if(phase==='question'&&a==='reveal'){setPhase('mark');playSound('reveal');render();}
 if(phase==='mark'){if(a==='correct'){const id=Number(el.dataset.team);if(correct.has(id))correct.delete(id);else correct.add(id);render();}if(a==='qualify'&&correct.size)selectTeams();if(a==='all-wrong'){correct.clear();selectTeams();}if(a==='all-correct'){correct=new Set(state.fighters.filter(f=>f.hp>0).map(f=>f.id));selectTeams();}}
 if(phase==='choose'){if(a==='move'){const id=Number(el.dataset.team),m=Number(el.dataset.move);if(BattleCore.available(state,id,m)){choices[id]=m;playSound('pick');render();}}if(a==='lock')resolve();}
 if(phase==='power'&&a==='power-next'&&powerResolver){const res=powerResolver;powerResolver=null;res();}
 if(phase==='sing'&&['sing-yes','sing-no'].includes(a)&&singResolver){const res=singResolver;singResolver=null;res(a==='sing-yes');}
 if(phase==='won'&&a==='again')reset();
});
document.addEventListener('keydown',e=>{if(abilityInfo){if(e.key==='Escape'){e.preventDefault();abilityInfo=null;render();}return;}if(e.key==='?'||e.key==='F1'){const el=document.activeElement?.closest?.('[data-action="move"]');if(el){e.preventDefault();openAbility(el);return;}}if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||![' ','ArrowRight'].includes(e.key)||/^(BUTTON|A|INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''))return;if(phase==='ready'){e.preventDefault();newQuestion();}else if(phase==='question'){e.preventDefault();setPhase('mark');render();}});
menu();
})();
