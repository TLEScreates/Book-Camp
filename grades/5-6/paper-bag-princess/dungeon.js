(() => {
'use strict';
const C=window.DungeonCore,M=window.DungeonMinis,$=s=>document.querySelector(s),screen=$('#screen'),game=$('#game'),modalRoot=$('#modal-root');
const A='../../../assets/dragon-dungeon/',isPractice=new URLSearchParams(location.search).get('practice')==='1',KEY=isPractice?'bookcamp-dungeon-practice-1':'bookcamp-dungeon-papercraft-5';
const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(KEY+k)??(isPractice||k==='-session'?null:localStorage.getItem('bookcamp-dungeon-papercraft-4'+k)??localStorage.getItem('bookcamp-dungeon-papercraft-3'+k)))??f;}catch{return f;}},put=(k,v)=>{try{localStorage.setItem(KEY+k,JSON.stringify(v));}catch{}};
const campaignToken=new URLSearchParams(location.search).get('campaign'),L=window.CampaignLink;
let campaign=campaignToken&&L?.load(localStorage),campaignRun=campaign?.run;
const campaignValid=!!(campaignRun?.pending?.token===campaignToken&&campaignRun.pending.kind==='combat'&&!campaignRun.pending.result&&campaignRun.status==='active');
const defaults={players:7,party:7,theme:'paper',guidance:true,difficulty:'medium',planSeconds:45,adaptive:true,korean:true,length:'short',encounter:'zombie'};
let cfg={...defaults,...get('-settings',{})};try{cfg=C.validateConfig(cfg);}catch{cfg=defaults;}
const params=new URLSearchParams(location.search);if(params.get('practice')==='1'){cfg={...cfg,encounter:'zombie',difficulty:'easy'};}
let view='setup',selection=[],seat=0,match=null,series=[],seriesIndex=0,selectedHero=null,drag=null,miniStates=[],phaseTick=0,planLeft=0,animating=false,animationToken=0,modalOpen=false,tutorialPage=0,noticeTimer,frameLast=performance.now(),sfxContext=null;
let sound=get('-sound',{music:35,effects:70,on:false}),audio=new Audio();audio.loop=true;audio.preload='auto';let track='';
const symbols={sword:'⚔',shield:'🛡︎',stop:'✋︎',magic:'✦',support:'✚'};
const symbol=(a)=>symbols[C.ACTIONS[a]?.icon]||'·';
const esc=s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const ko=(s)=>s?'<span class="ko">'+esc(s)+'</span>':'';
const pic=(id,classes='',extra='')=>'<img class="'+classes+'" src="'+A+'paper/'+id+'.webp?v='+(id==='enemy-sorcerer'?'20261229-4':'20261229-2')+'" alt="" draggable="false" '+extra+'>';
const heroInfo=id=>C.byClass[id],enemy=()=>C.byMonster[match.enemyId];
const button=(txt,action,cls='',extra='')=>'<button type="button" class="'+cls+'" data-action="'+action+'" '+extra+'>'+txt+(labels[txt]?ko(labels[txt]):'')+'</button>';
const activeOwner=()=>C.owners(cfg.players,cfg.party)[seat];
const bi=(en,kr)=>esc(en)+ko(kr);
const stars=n=>'★'.repeat(Math.max(0,Math.min(5,Math.round(n))))+'☆'.repeat(5-Math.max(0,Math.min(5,Math.round(n))));
const healthStage=p=>p<=20?'critical':p<=40?'low':p<=70?'hurt':'safe';
const labels={'How to play':'게임 방법','Choose characters →':'캐릭터 선택','Resume saved battle':'이어 하기','Class abilities':'직업 능력','‹ Setup':'설정','Clear':'초기화','Start battle →':'전투 시작','Start round →':'라운드 시작','Fill remaining':'자동 배치','Start turn →':'턴 시작','Resolve turn →':'턴 진행','Pause':'일시 정지','Skip effects':'효과 건너뛰기','Victory →':'승리','Results →':'결과','Plan next round →':'다음 라운드 계획','Next turn →':'다음 턴','Next encounter →':'다음 전투','Play again':'다시 하기','Change party':'파티 변경','Setup':'설정','Close':'닫기','‹ Back':'이전','Next →':'다음','Done':'완료','Resume':'계속','Cancel':'취소','Confirm':'확인','Add 15 seconds':'15초 추가','Fill remaining & start':'자동 배치 후 시작','Fill remaining slots':'자동 배치','Restart this turn’s activities':'미니 게임 다시 시작','Finish with current scores':'현재 점수로 완료','Restart encounter':'전투 다시 시작','Return to setup':'설정으로','Hide Korean hints':'추가 한국어 힌트 끄기','Show Korean hints':'추가 한국어 힌트 켜기'};
const num=n=>Math.round(n*10)/10;
const formatTime=n=>Math.max(0,Math.ceil(n/1000))+'s';
const title=(name,sub='',right='')=>'<div class="heading"><div><h1>'+name+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+right+'</div>';
function theme(){document.body.dataset.theme=cfg.theme;if(!campaignToken)put('-settings',cfg);}
function switchTrack(n){if(track!==n){track=n;audio.src=A+'audio/'+n+'.mp3';audio.load();}audio.volume=(sound.music||0)/100*.8;if(sound.on)audio.play().catch(()=>{});else audio.pause();}
function updateAudio(){put('-sound',sound);$('#music-volume').value=sound.music;$('#effects-volume').value=sound.effects;$('#mute').innerHTML=bi(sound.on?'Sound on':'Sound off',sound.on?'소리 켜짐':'소리 꺼짐');audio.volume=sound.music/100*.8;if(sound.on){audio.play().catch(()=>{});}else audio.pause();}
function fxSound(kind='click'){if(!sound.on||!sound.effects)return;try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;sfxContext=sfxContext||new AudioCtx();sfxContext.resume().catch(()=>{});const t=sfxContext.currentTime,d=kind==='click'?.045:kind==='success'?.15:.21,buf=sfxContext.createBuffer(1,Math.floor(sfxContext.sampleRate*d),sfxContext.sampleRate),data=buf.getChannelData(0);for(let i=0;i<data.length;i++){let envelope=1-i/data.length;data[i]=(Math.random()*2-1)*envelope*envelope*(kind==='click'?.18:.35);}const src=sfxContext.createBufferSource(),filter=sfxContext.createBiquadFilter(),gain=sfxContext.createGain();src.buffer=buf;filter.type='lowpass';filter.frequency.value=kind==='success'?3500:kind==='block'?900:kind==='click'?1800:500;gain.gain.value=sound.effects/100*.35;src.connect(filter).connect(gain).connect(sfxContext.destination);src.start(t);}catch{}}
function setView(v){view=v;selectedHero=null;drag=null;closeModal();render();}
function notice(msg){$('#notice').className='notice';$('#notice').textContent=msg;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').textContent='',2900);}
function save(){if(campaignToken)return;put('-settings',cfg);if(match)put('-session',{match,series,seriesIndex,planLeft});else put('-session',null);}
function restore(s){try{if(!s?.match||s.match.version!==5)return false;const m=s.match;C.validateConfig(m.config);C.heroesFrom(m.heroes.map(h=>h.id),m.config.players);if(!C.byMonster[m.enemyId]||!['plan','ready','result','win','loss'].includes(m.phase)||!C.validAssignment(m,m.assign))return false;cfg=m.config;match=m;series=s.series||[m.enemyId];seriesIndex=s.seriesIndex||0;selection=m.heroes.map(h=>h.id);planLeft=m.phase==='plan'?Math.max(15000,s.planLeft||cfg.planSeconds*1000):0;theme();setView(m.phase==='plan'?'plan':m.phase==='ready'?'battle':m.phase==='result'?'result':'end');return true;}catch{return false;}}
function render(){theme();game.dataset.view=view;if($('#dm-lab'))$('#dm-lab').textContent=view.startsWith('dm')?'Return / 복귀':'DM Lab / 테스트';$('#inventory').hidden=!!campaignToken||!match||view==='setup'||view==='select'||view.startsWith('dm');game.dataset.zone=match&&view!=='setup'&&view!=='select'?(enemy().zone==='dragon'?'dragon':enemy().zone==='cavern'?'cavern':'crypt'):'crypt';if(campaignValid){game.dataset.campaign='true';game.dataset.floor=campaign.floorNumber;}game.dataset.health=match&&view!=='setup'&&view!=='select'&&!view.startsWith('dm')?healthStage(match.partyHP):'safe';if(view==='dm'){renderDM();return;}else if(view==='dm-trial'){renderDMTrial();return;}else if(view==='setup'){renderSetup();switchTrack('lobby');}else if(view==='select'){renderSelect();switchTrack('lobby');}else if(match){switchTrack(match.enemyId==='dragon'?'dragon':'combat');if(view==='plan')renderPlan();else if(view==='battle')renderBattle();else if(view==='mini')renderMinis();else if(view==='result')renderResult();else if(view==='end')renderEnd();}}
function opts(k,items){return '<div class="opts">'+items.map(it=>{let [v,t,n]=Array.isArray(it)?it:[it,it];return button(esc(t)+(n?'<small>'+esc(n)+'</small>':''),'setting',String(cfg[k])===String(v)?'selected':'','data-key="'+k+'" data-value="'+esc(v)+'" aria-pressed="'+(String(cfg[k])===String(v))+'"');}).join('')+'</div>';}
function setting(label,k,items){return '<div class="setting"><label>'+label+'</label>'+opts(k,items)+'</div>';}
function renderSetup(){
 const b=C.partyBounds(cfg.players);if(!b.choices.includes(cfg.party))cfg.party=b.def;
 const resume=get('-session',null);
 screen.innerHTML='<div class="setup"><div class="setup-preview"><div class="preview-title"><h1>Dragon’s Dungeon</h1><h2>드래곤의 던전</h2><p>'+bi('Plan together. Face the monster.','함께 전략을 세워 몬스터와 싸워요.')+'</p></div><div class="preview-art">'+pic('enemy-dragon','dragon')+'<div class="hero-group">'+['knight','wizard','barbarian','cleric'].map(h=>pic(h,'hero')).join('')+'</div></div></div><div class="setup-form panel"><h2>'+bi('Prepare your party','파티 준비')+'</h2>'+setting(bi('Students','학생 수'),'players',Array.from({length:9},(_,i)=>i+2))+(cfg.players<=3?setting(bi('Party size','영웅 수'),'party',b.choices.map(n=>[n,n,(n/cfg.players)+' each / 명당 '+n/cfg.players])):'')+'<div class="setting-row">'+setting(bi('Difficulty','난이도'),'difficulty',[['easy','Easy','쉬움'],['medium','Medium','보통'],['hard','Hard','어려움']])+setting(bi('Plan timer','계획 시간'),'planSeconds',[[20,'20s','20초'],[30,'30s','30초'],[45,'45s','45초'],[60,'60s','60초']])+'</div><div class="setting"><label>'+bi('Encounter','전투 선택')+'</label><select data-key="encounter" aria-label="Encounter">'+C.MONSTERS.map(e=>'<option value="'+e.id+'" '+(cfg.encounter===e.id?'selected':'')+'>'+e.name+' · '+e.ko+'</option>').join('')+'<option value="gauntlet" '+(cfg.encounter==='gauntlet'?'selected':'')+'>Arena series · 연속 전투</option></select></div>'+(cfg.encounter==='gauntlet'?setting(bi('Series length','전투 횟수'),'length',[['short','Short','2 전투'],['normal','Normal','3 전투'],['long','Long','5 전투']]):'')+'<div class="checkrow"><label><input type="checkbox" data-key="korean" '+(cfg.korean?'checked':'')+'>'+bi('Extra Korean hints','추가 한국어 힌트')+'</label><label><input type="checkbox" data-key="guidance" '+(cfg.guidance?'checked':'')+'>'+bi('Strategy hints','전략 힌트')+'</label><label><input type="checkbox" data-key="adaptive" '+(cfg.adaptive?'checked':'')+'>'+bi('Adaptive help','자동 난이도')+'</label></div><div class="footer">'+button('How to play','tutorial')+button('Choose characters →','choose','primary')+'</div>'+(resume?.match?button('Resume saved battle','resume','small'):'')+'</div></div>';
}
function changeSetting(key,value){if(key==='players'||key==='party'||key==='planSeconds')value=Number(value);cfg[key]=value;if(key==='players')cfg.party=C.partyBounds(value).def;cfg=C.validateConfig(cfg);theme();renderSetup();}
function renderSelect(){const os=C.owners(cfg.players,cfg.party),count=selection.filter(Boolean).length,hasDamage=selection.some(C.isDamage);
 screen.innerHTML=title(bi('Choose your characters','캐릭터 선택'),bi('Player '+activeOwner()+' · '+count+' / '+cfg.party+' chosen','학생 '+activeOwner()+' · 서로 다른 직업을 골라요.'),button('Class abilities','class-info','small'))+'<div class="owners" style="--n:'+cfg.party+'">'+os.map((o,i)=>'<button class="owner '+(seat===i?'active':'')+'" '+(selection[i]?'style="--role:'+heroInfo(selection[i]).color+'"':'')+' data-action="seat" data-seat="'+i+'">'+(selection[i]?pic(selection[i]):'')+'<span>P'+o+(os.filter(x=>x===o).length>1?' · '+(i-os.indexOf(o)+1):'')+'<br>'+(selection[i]?esc(heroInfo(selection[i]).name):'Choose / 선택')+'</span></button>').join('')+'</div><div class="characters">'+C.CLASSES.map(h=>{let i=selection.indexOf(h.id);return '<button class="character '+(i>=0?'chosen':'')+'" style="--role:'+h.color+'" data-action="hero" data-id="'+h.id+'">'+(i>=0?'<span class="assignment">P'+os[i]+'</span>':'')+'<div class="portrait">'+pic(h.id)+'</div><strong>'+bi(h.name,h.ko)+'</strong><small>'+h.race+' · '+h.raceKo+'</small><span class="ability">'+bi(h.ability,h.abilityKo)+'</span><span class="desc">'+bi(h.desc,h.descKo)+'</span></button>';}).join('')+'</div><div class="footer">'+button('‹ Setup','setup')+button('Clear','clear-selection')+'<span class="tail">'+(count===cfg.party&&!hasDamage?bi('Choose at least one attacker.','공격 직업이 하나 이상 필요해요.'):bi('Tap a player above to change their hero.','위의 학생을 눌러 변경해요.'))+'</span>'+button('Start battle →','start','primary',count!==cfg.party||!hasDamage?'disabled':'')+'</div>';
}
function chooseHero(id){const prev=selection.indexOf(id);if(prev>=0&&prev!==seat){seat=prev;renderSelect();return;}if(prev===seat){selection[seat]=null;renderSelect();return;}selection[seat]=id;const next=selection.findIndex((h,i)=>!h&&i>seat),any=selection.findIndex(h=>!h);if(next>=0)seat=next;else if(any>=0)seat=any;renderSelect();}
function beginMatch(retry=false){try{if(!retry){series=cfg.encounter==='gauntlet'?C.path(cfg.length):[cfg.encounter];seriesIndex=0;}match=C.start(cfg,selection,series[seriesIndex]);planLeft=cfg.planSeconds*1000;save();setView('plan');}catch(e){notice(e.message);}}
function hpDisplay(p=match.partyHP,e=match.enemyHP,sh=match.shield){return '<div class="hp-row"><div class="hpbox partyhp"><div class="row"><span>'+bi('Party HP','파티 체력')+'</span><strong id="party-hp">'+num(p)+' / 100</strong></div><div class="hp-track"><div id="party-fill" class="hp-fill" style="width:'+p+'%"></div><div id="shield-fill" class="shield-fill" style="width:'+Math.min(100,sh)+'%;left:'+Math.min(p,100-sh)+'%"></div></div><div class="hp-status" id="party-status">'+(sh?'Shield / 보호막 '+num(sh):'')+'</div></div><div class="round-label">ROUND '+match.round+'<small>라운드 '+match.round+'</small><b>'+(enemy().boss?'DRAGON / 드래곤':'FIGHT '+(seriesIndex+1)+'/'+series.length)+'</b></div><div class="hpbox enemyhp"><div class="row"><span>'+bi(enemy().name,enemy().ko)+'</span><strong id="enemy-hp">'+num(e)+' / '+match.enemyMax+'</strong></div><div class="hp-track"><div id="enemy-fill" class="hp-fill" style="width:'+(e/match.enemyMax*100)+'%"></div></div><div class="hp-status">'+(match.enemyPoison.left?'Poison / 독 ':'')+(match.weaken.left?'Weakened / 약화 ':'')+(match.charge?'Charging / 충전':'')+'</div></div></div>';}
function updateHP(p,e,sh){if(!$('#party-hp'))return;$('#party-hp').textContent=num(p)+' / 100';$('#enemy-hp').textContent=num(e)+' / '+match.enemyMax;$('#party-fill').style.width=Math.max(0,p)+'%';$('#enemy-fill').style.width=Math.max(0,e/match.enemyMax*100)+'%';$('#shield-fill').style.width=Math.min(100,sh)+'%';$('#shield-fill').style.left=Math.min(p,100-sh)+'%';$('#party-status').textContent=sh?'Shield / 보호막 '+num(sh):'';game.dataset.health=healthStage(p);}
function suggested(s,m=match){return C.ACTIONS[s.type].heroes.map(id=>m.heroes.find(h=>h.id===id)).filter(Boolean);}
function recommend(s,id){return !!id&&suggested(s).some(h=>h.id===id);}
function actionDetail(s){
 switch(s.type){
 case 'attack':case 'heavy':return [s.power+' base damage','기본 피해 '+s.power];
 case 'weak':return ['+35% damage','공격 피해 +35%'];
 case 'rest':return ['No monster action','몬스터 행동 없음'];
 case 'heal':return ['+'+s.power+' enemy HP','몬스터 체력 +'+s.power];
 case 'armour':return ['Magic ignores armour','마법은 갑옷 무시'];
 case 'dodge':return ['Arrows, magic or poison','화살, 마법, 독'];
 case 'poison':return [s.power+' damage + poison','피해 '+s.power+' + 독'];
 case 'enrage':return ['+35% next 2 hits','다음 공격 2회 +35%'];
 case 'charge':return ['+55% next hit','다음 공격 +55%'];
 default:return ['',''];
 }
}
function actionTitle(a){return '<strong class="intent-title">'+bi(a.intent,a.intentKo)+'</strong>';}
function actionDescription(a){return '<span class="monster-description">'+bi(a.desc,a.descKo)+'</span>';}
function actionMetric(s){const [en,kr]=actionDetail(s);return '<span class="action-metric">'+bi(en,kr)+'</span>';}
function actionSymbol(type){return '<span class="sym" aria-hidden="true">'+symbol(type)+'</span>';}
function slotHTML(s){
 const id=match.assign[s.id],h=id?heroInfo(id):null,own=id?match.heroes.find(v=>v.id===id).owner:0,a=C.ACTIONS[s.type],tips=cfg.guidance?suggested(s).slice(0,s.type==='heavy'?3:2):[];
 const actor=id
  ?'<span class="slot-actor assigned-actor" data-assigned-hero="'+id+'"><span class="slot-hero">'+pic(id)+'<span class="actor-name">P'+own+' · '+h.name+'<small>'+h.ko+'</small></span><span class="placed-check" aria-label="Assigned / 배치 완료">✓</span></span></span>'
  :'<span class="slot-actor empty-actor">'+(tips.length?'<span class="slot-tip"><span class="tip-portraits">'+tips.map(t=>pic(t.id,'','style="--hero-role:'+heroInfo(t.id).color+'"')).join('')+'</span><span class="tip-names">'+tips.map(t=>heroInfo(t.id).name).join(' / ')+'<small>'+tips.map(t=>heroInfo(t.id).ko).join(' / ')+'</small></span></span>':'<span class="slot-plus">＋</span>')+'</span>';
 return '<button type="button" class="slot '+(id?'is-assigned ':'')+(a.warning?'heavy-warning ':'')+(cfg.guidance&&recommend(s,selectedHero)?' suggest':'')+'" data-slot="'+s.id+'" data-type="'+s.type+'" '+(id?'data-drag="'+id+'"':'')+' style="--action:'+a.color+(h?';--hero-role:'+h.color:'')+'" aria-label="Turn '+(s.turn+1)+', '+a.intent+'. '+esc(a.desc)+' '+esc(actionDetail(s)[0])+(id?', '+h.name:', empty')+'"><span class="slot-layout"><span class="slot-info"><span class="slot-top">'+actionSymbol(s.type)+actionTitle(a)+(a.warning?'<span class="warning-icon" aria-label="Danger / 위험">!</span>':'')+'</span>'+actionDescription(a)+actionMetric(s)+'</span>'+actor+'</span></button>';
}
function renderPlan(){
 const assigned=C.assignedHeroes(match).length,n=match.heroes.length,turns=match.slots.length;
 screen.innerHTML=hpDisplay()+'<div class="plan-workspace"><div class="plan-monster"><div class="plan-title"><h2>'+bi(enemy().boss?'Dragon trial':campaignValid&&campaignRun.pending.boss?'Mini-boss':'Meet the monster',enemy().boss?'드래곤 도전':campaignValid&&campaignRun.pending.boss?'미니 보스':'몬스터를 만나요')+'</h2><p>'+bi(enemy().name,enemy().ko)+'</p></div>'+pic('enemy-'+match.enemyId,'plan-enemy')+'<div class="plan-prompt">'+bi('Place every hero once.','모든 영웅을 한 번씩 배치해요.')+'<strong>'+assigned+' / '+n+'</strong></div></div><div class="plan-board"><div class="planning-top"><div><h2>'+bi('Plan the round','라운드 계획')+'</h2><div class="selection-note">'+bi('Drag or tap a hero, then a slot.','영웅을 끌거나 누른 뒤 칸을 선택해요.')+'</div></div><div class="row">'+button('i','symbols','info-btn','aria-label="Monster action symbols / 기호 설명"')+'<div id="plan-timer" class="timer">'+formatTime(planLeft)+'</div></div></div><div class="timeline '+(enemy().boss?'boss-timeline':'')+(turns>5?' many':'')+'" style="--turns:'+Math.min(turns,5)+'">'+match.slots.map((slots,i)=>'<div class="turncol"><h3>TURN '+(i+1)+' <small>'+ (i+1)+'턴</small></h3>'+slots.map(slotHTML).join('')+'</div>').join('')+'</div></div></div><div class="hero-tray" style="--n:'+n+'">'+match.heroes.map(h=>{let c=heroInfo(h.id),used=C.assignedHeroes(match).includes(h.id);return '<button class="tray-hero '+(used?'placed ':'')+(selectedHero===h.id?'selectedhero':'')+'" data-drag="'+h.id+'" data-tray="'+h.id+'" style="--role:'+c.color+'" aria-label="'+c.name+', player '+h.owner+'">'+pic(h.id)+'<strong>P'+h.owner+' · '+c.name+'<span class="ko">'+c.ko+'</span></strong><small>'+c.ability+' / '+c.abilityKo+'</small><span class="tray-state">'+(used?'✓':'＋')+'</span></button>';}).join('')+'</div><div class="footer">'+button('Fill remaining','fill')+button('Clear','clear-plan')+'<span class="tail">'+(selectedHero?bi('Selected: '+heroInfo(selectedHero).name+' — choose a slot.','선택한 영웅의 칸을 골라요.'):bi('Empty slots let the monster act alone.','빈 칸에서는 몬스터가 혼자 행동해요.'))+'</span>'+button('Start round →','begin-round','primary',assigned!==n?'disabled':'')+'</div>';
}
function selectHero(id){selectedHero=selectedHero===id?null:id;renderPlan();}
function placeSelected(id,slot){const r=C.place(match,id,slot);if(!r.ok){notice(r.reason);return false;}selectedHero=null;fxSound('click');save();renderPlan();return true;}
function beginRound(fill=false){if(fill)C.autofill(match);if(!C.begin(match)){notice('Place every character before starting. / 모든 영웅을 배치하세요.');return;}save();setView('battle');}
function upcoming(){return '<div class="forecast"><div class="forecast-label">'+bi('Action plan','행동 계획')+button('i','symbols','info-btn','aria-label="Symbols / 기호"')+'</div><div class="upcoming" style="--n:'+match.slots.length+'">'+match.slots.map((slots,i)=>'<div class="ucol '+(i===match.turn?'current':i<match.turn?'past':'')+'"><b>'+ (i===match.turn?'NOW / 지금':'T'+(i+1))+'</b><div class="icons">'+slots.map(s=>{const a=C.ACTIONS[s.type];return '<span class="'+(a.warning&&i>=match.turn?'heavy-warning':'')+'" style="--action:'+a.color+'" title="'+a.intent+' / '+a.intentKo+' — '+a.desc+' / '+a.descKo+'" aria-label="'+a.intent+' / '+a.intentKo+'">'+symbol(s.type)+(a.warning?'<sup>!</sup>':'')+'</span>';}).join('')+'</div></div>').join('')+'</div></div>';}
function currentSlots(){let curr=C.current(match);return '<div class="current-slots" style="--n:'+curr.length+'">'+curr.map(s=>{let h=s.hero?heroInfo(s.hero.id):null,a=C.ACTIONS[s.type];return '<div class="current-slot '+(a.warning?'heavy-warning':'')+'" '+(h?'data-active-hero="'+h.id+'"':'')+' style="--action:'+a.color+(h?';--hero-role:'+h.color:'')+'">'+(h?'<div class="puppet-pop" aria-hidden="true">'+pic(h.id)+'</div>'+pic(h.id,'slot-avatar'):'')+'<div class="content"><div class="current-intent">'+actionSymbol(s.type)+actionTitle(a)+(a.warning?'<span class="warning-icon">!</span>':'')+'</div>'+actionDescription(a)+actionMetric(s)+'<strong class="current-hero">'+(h?bi('P'+s.hero.owner+' · '+h.name+' · '+h.ability,h.ko+' · '+h.abilityKo):bi('Unopposed','빈 칸'))+'</strong></div></div>';}).join('')+'</div>';}

function battlefield(caption){const e=enemy(),st=C.stage(match);return '<div class="battle-view '+(e.boss?'boss':'')+'" id="battlefield"><div class="battle-tag">'+bi(e.name+' · Turn '+(match.turn+1)+'/'+match.slots.length,e.ko+' · '+(match.turn+1)+'턴')+'</div>'+(e.boss?'<span class="stage-tag">DRAGON '+(st+1)+'/3 · 단계</span>':'')+pic('enemy-'+e.id,'enemy-art')+'<div id="fx" class="fx"></div><div id="battle-caption" class="battle-caption">'+caption+'</div></div>';}
function combatLog(includeCurrent=true){let rows=(match.ratings||[]).filter(r=>includeCurrent||r.round!==match.round||r.turn!==match.turn).slice(-8).reverse();return '<aside class="combat-log"><h3>'+bi('Battle log','전투 기록')+'</h3><div id="log-rows">'+rows.map(r=>logRow(r)).join('')+(!rows.length?'<p>'+bi('Your moves appear here.','행동 기록이 여기에 나와요.')+'</p>':'')+'</div></aside>';}
function logRow(r){const h=heroInfo(r.hero),o=(r.outcomes||[]).find(x=>x.amount>0),detail=o?((['damage','arrow','magic'].includes(o.kind)?'−':['shield','heal','block'].includes(o.kind)?'+':'')+num(o.amount)+' · '):'';return '<div class="log-row" style="--role:'+h.color+'">'+pic(r.hero)+'<span><strong>P'+r.owner+' · '+h.name+' '+ko(h.ko)+'</strong><small>'+detail+(r.failed?'No action / 행동 없음':r.executed===false?'Not needed / 행동 불필요':h.ability+' · '+h.abilityKo)+'</small></span><span class="stars" title="'+r.stars+'/5'+(r.trial?' · '+num(r.trial.elapsed/1000)+'s · '+r.trial.errors+' mistakes':'')+'">'+stars(r.stars)+'</span></div>';}
function renderBattle(){const ids=C.current(match).filter(s=>s.hero).map(s=>s.hero.owner);
 screen.innerHTML=hpDisplay()+upcoming()+'<div class="battle-space">'+battlefield(ids.length?bi('Players '+ids.join(', ')+' — come to the screen!', '학생 '+ids.join(', ')+'번, 화면 앞으로!'):bi('The monster acts alone.','몬스터가 혼자 행동해요.'))+combatLog()+'</div>'+currentSlots()+'<div class="footer">'+button(ids.length?'Start turn →':'Resolve turn →','start-turn','primary')+'<span class="tail">'+bi('Complete your own challenge.','각자의 미니 게임을 해요.')+'</span></div>';
}
function startTurn(){const active=C.current(match).filter(s=>s.hero);if(!active.length){resolveTurn({});return;}const key=match.round+':'+match.turn;match.pendingMinis=match.pendingMinis||{};const variants=match.pendingMinis[key]||(match.pendingMinis[key]=Object.fromEntries(active.map(s=>[s.hero.id,C.nextMini(match,s.hero.id,enemy().boss)])));miniStates=active.map(s=>({hero:s.hero,slot:s,mini:M.create(s.hero.id,variants[s.hero.id],C.personalDifficulty(match,s.hero),enemy().boss)}));phaseTick=0;save();setView('mini');}
const miniCard=(o,i)=>{const h=heroInfo(o.hero.id),s=o.mini;return '<section class="panel mini mini-'+h.id+'" style="--role:'+h.color+'"><div class="mini-head">'+pic(h.id)+'<div><strong>'+bi('P'+o.hero.owner+' · '+h.name,h.ko)+'</strong><small>'+bi(h.ability,h.abilityKo)+'</small></div><span class="mini-time" id="mini-time-'+i+'">'+(s.ready?'Ready / 준비':formatTime(s.limit-s.elapsed))+'</span></div><h2>'+bi(s.v[0],s.v[1])+'</h2><div class="mini-instruction">'+bi(s.v[3],s.v[4])+'</div><div class="mini-board"><canvas id="mini-'+i+'" data-mini="'+i+'" width="960" height="560" aria-label="'+s.v[0]+'"></canvas></div><div class="mini-progress"><strong id="mini-hit-'+i+'">'+s.hits+' / '+s.goal+'</strong><div class="hp-track"><div class="hp-fill" id="mini-fill-'+i+'" style="width:0%"></div></div></div><div class="mini-result" id="mini-result-'+i+'"></div></section>';};
function mountBoards(boards){boards.forEach((o,i)=>{const el=$('#mini-'+i);o.canvas=el;o.ctx=el.getContext('2d');o.ctx.setTransform(2,0,0,2,0,0);M.draw(o.ctx,o.mini,'paper');});}
function renderMinis(){
 screen.innerHTML=hpDisplay()+'<div class="heading mini-heading"><div><h2>'+bi((enemy().boss?'Dragon trial':'Turn '+(match.turn+1))+' · Your challenge',enemy().boss?'드래곤 도전':'각자의 미니 게임')+'</h2><p>'+bi('Touch only your own board.','자신의 게임 화면만 터치해요.')+'</p></div></div><div class="minigames '+(enemy().boss?'dragon-minis':'')+'" style="--n:'+miniStates.length+'">'+miniStates.map(miniCard).join('')+'</div><div class="footer">'+button('Pause','pause','small')+'<span class="tail">'+bi('Every effort helps the party.','모든 도전이 파티에 도움이 돼요.')+'</span></div>';
 mountBoards(miniStates);}
const miniPointers=new Map();
function canvasInput(e,type){
 let canvas=type==='down'?e.target.closest('canvas[data-mini]'):miniPointers.get(e.pointerId);
 if(!canvas||!['mini','dm-trial'].includes(view)||modalOpen)return false;
 const o=(view==='dm-trial'?dmBoards:miniStates)[+canvas.dataset.mini];if(!o||o.mini.done){miniPointers.delete(e.pointerId);return false;}
 if(type==='down'){if(o.mini.pointer!==null||o.mini.ready>0)return false;miniPointers.set(e.pointerId,canvas);try{canvas.setPointerCapture(e.pointerId);}catch{}}
 e.preventDefault();const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/480,r.height/280),x=(e.clientX-r.left-(r.width-480*scale)/2)/scale,y=(e.clientY-r.top-(r.height-280*scale)/2)/scale;
 const before=o.mini.hits,errors=o.mini.errors;M.input(o.mini,type,x,y,e.pointerId);
 if(o.mini.hits>before&&(o.mini.mode!=='pump'||o.mini.hits%4===0||o.mini.done))fxSound('success');else if(o.mini.errors>errors)fxSound('block');
 if(type==='up'||type==='cancel'||o.mini.done){miniPointers.delete(e.pointerId);try{canvas.releasePointerCapture(e.pointerId);}catch{}}
 return true;
}
function releaseMiniPointers(){for(const [id,canvas] of miniPointers){const o=(view==='dm-trial'?dmBoards:miniStates)[+canvas.dataset.mini];if(o)M.input(o.mini,'cancel',0,0,id);try{canvas.releasePointerCapture(id);}catch{}}miniPointers.clear();}

function resolveTurn(scores){if(match.phase!=='ready')return;releaseMiniPointers();match.last=C.resolve(match,scores);save();miniStates=[];view='result';game.dataset.view='result';renderResult(true);}
function eventText(e){const n=num(e.amount),a=e.hero?heroInfo(e.hero):null,p=a?'Player '+e.owner+' · '+a.name:'';
 switch(e.kind){case 'hero':return e.failed?p+' — No action':p+' — '+e.quality+'! '+e.ability;case 'block':return p+' blocks '+n;case 'damage':case 'magic':case 'arrow':return p+' deals '+n+' damage';case 'enemy-hit':return n?enemy().name+' deals '+n+' damage':'Attack stopped!';case 'shield-hit':return 'Shield absorbs '+n;case 'shield':return p+' adds '+n+' shield';case 'heal':return p+' restores '+n+' HP';case 'enemy-heal':return enemy().name+' heals '+n;case 'interrupt':return p+' interrupts '+n+'%';case 'weaken':return 'Enemy weakened';case 'inspire':return (enemy().boss?'Next attacker inspired! +':'Party inspired! +')+n+'% damage';case 'poisoned':return 'Party is poisoned';case 'enemy-poison':return 'Poison brew — '+n+' per turn';case 'poison-tick':return 'Enemy poison: '+n+' damage';case 'poison-tick-party':return 'Party poison: '+n+' HP';case 'cure':return 'Poison cleared or shortened';case 'charge':return n?'Enemy prepares a stronger attack':'Charge stopped!';case 'enrage':return 'Enemy enraged';case 'window':return C.ACTIONS[e.action]?.desc||'Safe opening';case 'last-stand':return 'The party holds on for each hero’s trial!';case 'phase':return 'Dragon phase '+n+'!';default:return 'Move resolved';}}
function eventTextKo(e){const n=num(e.amount),h=e.hero?heroInfo(e.hero):null,p=h?'학생 '+e.owner+' · '+h.ko:'';
 switch(e.kind){
 case 'hero':return p+' — '+(e.failed?'행동 없음':h.abilityKo+' · '+({'Excellent':'훌륭해요','Good':'좋아요','Keep going':'힘내요'}[e.quality]||'도전 완료'));
 case 'block':return p+' · 피해 '+n+' 방어';
 case 'damage':case 'magic':case 'arrow':return p+' · 몬스터에게 피해 '+n;
 case 'enemy-hit':return n?enemy().ko+' · 파티에게 피해 '+n:'공격을 막았어요!';
 case 'shield-hit':return '보호막이 피해 '+n+'을 흡수했어요.';
 case 'shield':return p+' · 보호막 +'+n;
 case 'heal':return p+' · 파티 체력 +'+n;
 case 'enemy-heal':return enemy().ko+' · 체력 +'+n;
 case 'interrupt':return p+' · 행동 '+n+'% 방해';
 case 'weaken':return '몬스터의 공격이 약해졌어요.';
 case 'inspire':return (enemy().boss?'다음 공격':'파티의 이번 턴 공격')+' 피해 +'+n+'%';
 case 'poisoned':return '파티가 중독됐어요.';
 case 'enemy-poison':return '독 물약 · 턴마다 피해 '+n;
 case 'poison-tick':return '몬스터가 독 피해 '+n+'을 입었어요.';
 case 'poison-tick-party':return '파티가 독 피해 '+n+'을 입었어요.';
 case 'cure':return '독이 사라지거나 줄었어요.';
 case 'charge':return n?'몬스터가 강한 공격을 준비해요.':'힘 모으기를 막았어요!';
 case 'enrage':return '몬스터가 화를 냈어요.';
 case 'window':return C.ACTIONS[e.action]?.descKo||'공격할 기회예요.';
 case 'last-stand':return '모든 영웅의 도전을 위해 버텨요!';
 case 'phase':return '드래곤 '+n+'단계!';
 default:return '행동 완료';
 }}
function effectWord(e){switch(e.kind){case 'damage':case 'arrow':case 'magic':case 'enemy-hit':case 'poison-tick':case 'poison-tick-party':return e.amount?'-'+num(e.amount):'BLOCKED';case 'heal':case 'enemy-heal':return '+'+num(e.amount);case 'block':return 'BLOCK';case 'shield':return 'SHIELD';case 'interrupt':return 'STOP';case 'inspire':return 'BOOST';case 'weaken':return 'WEAKEN';case 'hero':return e.quality.toUpperCase();case 'enemy-poison':case 'poisoned':return 'POISON';case 'cure':return 'CURE';case 'phase':return 'PHASE '+e.amount;case 'last-stand':return 'HOLD ON!';default:return '';}}
function renderResult(play=false){
 const r=match.last,b=play?r.before:{party:match.partyHP,enemy:match.enemyHP,shield:match.shield};animating=play;game.dataset.health=healthStage(b.party);
 screen.innerHTML=hpDisplay(b.party,b.enemy,b.shield)+upcoming()+'<div class="battle-space">'+battlefield(play?bi('Resolving the turn…','턴 진행 중…'):bi('Turn complete','턴 완료'))+combatLog(!play)+'</div>'+currentSlots(!play)+'<div class="footer">'+(play?button('Skip effects','skip-effects','small'):'')+'<span class="tail result-line" id="result-line">'+(!play?bi('Turn complete','턴 완료'):'')+'</span>'+button(r.final==='win'?'Victory →':r.final==='loss'?'Results →':r.final==='round-end'?'Plan next round →':'Next turn →','advance','primary',play?'disabled':'')+'</div>';
 if(play)animateEvents(r);
}
const effectKo={hero:'도전 결과',block:'방어',damage:'공격',magic:'마법 공격',arrow:'화살 공격','enemy-hit':'몬스터 공격','shield-hit':'보호막 흡수',shield:'보호막',heal:'회복','enemy-heal':'몬스터 회복',interrupt:'방해',weaken:'약화',inspire:'강화',poisoned:'중독','enemy-poison':'독 물약','poison-tick':'독 피해','poison-tick-party':'독 피해',cure:'독 치료',charge:'충전',enrage:'분노',window:'기회','last-stand':'힘내요!',phase:'단계 변경'};
const propShapes={
 knight:'<path fill="#7da8c5" d="M32 25 92 8 152 25 146 84 92 132 38 84Z"/><path fill="#eac984" d="M88 26h8v70h-8zm-34 31h76v8H54z"/>',
 barbarian:'<path fill="#9b653c" d="M79 25 91 20 123 133 109 137Z"/><path fill="#b9beb9" d="M26 23 47 5 93 14 100 51 73 66 26 56 15 43Z"/><path fill="#efdfb9" d="M21 37 32 23 43 48 33 58Z"/>',
 archer:'<path fill="none" stroke="#bb8a51" stroke-width="12" d="M39 8Q145 70 39 134"/><path stroke="#fff0c8" stroke-width="3" d="M40 8 8 71 40 134"/><path fill="#bc935d" d="M26 66h113v8H26z"/><path fill="#d5e2dc" d="m139 57 32 13-32 13z"/>',
 wizard:'<path fill="#806148" d="M77 35 90 35 113 139 98 142Z"/><path fill="#b19bdc" d="m83 4 34 34-27 37-40-36z"/><path fill="#f0d6ff" d="m83 10 12 29-15 22-16-24z"/>',
 rogue:'<path fill="#536d77" d="M23 109 44 129 74 96 57 81Z"/><path fill="#d3d6c5" d="M50 81 105 14 152 7 137 47 79 100Z"/><path fill="#a8bfbd" d="M63 82 132 24 89 87Z"/>',
 cleric:'<path fill="#c29c57" d="M83 12h13v127H83z"/><path fill="#eecb67" d="m90 0 12 21 22 1-15 17 9 22-28-12-28 12 9-22-15-17 22-1z"/><path fill="#fff5d9" d="M82 21h16v34H82zm-9 9h34v16H73z"/>',
 paladin:'<path fill="#d4a044" d="M21 22 91 2 160 22 151 88 91 138 30 88Z"/><path fill="#f4df9e" d="M91 15 146 32 138 80 91 123 44 80 36 32Z"/><path fill="#598ca8" d="M79 36h24v63H79zm-20 20h64v22H59z"/>',
 druid:'<path fill="none" stroke="#637d42" stroke-width="12" d="M40 138Q125 83 70 12"/><path fill="#89a95d" d="M84 70 121 19 151 44 125 71ZM72 95 13 62 24 25 63 53ZM88 48 62 5 105 4 124 36Z"/>',
 bard:'<path fill="#bb8251" d="M21 85Q9 50 39 44L85 53 127 8 138 20 98 70Q118 109 83 131 35 154 21 85Z"/><path fill="#f2d3a0" d="M36 63 80 69 88 105 51 116 27 95Z"/><circle fill="#664631" cx="60" cy="85" r="11"/><path stroke="#fff1c7" stroke-width="3" d="M52 98 128 17M57 104 133 22"/>',
 alchemist:'<path fill="#dfcfad" d="M65 11h52v18h-10v32L146 113Q147 138 119 139H49Q22 137 27 111L68 61V29H65Z"/><path fill="#86b573" d="m49 99 16-28 41 2 27 38q4 16-12 17H48q-14 0-10-13Z"/><path fill="#c7e1a3" d="m58 109 6-21 20 8-9 19z"/>'};
function propIcon(id){return '<svg viewBox="0 0 180 145" aria-hidden="true" fill="none" stroke="#533b28" stroke-width="3" stroke-linejoin="round">'+(propShapes[id]||propShapes.wizard)+'</svg>';}

async function animateEvents(r){let token=++animationToken;const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 for(const e of r.events){while(modalOpen&&token===animationToken)await delay(80);if(token!==animationToken||view!=='result')return;
  const fx=$('#fx'),word=e.kind==='hero'?'':effectWord(e),field=$('#battlefield'),actualHit=['enemy-hit','poison-tick-party'].includes(e.kind)&&e.amount>0,offense=['damage','magic','arrow','enemy-poison','poison-tick'].includes(e.kind),playerEffect=!!e.hero&&(e.kind==='hero'?!e.failed:['block','damage','magic','arrow','shield','heal','interrupt','weaken','inspire','enemy-poison','cure'].includes(e.kind));
  if(e.kind==='hero'){const rating=match.ratings.find(x=>x.round===match.round&&x.turn===match.turn&&x.hero===e.hero);if(rating){let log=$('#log-rows');if(!log.querySelector('.log-row'))log.innerHTML='';log.insertAdjacentHTML('afterbegin',logRow(rating));while(log.children.length>8)log.lastElementChild.remove();}}
  game.querySelectorAll('.current-slot[data-active-hero]').forEach(el=>{let active=playerEffect&&el.dataset.activeHero===e.hero;el.classList.toggle('puppet-raised',!!active);el.classList.toggle('puppet-strike',!!active&&offense);});
  $('#battle-caption').innerHTML=bi(eventText(e),eventTextKo(e));$('#result-line').innerHTML=bi(effectWord(e)||'Move resolved',effectKo[e.kind]||'행동');
  fx.className='fx '+e.kind;fx.innerHTML=word?'<span class="fx-burst"></span>'+((playerEffect&&e.kind!=='hero')?'<span class="fx-prop" style="--spell:'+heroInfo(e.hero).color+'">' +propIcon(e.hero)+'</span>':'')+'<span class="fx-word">'+esc(word)+'</span>':'';
  field.classList.remove('monster-lunge','monster-hit');game.classList.remove('party-hit');void field.offsetWidth;
  if(actualHit)field.classList.add('monster-lunge');if(offense)field.classList.add('monster-hit');
  await delay(word&&e.kind!=='hero'?330:100);if(token!==animationToken||view!=='result')return;
  updateHP(e.party,e.enemy,e.shield);if(actualHit){game.classList.add('party-hit');fxSound('hit');}else if(word&&e.kind!=='hero')fxSound(['block','shield','shield-hit'].includes(e.kind)?'block':e.kind==='heal'?'success':'hit');
  await delay(e.kind==='hero'?620:e.kind==='window'?330:word?1040:350);
 }
 if(token!==animationToken)return;game.classList.remove('party-hit');finishEffects();
}
function finishEffects(){game.classList.remove('party-hit');animationToken++;animating=false;renderResult(false);}
function advance(){if(animating)return;let phase=C.advance(match);if(!phase)return;if(phase==='plan'){planLeft=cfg.planSeconds*1000;save();setView('plan');}else{save();setView(phase==='ready'?'battle':'end');}}
function renderEnd(){if(campaignValid){renderCampaignEnd();return;}const win=match.phase==='win',next=win&&seriesIndex<series.length-1,report=C.summary(match),reward=match.reward,icons={key:'⚿',note:'▤',door:'▣',crown:'♛'};screen.innerHTML='<div class="end-screen"><div class="end-card panel"><div class="end-main"><h1>'+bi(win?enemy().boss?'Princess rescued!':'Victory!':'The party needs a rest',win?enemy().boss?'공주 구출 성공!':'승리!':'파티가 쉬어야 해요.')+'</h1><div class="party-stars stars">'+stars(report.stars)+'</div><p>'+bi('Party rating · '+num(match.partyHP)+'/100 HP · '+match.totalTurns+' turns','파티 평가 · 체력 · '+match.totalTurns+'턴')+'</p>'+'<p class="rating-note">'+bi('Five stars: win within '+report.fastRounds+' rounds at 100 HP.','별 5개: '+report.fastRounds+'라운드 이내 승리, 체력 100.')+'</p>'+(reward?'<div class="reward"><span>'+icons[reward.icon]+'</span><div><strong>'+bi(reward.name,reward.ko)+'</strong><p>'+bi(reward.desc,reward.descKo)+'</p>'+ (next?bi('Next fight unlocked · +20 HP','다음 전투 열림 · 체력 +20'):'')+'</div></div>':'')+'<div class="mvp">'+bi('MVP · '+(report.mvp.length?report.mvp.map(n=>'P'+n).join(' & '):'—'),'최우수 플레이어')+'</div></div><div class="report"><h2>'+bi('Party performance','파티의 활약')+'</h2><div class="report-grid">'+report.players.map(p=>'<div class="report-player">'+p.heroes.map(h=>pic(h)).join('')+'<strong>P'+p.owner+'</strong><span class="report-count">'+p.count+'</span><small>'+p.count+' '+(p.count===1?'move':'moves')+' · 행동</small></div>').join('')+'</div></div><div class="footer">'+button('Setup','exit-setup')+button('Change party','change-party')+'<span class="tail"></span>'+(next?button('Next encounter →','next-encounter','primary'):button('Play again','retry','primary'))+'</div></div></div>';}
function startCampaignBattle(){match=L.match(campaign,C);cfg=match.config;selection=match.heroes.map(h=>h.id);series=[match.enemyId];seriesIndex=0;planLeft=cfg.planSeconds*1000;setView('plan');}
function restartCampaignBattle(){animationToken++;releaseMiniPointers();miniStates=[];animating=false;closeModal();startCampaignBattle();}
function persistCampaign(){const saved=L.load(localStorage);if(saved?.run?.id!==campaignRun.id||saved.run.pending?.token!==campaignToken||saved.run.pending.result)return false;return L.store(localStorage,campaign);}
function tellParent(type){audio.pause();if(window.parent!==window){window.parent.postMessage({type,token:campaignToken},location.origin);}else location.href=type==='campaign-exit'?'exploration.html?v='+L.VERSION:'exploration.html?v='+L.VERSION+'&resume=1';}
function returnCampaign(status){const res=L.battleResult(match,C,status);const saved=L.load(localStorage);if(!(saved?.run?.id===campaignRun.id&&saved.run.pending?.token===campaignToken&&saved.run.pending.result)&&!L.submit(localStorage,campaignRun.id,campaignToken,res)){notice('Cannot save result. Try again. / 저장 실패. 다시 시도해요.');return;}animationToken++;releaseMiniPointers();tellParent('campaign-return');}
function saveCampaignExit(){if(!persistCampaign()){notice('Cannot save. / 저장 실패');return;}animationToken++;releaseMiniPointers();tellParent('campaign-exit');}
function renderCampaignEnd(){const win=match.phase==='win',r=C.summary(match);const saved=L.load(localStorage);if(!saved?.run?.pending?.result)L.submit(localStorage,campaignRun.id,campaignToken,L.battleResult(match,C,win?'win':'loss'));screen.innerHTML='<div class="end-screen"><div class="end-card panel"><div class="end-main"><h1>'+bi(win?'Victory!':'The party needs a rest',win?'승리!':'파티가 쉬어야 해요.')+'</h1><div class="party-stars stars">'+stars(r.stars)+'</div><p>'+bi(num(match.partyHP)+'/100 HP · '+match.totalTurns+' turns','파티 체력 · '+match.totalTurns+'턴')+'</p><div class="mvp">'+bi('MVP · '+(r.mvp.map(n=>'P'+n).join(' & ')||'—'),'최우수 플레이어')+'</div></div><div class="report"><h2>'+bi('Party performance','파티의 활약')+'</h2><div class="report-grid">'+r.players.map(p=>'<div class="report-player">'+p.heroes.map(h=>pic(h)).join('')+'<strong>P'+p.owner+'</strong><span class="stars">'+stars(p.stars)+'</span><small>'+p.count+' moves / 행동</small></div>').join('')+'</div></div><div class="footer"><span class="tail"></span>'+button(bi(win?'Return to dungeon →':'Recovery options →',win?'던전으로 복귀':'회복 옵션'),'campaign-return','primary')+'</div></div></div>';}
function campaignTeacher(){if(view==='end'){returnCampaign(match.phase==='win'?'win':'loss');return;}const r=campaignRun;openModal(bi('Teacher controls','선생님 설정'),'<p>'+bi('Timers are paused.','타이머가 멈췄어요.')+'</p><div class="row">'+button(bi('HP −10','체력 −10'),'campaign-hp','','data-delta="-10"')+'<strong>'+num(match.partyHP)+'/100 HP</strong>'+button(bi('HP +10','체력 +10'),'campaign-hp','','data-delta="10"')+'</div><div class="row">'+['easy','medium','hard'].map(v=>button(bi(v,({easy:'쉬움',medium:'보통',hard:'어려움'})[v]),'campaign-difficulty',r.difficulty===v?'primary':'','data-value="'+v+'"')).join('')+'</div>'+(['plan','mini'].includes(view)?'<div class="row">'+button(bi('+15 seconds','15초 추가'),'campaign-extend')+'</div>':'')+'<p>'+bi('Choose next leader','다음 리더 선택')+'</p><div class="row leader-options">'+campaign.heroes.map(h=>button(pic(h.id)+'P'+h.owner,'campaign-leader',h.id===(campaignRun.nextLeader||campaign.navigatorHero)?'primary':'','data-id="'+h.id+'"')).join('')+'</div><div class="row">'+button(bi('Restart encounter','전투 다시 시작'),'campaign-restart')+button(bi('Skip encounter','전투 건너뛰기'),'campaign-skip')+button(bi('Save & exit','저장 후 종료'),'campaign-exit')+'</div>',button('Resume','close-modal','primary'));}
function nextEncounter(){const prior=match;seriesIndex++;match=C.start(cfg,selection,series[seriesIndex],Math.random,prior);planLeft=cfg.planSeconds*1000;save();setView('plan');}
function openModal(title,content,actions){releaseMiniPointers();modalOpen=true;modalRoot.innerHTML='<div class="modal" role="presentation"><section class="dialog panel" role="dialog" aria-modal="true" aria-label="'+esc(title.replace(/<[^>]*>/g," ")) +'"><h2>'+title+'</h2>'+content+'<div class="row modal-actions">'+actions+'</div></section></div>';}
function closeModal(){modalOpen=false;modalRoot.innerHTML='';}
function legend(){
 const keys=match?[...new Set(C.allSlots(match).map(s=>s.type))]:Object.keys(C.ACTIONS);
 openModal(bi('Action symbols','행동 기호'),'<p>'+bi('Colours and symbols tell you what to do.','색과 기호는 내가 할 행동을 알려 줘요.')+'</p><div class="legend action-legend">'+keys.map(k=>{const a=C.ACTIONS[k],tips=match&&cfg.guidance?suggested({type:k}):[];return '<div class="legend-item '+(a.warning?'heavy-warning':'')+'" style="--action:'+a.color+'"><span class="big-symbol">'+symbol(k)+(a.warning?'<sup>!</sup>':'')+'</span><div>'+actionTitle(a)+actionDescription(a)+'<p>'+bi(a.advice,a.adviceKo)+'</p>'+(tips.length?'<small>'+bi(tips.map(h=>heroInfo(h.id).name).join(' / '),tips.map(h=>heroInfo(h.id).ko).join(' / '))+'</small>':'')+'</div></div>';}).join('')+'</div>',button('Close','close-modal','primary'));
}
function classInfo(){openModal(bi('Class abilities','직업 능력'),'<div class="legend">'+C.CLASSES.map(h=>'<div class="legend-item" style="--action:'+h.color+'">'+pic(h.id)+'<div><strong>'+bi(h.name+' · '+h.ability,h.ko+' · '+h.abilityKo)+'</strong><p>'+bi(h.desc,h.descKo)+'</p></div></div>').join('')+'</div>',button('Close','close-modal','primary'));}
const tut=[
 ['Choose your heroes','영웅 선택','Pick a different class for each hero. Each class has one move.','서로 다른 직업을 골라요. 직업마다 능력이 하나 있어요.'],
 ['Read the monster’s plan','몬스터 계획 읽기','Match the colours: red attack, blue defend, orange interrupt, purple magic or precision, green support. A pulsing border means a big hit. Tap i for help.','색을 맞춰 영웅을 배치해요. 빨강은 공격, 파랑은 방어, 주황은 방해, 보라는 마법 또는 정밀 공격, 초록은 지원이에요. 테두리가 빛나면 강한 공격이에요. i를 누르면 설명이 나와요.'],
 ['Play together','함께 도전하기','Up to three players use their own boards. Complete your own unique class challenge. Finish quickly without mistakes for five stars.','최대 세 명이 각자의 게임을 해요. 빠르고 실수 없이 완료하면 별 5개를 받을 수 있어요.'],
 ['See what happens','행동 결과 보기','Each move happens in order. Watch your party HP and the battle log. Empty slots let the monster act alone.','차례대로 행동해요. 파티 체력과 전투 기록을 봐요. 빈 칸은 몬스터가 혼자 행동해요.'],
 ['Face the dragon','드래곤과 싸워요','One hero at a time takes a special dragon challenge. Work together to rescue the princess.','한 번에 한 영웅이 특별한 드래곤 미니 게임에 도전해요. 함께 공주를 구해요.']
];
function tutorial(){const t=tut[tutorialPage];let visual='';if(tutorialPage===0)visual='<div class="tutorial-heroes">'+['knight','wizard','rogue'].map(id=>'<div style="--role:'+heroInfo(id).color+'">'+pic(id)+'<strong>'+bi(heroInfo(id).name,heroInfo(id).ko)+'</strong><small>'+bi(heroInfo(id).ability,heroInfo(id).abilityKo)+'</small></div>').join('')+'</div>';if(tutorialPage===1)visual='<div class="tutorial-plan">'+[['attack','knight'],['weak','barbarian'],['heal','rogue']].map(([a,id],i)=>'<div class="tutorial-slot" style="--action:'+C.ACTIONS[a].color+'"><b>TURN '+(i+1)+'</b><strong>'+symbol(a)+' '+bi(C.ACTIONS[a].intent,C.ACTIONS[a].intentKo)+'</strong>'+actionDescription(C.ACTIONS[a])+pic(id)+'<small>'+bi(heroInfo(id).name,heroInfo(id).ko)+'</small></div>').join('')+'</div>';if(tutorialPage===2)visual='<div class="tutorial-minis">'+['knight','wizard','archer'].map((id,i)=>'<div><strong>P'+(i+1)+' · '+heroInfo(id).name+'</strong><canvas width="960" height="560" id="sample-'+i+'"></canvas></div>').join('')+'</div>';if(tutorialPage===3)visual='<div class="tutorial-impact">'+pic('enemy-zombie')+'<span class="demo-impact">−18</span><div class="demo-log"><h3>Battle log / 전투 기록</h3>'+logRow({hero:'barbarian',owner:2,stars:5})+logRow({hero:'knight',owner:1,stars:3})+'</div></div>';if(tutorialPage===4)visual='<div class="tutorial-impact">'+pic('enemy-dragon')+'<div class="demo-log"><h3>Dragon trial / 드래곤 도전</h3>'+[1,2,3,4,5].map(n=>'<span class="demo-turn">T'+n+' · P'+n+'</span>').join('')+'</div></div>';openModal(bi(t[0]+' · '+(tutorialPage+1)+'/5',t[1]),'<div class="tutorial-image">'+visual+'</div><div class="tutorial-content"><p>'+bi(t[2],t[3])+'</p></div>',button('‹ Back','tutorial-prev','',tutorialPage===0?'disabled':'')+button('Close','close-modal')+button(tutorialPage===tut.length-1?'Done':'Next →','tutorial-next','primary'));if(tutorialPage===2){['knight','wizard','archer'].forEach((id,i)=>{let mini=M.create(id,0,'easy');mini.ready=0;M.tick(mini,850);let ctx=$('#sample-'+i).getContext('2d');ctx.setTransform(2,0,0,2,0,0);M.draw(ctx,mini,'paper');});}}
function teacher(){if(campaignToken&&!campaignValid)return;if(campaignValid&&!view.startsWith('dm')){campaignTeacher();return;}if(view.startsWith('dm')){openModal(bi('DM Lab','테스트 메뉴'),'<p>Practice sessions do not affect the battle.</p>',button('Return to battle','dm-exit')+button('Resume','close-modal','primary'));return;}openModal(bi('Teacher controls','선생님 설정'),'<p>'+bi('Timers pause while this menu is open.','이 메뉴에서는 타이머가 멈춰요.')+'</p><div class="setting">'+button(cfg.korean?'Hide Korean hints':'Show Korean hints','toggle-ko')+'</div><div class="row">'+button('DM Lab','dm-open')+'</div>'+(view==='plan'?'<div class="row">'+button('Add 15 seconds','add-time')+button('Fill remaining slots','teacher-fill')+'</div>':'')+(view==='mini'?'<div class="row">'+button('Restart this turn’s activities','restart-mini')+button('Finish with current scores','finish-mini')+'</div>':'')+(match?'<div class="row">'+button('Restart encounter','confirm-retry')+button('Return to setup','confirm-exit')+'</div>':'')+'<small>'+bi('Practice progress is saved on this device.','연습 기록은 이 기기에 저장돼요.')+'</small>',button('Resume','close-modal','primary'));}
/* Teacher's private test space. All previews and trials are independent of match,
   cfg, planLeft and miniStates. The live combat clock stays paused in DM views. */
let dmReturn=null,dmBoards=[],dmPreview=null,dmPreviewAt=0,dm={
 tab:'minis',hero:'knight',variant:0,boss:false,difficulty:'medium',
 monster:'zombie',monsterDifficulty:'medium',players:4,party:4,
 ids:['knight','barbarian','archer','cleric'],phase:0,preview:null,seed:0,live:false,sim:null
};
const dmDifficulty=[['easy','Easy / 쉬움'],['medium','Medium / 보통'],['hard','Hard / 어려움']];
function dmSelect(key,label,items,current){return '<label class="dm-field"><span>'+label+'</span><select data-dm="'+key+'">'+items.map(([v,t])=>'<option value="'+esc(v)+'"'+(String(v)===String(current)?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';}
function dmBtn(txt,action,extra='',cls=''){return '<button type="button" data-action="'+action+'" class="'+cls+'" '+extra+'>'+txt+'</button>';}
function dmSeed(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function dmValid(){return dm.ids.length===dm.party&&dm.ids.some(C.isDamage);}
function dmFitIds(){const ids=[...new Set([...dm.ids,'barbarian','knight','archer','cleric',...C.CLASSES.map(h=>h.id)])].slice(0,dm.party);if(!ids.some(C.isDamage))ids[ids.length-1]='barbarian';dm.ids=ids;}
function dmConfig(){return {players:dm.players,party:dm.party,difficulty:dm.monsterDifficulty,encounter:dm.monster,adaptive:false};}
function dmResetPreview(){dm.preview=null;dm.live=false;dm.sim=null;}
function generateDM(reset=true){
 dm.sim=null; if(!dmValid()){dmResetPreview();return;}
 const mcfg=dmConfig();
 if(reset||!dm.preview){dm.seed=(Math.random()*4294967296)>>>0;dm.preview=C.start(mcfg,dm.ids,dm.monster,dmSeed(dm.seed));dm.live=false;
  if(dm.monster==='dragon'&&dm.phase){dm.preview.enemyHP=Math.max(1,Math.floor(dm.preview.enemyMax*(dm.phase===1?.5:.2)));dm.preview.round=0;C.newRound(dm.preview,dmSeed(dm.seed));}
 }else{if(dm.live){dm.seed=(Math.random()*4294967296)>>>0;dm.live=false;}if(dm.preview.partyHP<=0)dm.preview.partyHP=100;if(dm.preview.enemyHP<=0)dm.preview.enemyHP=dm.preview.enemyMax;C.newRound(dm.preview,dmSeed((dm.seed+Math.imul(dm.preview.round,2654435761))>>>0));}
}
function simulateDM(){
 if(!dmValid())return;
 const seed=dm.seed||71623;
 dm.sim=[1,.65].map(score=>{
  const r=dmSeed(seed),m=C.start(dmConfig(),dm.ids,dm.monster,r);
  let steps=0;while(!['win','loss'].includes(m.phase)&&steps++<240){
   if(m.phase==='plan'){if(!C.autofill(m)||!C.begin(m))break;}
   if(m.phase==='ready'){C.resolve(m,Object.fromEntries(C.current(m).filter(s=>s.hero).map(s=>[s.hero.id,score])));}
   if(m.phase==='result')C.advance(m,r);
  }
  return {score,phase:m.phase,round:m.round,turns:m.totalTurns,hp:m.partyHP};
 });
 renderDM();
}
function useCurrentBattle(){
 if(!match)return;dm.sim=null;
 dm.monster=match.enemyId;dm.monsterDifficulty=match.config.difficulty;dm.players=match.config.players;dm.party=match.heroes.length;dm.ids=match.heroes.map(h=>h.id);dm.phase=C.stage(match);dm.preview=JSON.parse(JSON.stringify(match));dm.live=true;dm.tab='monsters';
}
function openDM(){
 if(view.startsWith('dm'))return;
 releaseMiniPointers();closeModal();if(view==='result'&&animating)finishEffects();
 if(drag){drag.ghost?.remove();try{game.releasePointerCapture(drag.pointer);}catch{}drag=null;}
 dmReturn={view,selectedHero};
 if(match)useCurrentBattle();else{dm.players=cfg.players;dm.party=cfg.party;if(selection.filter(Boolean).length===cfg.party)dm.ids=selection.slice();else dmFitIds();dm.monsterDifficulty=cfg.difficulty;dm.monster=cfg.encounter==='gauntlet'?'zombie':cfg.encounter;dmResetPreview();}
 // Always open on the mini-game launcher; the monster tab remembers the copied profile.
 dm.tab='minis';view='dm';render();
}
function exitDM(){
 if(!view.startsWith('dm'))return;
 releaseMiniPointers();closeModal();dmBoards=[];dmPreview=null;view=dmReturn?.view||'setup';selectedHero=dmReturn?.selectedHero||null;dmReturn=null;render();
}
function dmChange(k,v){
 if(k==='hero'){dm.hero=v;dm.variant=0;}else if(k==='variant'){dm.variant=+v;}else if(k==='boss'){dm.boss=v==='true';}else if(k==='difficulty'){dm.difficulty=v;}
 else if(k==='players'){dm.players=+v;dm.party=C.partyBounds(dm.players).def;dmFitIds();dmResetPreview();}
 else if(k==='party'){dm.party=+v;dmFitIds();dmResetPreview();}
 else if(k==='monster'){dm.monster=v;dm.phase=0;dmResetPreview();}
 else if(k==='monsterDifficulty'){dm.monsterDifficulty=v;dmResetPreview();}
 else if(k==='phase'){dm.phase=+v;dmResetPreview();}
 else return;
 renderDM();
}
function toggleDMClass(id){let i=dm.ids.indexOf(id);if(i>=0){dm.ids.splice(i,1);}else if(dm.ids.length<dm.party){dm.ids.push(id);}else{notice('Remove a selected class first. / 먼저 선택한 직업을 해제하세요.');return;}dmResetPreview();renderDM();}
function dmNav(){return '<div class="dm-nav"><div><h1>'+bi('DM Lab','던전 테스트')+'</h1><p>'+bi('Practice only · Your battle stays paused.','연습 전용 · 현재 전투는 일시 정지돼요.')+'</p></div><div class="dm-tabs">'+dmBtn(bi('Mini-games','미니 게임'),'dm-tab','data-tab="minis"',dm.tab==='minis'?'selected':'')+dmBtn(bi('Monster lab','몬스터 테스트'),'dm-tab','data-tab="monsters"',dm.tab==='monsters'?'selected':'')+dmBtn(bi('Return to '+(dmReturn?.view==='setup'?'setup':'game'),'게임으로'),'dm-exit','','primary')+'</div></div>';}
function renderDM(){
 const buttonEl=$('#dm-lab');if(buttonEl)buttonEl.textContent='Return / 복귀';
 if(dm.tab==='minis'){
  const variants=(dm.boss?M.Vboss:M.V)[dm.hero],h=C.byClass[dm.hero],v=variants[dm.variant];
  const preview=M.create(dm.hero,dm.variant,dm.difficulty,dm.boss,dmSeed(42));preview.ready=0;
  screen.innerHTML=dmNav()+'<div class="dm-mini-layout"><section class="panel dm-class-list"><h2>'+bi('Choose a class','직업 선택')+'</h2><div class="dm-class-grid">'+C.CLASSES.map(c=>dmBtn(pic(c.id)+'<strong>'+bi(c.name,c.ko)+'</strong><small>'+bi(c.ability,c.abilityKo)+'</small>','dm-hero','data-id="'+c.id+'" style="--role:'+c.color+'"',c.id===dm.hero?'active':'')).join('')+'</div></section><section class="panel dm-challenge"><div class="dm-challenge-options">'+dmSelect('boss',bi('Challenge type','도전 종류'),[['false','Normal / 일반'],['true','Dragon / 드래곤']],dm.boss)+dmSelect('difficulty',bi('Difficulty','난이도'),dmDifficulty,dm.difficulty)+'</div><div class="dm-variants">'+variants.map((a,i)=>dmBtn('<b>'+bi(a[0],a[1])+'</b>','dm-tab-variant','data-variant="'+i+'"',i===dm.variant?'selected':'')).join('')+'</div><div class="dm-preview-board"><canvas id="dm-preview" width="960" height="560"></canvas></div><div class="dm-challenge-explain"><strong>'+bi(h.name+' · '+v[0],h.ko+' · '+v[1])+'</strong><p>'+bi(v[3],v[4])+'</p><div class="dm-metrics"><span>'+bi('Time: '+num(preview.limit/1000)+'s','제한 시간')+'</span><span>'+bi('Five-star target: '+num(preview.par/1000)+'s','별 5개 목표')+'</span><span>'+bi('Goal: '+preview.goal,'목표')+'</span></div></div>'+dmBtn(bi('Play this mini-game →','미니 게임 시작'),'dm-play','','primary dm-start')+'</section></div>';
  dmPreview={ctx:$('#dm-preview').getContext('2d'),mini:preview};dmPreview.ctx.setTransform(2,0,0,2,0,0);M.draw(dmPreview.ctx,preview,'paper');return;
 }
 if(dmValid()&&!dm.preview)generateDM();
 dmPreview=null;const e=C.byMonster[dm.monster],m=dm.preview,bounds=C.partyBounds(dm.players);
 const hs=dm.ids.map(id=>({id})),safe=dmValid(),maxHP=safe?C.hpFor(e,hs,dm.monsterDifficulty):null;
 const deck=C.availableDeck(e,hs),unavailable=e.deck.filter((a,i)=>a!==deck[i]),rounds=C.fastRoundLimit(e,dm.monsterDifficulty);
 const activeDeck=[...new Set(deck)];
 const phase=e.boss?dmSelect('phase',bi('Dragon phase','드래곤 단계'),[[0,'1 · Full HP'],[1,'2 · Below ⅔ HP'],[2,'3 · Below ⅓ HP']],dm.phase):'';
 const rawDamage=m?C.allSlots(m).filter(s=>C.isAttack(s.type)).reduce((n,s)=>n+s.power,0):0;const sim=dm.sim?'<div class="dm-sim-results">'+dm.sim.map(r=>'<span><b>'+(r.score===1?'Perfect':'65% score')+'</b> · '+(r.phase==='win'?'WIN':r.phase==='loss'?'LOSS':'LIMIT')+' · '+r.round+' R · '+r.turns+' T · '+num(r.hp)+' HP</span>').join('')+'</div>':'';const pattern=m?'<div class="dm-pattern-grid" style="--dm-turns:'+Math.min(5,m.slots.length)+'">'+m.slots.map((row,i)=>'<div class="dm-turn"><b>TURN '+(i+1)+' <small>'+ (i+1)+'턴</small></b>'+row.map(s=>{let a=C.ACTIONS[s.type],suggest=suggested(s,m).map(h=>C.byClass[h.id].name).join(', ');return '<div class="dm-move '+(a.warning?'heavy-warning':'')+'" style="--action:'+a.color+'"><span class="big-symbol">'+symbol(s.type)+'</span><div><strong>'+bi(a.intent,a.intentKo)+'</strong><small>'+bi('Monster: '+a.name,'몬스터: '+a.ko)+(s.power?' · '+s.power+' '+(s.type==='heal'?'HP':'DMG')+(s.type==='poison'?' + 3 HP × 2':''):s.type==='charge'?' · +55% next hit':s.type==='enrage'?' · +35% next 2 hits':s.type==='poison'?' · 3 HP × 2':'')+'</small><small>'+esc(suggest||'Any hero / 자유')+'</small></div></div>';}).join('')+'</div>').join('')+'</div>':'<div class="dm-empty">Select '+dm.party+' unique classes including at least one attacker.</div>';
 screen.innerHTML=dmNav()+'<div class="dm-monster-layout"><section class="panel dm-monster-controls"><div class="dm-monster-identity">'+pic('enemy-'+e.id)+'<div><h2>'+bi(e.name,e.ko)+'</h2><small>'+bi('Encounter '+(C.MONSTERS.indexOf(e)+1)+' / '+C.MONSTERS.length,'전투 난이도 순서')+'</small></div></div>'+dmSelect('monster',bi('Monster','몬스터'),C.MONSTERS.map((e,i)=>[e.id,(i+1)+'. '+e.name+' · '+e.ko]),dm.monster)+dmSelect('monsterDifficulty',bi('Difficulty','난이도'),dmDifficulty,dm.monsterDifficulty)+phase+'<div class="dm-challenge-options">'+dmSelect('players',bi('Students','학생 수'),Array.from({length:9},(_,i)=>[i+2,i+2]),dm.players)+dmSelect('party',bi('Party size','영웅 수'),bounds.choices.map(n=>[n,n]),dm.party)+'</div><div class="dm-classes-label">'+bi('Party classes','파티 직업')+' <strong>'+dm.ids.length+'/'+dm.party+'</strong></div><div class="dm-roster">'+C.CLASSES.map(c=>dmBtn(pic(c.id)+'<span>'+bi(c.name,c.ko)+'</span>','dm-toggle-class','data-id="'+c.id+'" style="--role:'+c.color+'"',dm.ids.includes(c.id)?'chosen':'')).join('')+'</div>'+(match?dmBtn(bi('Copy current battle','현재 전투 보기'),'dm-live'):'')+'</section><section class="panel dm-monster-main"><div class="dm-stat-grid"><div><small>MAX HP / 최대 체력</small><strong>'+ (maxHP??'—')+'</strong></div><div><small>Party peak damage / 최대 공격</small><strong>'+(safe?num(C.damageBudget(e,hs)):'—')+'</strong></div><div><small>Five-star pace / 목표</small><strong>'+rounds+' rounds</strong></div><div><small>Attack weight / 공격 배율</small><strong>'+e.weight.toFixed(2)+'×</strong></div></div><div class="dm-deck"><strong>'+bi('Available actions','가능한 행동')+'</strong><div>'+activeDeck.map(k=>'<span style="--action:'+C.ACTIONS[k].color+'">'+symbol(k)+' '+bi(C.ACTIONS[k].name,C.ACTIONS[k].ko)+' ×'+deck.filter(v=>v===k).length+'</span>').join('')+'</div>'+(unavailable.length?'<small>'+bi('Unavailable abilities replaced for this party: ','없는 직업의 행동은 변경돼요: ')+esc([...new Set(unavailable)].map(k=>C.ACTIONS[k].name).join(', '))+'</small>':'')+'</div><div class="dm-pattern-heading"><div><h2>'+bi(dm.live?'Current battle plan':'Generated plan','몬스터 계획')+'</h2><small>'+(m?bi('Round '+m.round+' · '+m.slots.length+' turns · '+rawDamage+' base incoming damage'+(dm.live?' · Current HP '+num(m.enemyHP):' · Seed '+dm.seed),'라운드 '+m.round):'')+'</small></div><div class="row">'+dmBtn(bi('Reroll','다시 생성'),'dm-reroll',!safe?'disabled':'')+dmBtn(bi('Next round','다음 라운드'),'dm-next-round',!safe?'disabled':'','primary')+'</div></div>'+pattern+'<div class="dm-sim-footer">'+dmBtn(bi('Simulate fight','전투 시뮬레이션'),'dm-sim',!safe?'disabled':'')+sim+'</div></section></div>';
}
function startDMTrial(){
 releaseMiniPointers();closeModal();
 dmBoards=[{hero:{id:dm.hero,owner:1},mini:M.create(dm.hero,dm.variant,dm.difficulty,dm.boss)}];view='dm-trial';render();
}
function renderDMTrial(){
 const o=dmBoards[0];if(!o){view='dm';render();return;}
 screen.innerHTML='<div class="dm-nav"><div><h1>'+bi('DM trial · '+o.mini.v[0],'테스트 · '+o.mini.v[1])+'</h1><p>'+bi(dm.boss?'Dragon variant':'Normal variant',dm.boss?'드래곤':'일반')+' · '+esc(dm.difficulty)+'</p></div><div class="dm-tabs">'+dmBtn(bi('Choose mini-game','게임 선택'),'dm-back')+dmBtn(bi('Retry','다시 하기'),'dm-retry')+dmBtn(bi('Next variant','다음 게임'),'dm-next','','primary')+'</div></div><div class="dm-trial-layout"><div class="minigames '+(dm.boss?'dragon-minis':'')+'" style="--n:1">'+miniCard(o,0)+'</div><aside class="panel dm-trial-stats"><h2>'+bi('Test results','테스트 결과')+'</h2><div id="dm-trial-data"></div>'+dmBtn(bi('Return to game','게임으로'),'dm-exit','','primary')+'<small>'+bi('Testing cannot affect your real party or score.','테스트는 실제 파티나 점수에 영향을 주지 않아요.')+'</small></aside></div>';
 mountBoards(dmBoards);updateDMTrial();
}
function updateDMTrial(){
 if(!dmBoards.length)return;const s=dmBoards[0].mini,r=M.result(s),el=$('#dm-trial-data');if(!el)return;
 const values=[['Time used',num(r.elapsed/1000)+'s'],['Time limit',num(r.limit/1000)+'s'],['Five-star target',num(r.par/1000)+'s'],['Objectives',r.hits+' / '+r.goal],['Mistakes',r.errors],['Performance',Math.round(r.score*100)+'%']];
 const markup=values.map(([k,v])=>'<div class="dm-trial-metric"><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'<div class="dm-trial-rating">'+(s.done?'<span class="stars">'+stars(C.playerStars(r))+'</span><strong>'+C.playerStars(r)+' / 5</strong>':bi('In progress','진행 중'))+'</div>';
 if(el.innerHTML!==markup)el.innerHTML=markup;
}

function askConfirm(kind){openModal(kind==='retry'?bi('Restart this encounter?','전투를 다시 시작할까요?'):bi('Return to setup?','설정으로 돌아갈까요?'), '<p>'+bi('This ends this battle.','현재 전투가 종료돼요.')+'</p>',button('Cancel','close-modal')+button('Confirm','do-'+kind,'primary'));}
function timeUp(){openModal(bi('Planning time is up','계획 시간 종료'),'<p>'+bi('Finish the plan or add more time.','계획을 완료하거나 시간을 추가해요.')+'</p>',button('Add 15 seconds','add-time')+button('Fill remaining & start','fill-start','primary'));}
function dispatch(a,el){
 fxSound();switch(a){
 case 'campaign-return':returnCampaign(match.phase==='win'?'win':'loss');break;
 case 'campaign-skip':openModal(bi('Skip this battle?','전투 건너뛰기?'),'<p>'+bi('The encounter will be marked as skipped.','전투가 건너뛰기로 기록돼요.')+'</p>',button(bi('Confirm skip','건너뛰기'),'campaign-confirm-skip')+button('Resume','close-modal','primary'));break;
 case 'campaign-confirm-skip':returnCampaign('skip');break;
 case 'campaign-exit':if(view==='end')returnCampaign(match.phase==='win'?'win':'loss');else saveCampaignExit();break;
 case 'campaign-restart':restartCampaignBattle();break;
 case 'campaign-heal':match.partyHP=L.hp(match.partyHP+25);campaignRun.pending.startHP=L.hp(campaignRun.pending.startHP+25);persistCampaign();updateHP(match.partyHP,match.enemyHP,match.shield);campaignTeacher();break;
 case 'campaign-hp':match.partyHP=Math.max(1,L.hp(match.partyHP+Number(el.dataset.delta)));campaignRun.pending.startHP=Math.max(1,L.hp(campaignRun.pending.startHP+Number(el.dataset.delta)));persistCampaign();updateHP(match.partyHP,match.enemyHP,match.shield);campaignTeacher();break;
 case 'campaign-difficulty':L.difficulty(campaign,el.dataset.value);cfg.difficulty=el.dataset.value;match.config.difficulty=cfg.difficulty;for(const a of Object.values(match.adaptive)){a.level=C.difficultyLevels.indexOf(cfg.difficulty);a.streak=0;}persistCampaign();campaignTeacher();break;
 case 'campaign-extend':if(view==='plan'){planLeft+=15000;closeModal();renderPlan();}else if(view==='mini'){miniStates.forEach(o=>{if(!o.mini.done)o.mini.limit+=15000;});closeModal();}break;
 case 'campaign-leader':{const h=campaign.heroes.find(x=>x.id===el.dataset.id);if(h){campaignRun.nextLeader=h.id;persistCampaign();campaignTeacher();}break;}

 case 'dm-open':openDM();break;
 case 'dm-exit':exitDM();break;
 case 'dm-tab':dm.tab=el.dataset.tab;renderDM();break;
 case 'dm-tab-variant':dm.variant=+el.dataset.variant;renderDM();break;
 case 'dm-hero':dm.hero=el.dataset.id;dm.variant=0;renderDM();break;
 case 'dm-toggle-class':toggleDMClass(el.dataset.id);break;
 case 'dm-play':startDMTrial();break;
 case 'dm-retry':startDMTrial();break;
 case 'dm-next':dm.variant=(dm.variant+1)%3;startDMTrial();break;
 case 'dm-back':releaseMiniPointers();dmBoards=[];view='dm';render();break;
 case 'dm-reroll':generateDM(true);renderDM();break;
 case 'dm-sim':simulateDM();break;
 case 'dm-next-round':generateDM(false);renderDM();break;
 case 'dm-live':useCurrentBattle();renderDM();break;
 case 'setting':changeSetting(el.dataset.key,el.dataset.value);break;
 case 'choose':selection=Array(cfg.party).fill(null);seat=0;setView('select');break;
 case 'seat':seat=+el.dataset.seat;renderSelect();break;
 case 'hero':chooseHero(el.dataset.id);break;
 case 'clear-selection':selection=Array(cfg.party).fill(null);seat=0;renderSelect();break;
 case 'setup':setView('setup');break;
 case 'start':beginMatch();break;
 case 'resume':if(!restore(get('-session',null)))notice('No saved battle. / 저장된 전투가 없어요.');break;
 case 'class-info':classInfo();break;
 case 'symbols':legend();break;
 case 'tutorial':tutorialPage=0;tutorial();break;
 case 'tutorial-prev':tutorialPage=Math.max(0,tutorialPage-1);tutorial();break;
 case 'tutorial-next':if(tutorialPage===tut.length-1)closeModal();else{tutorialPage++;tutorial();}break;
 case 'close-modal':closeModal();break;
 case 'fill':C.autofill(match);selectedHero=null;save();renderPlan();break;
 case 'clear-plan':match.assign={};selectedHero=null;save();renderPlan();break;
 case 'begin-round':beginRound();break;
 case 'fill-start':beginRound(true);break;
 case 'add-time':planLeft+=15000;closeModal();save();renderPlan();break;
 case 'teacher-fill':closeModal();C.autofill(match);save();renderPlan();break;
 case 'start-turn':startTurn();break;
 case 'pause':teacher();break;
 case 'skip-effects':finishEffects();break;
 case 'advance':advance();break;
 case 'next-encounter':nextEncounter();break;
 case 'retry':beginMatch(true);break;
 case 'change-party':match=null;seat=0;save();setView('select');break;
 case 'exit-setup':match=null;save();setView('setup');break;
 case 'confirm-retry':askConfirm('retry');break;
 case 'confirm-exit':askConfirm('exit');break;
 case 'do-retry':beginMatch(true);break;
 case 'do-exit':animationToken++;match=null;miniStates=[];save();setView('setup');break;
 case 'toggle-ko':cfg.korean=!cfg.korean;if(match)match.config.korean=cfg.korean;save();closeModal();if(view==='mini'){renderMinis();}else if(view==='result'&&animating){finishEffects();}else render();break;
 case 'restart-mini':closeModal();startTurn();break;
 case 'finish-mini':closeModal();resolveTurn(Object.fromEntries(miniStates.map(o=>[o.hero.id,M.result(o.mini)])));break;
 }}
game.addEventListener('click',e=>{if(sound.on&&audio.paused)audio.play().catch(()=>{});const el=e.target.closest('[data-action]');if(el&&!el.disabled){e.preventDefault();dispatch(el.dataset.action,el);}});
game.addEventListener('change',e=>{const el=e.target;if(el.dataset.dm)dmChange(el.dataset.dm,el.value);else if(el.dataset.key)changeSetting(el.dataset.key,el.type==='checkbox'?el.checked:el.value);});
game.addEventListener('contextmenu',e=>e.preventDefault());game.addEventListener('dragstart',e=>e.preventDefault());
game.addEventListener('pointerdown',e=>{
 if(view==='mini'||view==='dm-trial'){canvasInput(e,'down');return;}if(view!=='plan'||modalOpen||drag||e.button>0)return;
 let el=e.target.closest('[data-drag]'),slot=e.target.closest('[data-slot]');
 if(!el&&!slot)return;e.preventDefault();
 if(!el){if(selectedHero)placeSelected(selectedHero,slot.dataset.slot);else notice('Choose a hero first. / 먼저 영웅을 골라요.');return;}
 drag={pointer:e.pointerId,id:el.dataset.drag,slot:slot?.dataset.slot||null,x:e.clientX,y:e.clientY,moved:false,ghost:null};try{game.setPointerCapture(e.pointerId);}catch{}
});
game.addEventListener('pointermove',e=>{if(view==='mini'||view==='dm-trial'){canvasInput(e,'move');return;}if(!drag||drag.pointer!==e.pointerId)return;e.preventDefault();if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){drag.moved=true;drag.ghost=document.createElement('div');drag.ghost.className='drag-ghost';drag.ghost.innerHTML=pic(drag.id);game.append(drag.ghost);}if(drag.moved){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';game.querySelectorAll('.drop-hover').forEach(x=>x.classList.remove('drop-hover'));document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot]')?.classList.add('drop-hover');}});
game.addEventListener('pointerup',e=>{if(view==='mini'||view==='dm-trial'){canvasInput(e,'up');return;}if(!drag||drag.pointer!==e.pointerId)return;e.preventDefault();let d=drag;drag=null;d.ghost?.remove();game.querySelectorAll('.drop-hover').forEach(x=>x.classList.remove('drop-hover'));try{game.releasePointerCapture(e.pointerId);}catch{}if(d.moved){let target=document.elementFromPoint(e.clientX,e.clientY),s=target?.closest('[data-slot]');if(s)placeSelected(d.id,s.dataset.slot);else if(target?.closest('.hero-tray'))placeSelected(d.id,null);else renderPlan();}else if(d.slot&&selectedHero&&selectedHero!==d.id)placeSelected(selectedHero,d.slot);else if(!d.slot&&C.assignedHeroes(match).includes(d.id)&&selectedHero===d.id)placeSelected(d.id,null);else selectHero(d.id);});
game.addEventListener('pointercancel',e=>{if(view==='mini'||view==='dm-trial'){canvasInput(e,'cancel');return;}if(drag?.pointer===e.pointerId){drag.ghost?.remove();drag=null;game.querySelectorAll('.drop-hover').forEach(x=>x.classList.remove('drop-hover'));}});
game.addEventListener('keydown',e=>{if(view!=='plan'||modalOpen||!['Enter',' '].includes(e.key))return;const el=e.target.closest('[data-drag], [data-slot]');if(!el)return;e.preventDefault();if(el.dataset.slot&&selectedHero)placeSelected(selectedHero,el.dataset.slot);else if(el.dataset.drag)selectHero(el.dataset.drag);});
$('#fullscreen').addEventListener('click',async()=>{if(campaignValid&&window.parent!==window){window.parent.postMessage({type:'campaign-fullscreen',token:campaignToken},location.origin);return;}try{if(document.fullscreenElement)await document.exitFullscreen();else if(game.requestFullscreen)await game.requestFullscreen();else notice('Use your browser’s full-screen option.');}catch{notice('Use your browser’s full-screen option.');}});
document.addEventListener('fullscreenchange',()=>$('#fullscreen').textContent=document.fullscreenElement?'Exit full screen / 전체 화면 종료':'Full screen / 전체 화면');
$('#teacher').addEventListener('click',teacher);$('#dm-lab').addEventListener('click',()=>view.startsWith('dm')?exitDM():openDM());$('#inventory').addEventListener('click',()=>{const rewards=match?.rewards||[],icons={key:'⚿',note:'▤',door:'▣',crown:'♛'};openModal(bi('Party inventory','파티 소지품'),rewards.length?'<div class="legend">'+rewards.map(r=>'<div class="legend-item" style="--action:#b68d4d"><span class="big-symbol">'+icons[r.icon]+'</span><div><strong>'+bi(r.name,r.ko)+'</strong><p>'+bi(r.desc,r.descKo)+'</p></div></div>').join('')+'</div>':'<p>'+bi('No notes or keys yet.','아직 쪽지나 열쇠가 없어요.')+'</p>',button('Close','close-modal','primary'));});$('#mute').addEventListener('click',()=>{sound.on=!sound.on;updateAudio();});$('#music-volume').addEventListener('input',e=>{sound.music=+e.target.value;updateAudio();});$('#effects-volume').addEventListener('input',e=>{sound.effects=+e.target.value;updateAudio();});
document.addEventListener('visibilitychange',()=>{frameLast=performance.now();if(document.hidden){releaseMiniPointers();if(match)save();audio.pause();}else if(sound.on)audio.play().catch(()=>{});});
window.addEventListener('pagehide',()=>{if(match)save();});
function frame(now){
 let dt=Math.min(80,Math.max(0,now-frameLast));frameLast=now;
 if(!modalOpen&&!document.hidden){
  if(view==='dm'&&dmPreview&&now-dmPreviewAt>180){M.draw(dmPreview.ctx,dmPreview.mini,'paper');dmPreviewAt=now;}
  if(view==='plan'){planLeft=Math.max(0,planLeft-dt);let t=$('#plan-timer');if(t){t.textContent=formatTime(planLeft);t.classList.toggle('warn',planLeft<=10000);}if(planLeft<=0){if(drag){drag.ghost?.remove();try{game.releasePointerCapture(drag.pointer);}catch{}drag=null;game.querySelectorAll('.drop-hover').forEach(x=>x.classList.remove('drop-hover'));}save();timeUp();}}
  if(view==='mini'||view==='dm-trial'){
   const boards=view==='dm-trial'?dmBoards:miniStates;let done=true;
   for(let i=0;i<boards.length;i++){let o=boards[i],s=o.mini,oldHits=s.hits,oldErrors=s.errors;M.tick(s,dt);if(s.hits>oldHits&&['bow','wire','emblem','balance','guide'].includes(s.mode))fxSound('success');else if(s.errors>oldErrors&&['bow','balance','guide'].includes(s.mode))fxSound('block');if(o.ctx)M.draw(o.ctx,s,cfg.theme);let t=$('#mini-time-'+i);if(t){t.textContent=s.ready?'Ready / 준비':formatTime(s.limit-s.elapsed);t.classList.toggle('warn',!s.ready&&s.limit-s.elapsed<2500);}let h=$('#mini-hit-'+i);if(h)h.textContent=s.hits+' / '+s.goal;let f=$('#mini-fill-'+i);if(f)f.style.width=(s.hits/s.goal*100)+'%';let r=$('#mini-result-'+i);if(r)r.textContent=s.done?(s.hits===s.goal?'Complete / 완료':'Time up / 시간 끝'):'';if(!s.done)done=false;}
   if(view==='dm-trial'){updateDMTrial();}
   else if(done){phaseTick+=dt;if(phaseTick>650)resolveTurn(Object.fromEntries(miniStates.map(o=>[o.hero.id,M.result(o.mini)])));}else phaseTick=0;
  }
 }
 requestAnimationFrame(frame);
}
if(campaignToken){if(campaignValid){startCampaignBattle();const link=game.querySelector('.home-link');if(link){link.removeAttribute('href');link.setAttribute('role','button');link.innerHTML=bi('‹ Save & exit','저장 후 종료');link.addEventListener('click',()=>{openModal(bi('Save and exit?','저장 후 종료?'),'<p>'+bi('This encounter restarts when you resume.','이어 할 때 이 전투를 다시 시작해요.')+'</p>',button(bi('Save & exit','저장 후 종료'),'campaign-exit')+button('Resume','close-modal','primary'));});}$('#dm-lab').hidden=true;}else{screen.innerHTML='<div class="end-screen"><div class="end-card panel"><h1>'+bi('Encounter already closed','이미 종료된 전투')+'</h1><button id="closed-return">Return to adventure / 모험으로 복귀</button></div></div>';}$('#closed-return')&&($('#closed-return').onclick=()=>tellParent('campaign-return'));}else{theme();render();}updateAudio();if(params.get('tutorial')==='1')tutorial();if(params.get('lab')==='monsters'||params.get('lab')==='minis'){openDM();dm.tab=params.get('lab');renderDM();}if(params.get('from')==='dm'){const link=game.querySelector('.home-link');if(link){link.href='dm-hub.html';link.innerHTML=bi('‹ DM Hub','테스트 메뉴');}}requestAnimationFrame(frame);
})();
