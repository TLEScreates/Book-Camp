(()=>{
'use strict';
const E=ExploreCore,C=DungeonCore,D=ExploreActivities,L=CampaignLink,$=s=>document.querySelector(s),screen=$('#screen'),modal=$('#modal'),params=new URLSearchParams(location.search),test=params.get('test')==='1',A='../../../assets/dragon-dungeon/',K='bookcamp-exploration-campaign-2';
const bi=(en,ko)=>en+'<small>'+ko+'</small>',btn=(en,ko,action,cls='',data='')=>'<button type="button" class="'+cls+'" data-act="'+action+'" '+data+'>'+bi(en,ko)+'</button>',pic=(id,back=false)=>'<img draggable="false" alt="" src="'+A+(back?'explore/back-':'paper/')+id+'.webp">';
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}},write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
const F=()=>E.floor(s), keyInfo=()=>E.COLORS[F().lock],keyStyle=c=>'filter:hue-rotate('+({blue:165,green:65,purple:230}[c]||0)+'deg) saturate(2)',testLayouts={};
let activityIntro=null,handoverPending=false,ambush=null,transitioning=false,mapRevealed=false,retreatRoom='key';let cfg={players:7,party:7,difficulty:'medium',length:'normal',campfires:'standard',planSeconds:0,adaptive:true,...read(K+'-settings',{})},s=null,heroes=[],seat=0,view='setup',renderer=null,cam=null,motion=null,activeModal='',noticeTimer=0,selection=[],challenge=null,returnToDM=false,activitySession=null,labFloor=1,labPlayers=4,labDifficulty='medium',labLast=null;
cfg.planSeconds=0;
if(test)cfg={players:4,party:4,difficulty:'medium',length:'normal',campfires:'standard'};
if(!C.partyBounds(cfg.players).choices.includes(cfg.party))cfg.party=C.partyBounds(cfg.players).def;
let storm=null,introSession=null;const stageSounds={};const reducedMotion=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let audioSettings=read('bookcamp-dungeon-papercraft-5-sound',{on:false,music:35,effects:70}),audio=new Audio(),track='',ac=null;audio.loop=true;
function updateAudio(){for(const snd of Object.values(stageSounds)){snd.audio.volume=(audioSettings.effects??70)/100*snd.strength;if(!audioSettings.on||!audioSettings.effects)stopStageAudio();}if(!test)write('bookcamp-dungeon-papercraft-5-sound',audioSettings);$('#music').value=audioSettings.music;$('#effects').value=audioSettings.effects;$('#sound').innerHTML=bi(audioSettings.on?'Sound on':'Sound off',audioSettings.on?'소리 켜짐':'소리 꺼짐');audio.volume=(audioSettings.music??35)/100*.62;if(audioSettings.on&&track&&view!=='combat'&&view!=='intro')audio.play().catch(()=>{});else audio.pause();}
function stopStageAudio(){for(const snd of Object.values(stageSounds)){snd.audio.pause();try{snd.audio.currentTime=0}catch{}}}
function playStageSound(name,strength){
 if(!audioSettings.on||!audioSettings.effects||document.hidden)return;
 try{let snd=stageSounds[name];if(!snd){const a=new Audio();a.src=A+'audio/'+name+'.mp3';a.preload='auto';stageSounds[name]=snd={audio:a,strength};}
 snd.strength=Math.min(.85,Math.max(0,strength));snd.audio.volume=(audioSettings.effects??70)/100*snd.strength;snd.audio.currentTime=0;snd.audio.play().catch(()=>{});
 }catch{}
}
function mountainStormMarkup(){const img=(n)=>A+'explore/'+n+'.webp';const rig=(cls,n)=>'<div class="storm-rig '+cls+'"><span class="storm-rope"></span><div class="storm-prop"><img src="'+img(n)+'" alt="" draggable="false"><i class="storm-tape"></i></div></div>';return '<div id="mountain-storm" class="mountain-storm" aria-hidden="true">'+rig('storm-cloud cloud-a','storm-cloud')+rig('storm-cloud cloud-b','storm-cloud')+'<div id="storm-bolt" class="storm-rig storm-lightning"><span class="storm-rope"></span><div class="storm-prop"><img src="'+img('storm-lightning')+'" alt="" draggable="false"><i class="storm-tape"></i></div></div></div>';}
function resetMountainStorm(){stopStageAudio();storm=s?.floorNumber===4?{next:performance.now()+3400,start:null,sounded:false,side:false,force:false}:null;}
function lowerLightning(ms,force=false){if(!storm)return;storm.start=ms;storm.sounded=false;storm.force=force;storm.side=!storm.side;const el=$('#storm-bolt');if(el)el.style.left=storm.side?'35%':'70%';}
function stageStorm(ms){
 if(!storm||s.floorNumber!==4)return;
 const el=$('#storm-bolt');if(!el)return;
 if(activeModal||document.hidden||s.finished||transitioning){if(storm.start!==null){el.style.transform='translate(-50%, -113%)';storm.start=null;storm.next=ms+3800;}else if(ms>=storm.next)storm.next=ms+3500;return;}
 if(storm.start===null&&ms>=storm.next)lowerLightning(ms);
 if(storm.start===null)return;
 const dt=ms-storm.start;
 if(dt>=1940){storm.start=null;storm.next=ms+11000+Math.random()*6500;el.style.transform='translate(-50%, -113%)';return;}
 // A stagehand drops the bolt on a string, lets it swing, then hauls it back above the frame.
 const down=dt<430?1-Math.pow(1-dt/430,2):dt<1280?1:Math.max(0,1-Math.pow((dt-1280)/660,2));
 const swing=reducedMotion?0:Math.sin(dt*.010)*3.4*Math.min(1,down);
 el.style.transform='translate(-50%, '+(-113*(1-down))+'%) rotate('+swing+'deg)';
 if(!storm.sounded&&dt>=330){storm.sounded=true;const gate=F().byId.gate,here=F().byId[s.room],near=Math.max(0,1-Math.abs(here.z-gate.z)/9);playStageSound('paper-thunder',storm.force?.78:.20+near*.40);}
}
function setMusic(n){if(track!==n){track=n;audio.src=A+'audio/'+n+'.mp3';audio.load();}updateAudio();}
// Short non-musical paper-theatre feedback, controlled by the effects slider.
function effect(kind){if(!audioSettings.on||!audioSettings.effects)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();const dur={key:.24,door:.45,portal:.7,ambush:.45,fire:.3,note:.16}[kind]||.15,rate=ac.sampleRate,buf=ac.createBuffer(1,Math.floor(rate*dur),rate),d=buf.getChannelData(0);let phase=0,filtered=0;for(let i=0;i<d.length;i++){const t=i/rate,k=t/dur,noise=Math.random()*2-1;filtered=.88*filtered+.12*noise;const end=Math.pow(1-k,1.6),f=kind==='key'?1800*Math.exp(-t*8)+440:kind==='portal'?200+1100*k:kind==='ambush'?85+65*(1-k):kind==='door'?75+30*Math.sin(k*20):260;phase+=2*Math.PI*f/rate;let v=kind==='note'?noise*.45:kind==='fire'?filtered*1.8+noise*.08:kind==='door'?filtered*1.6+Math.sin(phase)*.2:kind==='key'?Math.sin(phase)*.55+Math.sin(phase*1.71)*.2:kind==='ambush'?filtered*1.5+Math.sin(phase)*.3:Math.sin(phase)*.25+filtered*.65;d[i]=v*end*Math.min(1,t/.015);}const node=ac.createBufferSource(),gain=ac.createGain();node.buffer=buf;gain.gain.value=audioSettings.effects/100*.42;node.connect(gain);gain.connect(ac.destination);node.start();}catch{}}
function tapSound(){if(!audioSettings.on||!audioSettings.effects)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();const t=ac.currentTime,d=.055,b=ac.createBuffer(1,Math.floor(ac.sampleRate*d),ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/a.length,3);const src=ac.createBufferSource(),f=ac.createBiquadFilter(),gain=ac.createGain();src.buffer=b;f.type='bandpass';f.frequency.value=700;gain.gain.value=audioSettings.effects/100*.12;src.connect(f);f.connect(gain);gain.connect(ac.destination);src.start(t);}catch{}}
function save(force=false){if(!test&&s&&view!=='combat'){const old=L.load(localStorage);if(!force&&old?.run?.id&&s.run?.id&&old.run.id!==s.run.id)return false;write(K+'-settings',cfg);return L.store(localStorage,s);}return true;}
function toast(v){$('#toast').textContent=v;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#toast').textContent='',2300);}
function showModal(title,body,actions='',kind='generic'){activeModal=kind;modal.dataset.kind=kind;modal.hidden=false;modal.innerHTML='<section class="modal-card" role="dialog" aria-modal="true"><h2>'+title+'</h2>'+body+(actions?'<div class="modal-buttons">'+actions+'</div>':'')+'</section>';audio.pause();if(kind!=='encounter'||s?.floorNumber!==4||s.room!=='gate')stopStageAudio();if(view==='explore')lockControls(true);}
function hideModal(){modal.classList.remove('activity-modal');activeModal='';modal.hidden=true;modal.innerHTML='';updateAudio();if(view==='explore'&&s)lockControls(actionBusy());}
function options(key,items){return '<div class="options">'+items.map(([v,en,ko])=>btn(en,ko,'setting',String(cfg[key])===String(v)?'active':'','data-key="'+key+'" data-value="'+v+'"')).join('')+'</div>'}
function setting(en,ko,key,items){return '<div class="setting"><label>'+bi(en,ko)+'</label>'+options(key,items)+'</div>'}
let setupFocus='players';
function settingGuide(){
 const images=src=>'<img alt="" draggable="false" src="'+A+src+'.webp">';
 const card=(en,ko,body,art,cls='')=>'<div class="setup-art settings-guide '+cls+'"><div class="guide-content"><h2>'+bi(en,ko)+'</h2>'+art+'<div class="guide-explanation">'+body+'</div></div></div>';
 const sentence=(en,ko)=>'<p>'+bi(en,ko)+'</p>';
 if(setupFocus==='length'){
  const fs=E.ROUTES[cfg.length]||E.FLOORS,counts=fs.map(f=>f.completionRooms.length),activities=fs.reduce((n,f)=>n+f.rooms.filter(r=>['risk','puzzle'].includes(r.object)).length,0),mobs=cfg.length==='short'?3:cfg.length==='long'?5:4,bosses=cfg.length==='short'?1:2;
  const art='<div class="route-preview">'+fs.map((f,i)=>{const b=f.bounds,w=b.maxX-b.minX+1,h=b.maxZ-b.minZ+1;return '<div class="route-card route-'+f.theme+'"><b>'+['Castle','Forest','Caverns','Mountain'][i]+'</b><div class="route-grid" style="--cols:'+w+';--rows:'+h+'">'+f.rooms.map(r=>'<i class="'+(r.id==='gate'?'gate-node':r.object?'activity-node':'')+'" style="grid-column:'+(r.x-b.minX+1)+';grid-row:'+(r.z-b.minZ+1)+'"></i>').join('')+'</div><small>'+counts[i]+' rooms</small></div>';}).join('')+'</div>';
  return card(({short:'Quick adventure',normal:'Standard adventure',long:'Long adventure'})[cfg.length],({short:'짧은 모험',normal:'기본 모험',long:'긴 모험'})[cfg.length],sentence(activities+' activities · '+mobs+' monsters · '+bosses+' mini-boss'+(bosses===1?'':'es'), '활동 '+activities+'개 · 몬스터 '+mobs+'마리 · 미니 보스 '+bosses+'마리')+sentence('All four worlds, all four final trials, and the dragon. Monster strength does not change with length.','네 세계와 마지막 네 시험, 드래곤 전투는 모두 진행해요. 길이에 따라 몬스터 체력이 달라지지 않아요.'),art,'length-guide');
 }
 if(setupFocus==='difficulty'){
  const labels={easy:['Easy','쉬움','More time and simpler English.','더 많은 시간과 쉬운 영어.'],medium:['Medium','보통','Simple English, normal mini-games.','쉬운 영어와 기본 미니 게임.'],hard:['Hard','어려움','A little less time and more steps.','시간이 조금 짧고 단계가 더 많아요.']},v=labels[cfg.difficulty];
  return card(v[0],v[1],sentence(v[2],v[3])+sentence('The game can quietly make challenges easier if students struggle.','학생들이 어려워하면 게임이 자동으로 쉬워져요.'),'<div class="guide-monsters">'+pic('enemy-'+({easy:'ghost',medium:'golem',hard:'sorcerer'}[cfg.difficulty]))+'</div>','difficulty-guide');
 }
 if(setupFocus==='campfires'){
  const n=({generous:100,standard:50,limited:25,none:0})[cfg.campfires];
  return card('Campfires','모닥불',sentence(n===0?'No campfires on the route.':n===100?'Restore all party HP.':'Restore up to '+n+' party HP.',n===0?'모닥불이 없어요.':n===100?'파티 체력을 모두 회복해요.':'파티 체력을 최대 '+n+' 회복해요.')+sentence('Everyone shares one health bar.','모두 하나의 체력 바를 사용해요.'),'<div class="campfire-guide-art '+(n===0?'no-camp':'')+'">'+images('explore/campfire')+'<div class="guide-health"><i style="width:'+n+'%"></i><b>+'+n+' HP</b></div></div>','campfire-guide');
 }
 return card(cfg.players+' students · '+cfg.party+' heroes', '학생 '+cfg.players+'명 · 영웅 '+cfg.party+'명',sentence(cfg.players<=3?'Each student controls '+cfg.party/cfg.players+' different heroes.':'Each student has one unique hero.',cfg.players<=3?'학생마다 서로 다른 영웅 '+cfg.party/cfg.players+'명을 맡아요.':'학생마다 서로 다른 영웅 한 명을 맡아요.')+sentence('Take turns exploring, solving puzzles and fighting. Plan together with no timer.','번갈아 탐험하고 퍼즐을 풀고 싸워요. 시간 제한 없이 함께 계획해요.'),'<div class="guide-puppets">'+C.CLASSES.slice(0,cfg.party).map(h=>pic(h.id)).join('')+'</div>','party-guide');
}
function setup(){if(!test){write(K+'-settings',cfg);s=null;}activitySession?.destroy();activitySession=null;activityIntro=null;storm=null;stopStageAudio();if(test&&s)testLayouts[s.floorNumber]=currentLayout();handoverPending=false;ambush=null;transitioning=false;mapRevealed=false;hideModal();view='setup';renderer?.destroy?.();renderer=null;motion=null;setMusic('lobby');const stored=!test&&read(K+'-save',null);screen.innerHTML='<div class="setup">'+settingGuide()+'<div class="setup-form paper"><h2>'+bi(test?'Exploration test':'Prepare your party',test?'탐험 테스트':'파티 준비')+'</h2>'+setting('Students','학생 수','players',Array.from({length:9},(_,i)=>[i+2,i+2,'']))+(cfg.players<=3?setting('Party size','영웅 수','party',C.partyBounds(cfg.players).choices.map(n=>[n,n,n/cfg.players+' each / 명당 '+n/cfg.players])):'')+setting('Difficulty','난이도','difficulty',[['easy','Easy','쉬움'],['medium','Medium','보통'],['hard','Hard','어려움']])+setting('Campaign length','캠페인 길이','length',[['short','Quick','짧게'],['normal','Normal','보통'],['long','Long','길게']])+setting('Campfires','모닥불','campfires',[['generous','Generous','넉넉하게'],['standard','Standard','기본'],['limited','Limited','제한'],['none','None','없음']])+'<p class="setup-note">Four worlds · One shared party · Save and resume anytime.<small>네 세계 · 하나의 파티 · 저장 후 이어 하기</small></p><div class="row">'+(stored&&E.valid(stored)?btn('Continue saved game','저장된 게임 계속','resume','secondary'):'')+btn('Choose characters →','캐릭터 선택','choose','primary')+'</div></div></div>';}
function select(){if(!test&&typeof TheatreIntro!=='undefined')TheatreIntro.preload();view='select';const owners=C.owners(cfg.players,cfg.party);const count=heroes.filter(Boolean).length;screen.innerHTML='<div class="select"><div class="select-header"><h2>'+bi('Choose your characters','캐릭터 선택')+'</h2><b>'+bi('Player '+owners[seat]+' · '+count+'/'+cfg.party,'학생 '+owners[seat]+'번')+'</b></div><div class="seats">'+owners.map((o,i)=>btn((heroes[i]?pic(heroes[i]):'')+'P'+o,heroes[i]?C.byClass[heroes[i]].name:'선택','seat',seat===i?'active':'','data-i="'+i+'" style="--role:'+(heroes[i]?C.byClass[heroes[i]].color:'#a17b55')+'"')).join('')+'</div><div class="character-grid">'+C.CLASSES.map(h=>'<button class="character '+(heroes.includes(h.id)?'selected':'')+'" data-act="hero" data-id="'+h.id+'" style="--role:'+h.color+'">'+(heroes.includes(h.id)?'<span class="chosen-tag">P'+owners[heroes.indexOf(h.id)]+'</span>':'')+pic(h.id)+'<strong>'+h.name+' · '+h.ko+'</strong><small>'+h.ability+' / '+h.abilityKo+'</small><span class="detail">'+h.desc+'<small>'+h.descKo+'</small></span></button>').join('')+'</div><div class="select-footer">'+btn('‹ Setup','설정','setup')+'<span>'+bi('Tap a player to change their hero.','학생을 눌러 영웅을 변경해요.')+'</span>'+btn('Begin exploring →','탐험 시작','start','primary',count!==cfg.party||!heroes.some(C.isDamage)?'disabled':'')+'</div></div>';}
function firstRoomHandover(){mount();showModal(bi(F().name,F().ko),'<div class="handover">'+pic(s.navigatorHero)+'<p>'+bi('Player 1 — lead the party. Explore every room before the sealed chamber to unlock the return portal.','1번 학생, 파티를 이끌어요. 봉인된 방 전까지 탐험하면 귀환 포털이 열려요.')+'</p></div>',btn('Ready →','준비 완료','ready','primary'),'handover');}
function storyIntro(preview=false,act='intro',monster=null){
 const after=()=>{introSession=null;const app=$('#app');if(app)app.inert=false;
  if(preview){location.href='dm-cutscenes.html?v=20261231-23';return;}
  const r=L.ensure(s);
  if(act==='victory'){r.victoryTheatre='done';save();showCampaignEnd();return;}
  if(act!=='intro'){
   r.floorTheatre={act,monster,status:'done'};save();mount();
   toast('Floor '+s.floorNumber+' — '+F().name+' / '+F().ko);return;
  }
  L.ensure(s).storyIntro='done';save();firstRoomHandover();};
 if(typeof TheatreIntro==='undefined'){after();return;}
 introSession?.destroy();view='intro';hideModal();audio.pause();stopStageAudio();renderer?.destroy?.();renderer=null;motion=null;
 const app=$('#app');if(app)app.inert=true;
 try{introSession=TheatreIntro.play({heroes:s.heroes,preview,act,monster,getAudio:()=>audioSettings,
   toggleSound:()=>{audioSettings.on=!audioSettings.on;updateAudio();},onFinish:after});}
 catch(e){console.warn('Story theatre:',e);after();}
}
function start(ids=heroes){try{
 const hs=C.heroesFrom(ids,cfg.players),n=test&&s?s.floorNumber:1;
 s=E.newState(cfg,hs);if(!test)L.ensure(s).storyIntro='pending';
 if(test&&testLayouts[n])E.enterFloor(s,n,testLayouts[n]);save(true);
 if(test)firstRoomHandover();else storyIntro();
 }catch(e){toast(e.message);}}
function mount(){activitySession?.destroy();activitySession=null;E.ensureLayout(s);D.ensure(s);if(!test)L.ensure(s);renderer?.destroy?.();renderer=null;ambush=null;activityIntro=null;transitioning=false;handoverPending=false;s.portal=E.canPortal(s);hideModal();view='explore';screen.innerHTML='<div class="arena zone-'+F().theme+'" id="arena"><canvas id="world" aria-label="Papercraft dungeon corridor"></canvas><div class="vignette"></div>'+(F().theme==='mountain'?mountainStormMarkup()+'<div class="volcano-embers" aria-hidden="true">'+Array.from({length:14},(_,i)=>'<i style="--x:'+((i*37+8)%100)+'%;--y:'+(45+i*19%52)+'%;--d:'+(-i*.87)+'s;--t:'+(5+i%4)+'s;--size:'+(3+i%4)+'px"></i>').join('')+'</div>':'')+'<div class="frame-edge"></div>'+(test?'<span class="test-banner">DM TEST · 테스트 (저장되지 않음)</span>':'')+'<img id="puppet" draggable="false" alt="Current hero, rear view"><div id="hp" class="hud health"></div><div id="floor" class="hud floor"></div><button id="map-panel" class="hud map-panel" data-act="map" aria-label="Open map / 지도"><strong>Map · 지도</strong><canvas id="map-canvas"></canvas><span class="map-count"></span></button><div class="hud controller"><div id="player" class="player-card"></div><button id="inv" class="inventory" data-act="inventory"></button></div><div class="dpad"><button class="up" data-act="forward" aria-label="Forward / 앞으로">↑</button><button class="left" data-act="left" aria-label="Turn left / 왼쪽으로 돌기">←</button><b>Move<small>이동</small></b><button class="right" data-act="right" aria-label="Turn right / 오른쪽으로 돌기">→</button><button class="down" data-act="back" aria-label="Backwards / 뒤로">↓</button></div><div id="interaction" class="interaction"></div><div id="scene-targets"></div><div id="ambush" hidden></div><div id="activity-intro" hidden></div><div id="page-turn" hidden></div></div>';
 try{renderer=ExploreRenderer.create($('#world'),E,s.floorNumber,s.routeLength)}catch(e){console.warn('Scene renderer:',e);renderer=null;}if(!renderer){$('#world').hidden=true;toast('3D is unavailable on this device. Navigation still works. / 3D를 사용할 수 없어요.');}
 cam=renderer?renderer.position(s):cameraFor(s.room,s.facing*Math.PI/2);motion=null;lastTargetKey='';resetMountainStorm();setMusic(F().music);updateHUD();save();
}
function drawMap(canvas){
 if(!canvas||!s)return;const f=F(),cw=Math.max(100,canvas.clientWidth),ch=Math.max(100,canvas.clientHeight),dpr=Math.min(2,devicePixelRatio||1);
 canvas.width=cw*dpr;canvas.height=ch*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);ctx.clearRect(0,0,cw,ch);
 const b=f.bounds,spacing=Math.min(cw/(b.maxX-b.minX+1.6),ch/(b.maxZ-b.minZ+1.6)),rw=spacing*.73,rh=spacing*.73,
 x=r=>cw/2+(r.x-(b.minX+b.maxX)/2)*spacing,z=r=>ch/2+(r.z-(b.minZ+b.maxZ)/2)*spacing;
 const visible=r=>mapRevealed||s.visited.includes(r.id)||f.edges.some(e=>e.includes(r.id)&&e.some(id=>id!==r.id&&s.visited.includes(id)));
 ctx.lineJoin='round';ctx.lineCap='round';
 for(const edge of f.edges){const a=f.byId[edge[0]],b=f.byId[edge[1]];if(!visible(a)||!visible(b)||!mapRevealed&&!s.visited.includes(a.id)&&!s.visited.includes(b.id))continue;
 ctx.strokeStyle='#815c40';ctx.lineWidth=Math.max(2,spacing*.17);ctx.beginPath();ctx.moveTo(x(a),z(a));ctx.lineTo(x(b),z(b));ctx.stroke();
 if(edge[2]&&!s.unlocked.includes(edge[2])){const w=Math.max(5,spacing*.34);ctx.fillStyle=E.COLORS[edge[2]].hex;ctx.fillRect((x(a)+x(b))/2-w/2,(z(a)+z(b))/2-w/2,w,w);}}
 for(const r of f.rooms){if(!visible(r))continue;const seen=s.visited.includes(r.id),here=s.room===r.id;const open=seen||mapRevealed;ctx.fillStyle=here?'#e6ba68':seen?'#f4e4bc':'#ad987d';ctx.strokeStyle=here?'#a0452c':'#694b35';ctx.lineWidth=here?2:1;ctx.beginPath();ctx.roundRect(x(r)-rw/2,z(r)-rh/2,rw,rh,Math.min(3,rw*.15));ctx.fill();ctx.stroke();ctx.fillStyle='#5b4232';ctx.font='bold '+Math.max(6,spacing*.47)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 if(here){ctx.save();ctx.translate(x(r),z(r));ctx.rotate(s.facing*Math.PI/2);ctx.fillStyle='#ab372c';ctx.beginPath();ctx.moveTo(0,-rh*.37);ctx.lineTo(rw*.25,rh*.25);ctx.lineTo(0,rh*.09);ctx.lineTo(-rw*.25,rh*.25);ctx.closePath();ctx.fill();ctx.restore();}
 else if(r.id==='gate'&&f.lock&&!s.unlocked.includes(f.lock)){ctx.fillStyle=E.COLORS[f.lock].hex;ctx.fillText('⚿',x(r),z(r));}
 else if(r.id==='gate'&&open&&E.portalRoom(s)){ctx.fillStyle='#348454';ctx.fillText('↟',x(r),z(r));}
 else if(!open)ctx.fillText('?',x(r),z(r));
 else if(E.encounterAt(s,r.id)){if(seen||mapRevealed){ctx.fillStyle='#a43c34';ctx.fillText('!',x(r),z(r));}}
 else if(s.completed.includes(r.id)||s.encounterCleared.includes(r.id))ctx.fillText('✓',x(r),z(r));
 else if(E.objectAt(s,r.id)==='key')ctx.fillText('⚿',x(r),z(r));
 else if(r.object==='campfire'&&s.config.campfires!=='none')ctx.fillText('✦',x(r),z(r));
 else if(r.object==='puzzle'||r.object==='risk')ctx.fillText('?',x(r),z(r));
 }
}
const sceneNames={key:['Take key','열쇠 줍기'],note:['Read note','쪽지 읽기'],campfire:['Rest at campfire','모닥불에서 쉬기'],door:['Unlock gate','문 열기'],return:['Return to the locked door','잠긴 문으로 이동'],next:['Enter next-floor portal','다음 층 포털 들어가기']};
function actionBusy(){return !!(motion||activeModal||handoverPending||ambush||activityIntro||transitioning||s?.finished);}
function roomCount(){return E.explorationCount(s)+' / '+F().completionRooms.length;}
function visibleCount(){return E.explorationCount(s);}
function roomAction(){const ob=objectAvailable();if(ob==='encounter')startAmbush();else if(ob==='risk'||ob==='puzzle')startActivityIntro();}
function objectAvailable(){return E.encounterAt(s,s.room)?'encounter':E.objectAt(s,s.room);}
function updateHUD(){if(view!=='explore')return;const r=F().byId[s.room],h=C.byClass[s.navigatorHero];$('#hp').innerHTML='<div class="hp-label"><span>Party HP · 파티 체력</span><strong>'+s.hp+' / 100</strong></div><div class="hp-track"><div style="width:'+s.hp+'%"></div></div>';$('#arena').classList.toggle('low-health',s.hp<=30);$('#floor').innerHTML='<b>Floor '+s.floorNumber+' · '+F().name+'</b><small>'+F().ko+'</small>'+bi(r.name,r.ko);$('#player').innerHTML=pic(h.id)+'<div>'+bi('Player '+s.navigator+' · '+h.name,s.navigator+'번 학생 · '+h.ko)+'</div>';$('#puppet').src=A+'explore/back-'+h.id+'.webp';$('#inv').innerHTML=bi('Inventory','소지품')+'<span class="inv-icons">'+s.keys.map(c=>'<img style="'+keyStyle(c)+'" src="'+A+'explore/key.webp" alt="'+E.COLORS[c].name+' key">').join('')+(s.notes.length?'<img src="'+A+'explore/note.webp" alt="Note">':'')+'</span>';$('#map-panel .map-count').textContent=roomCount()+' rooms · 방';drawMap($('#map-canvas'));
 $('#interaction').innerHTML=test?btn('DM controls','테스트 설정','test-rooms','secondary'):'';
 lockControls(actionBusy());
}
function lockControls(v){document.querySelectorAll('.dpad button').forEach(b=>{b.disabled=v;});}
function cameraFor(room,yaw){const r=F().byId[room];return{x:r.x*5.4-Math.sin(yaw)*1.25,z:r.z*5.4+Math.cos(yaw)*1.25,y:1.75+(r.elevation||0),yaw};}
function move(action){if(view!=='explore'||actionBusy())return;const turn=action==='left'||action==='right';if(turn){let delta=action==='left'?-1:1;motion={start:performance.now(),duration:480,from:{...cam},to:cameraFor(s.room,cam.yaw+delta*Math.PI/2),room:s.room,facing:(s.facing+delta+4)%4,kind:'turning'};}else{const data=E.moveInfo(s,action==='back');if(data.type==='move'&&s.floorNumber===4&&data.to.id==='gate'&&F().rooms.some(r=>r.object==='risk'&&!s.completed.includes(r.id))){toast('Finish the four trials first. / 네 시험을 먼저 완료해요.');return;}if(data.type==='wall'){toast('The path is blocked. / 길이 막혀 있어요.');return;}if(data.type==='locked'){toast(action==='back'?'Turn to face the gate. / 문을 바라보세요.':'Touch the gate to open it. / 문을 누르세요.');return;}motion={start:performance.now(),duration:1000,from:{...cam},to:cameraFor(data.to.id,cam.yaw),room:data.to.id,facing:s.facing,kind:'walking',step:0};}$('#puppet').classList.add(motion.kind);lockControls(true);tapSound();}
function door(){if(actionBusy())return;const m=E.moveInfo(s);if(m.type!=='locked')return;if(!m.canOpen){toast('Find the '+keyInfo().name.toLowerCase()+' key first. / '+keyInfo().ko+' 열쇠를 먼저 찾아요.');return;}if(E.unlock(s,m.lock)){transitioning=true;effect('door');updateHUD();save();toast('Door unlocked! / 문이 열렸어요!');setTimeout(()=>{transitioning=false;updateHUD();},650);}}
function nextFloor(){
 if(s.floorNumber>=4){if(test)finish();else endAdventure();return;}
 const n=s.floorNumber+1,act=!test&&typeof TheatreIntro!=='undefined'?(n===2?'castle':n===3?'cavern':n===4?'volcano':null):null;
 const monster=act==='castle'?TheatreIntro.castleVictoryMonster(s):act==='cavern'?TheatreIntro.forestVictoryMonster(s):act==='volcano'?TheatreIntro.volcanoVictoryMonster(s):null;
 if(!test){L.newFloor(s);L.ensure(s).pending=null;}
 E.enterFloor(s,n,test&&testLayouts[n]?testLayouts[n]:s.campaign[n-1]);mapRevealed=false;layoutDraft=null;
 if(act){
  L.ensure(s).floorTheatre={act,monster,status:'pending'};
  // Store the already-entered next floor. Reloading cannot award or enter it twice.
  save();storyIntro(false,act,monster);return;
 }
 mount();toast('Floor '+s.floorNumber+' — '+F().name+' / '+F().ko);
}
function transitionPortal(next=false){
 if(actionBusy()||!(next?E.canContinue(s):E.canPortal(s)))return;
 transitioning=true;lockControls(true);effect('portal');const page=$('#page-turn');page.hidden=false;page.classList.add('turning-page',next?'next-floor':'return-floor');
 setTimeout(()=>{if(!next){E.returnToDoor(s);cam=cameraFor(s.room,s.facing*Math.PI/2);updateHUD();save();}},450);
 setTimeout(()=>{page.hidden=true;page.classList.remove('turning-page','next-floor','return-floor');transitioning=false;if(next)nextFloor();else{updateHUD();toast('Back at the gate. / 문 앞에 도착했어요.');}},900);
}
function startAmbush(){
 if(actionBusy()||objectAvailable()!=='encounter')return;
 const entry=E.encounterAt(s,s.room),dragon=entry.monster==='dragon';
 if(!test&&entry.boss&&!dragon){const p=L.pending(s,'combat',{monster:entry.monster,boss:true});if(!p.clueAnswered){prepareBattle(entry);return;}p.revealed=true;}
 D.event(s,'monster',{id:entry.monster,boss:entry.boss});save();
 if(dragon){const facing=F().approach('gate');if(s.facing!==facing){E.travel(s,s.room,facing);cam=cameraFor(s.room,facing*Math.PI/2);updateHUD();save();}}
 ambush={start:performance.now(),room:s.room,monster:entry.monster,boss:entry.boss,duration:dragon?2800:1900};
 const a=$('#ambush'),m=C.byMonster[entry.monster],puppet=dragon&&renderer?'':'<img class="'+(dragon?'boss-puppet dragon-puppet':entry.boss?'boss-puppet':'')+'" draggable="false" src="'+A+'paper/enemy-'+m.id+'.webp" alt="'+m.name+'">';
 a.innerHTML=puppet+'<div class="ambush-word">'+bi(dragon?'The dragon!':entry.boss?'Boss ambush!':'Ambush!',dragon?'드래곤 등장!':entry.boss?'보스 기습!':'기습!')+'</div>';a.hidden=false;
 if(dragon){$('#arena').classList.add('dragon-finale');setMusic('dragon');lowerLightning(ambush.start,true);playStageSound('dragon-roar',.68);}
 else{$('#arena').classList.add('ambushed');effect('ambush');}
 lockControls(true);
}
function endAmbush(){if(!ambush)return;const entry=ambush;ambush=null;if(!test){prepareBattle(entry);return;}const m=C.byMonster[entry.monster],dragon=entry.monster==='dragon';
 showModal(bi((dragon?'Final boss · ':entry.boss?'Mini-boss · ':'Ambush! · ')+m.name,(dragon?'최종 보스 · ':entry.boss?'미니 보스 · ':'기습! · ')+m.ko),'<div class="handover"><p>'+bi(dragon?'Dragon fight preview. Clear it to finish the campaign layout.':entry.boss?'Boss fight preview. Clear it to reveal the next-floor portal.':'Combat preview. Clear it to explore further. Actual combat will be connected later.',dragon?'드래곤 전투 미리보기. 완료하면 캠페인 탐험이 끝나요.':entry.boss?'보스 전투 미리보기. 완료하면 다음 층 포털이 나타나요.':'전투 미리보기. 실제 전투는 추후 연결돼요.')+'</p></div>',btn(dragon?'Test dragon defeated':entry.boss?'Test boss defeated':'Test monster defeated',dragon?'드래곤 처치 테스트':entry.boss?'보스 처치 테스트':'몬스터 처치 테스트','clear-encounter','primary')+btn('Teacher: skip','선생님: 건너뛰기','clear-encounter','secondary'),'encounter');
}
function dismissAmbush(){ambush=null;const a=$('#ambush');if(a){a.hidden=true;a.innerHTML='';}$('#arena')?.classList.remove('ambushed','dragon-finale');}
function recordNote(){const n=s.notes[s.notes.length-1];n.clues=L.noteClues(s,E,n.room);n.clue=n.clues[0];}
function clueMarkup(clues){return clues.length?clues.map(c=>'<p class="clue-line">'+bi(...c)+'</p>').join(''):'<p>'+bi('No letters collected. Discuss or guess!','편지를 찾지 못했어요. 함께 추측해요!')+'</p>';}
function openInventory(){showModal(bi('Party inventory','파티 소지품'),'<div class="row inventory-list"><div><h3>Keys · 열쇠</h3>'+(s.keys.length?s.keys.map(c=>'<p><img style="height:45px;vertical-align:middle;'+keyStyle(c)+'" src="'+A+'explore/key.webp" alt=""> '+E.COLORS[c].name+' key · '+E.COLORS[c].ko+' 열쇠</p>').join(''):'<p>No keys yet. · 아직 열쇠가 없어요.</p>')+'</div><div><h3>Notes · 쪽지</h3>'+(s.notes.length?s.notes.map(n=>'<p>Floor '+n.floor+' · '+(E.floor({floorNumber:n.floor,routeLength:s.routeLength}).byId[n.room]?.name||'Letter')+'</p>'+clueMarkup(n.clues||(n.clue?[n.clue]:[]))).join(''):'<p>No notes yet. · 아직 쪽지가 없어요.</p>')+'</div></div>',btn('Close','닫기','close','primary'));}
function object(type){if(actionBusy()||E.encounterAt(s,s.room))return;const ob=objectAvailable();if(type&&ob!==type)return;if(['key','note','campfire'].includes(ob))collect(ob);}
function collect(type){
 if(!E.visitObject(s,type)){hideModal();return;}if(type==='note')recordNote();if(!test)L.ensure(s).handover=true;D.event(s,'object',{id:type});effect(type==='campfire'?'fire':type);updateHUD();save();const k=keyInfo();
 showModal(bi(type==='key'?k.name+' key found!':type==='note'?'Letter found!':'Campfire used',type==='key'?k.ko+' 열쇠 발견!':type==='note'?'편지 발견!':'모닥불 사용 완료'),'<div class="handover"><img style="'+(type==='key'?keyStyle(F().lock):'')+'" src="'+A+'explore/'+type+'.webp">'+(type==='note'?'<div class="clue-sheet">'+clueMarkup(s.notes.at(-1).clues)+'</div>':'<p>'+bi(type==='key'?'This opens the sealed gate on this floor.':'The party now has '+s.hp+' HP.',type==='key'?'이 층의 봉인된 문을 열 수 있어요.':'파티 체력 '+s.hp)+'</p>')+'</div>',btn('Continue →','계속','new-navigator','primary'),'activity-done');
}
function handover(){hideModal();const old=$('#puppet');if(!old)return;handoverPending=true;old.classList.add('lower');lockControls(true);setTimeout(()=>{const hs=test?E.nextNavigator(s):L.rotate(s,E);save();updateHUD();$('#puppet').classList.add('lower');showModal(bi('Player '+s.navigator+' — your turn!','학생 '+s.navigator+'번 차례!'),'<div class="handover">'+pic(s.navigatorHero)+'<p>'+bi('Come to the screen and guide the party.','화면 앞으로 나와 파티를 이끌어요.')+'</p>'+(hs.length>1?'<div class="row">'+hs.map(h=>btn(C.byClass[h.id].name,C.byClass[h.id].ko,'navigator-hero','secondary','data-id="'+h.id+'"')).join('')+'</div>':'')+'</div>',btn('Ready →','준비 완료','ready','primary'),'handover');},430);}
function ready(){handoverPending=false;hideModal();const p=$('#puppet');if(p){p.classList.remove('lower');p.classList.add('raise');setTimeout(()=>p.classList.remove('raise'),510);}lockControls(false);save();}
function finish(){if(!test){showCampaignEnd();return;}s.finished=true;save();showModal(bi('Campaign complete!','캠페인 완료!'),'<div class="handover">'+pic('enemy-dragon')+'<p>'+bi('All four floors are available. This is the exploration preview; the full dragon battle and story ending will be connected later.','4층 탐험 체험판 완료! 실제 드래곤 전투와 이야기 결말은 추후 추가돼요.')+'</p></div>',(test?btn('DM controls','테스트 설정','test-rooms','primary'):btn('Return to setup','설정으로','setup'))+'<a class="action-link primary" href="'+(test?'dm-hub.html':'index.html')+'">'+bi(test?'DM Hub':'Book hub',test?'테스트 메뉴':'책 메뉴')+'</a>','finished');}
function clearActivityIntro(){activityIntro=null;const el=$('#activity-intro');if(el){el.hidden=true;el.innerHTML='';}$('#arena')?.classList.remove('hazard-shake');}
function startActivityIntro(){if(activityIntro||activeModal||!D.get(s)||!objectAvailable())return;const d=D.get(s);activityIntro={def:d,room:s.room,floor:s.floorNumber,start:performance.now(),duration:d.risk?950:1200,risk:d.risk};const el=$('#activity-intro');if(el){el.hidden=false;el.innerHTML=d.risk?'':Array.from({length:5},(_,i)=>'<img class="question-puppet" style="--i:'+i+';--turn:'+([-12,9,-4,11,-8][i])+'deg" src="'+A+'explore/stage-games/question-'+(i%4)+'.webp" alt="" draggable="false">').join('');}
 if(d.risk){$('#arena')?.classList.add('hazard-shake');effect('ambush');}else effect('key');lockControls(true);}
function updateActivityIntro(ms){if(!activityIntro||activeModal)return;const i=activityIntro;if(i.floor!==s.floorNumber||i.room!==s.room){clearActivityIntro();return;}if(ms-i.start>=i.duration){clearActivityIntro();beginActivity(i.def);}}
function beginActivity(def=D.get(s),isLab=false){
 if(!def)return;challenge={def,mode:def.mode,chosen:[],needed:E.countFor(def.mode,s.config.players),lab:isLab};
 if(['party','secret'].includes(def.mode))challenge.chosen=Array.from({length:s.config.players},(_,i)=>s.heroes.find(h=>h.owner===i+1));
 chooseChallenge();
}
function chooseChallenge(){
 const c=challenge,d=c.def,all=['party','secret'].includes(c.mode),chosenOwners=c.chosen.map(h=>h.owner);
 showModal(bi(d.name,d.ko),'<div class="activity-select"><img class="activity-preview" src="'+A+'explore/activities/'+d.art+'.webp?v=20261230-11" alt=""><div><div class="activity-format">'+bi(({solo:'Solo',duo:'Partner',trio:'Three players',party:'Whole party',secret:'Secret votes'})[d.mode],D.modes[d.mode])+'</div><p>'+bi(d.desc,d.descKo)+'</p><p>'+bi('Each missing star costs 5 party HP.','별 하나가 부족할 때마다 파티 체력 5 감소.')+'</p>'+(all?'<p>'+bi(c.mode==='party'?'Everyone helps. The current leader controls the screen.':'Each student comes up alone. Others look away.',c.mode==='party'?'모두 힘을 합쳐요. 현재 리더가 조작해요.':'한 명씩 화면 앞으로 나오고 나머지는 보지 않아요.')+'</p>':'<p>'+bi('Gold border = easier challenge. Greyed-out players have already had a turn.','금색 테두리 = 쉬운 도전. 회색 학생은 이미 참여했어요.')+'</p>')+'</div></div>'+(all?'':'<div class="hero-choice activity-heroes">'+s.heroes.map(h=>{const selected=c.chosen.some(x=>x.id===h.id),ok=selected||E.canSelect(s,chosenOwners,h.owner,c.mode),rec=d.best.includes(h.id);return '<button data-act="challenge-hero" data-id="'+h.id+'" class="'+(rec?'recommended ':'')+(selected?'selected':'')+'" style="--role:'+C.byClass[h.id].color+'" '+(!ok?'disabled':'')+'>'+pic(h.id)+'<strong>P'+h.owner+' · '+C.byClass[h.id].name+'</strong><small>'+C.byClass[h.id].ko+'</small>'+(rec?'<small>★ Easier / 쉬움</small>':'')+'</button>';}).join('')+'</div>'),btn(c.lab?'Back to lab':'Back away',c.lab?'테스트 메뉴':'물러나기',c.lab?'puzzle-lab':'retreat-risk')+btn('Teacher: skip','선생님: 건너뛰기','challenge-skip','secondary')+btn('Start challenge →','도전 시작','challenge-start','primary',c.chosen.length!==c.needed?'disabled':''),'challenge');
}
function startChallenge(){
 const c=challenge;if(!c||c.chosen.length!==c.needed)return;
 if(!test&&!c.lab)L.pending(s,'activity',{id:c.def.id,owners:c.chosen.map(h=>h.owner),mode:c.mode});save();const trial=D.makeTrial(c.def,s,c.chosen);showModal('','<div id="activity-stage"></div>','','activity-play');modal.classList.add('activity-modal');updateAudio();activitySession=(typeof PaperFinaleGames!=='undefined'&&PaperFinaleGames.has(trial.id)?PaperFinaleGames:typeof PaperCavernGames!=='undefined'&&PaperCavernGames.has(trial.id)?PaperCavernGames:typeof PaperForestGames!=='undefined'&&PaperForestGames.has(trial.id)?PaperForestGames:typeof PaperStageGames!=='undefined'&&PaperStageGames.has(trial.id)?PaperStageGames:typeof PaperQuestGames!=='undefined'&&PaperQuestGames.has(trial.id)?PaperQuestGames:PaperActivity).start($('#activity-stage'),trial,(r,skip)=>endChallenge(skip,r),effect);if(!test)attachActivityTools();
}
function endChallenge(skip=false,r=null){
 const c=challenge;if(!c)return;activitySession?.destroy();activitySession=null;modal.classList.remove('activity-modal');
 const dmg=skip?0:r?.damage??25,stars=skip?0:r?.stars??0,prev=s.hp;
 if(!c.lab){if(!test){const p=L.pending(s,'activity',{id:c.def.id,owners:c.chosen.map(h=>h.owner),mode:c.mode});p.owners=c.chosen.map(h=>h.owner);const after=L.hp(s.hp-dmg);p.result={status:skip?'skip':after<=0?'loss':'win',hp:after,stars,activity:r,skip};if(after<=0&&!skip){s.hp=0;L.loss(s);save();updateHUD();recovery();return;}L.settle(s,E,D);save();updateHUD();}else{s.hp=Math.max(0,s.hp-dmg);E.complete(s,s.room);if(!skip)E.record(s,c.chosen.map(h=>h.owner),c.mode);D.recordResult(s,c.def,r,skip);save();updateHUD();}}
 else labLast={id:c.def.id,stars,dmg,skip};
 showModal(bi(skip?'Activity skipped':c.def.name+' complete!',skip?'활동 건너뛰기':'도전 완료!'),'<div class="activity-result"><img src="'+A+'explore/activities/'+c.def.art+'.webp?v=20261230-11" alt=""><div>'+(skip?'<h3>'+bi('No HP lost.','체력이 줄지 않아요.')+'</h3>':'<div class="result-stars">'+Array.from({length:5},(_,i)=>'<span class="'+(i<stars?'earned':'')+'">★</span>').join('')+'</div><h3>'+bi(stars+' / 5 stars',stars+' / 5 별')+'</h3><p>'+bi((r?.correct??0)+' / '+(r?.total??0)+' completed','완료 '+(r?.correct??0)+' / '+(r?.total??0))+'</p><div class="result-hp">'+bi(c.lab?'Test damage: −'+dmg+' HP':prev+' → '+s.hp+' HP'+(dmg?' (−'+dmg+')':''),c.lab?'테스트 피해량 '+dmg:'파티 체력')+'</div>')+'</div></div>',btn(c.lab?'Back to puzzle lab →':'Continue →',c.lab?'퍼즐 테스트':'계속',c.lab?'puzzle-lab':s.hp<=0?'defeat':'new-navigator','primary'),'activity-done');if(c.lab)setTimeout(()=>{if(activeModal==='activity-done'&&challenge===c)puzzleLab();},3500);
}
function puzzleLab(){
 if(!test){dmHub();return;}activitySession?.destroy();activitySession=null;modal.classList.remove('activity-modal');challenge=null;
 const tabs=E.FLOORS.map(f=>btn(f.number+'. '+f.name,f.ko,'lab-floor',labFloor===f.number?'primary':'secondary','data-floor="'+f.number+'"')).join('');
 const modes={solo:['Solo','개인'],duo:['Duo','2인'],trio:['Trio','3인'],party:['Party','파티'],secret:['Secret','비밀']};
 const items=D.catalogue.filter(d=>d.floor===labFloor).map(d=>{const mode=modes[d.mode]||[d.mode,''];return '<button data-act="lab-activity" data-id="'+d.id+'" class="lab-activity rebuilt '+(d.risk?'lab-risk':'lab-puzzle')+'"><img src="'+A+'explore/activities/'+d.art+'.webp?v=20261230-11" alt=""><span class="lab-tile-copy"><strong>'+bi(d.name,d.ko)+'</strong><span class="lab-tile-meta">'+(d.risk?'Hazard / 위험':'Puzzle / 퍼즐')+' · '+mode.join(' / ')+'</span></span></button>';}).join('');
 showModal(bi('Puzzle & hazard lab','퍼즐 및 위험 테스트'),'<div class="lab-settings"><label>'+bi('Students','학생 수')+' <select id="lab-players">'+Array.from({length:9},(_,i)=>'<option value="'+(i+2)+'" '+(i+2===labPlayers?'selected':'')+'>'+(i+2)+'</option>').join('')+'</select></label><label>'+bi('Difficulty','난이도')+' <select id="lab-difficulty">'+['easy','medium','hard'].map(x=>'<option '+(labDifficulty===x?'selected':'')+' value="'+x+'">'+x+' / '+({easy:'쉬움',medium:'보통',hard:'어려움'})[x]+'</option>').join('')+'</select></label></div><div class="lab-tabs">'+tabs+'</div>'+(labLast?'<p class="lab-last">'+bi('Last test: '+D.byId[labLast.id].name+' · '+(labLast.skip?'Skipped':labLast.stars+'/5 stars · '+labLast.dmg+' HP'),'마지막 테스트')+'</p>':'')+'<div class="lab-activities">'+items+'</div>',btn('Exploration controls','탐험 설정','test-lab-back')+'<a class="action-link" href="dm-hub.html?v=20261231-23">'+bi('DM Hub','테스트 메뉴')+'</a>','lab');
}
function launchLab(id){
 if(!test||!D.byId[id])return;const d=D.byId[id],preferred=[...d.best,...C.CLASSES.map(h=>h.id)].filter((v,i,a)=>a.indexOf(v)===i);
 const party=labPlayers<=3?Math.min(6,labPlayers*2):labPlayers;cfg={...cfg,players:labPlayers,party,difficulty:labDifficulty};s=E.newState(cfg,C.heroesFrom(preferred.slice(0,party),labPlayers));E.enterFloor(s,d.floor);D.ensure(s);D.demo(s);s.activityPlan[d.floor+':'+d.room]=d.id;mount();jump(d.room,faceInto(d.room),false);beginActivity(d,true);
}
function dmHub(){
 if(activitySession){activitySession.teacher();return;}
 const items=[
  ['Combat testing','전투 테스트','paper/barbarian','combat.html?v=20261231-23&practice=1&from=dm'],
  ['Monster information','몬스터 정보','paper/enemy-ghost','combat.html?v=20261231-23&practice=1&lab=monsters&from=dm'],
  ['Combat mini-games','전투 미니 게임','paper/archer','combat.html?v=20261231-23&practice=1&lab=minis&from=dm'],
  ['Exploration testing','탐험 테스트','explore/back-barbarian','exploration.html?v=20261231-23&test=1'],
  ['Puzzles & hazards','퍼즐 및 위험 테스트','explore/activities/finale-dream','exploration.html?v=20261231-23&test=1&lab=puzzles'],
  ['Cutscene hub','이야기 극장','theatre/stage-frame','dm-cutscenes.html?v=20261231-23']
 ];
 const tiles=items.map(([en,ko,art,url])=>'<a class="dm-popup-tile" target="_blank" rel="noopener" href="'+url.replace(/&/g,'&amp;')+'"><img src="'+A+art+'.webp" alt=""><span>'+bi(en,ko)+'</span><b aria-hidden="true">→</b></a>').join('');
 showModal(bi('DM Hub','던전 테스트'),'<p>'+bi('Testing opens separately. Your exploration stays paused.','테스트는 별도 창에서 열려요. 현재 탐험은 일시 정지돼요.')+'</p><div class="dm-grid dm-popup-grid">'+tiles+'</div>',btn('Resume','계속','close','primary')+(s&&view==='explore'?btn('Campaign controls','캠페인 설정','teacher'):'')+'<a class="action-link" target="_blank" rel="noopener" href="dm-hub.html?v=20261231-23">'+bi('Full DM Hub','전체 테스트 메뉴')+'</a>','dm');
}
let teacherBack=null;function teacher(){if(activeModal!=='teacher')teacherBack=activeModal?{kind:activeModal,html:modal.innerHTML}:null;if(activitySession){activitySession.teacher();return;}if(view!=='explore'){dmHub();return;}showModal(bi('Teacher controls','선생님 설정'),'<p>'+bi('The game is paused.','게임이 일시 정지되었어요.')+'</p><div class="dm-grid">'+btn('Skip current activity','현재 활동 건너뛰기','skip-current')+btn('Restore party HP','파티 체력 회복','heal-party')+btn('Grant floor key','현재 층 열쇠 지급','grant-key')+btn('Reset participation','참여 순서 초기화','reset-rotation')+btn('Retry room activity','방 활동 다시 시도','retry-room')+btn('Skip to next floor','다음 층으로 건너뛰기','teacher-next')+btn('Save and exit','저장 후 종료','save-exit')+btn('DM Hub','테스트 메뉴','dm')+(!test?btn('End adventure','모험 종료','end-adventure'):'')+'</div>'+(!test?'<div class="teacher-options"><p>'+bi('Difficulty · '+L.ensure(s).difficulty,'난이도')+'</p><div class="row">'+['easy','medium','hard'].map(v=>btn(v,({easy:'쉬움',medium:'보통',hard:'어려움'})[v],'teacher-difficulty',s.run.difficulty===v?'primary':'secondary','data-value="'+v+'"')).join('')+'</div><p>'+bi('Change leader','리더 변경')+'</p><div class="row leader-options">'+s.heroes.map(h=>btn(pic(h.id)+'P'+h.owner,C.byClass[h.id].ko,'teacher-leader',h.id===s.navigatorHero?'primary':'secondary','data-id="'+h.id+'"')).join('')+'</div></div>':'')+'<p>'+bi('Party HP: '+s.hp+' · Set HP:','파티 체력 설정:')+' <input type="range" id="teacher-hp" min="1" max="100" value="'+s.hp+'" style="accent-color:#88482f;width:40%"></p>',btn('Resume','계속','teacher-resume','primary'),'teacher');}
// Campaign handover: the parent keeps its fullscreen session while combat uses its own page.
function prepareBattle(entry){
 const r=L.ensure(s),p=L.pending(s,'combat',{monster:entry.monster,boss:entry.boss});
 if(!save()){showModal(bi('Cannot save campaign','저장할 수 없어요'),'<p>Enable browser storage before starting combat. / 브라우저 저장을 허용해 주세요.</p>',btn('Try again','다시 시도','launch-battle','primary'),'storage');return;}
 if(entry.boss&&entry.monster!=='dragon'&&!p.clueAnswered){
  const ids=D.shuffled([entry.monster,...D.shuffled(E.MOB_IDS.filter(id=>id!==entry.monster),Math.random).slice(0,3)],Math.random);
  showModal(bi('Who guards the gate?','문을 지키는 몬스터는?'),'<div class="clue-sheet">'+clueMarkup(s.notes.filter(n=>n.floor===s.floorNumber).flatMap(n=>n.clues||L.noteClues(s,E,n.room)))+'</div><div class="hero-choice boss-choices">'+ids.map(id=>'<button data-act="boss-answer" data-id="'+id+'">'+pic('enemy-'+id)+'<strong>'+bi(C.byMonster[id].name,C.byMonster[id].ko)+'</strong></button>').join('')+'</div>',btn('Teacher: skip clue','선생님: 단서 건너뛰기','reveal-boss'),'boss-clue');return;
 }
 if(entry.boss&&entry.monster!=='dragon'&&!p.revealed){hideModal();startAmbush();return;}
 launchBattle();
}
function launchBattle(){
 const p=L.ensure(s).pending;if(!p||p.kind!=='combat')return;
 p.clueAnswered=true; if(!save()){toast('Save failed. / 저장 실패');return;}
 hideModal();dismissAmbush();renderer?.destroy?.();renderer=null;motion=null;view='combat';audio.pause();stopStageAudio();
 screen.innerHTML='<iframe class="campaign-combat" id="campaign-combat" title="Dragon’s Dungeon combat" allow="fullscreen; autoplay" allowfullscreen src="combat.html?v='+L.VERSION+'&amp;campaign='+encodeURIComponent(p.token)+'"></iframe>';
}
function resumeCampaign(){
 const old=L.load(localStorage);if(!E.valid(old)){setup();return;}
 s=old;s.config.planSeconds=0;cfg={...old.config};
 for(const n of s.notes||[])if(!n.clues){const layout=s.campaign[n.floor-1],f=E.floor({floorNumber:n.floor,routeLength:s.routeLength});if(layout&&f)n.clues=L.noteClues({...s,floorNumber:n.floor,exitBoss:layout.boss,encounters:layout.regular.map((monster,i)=>({monster,room:f.spawns[i]}))},E,n.room);}
 const r=L.ensure(s),p=r.pending;if(r.storyIntro==='pending'&&r.status==='active'&&!s.finished&&!p&&s.floorNumber===1){storyIntro();return;}
 if(s.finished&&r.status==='complete'&&r.victoryTheatre==='pending'){showCampaignEnd();return;}
 if(r.floorTheatre?.status==='pending'&&r.status==='active'&&!s.finished&&!p&&({castle:2,cavern:3,volcano:4})[r.floorTheatre.act]===s.floorNumber){storyIntro(false,r.floorTheatre.act,r.floorTheatre.monster);return;}mount();
 if(s.finished||r.status!=='active'){showCampaignEnd();return;}
 if(p?.result){receiveResult();return;}
 if(p?.kind==='combat'){prepareBattle({monster:p.monster,boss:p.boss});return;}
 if(p?.kind==='activity'){s.hp=p.startHP;r.pending=null;save();roomAction();return;}
 if(r.handover){handover();return;}roomAction();
}
function receiveResult(){
 const p=L.ensure(s).pending;if(!p?.result)return;
 if(p.result.status==='loss'){s.hp=0;L.loss(s);save();updateHUD();recovery();return;}
 const wasBoss=p.boss,monster=p.monster,prev=p.result.hp,stars=p.result.stars,skipped=p.result.status==='skip';
 L.settle(s,E,D);save();updateHUD();
 if(s.finished){showCampaignEnd();return;}
 showModal(bi(skipped?'Encounter skipped':wasBoss?'Boss defeated!':'Encounter complete!',skipped?'전투 건너뛰기':wasBoss?'보스 전투 완료!':'전투 완료!'),'<div class="handover">'+pic('enemy-'+monster)+'<p>'+bi('Party HP: '+prev+' → '+s.hp,'파티 체력: '+prev+' → '+s.hp)+'</p><p>'+bi(stars+'/5 stars',stars+'/5 별')+'</p>'+(wasBoss?'<p>'+bi('The next-floor portal is open.','다음 층 포털이 열렸어요.')+'</p>':'')+'</div>',btn('Continue →','계속','new-navigator','primary'),'activity-done');
}
window.addEventListener('message',e=>{if(view!=='combat'||e.source!==$('#campaign-combat')?.contentWindow||e.origin!==location.origin)return;const r=s.run;if(e.data?.token!==r.pending?.token)return;if(e.data.type==='campaign-fullscreen'){$('#fullscreen').onclick();return;}if(!['campaign-return','campaign-exit'].includes(e.data.type))return;const saved=L.load(localStorage);if(saved?.run?.id!==r.id)return;s=saved;cfg={...s.config};audioSettings=read('bookcamp-dungeon-papercraft-5-sound',audioSettings);view='explore';if(e.data.type==='campaign-exit'){s=null;setup();return;}mount();receiveResult();});
function recovery(){showModal(bi('The party needs a rest','파티가 쉬어야 해요'),'<p>'+bi('Emma can retry the challenge, continue at 50 HP, or end the adventure.','다시 도전하거나 체력 50으로 계속하거나 모험을 종료할 수 있어요.')+'</p>',btn('Retry','다시 도전','recover-retry','primary')+btn('Continue at 50 HP','체력 50으로 계속','recover-continue')+btn('End adventure','모험 종료','recover-end'),'defeat');}
function recover(choice){const p=L.ensure(s).pending;if(!p?.result)return;if(choice==='retry'){L.settle(s,E,D,'retry');save();updateHUD();if(p.kind==='combat')launchBattle();else{L.ensure(s).pending=null;save();hideModal();beginActivity(D.byId[p.id]);}return;}L.settle(s,E,D,choice);save();updateHUD();if(s.finished)showCampaignEnd();else handover();}
function endAdventure(){const r=L.ensure(s);r.status='ended';r.finishedAt??=Date.now();s.finished=true;r.pending=null;save();showCampaignEnd();}
function showCampaignEnd(){
 const r=L.ensure(s);s.finished=true;save();
 if(r.status==='complete'&&r.victoryTheatre==='pending'){storyIntro(false,'victory');return;}
 view='finished';renderer?.destroy?.();renderer=null;stopStageAudio();audio.pause();
 const result=L.summary(s,D),time=result.elapsed===null?'—':Math.floor(result.elapsed/60)+'m '+String(result.elapsed%60).padStart(2,'0')+'s';
 const metric=(value,en,ko)=>'<div class="victory-metric"><b>'+value+'</b><span>'+bi(en,ko)+'</span></div>';
 const stat=(value,en,ko)=>'<span><b>'+Math.round(value)+'</b> '+en+'<small>'+ko+'</small></span>';
 const cards=Array.from({length:s.config.players},(_,i)=>{const owner=i+1,v=s.activityStats[owner],hs=s.heroes.filter(h=>h.owner===owner);
  const contributions=[[v.damage,'Damage','공격'],[v.prevented,'Blocked','방어'],[v.healed,'Healed','회복']].filter(a=>a[0]>0);
  return '<article class="victory-player" style="--player-border:'+C.byClass[hs[0]?.id]?.color+'"><div class="victory-portraits">'+hs.map(h=>pic(h.id)).join('')+'</div><h3>'+bi('Player '+owner,'학생 '+owner)+'</h3><div class="victory-personal">'+stat(v.stars,'★','획득한 별')+stat(v.walk,'Rooms','이동한 방')+stat(v.activities,'Puzzles & risks','퍼즐과 위험')+stat(v.combatMoves,'Battle moves','전투 행동')+contributions.map(a=>stat(...a)).join('')+'</div></article>';
 }).join('');
 const stars=Array.from({length:5},(_,i)=>'<span class="'+(i<result.stars?'earned':'unearned')+'">★</span>').join('');
 showModal(bi(result.won?'Adventure complete!':'Adventure ended',result.won?'모험 완료!':'모험 종료'),'<div class="victory-report"><section class="victory-banner"><div class="victory-rating"><div class="victory-stars" aria-label="'+result.stars+' of 5 stars">'+stars+'</div><b>'+bi('Team rating','팀 평가')+'</b></div><div class="victory-metrics">'+metric(result.hp+'/100','Party HP','파티 체력')+metric(result.monsters,'Monsters','물리친 몬스터')+metric(result.puzzles,'Puzzles','퍼즐 완료')+metric(result.hazards,'Hazards','위험 통과')+metric(time,'Elapsed time','경과 시간')+'</div></section><div class="victory-section-title">'+bi('Every hero’s contribution','모든 영웅의 활약')+'</div><div class="victory-players" style="--columns:'+Math.min(5,s.config.players)+';--rows:'+Math.ceil(s.config.players/5)+'">'+cards+'</div></div>',btn('Return to setup','설정으로','setup','primary')+'<a class="action-link" href="index.html?v=20261231-23">'+bi('Book hub','책 메뉴')+'</a>','finished');
}

function skipCampaignRoom(){const r=L.ensure(s),ob=objectAvailable();if(r.pending?.result?.status==='loss'){recover('continue');return;}if(ob==='encounter'){const enc=E.encounterAt(s,s.room);const p=L.pending(s,'combat',{monster:enc.monster,boss:enc.boss});D.event(s,'monster',{id:enc.monster,boss:enc.boss});p.result={status:'skip',hp:s.hp,stars:0,ratings:[]};L.settle(s,E,D);}else if(ob==='risk'||ob==='puzzle'){const d=D.get(s),p=L.pending(s,'activity',{id:d.id,owners:[],mode:d.mode});p.result={status:'skip',hp:s.hp,stars:0,skip:true};L.settle(s,E,D);}else if(['key','note','campfire'].includes(ob)){E.visitObject(s,ob);if(ob==='note')recordNote();r.handover=true;}else if(ob==='exit'){nextFloor();return;}else{hideModal();return;}save();updateHUD();if(s.finished)showCampaignEnd();else handover();}
function attachActivityTools(){const panel=$('#activity-stage')?.querySelector('.sg-pause section,.activity-pause>div');if(!panel)return;panel.insertAdjacentHTML('beforeend','<div class="campaign-activity-tools">'+(activitySession.timed?'<button data-campaign-tool="extend">+30 sec / 30초 추가</button>':'')+'<button data-campaign-tool="heal">+25 HP / 체력 회복</button><button data-campaign-tool="lower">−10 HP / 체력 감소</button><button data-campaign-tool="easy">Easy / 쉬움</button><button data-campaign-tool="medium">Medium / 보통</button><button data-campaign-tool="hard">Hard / 어려움</button><button data-campaign-tool="save">Save &amp; exit / 저장 후 종료</button></div><label class="next-leader-label">Next leader · 다음 리더 <select data-campaign-leader><option value="">Normal rotation / 순서대로</option>'+s.heroes.map(h=>'<option value="'+h.id+'" '+(s.run.nextLeader===h.id?'selected':'')+'>P'+h.owner+' · '+C.byClass[h.id].name+' / '+C.byClass[h.id].ko+'</option>').join('')+'</select></label>');panel.addEventListener('change',e=>{if(e.target.matches('[data-campaign-leader]')){s.run.nextLeader=e.target.value||null;save();}});panel.addEventListener('click',e=>{const k=e.target.closest('[data-campaign-tool]')?.dataset.campaignTool;if(k==='extend'){activitySession.extend?.(30);toast('30 seconds added. / 30초 추가');}else if(k==='heal'||k==='lower'){s.hp=Math.max(1,L.hp(s.hp+(k==='heal'?25:-10)));L.ensure(s).pending.startHP=s.hp;save();toast('Party HP: '+s.hp);}else if(k==='skip'){endChallenge(true);}else if(['easy','medium','hard'].includes(k)){L.difficulty(s,k);cfg.difficulty=k;save();toast('Difficulty applies to the next challenge. / 다음 도전부터 적용돼요.');}else if(k==='save'){save();activitySession.destroy();activitySession=null;s=null;setup();}});}
// All test floors share these controls, without writing class campaign saves.
let layoutDraft=null,jumpDraft='entry';
function testRooms(fresh=true){
 if(!test||!s)return;const f=F();
 if(fresh||!layoutDraft){layoutDraft={a:s.encounters[0]?.monster||'',b:s.encounters[1]?.monster||'',boss:s.exitBoss||''};jumpDraft=s.room;}
 const opts=(key,label,room,ko)=>{
  const selected=layoutDraft[key],noneLabel=key==='boss'?'Portal only · 포털만':'None · 없음';
  const choices=[...(key==='a'||key==='b'&&s.floorNumber===3?[]:[['',noneLabel]]),...(key==='boss'?[['random','Random boss · 무작위 보스']]:[]),...E.MOB_IDS.map(id=>[id,C.byMonster[id].name+' · '+C.byMonster[id].ko])];
  const actual=key==='boss'?s.exitBoss:s.encounters[key==='a'?0:1]?.monster;
  const state=actual===selected&&s.encounterCleared.includes(room)?' · Defeated / 처치됨':'';
  return '<div class="dm-encounter"><label for="test-layout-'+key+'">'+bi(label,ko)+'</label><div class="dm-encounter-choice">'+(E.MOB_IDS.includes(selected)?pic('enemy-'+selected):selected==='random'?'<span class="dm-encounter-icon">?</span>':key==='boss'?'<img alt="" src="'+A+'explore/portal.webp">':'<span class="dm-encounter-icon">—</span>')+'<select id="test-layout-'+key+'" data-layout-key="'+key+'" aria-label="'+label+' / '+ko+'">'+choices.map(([id,name])=>'<option value="'+id+'" '+(id===selected?'selected ':'')+(E.MOB_IDS.includes(id)&&Object.entries(layoutDraft).some(([k,v])=>k!==key&&v===id)?'disabled':'')+'>'+name+'</option>').join('')+'</select></div><small class="dm-encounter-room">'+f.byId[room].name+' · '+f.byId[room].ko+state+'</small></div>';
 };
 const selector='<div class="dm-floor-grid">'+E.FLOORS.map(d=>'<button class="'+(s.floorNumber===d.number?'primary':'secondary')+'" data-act="test-floor" data-floor="'+d.number+'"><img src="'+A+'explore/'+(d.theme==='castle'?'wall':d.theme+'-sky-hd')+'.webp" alt="">'+bi(d.number+'. '+d.name,d.ko)+'</button>').join('')+'</div>';
 const layout=f.number===4?'<div class="dm-dragon">'+pic('enemy-dragon')+'<strong>'+bi('Final boss — Dragon','최종 보스 — 드래곤')+'</strong></div>':'<div class="dm-encounter-grid">'+opts('a','Monster 1',f.spawns[0],'몬스터 1')+opts('b','Monster 2',f.spawns[1],'몬스터 2')+opts('boss','Boss / portal','gate','보스 / 포털')+'</div>';
 const variantControls='<h3>Activity variants · 활동 종류</h3><div class="test-variants">'+Array.from(new Set(D.catalogue.filter(d=>d.floor===f.number).map(d=>d.room))).map(room=>'<label>'+f.byId[room].name+'<select data-activity-room="'+room+'">'+D.catalogue.filter(d=>d.floor===f.number&&d.room===room).map(d=>'<option value="'+d.id+'" '+(D.get(s,room)?.id===d.id?'selected':'')+'>'+d.name+' · '+d.ko+'</option>').join('')+'</select></label>').join('')+'</div>';
 const tools='<div class="dm-grid test-grid">'+btn(mapRevealed?'Restore map fog':'Reveal full map',mapRevealed?'지도 안개 복원':'전체 지도 보기','reveal-map')+(f.lock?btn('Grant floor key','현재 층 열쇠 지급','grant-test-key')+btn('Complete map · return portal','지도 완료 · 귀환 포털','test-return'):'')+btn(f.number===4?'Jump to dragon':'Preview locked chamber',f.number===4?'드래곤으로 이동':'잠긴 방 미리 보기','test-next')+btn('Puzzle testing','퍼즐 테스트','puzzle-lab')+btn('Change test party','테스트 파티 변경','setup')+'</div>';
 const typeLabel=r=>({risk:'Hazard',puzzle:'Puzzle',note:'Letter',campfire:'Camp',key:'Key',encounter:'Monster',exit:'Boss / portal',dragon:'Dragon'})[r.object]||'Passage';
 const sorted=[...f.rooms].sort((a,b)=>Number(!a.object)-Number(!b.object)||b.z-a.z);
 showModal(bi('Exploration testing · Floor '+f.number,'탐험 테스트 · '+f.number+'층'),selector+layout+variantControls+'<div class="dm-test-actions">'+(f.number!==4?btn('Apply & explore →','적용 및 탐험','apply-layout','primary')+btn('Randomise','무작위 배치','randomise-layout'):'')+btn('Reset encounters','몬스터 다시 등장','reset-test-encounters')+btn('Reset floor','층 초기화','reset-test-floor')+'</div><h3>Floor tools · 층 테스트</h3>'+tools+'<div class="dm-jump"><label for="jump-room">'+bi('Jump to room','방으로 이동')+'</label><select id="jump-room" data-jump-room="1">'+sorted.map(r=>'<option value="'+r.id+'" '+(r.id===jumpDraft?'selected':'')+'>'+r.name+' · '+r.ko+' ('+typeLabel(r)+')</option>').join('')+'</select>'+btn('Go →','이동','jump-selected','primary')+'</div><p class="dm-test-note">'+bi('Floor buttons start that floor fresh. Apply monster changes to keep progress.','층 선택은 해당 층을 새로 시작해요. 몬스터만 바꾸면 탐험 기록이 유지돼요.')+'</p>',btn('Close','닫기','close','primary'),'test');
}
function chooseTestMonster(key,value){
 if(!test||activeModal!=='test'||!layoutDraft||s.floorNumber===4||!['a','b','boss'].includes(key))return;
 if(!(E.MOB_IDS.includes(value)||!value&&key!=='a'&&!(key==='b'&&s.floorNumber===3)||key==='boss'&&value==='random'))return;
 if(E.MOB_IDS.includes(value)&&Object.entries(layoutDraft).some(([k,v])=>k!==key&&v===value))return;
 layoutDraft[key]=value;testRooms(false);
}
function currentLayout(){return {floor:s.floorNumber,regular:s.encounters.map(e=>e.monster),boss:s.exitBoss};}
function refreshTestLayout(message){testLayouts[s.floorNumber]=currentLayout();layoutDraft=null;hideModal();updateHUD();toast(message);if(E.encounterAt(s,s.room))startAmbush();}
function applyTestLayout(){if(!test||activeModal!=='test'||!layoutDraft||s.floorNumber===4)return;const regular=[layoutDraft.a,layoutDraft.b].filter(Boolean),boss=E.resolveTestBoss(regular,layoutDraft.boss);E.replaceLayout(s,regular,boss);refreshTestLayout('Monster layout updated. / 몬스터 배치 변경 완료.');}
function randomiseTestLayout(){if(!test||activeModal!=='test'||s.floorNumber===4)return;const layout=E.generateCampaign()[s.floorNumber-1];E.applyLayout(s,layout.regular,layout.boss);refreshTestLayout('New random encounters. / 무작위 몬스터 배치 완료.');}
function faceInto(id){return F().approach(id);}
function jump(id,facing=faceInto(id),trigger=true){
 if(!F().byId[id])return false;
 if(id==='gate'&&F().lock&&!s.unlocked.includes(F().lock)){toast('Unlock the gate first. / 먼저 문을 열어요.');return false;}
 E.travel(s,id,facing);cam=cameraFor(id,facing*Math.PI/2);motion=null;dismissAmbush();clearActivityIntro();hideModal();if(s.floorNumber===4&&id!=='gate'){resetMountainStorm();setMusic(F().music);}updateHUD();save();if(trigger)roomAction();return true;
}
function grantKey(){const lock=F().lock;if(lock&&!s.keys.includes(lock))s.keys.push(lock);}
function jumpTest(id){if(!test||!F().byId[id])return;if(id==='gate'&&F().lock){grantKey();E.unlock(s,F().lock);}jump(id);}
function switchTestFloor(n){
 if(!test||!E.floor(n))return;testLayouts[s.floorNumber]=currentLayout();layoutDraft=null;challenge=null;
 s.keys=s.keys.filter(c=>c!==E.floor(n).lock);s.notes=s.notes.filter(note=>note.floor!==n);s.hp=100;
 E.enterFloor(s,n,testLayouts[n]||s.campaign[n-1]);mapRevealed=false;mount();
}
function resetTest(){if(test)switchTestFloor(s.floorNumber);}
function dispatch(a,b){if((ambush||transitioning)&&!['clear-encounter'].includes(a))return;tapSound();switch(a){
 case 'setting':{let k=b.dataset.key,v=b.dataset.value;setupFocus=k;cfg[k]=['players','party'].includes(k)?+v:v;if(k==='players')cfg.party=C.partyBounds(cfg.players).def;setup();break;}
 case 'choose':heroes=Array(cfg.party).fill(null);seat=0;select();break;
 case 'seat':seat=+b.dataset.i;select();break;
 case 'hero':{let id=b.dataset.id,i=heroes.indexOf(id);if(i>=0&&i!==seat)seat=i;else if(i===seat)heroes[seat]=null;else{heroes[seat]=id;let n=heroes.findIndex(x=>!x);if(n>=0)seat=n;}select();break;}
 case 'start':start();break;case 'setup':setup();break;
 case 'resume':resumeCampaign();break;
 case 'forward':case 'back':case 'left':case 'right':move(a);break;
 case 'door':door();break;
 case 'inventory':openInventory();break;case 'map':showModal(bi('Map · '+roomCount(),'지도'),'<canvas id="large-map" class="map-big"></canvas>',btn('Close','닫기','close','primary'),'map');drawMap($('#large-map'));break;
 case 'object':object(b.dataset.type);break;case 'clear-encounter':{if(!test)return;const entry=E.encounterAt(s,s.room);dismissAmbush();if(entry){E.clearEncounter(s,s.room);if(entry.monster==='dragon'){finish();break;}if(entry.boss){effect('portal');toast('Portal revealed! / 포털이 열렸어요!');}save();updateHUD();handover();}else hideModal();break;}case 'retreat-risk':challenge=null;if(!test&&s.run?.pending?.kind==='activity')s.run.pending=null;{const dest=F().byId[retreatRoom]&&retreatRoom!==s.room?retreatRoom:F().edges.find(e=>e.includes(s.room))?.find(id=>id!==s.room)||'entry';jump(dest,faceInto(dest),false);}break;
 case 'new-navigator':handover();break;case 'ready':ready();break;case 'navigator-hero':if(s.heroes.some(h=>h.owner===s.navigator&&h.id===b.dataset.id)){s.navigatorHero=b.dataset.id;updateHUD();save();toast(C.byClass[s.navigatorHero].name);}break;
 case 'portal':transitionPortal(false);break;case 'next-portal':transitionPortal(true);break;
 case 'finish':finish();break;case 'teacher-next':if(!test&&s.floorNumber===4){showModal(bi('End the adventure?','모험을 끝낼까요?'),'<p>'+bi('This does not count as beating the dragon.','드래곤을 이긴 것으로 기록되지 않아요.')+'</p>',btn('End adventure','모험 종료','end-adventure')+btn('Back','뒤로','teacher'),'teacher');}else nextFloor();break;case 'close':if(s?.finished)finish();else if(!test&&s?.run?.pending?.result?.status==='loss')recovery();else hideModal();break;case 'dm':dmHub();break;case 'teacher':teacher();break;
 case 'heal-party':{const defeated=activeModal==='defeat';s.hp=100;save();updateHUD();if(defeated)handover();else teacher();break;}case 'grant-key':grantKey();save();updateHUD();teacher();break;
 case 'reset-rotation':s.used=[];save();teacher();break;case 'retry-room':{if(!test){const p=L.ensure(s).pending;if(p?.result?.status==='loss'){recover('retry');break;}if(p?.kind==='activity'){s.hp=p.startHP;L.ensure(s).pending=null;save();}else if(!objectAvailable()){toast('Completed rooms stay completed. / 완료된 방은 유지돼요.');break;}hideModal();roomAction();break;}const ob=F().byId[s.room].object;if(E.encounterAt(s,s.room,true)||ob==='risk'||ob==='puzzle'){E.resetEncounter(s,s.room);if(ob==='risk'||ob==='puzzle')s.completed=s.completed.filter(x=>x!==s.room);save();hideModal();updateHUD();roomAction();}else{toast('Collected items stay collected. / 획득한 물건은 유지돼요.');}break;}
 case 'skip-current':{if(!test){skipCampaignRoom();break;}const ob=objectAvailable();if(ob==='key'||ob==='note'){E.visitObject(s,ob);D.event(s,'object',{id:ob});}else if(ob==='encounter'){const enc=E.encounterAt(s,s.room);D.event(s,'monster',{id:enc.monster,boss:enc.boss});E.clearEncounter(s,s.room);if(s.floorNumber===4&&s.room==='gate'){finish();break;}}else if(ob==='exit'){nextFloor();break;}else if(ob){E.complete(s,s.room);const d=D.get(s);if(d)D.recordResult(s,d,null,true);}save();updateHUD();if(ob)handover();else hideModal();break;}
 case 'save-exit':save();if(test)location.href='index.html';else{s=null;setup();}break;
 case 'test-rooms':if(test&&(!actionBusy()||s.finished))testRooms();break;case 'test-floor':switchTestFloor(+b.dataset.floor);break;case 'jump-selected':jumpTest(jumpDraft);break;
 case 'jump':jumpTest(b.dataset.id);break;
 case 'reveal-map':if(test){mapRevealed=!mapRevealed;drawMap($('#map-canvas'));testRooms(false);}break;
 case 'grant-test-key':if(test){grantKey();updateHUD();testRooms(false);}break;
 case 'reset-test-floor':resetTest();break;
 case 'test-return':if(test&&F().lock){E.completeMap(s);if(s.room==='gate')jump(F().doorRoom,F().direction(F().doorRoom,'gate'),false);else{hideModal();updateHUD();}}break;
 case 'test-next':jumpTest('gate');break;
 case 'test-layout':testRooms();break;
 case 'layout-choice':chooseTestMonster(b.dataset.key,b.dataset.value);break;
 case 'apply-layout':applyTestLayout();break;
 case 'randomise-layout':randomiseTestLayout();break;
 case 'reset-test-encounters':if(test&&activeModal==='test'){s.encounterCleared=[];refreshTestLayout('All monsters reset. / 모든 몬스터 다시 등장.');}break;
 case 'test-lab-back':testRooms();break;
 case 'puzzle-lab':puzzleLab();break;case 'lab-floor':labFloor=+b.dataset.floor;puzzleLab();break;case 'lab-activity':launchLab(b.dataset.id);break;
 case 'challenge-hero':{const h=s.heroes.find(x=>x.id===b.dataset.id),c=challenge,i=c.chosen.findIndex(x=>x.id===h.id);if(i>=0)c.chosen.splice(i,1);else if(E.canSelect(s,c.chosen.map(x=>x.owner),h.owner,c.mode))c.chosen.push(h);chooseChallenge();break;}
 case 'challenge-start':startChallenge();break;case 'challenge-skip':endChallenge(true);break;
 case 'defeat':if(!test){recovery();break;}showModal(bi('Party defeated','파티 패배'),'<p>'+bi('Emma can restore the party or restart the floor.','파티를 회복하거나 층을 다시 시작해요.')+'</p>',btn('Restore HP','체력 회복','heal-party')+btn('Restart floor','다시 시작','restart-floor')+btn('End','종료','finish'),'defeat');break;
 case 'boss-answer':{const p=L.ensure(s).pending;if(!p||p.kind!=='combat'||p.clueAnswered)return;p.clueAnswered=true;p.weakness=b.dataset.id===p.monster;save();showModal(bi(p.weakness?'The monster is weakened!':'The monster is ready!',p.weakness?'몬스터가 약해졌어요!':'몬스터가 준비됐어요!'),'<p>'+bi(p.weakness?'20% less monster HP.':'Fight at normal strength.',p.weakness?'몬스터 체력 20% 감소.':'일반 전투로 진행해요.')+'</p>',btn('Fight →','전투 시작','reveal-boss','primary'),'boss-answer');break;}
 case 'reveal-boss':{const p=L.ensure(s).pending;if(!p)return;p.clueAnswered=true;save();hideModal();startAmbush();break;}
 case 'launch-battle':prepareBattle({monster:L.ensure(s).pending.monster,boss:L.ensure(s).pending.boss});break;
 case 'recover-retry':recover('retry');break;
 case 'recover-continue':recover('continue');break;
 case 'recover-end':recover('end');break;
 case 'teacher-resume':if(s?.run?.pending?.result?.status==='loss'){teacherBack=null;recovery();break;}if(teacherBack){activeModal=teacherBack.kind;modal.innerHTML=teacherBack.html;modal.hidden=false;teacherBack=null;}else{hideModal();roomAction();}break;
 case 'teacher-difficulty':L.difficulty(s,b.dataset.value);cfg.difficulty=b.dataset.value;save();teacher();break;
 case 'teacher-leader':{const h=s.heroes.find(h=>h.id===b.dataset.id);if(h){s.navigator=h.owner;s.navigatorHero=h.id;if(L.ensure(s).handover)L.ensure(s).nextLeader=h.id;save();updateHUD();teacher();}break;}
 case 'end-adventure':endAdventure();break;
 case 'restart-floor':E.enterFloor(s,s.floorNumber);s.hp=100;mount();break;
 }}
document.addEventListener('change',e=>{const key=e.target.dataset?.layoutKey;if(key)chooseTestMonster(key,e.target.value);if(e.target.dataset?.jumpRoom)jumpDraft=e.target.value;if(e.target.id==='lab-players')labPlayers=+e.target.value;if(e.target.id==='lab-difficulty')labDifficulty=e.target.value;if(test&&e.target.dataset?.activityRoom){const room=e.target.dataset.activityRoom,def=D.byId[e.target.value];if(def?.floor===s.floorNumber&&def.room===room){s.activityPlan[s.floorNumber+':'+room]=def.id;s.completed=s.completed.filter(x=>x!==room);}}});document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)dispatch(b.dataset.act,b);});document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('keydown',e=>{if(view==='explore'&&!activeModal&&!e.repeat){const a={ArrowUp:'forward',ArrowDown:'back',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(a){e.preventDefault();move(a);}}});
$('#teacher').onclick=()=>{if(!motion&&!ambush&&!transitioning&&!handoverPending)teacher()};$('#dm').onclick=()=>{if(!motion&&!ambush&&!transitioning&&!handoverPending)dmHub()};$('#fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{});};$('#sound').onclick=()=>{audioSettings.on=!audioSettings.on;updateAudio();};$('#music').oninput=e=>{audioSettings.music=+e.target.value;updateAudio()};$('#effects').oninput=e=>{audioSettings.effects=+e.target.value;updateAudio()};document.addEventListener('input',e=>{if(e.target.id==='teacher-hp'&&s){s.hp=+e.target.value;save();updateHUD();}});window.addEventListener('resize',()=>{if(view==='explore')drawMap($('#map-canvas'));if(activeModal==='map')drawMap($('#large-map'));});window.addEventListener('pagehide',()=>{stopStageAudio();audio.pause();save();});
// Transparent touch targets track the actual projected artwork; no extra action labels.
let lastTargetKey='';
function renderTargets(){const layer=$('#scene-targets');if(!layer)return;const targets=[];
 if(!actionBusy()){
  if(renderer){
   for(const item of renderer.interactives(s,cam)){const box=renderer.bounds(item);if(box)targets.push({...item,box});}
  }else{
   const ob=objectAvailable(),m=E.moveInfo(s);
   if(['key','note','campfire'].includes(ob))targets.push({id:ob,n:ob,box:{left:26,top:34,width:17,height:26},fallback:true});
   if(m.type==='locked')targets.push({id:'door',n:'door',box:{left:43,top:18,width:14,height:46},fallback:true});
   if(E.canContinue(s))targets.push({id:'next',n:'portal',box:{left:43,top:20,width:15,height:40},fallback:true});
   if(E.canPortal(s)&&s.room!=='gate')targets.push({id:'return',n:'portal',box:{left:63,top:23,width:14,height:36},fallback:true});
  }
 }
 const key=targets.map(t=>t.id+':'+!!t.fallback).join('|');if(key!==lastTargetKey||!layer.innerHTML&&targets.length){lastTargetKey=key;layer.innerHTML=targets.map(o=>{const act=o.id==='door'?'door':o.id==='return'?'portal':o.id==='next'?'next-portal':'object',name=sceneNames[o.id].join(' / ');return '<button class="scene-touch '+(o.fallback?'fallback-prop':'')+'" type="button" data-act="'+act+'" data-type="'+o.id+'" data-target="'+o.id+'" aria-label="'+name+'" title="'+name+'">'+(o.fallback?'<img draggable="false" class="'+o.id+'" src="'+A+'explore/'+o.n+'.webp" alt="">':'')+'</button>';}).join('');}
 for(const o of targets){const b=layer.querySelector('[data-target="'+o.id+'"]');if(b)Object.assign(b.style,{left:o.box.left+'%',top:o.box.top+'%',width:o.box.width+'%',height:o.box.height+'%'});}
}
function frame(ms){requestAnimationFrame(frame);if(view!=='explore'||!s)return;if(motion){const t=Math.min(1,(ms-motion.start)/motion.duration);const v=t*t*(3-2*t);for(const k of ['x','z','y','yaw'])cam[k]=motion.from[k]+(motion.to[k]-motion.from[k])*v;if(motion.kind==='turning'){const r=F().byId[s.room];cam.x=r.x*5.4-Math.sin(cam.yaw)*1.25;cam.z=r.z*5.4+Math.cos(cam.yaw)*1.25;}if(motion.kind==='walking'){cam.y+=.025*Math.sin(t*Math.PI*6);let step=Math.floor(t*3);if(step>motion.step){motion.step=step;tapSound();}}if(t>=1){const entering=motion.room!==s.room;if(entering){retreatRoom=s.room;D.walk(s);}E.travel(s,motion.room,motion.facing);cam={...motion.to};$('#puppet').classList.remove('walking','turning');motion=null;updateHUD();save();if(entering)roomAction();}}
 stageStorm(ms);
 if(ambush&&ms-ambush.start>=ambush.duration)endAmbush();updateActivityIntro(ms);
 if(activeModal==='activity-play'||activeModal==='activity-done')return;
 if(renderer)renderer.render(cam,s,ms,{dragonIntro:ambush?.monster==='dragon'?Math.max(.001,Math.min(1,(ms-ambush.start)/ambush.duration)):0,reduceMotion:reducedMotion,activityIntro:activityIntro?{risk:activityIntro.risk,progress:reducedMotion?1:Math.min(1,(ms-activityIntro.start)/620)}:null});
 renderTargets();

}
if(test){document.querySelector('.toolbar a').href='dm-hub.html?v=20261231-23';document.querySelector('.toolbar a').innerHTML=bi('‹ DM Hub','테스트 메뉴');if(['intro','castle-theatre','cavern-theatre','volcano-theatre','victory-theatre'].includes(params.get('lab'))&&typeof TheatreIntro!=='undefined'){cfg.players=7;cfg.party=7;s=E.newState(cfg,C.heroesFrom(['barbarian','rogue','knight','wizard','cleric','archer','druid'],7));const lab=params.get('lab'),act=lab==='victory-theatre'?'victory':lab==='castle-theatre'?'castle':lab==='cavern-theatre'?'cavern':lab==='volcano-theatre'?'volcano':'intro';const requested=params.get('monster');storyIntro(true,act,act==='intro'||act==='victory'||requested==='none'?null:TheatreIntro.MOB_IDS.includes(requested)?requested:act==='cavern'?'spider':act==='volcano'?'golem':'skeleton');}else{cfg.players=4;cfg.party=4;s=E.newState(cfg,C.heroesFrom(['barbarian','rogue','knight','wizard'],4));mount();if(params.get('lab')==='puzzles')puzzleLab();}}else if(params.get('resume')==='1')resumeCampaign();else setup();requestAnimationFrame(frame);
})();
