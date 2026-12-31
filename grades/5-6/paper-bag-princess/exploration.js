(()=>{
'use strict';
const E=ExploreCore,C=DungeonCore,D=ExploreActivities,$=s=>document.querySelector(s),screen=$('#screen'),modal=$('#modal'),params=new URLSearchParams(location.search),test=params.get('test')==='1',A='../../../assets/dragon-dungeon/',K='bookcamp-exploration-campaign-2';
const bi=(en,ko)=>en+'<small>'+ko+'</small>',btn=(en,ko,action,cls='',data='')=>'<button type="button" class="'+cls+'" data-act="'+action+'" '+data+'>'+bi(en,ko)+'</button>',pic=(id,back=false)=>'<img draggable="false" alt="" src="'+A+(back?'explore/back-':'paper/')+id+'.webp">';
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}},write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
const F=()=>E.floor(s), keyInfo=()=>E.COLORS[F().lock],keyStyle=c=>'filter:hue-rotate('+({blue:165,green:65,purple:230}[c]||0)+'deg) saturate(2)',testLayouts={};
let activityIntro=null,handoverPending=false,ambush=null,transitioning=false,mapRevealed=false,retreatRoom='key';let cfg={players:7,party:7,difficulty:'medium',length:'normal',campfires:'standard',...read(K+'-settings',{})},s=null,heroes=[],seat=0,view='setup',renderer=null,cam=null,motion=null,activeModal='',noticeTimer=0,selection=[],challenge=null,returnToDM=false,activitySession=null,labFloor=1,labPlayers=4,labDifficulty='medium',labLast=null;
if(test)cfg={players:4,party:4,difficulty:'medium',length:'normal',campfires:'standard'};
if(!C.partyBounds(cfg.players).choices.includes(cfg.party))cfg.party=C.partyBounds(cfg.players).def;
let storm=null;const stageSounds={};const reducedMotion=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let audioSettings=read('bookcamp-dungeon-papercraft-5-sound',{on:false,music:35,effects:70}),audio=new Audio(),track='',ac=null;audio.loop=true;
function updateAudio(){for(const snd of Object.values(stageSounds)){snd.audio.volume=(audioSettings.effects??70)/100*snd.strength;if(!audioSettings.on||!audioSettings.effects)stopStageAudio();}if(!test)write('bookcamp-dungeon-papercraft-5-sound',audioSettings);$('#music').value=audioSettings.music;$('#effects').value=audioSettings.effects;$('#sound').innerHTML=bi(audioSettings.on?'Sound on':'Sound off',audioSettings.on?'소리 켜짐':'소리 꺼짐');audio.volume=(audioSettings.music??35)/100*.62;if(audioSettings.on&&track)audio.play().catch(()=>{});else audio.pause();}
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
function save(){if(!test&&s)write(K+'-save',s);if(!test)write(K+'-settings',cfg);}
function toast(v){$('#toast').textContent=v;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#toast').textContent='',2300);}
function showModal(title,body,actions='',kind='generic'){activeModal=kind;modal.hidden=false;modal.innerHTML='<section class="modal-card" role="dialog" aria-modal="true"><h2>'+title+'</h2>'+body+(actions?'<div class="modal-buttons">'+actions+'</div>':'')+'</section>';audio.pause();if(kind!=='encounter'||s?.floorNumber!==4||s.room!=='gate')stopStageAudio();if(view==='explore')lockControls(true);}
function hideModal(){modal.classList.remove('activity-modal');activeModal='';modal.hidden=true;modal.innerHTML='';updateAudio();if(view==='explore'&&s)lockControls(actionBusy());}
function options(key,items){return '<div class="options">'+items.map(([v,en,ko])=>btn(en,ko,'setting',String(cfg[key])===String(v)?'active':'','data-key="'+key+'" data-value="'+v+'"')).join('')+'</div>'}
function setting(en,ko,key,items){return '<div class="setting"><label>'+bi(en,ko)+'</label>'+options(key,items)+'</div>'}
function setup(){activitySession?.destroy();activitySession=null;activityIntro=null;storm=null;stopStageAudio();if(test&&s)testLayouts[s.floorNumber]=currentLayout();handoverPending=false;ambush=null;transitioning=false;mapRevealed=false;hideModal();view='setup';renderer?.destroy?.();renderer=null;motion=null;setMusic('lobby');const stored=!test&&read(K+'-save',null);screen.innerHTML='<div class="setup"><div class="setup-art"><div class="title"><h1>Dragon’s Dungeon</h1><p>드래곤의 던전</p><p>Explore four worlds together. · 네 구역을 함께 탐험해요.</p></div><div class="setup-puppets">'+['knight','barbarian','wizard'].map(x=>pic(x)).join('')+'</div></div><div class="setup-form paper"><h2>'+bi(test?'Exploration test':'Prepare your party',test?'탐험 테스트':'파티 준비')+'</h2>'+setting('Students','학생 수','players',Array.from({length:9},(_,i)=>[i+2,i+2,'']))+(cfg.players<=3?setting('Party size','영웅 수','party',C.partyBounds(cfg.players).choices.map(n=>[n,n,n/cfg.players+' each / 명당 '+n/cfg.players])):'')+setting('Difficulty','난이도','difficulty',[['easy','Easy','쉬움'],['medium','Medium','보통'],['hard','Hard','어려움']])+setting('Campaign length (future balancing)','캠페인 길이 (추후 적용)','length',[['short','Quick','짧게'],['normal','Normal','보통'],['long','Long','길게']])+setting('Campfires','모닥불','campfires',[['generous','Generous','넉넉하게'],['standard','Standard','기본'],['none','None','없음']])+'<p class="setup-note">Four-floor exploration preview. Puzzles and hazards are playable. Combat and campaign-length balancing will be connected later.<small>퍼즐과 위험 구역을 플레이할 수 있어요. 전투와 캠페인 길이는 추후 연결돼요.</small></p><div class="row">'+(stored&&E.valid(stored)?btn('Continue saved game','저장된 게임 계속','resume','secondary'):'')+btn('Choose characters →','캐릭터 선택','choose','primary')+'</div></div></div>';}
function select(){view='select';const owners=C.owners(cfg.players,cfg.party);const count=heroes.filter(Boolean).length;screen.innerHTML='<div class="select"><div class="select-header"><h2>'+bi('Choose your characters','캐릭터 선택')+'</h2><b>'+bi('Player '+owners[seat]+' · '+count+'/'+cfg.party,'학생 '+owners[seat]+'번')+'</b></div><div class="seats">'+owners.map((o,i)=>btn((heroes[i]?pic(heroes[i]):'')+'P'+o,heroes[i]?C.byClass[heroes[i]].name:'선택','seat',seat===i?'active':'','data-i="'+i+'" style="--role:'+(heroes[i]?C.byClass[heroes[i]].color:'#a17b55')+'"')).join('')+'</div><div class="character-grid">'+C.CLASSES.map(h=>'<button class="character '+(heroes.includes(h.id)?'selected':'')+'" data-act="hero" data-id="'+h.id+'" style="--role:'+h.color+'">'+(heroes.includes(h.id)?'<span class="chosen-tag">P'+owners[heroes.indexOf(h.id)]+'</span>':'')+pic(h.id)+'<strong>'+h.name+' · '+h.ko+'</strong><small>'+h.ability+' / '+h.abilityKo+'</small><span class="detail">'+h.desc+'<small>'+h.descKo+'</small></span></button>').join('')+'</div><div class="select-footer">'+btn('‹ Setup','설정','setup')+'<span>'+bi('Tap a player to change their hero.','학생을 눌러 영웅을 변경해요.')+'</span>'+btn('Begin exploring →','탐험 시작','start','primary',count!==cfg.party||!heroes.some(C.isDamage)?'disabled':'')+'</div></div>';}
function start(ids=heroes){try{const hs=C.heroesFrom(ids,cfg.players),n=test&&s?s.floorNumber:1;s=E.newState(cfg,hs);if(test&&testLayouts[n])E.enterFloor(s,n,testLayouts[n]);save();mount();showModal(bi(F().name,F().ko),'<div class="handover">'+pic(s.navigatorHero)+'<p>'+bi('Player 1 — lead the party. Explore every room before the sealed chamber to unlock the return portal.','1번 학생, 파티를 이끌어요. 봉인된 방 전까지 탐험하면 귀환 포털이 열려요.')+'</p></div>',btn('Ready →','준비 완료','ready','primary'),'handover');}catch(e){toast(e.message);}}
function mount(){activitySession?.destroy();activitySession=null;E.ensureLayout(s);D.ensure(s);renderer?.destroy?.();renderer=null;ambush=null;activityIntro=null;transitioning=false;handoverPending=false;s.portal=E.canPortal(s);hideModal();view='explore';screen.innerHTML='<div class="arena zone-'+F().theme+'" id="arena"><canvas id="world" aria-label="Papercraft dungeon corridor"></canvas><div class="vignette"></div>'+(F().theme==='mountain'?mountainStormMarkup()+'<div class="volcano-embers" aria-hidden="true">'+Array.from({length:14},(_,i)=>'<i style="--x:'+((i*37+8)%100)+'%;--y:'+(45+i*19%52)+'%;--d:'+(-i*.87)+'s;--t:'+(5+i%4)+'s;--size:'+(3+i%4)+'px"></i>').join('')+'</div>':'')+'<div class="frame-edge"></div>'+(test?'<span class="test-banner">DM TEST · 테스트 (저장되지 않음)</span>':'')+'<img id="puppet" draggable="false" alt="Current hero, rear view"><div id="hp" class="hud health"></div><div id="floor" class="hud floor"></div><button id="map-panel" class="hud map-panel" data-act="map" aria-label="Open map / 지도"><strong>Map · 지도</strong><canvas id="map-canvas"></canvas><span class="map-count"></span></button><div class="hud controller"><div id="player" class="player-card"></div><button id="inv" class="inventory" data-act="inventory"></button></div><div class="dpad"><button class="up" data-act="forward" aria-label="Forward / 앞으로">↑</button><button class="left" data-act="left" aria-label="Turn left / 왼쪽으로 돌기">←</button><b>Move<small>이동</small></b><button class="right" data-act="right" aria-label="Turn right / 오른쪽으로 돌기">→</button><button class="down" data-act="back" aria-label="Backwards / 뒤로">↓</button></div><div id="interaction" class="interaction"></div><div id="scene-targets"></div><div id="ambush" hidden></div><div id="activity-intro" hidden></div><div id="page-turn" hidden></div></div>';
 try{renderer=ExploreRenderer.create($('#world'),E,s.floorNumber)}catch(e){console.warn('Scene renderer:',e);renderer=null;}if(!renderer){$('#world').hidden=true;toast('3D is unavailable on this device. Navigation still works. / 3D를 사용할 수 없어요.');}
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
 if(s.floorNumber>=4){finish();return;}
 const n=s.floorNumber+1;E.enterFloor(s,n,test&&testLayouts[n]?testLayouts[n]:s.campaign[n-1]);mapRevealed=false;layoutDraft=null;mount();toast('Floor '+s.floorNumber+' — '+F().name+' / '+F().ko);
}
function transitionPortal(next=false){
 if(actionBusy()||!(next?E.canContinue(s):E.canPortal(s)))return;
 transitioning=true;lockControls(true);effect('portal');const page=$('#page-turn');page.hidden=false;page.classList.add('turning-page',next?'next-floor':'return-floor');
 setTimeout(()=>{if(!next){E.returnToDoor(s);cam=cameraFor(s.room,s.facing*Math.PI/2);updateHUD();save();}},450);
 setTimeout(()=>{page.hidden=true;page.classList.remove('turning-page','next-floor','return-floor');transitioning=false;if(next)nextFloor();else{updateHUD();toast('Back at the gate. / 문 앞에 도착했어요.');}},900);
}
function startAmbush(){
 if(actionBusy()||objectAvailable()!=='encounter')return;
 const entry=E.encounterAt(s,s.room),dragon=entry.monster==='dragon';D.event(s,'monster',{id:entry.monster,boss:entry.boss});save();
 if(dragon){const facing=F().approach('gate');if(s.facing!==facing){E.travel(s,s.room,facing);cam=cameraFor(s.room,facing*Math.PI/2);updateHUD();save();}}
 ambush={start:performance.now(),room:s.room,monster:entry.monster,boss:entry.boss,duration:dragon?2800:1900};
 const a=$('#ambush'),m=C.byMonster[entry.monster],puppet=dragon&&renderer?'':'<img class="'+(dragon?'boss-puppet dragon-puppet':entry.boss?'boss-puppet':'')+'" draggable="false" src="'+A+'paper/enemy-'+m.id+'.webp" alt="'+m.name+'">';
 a.innerHTML=puppet+'<div class="ambush-word">'+bi(dragon?'The dragon!':entry.boss?'Boss ambush!':'Ambush!',dragon?'드래곤 등장!':entry.boss?'보스 기습!':'기습!')+'</div>';a.hidden=false;
 if(dragon){$('#arena').classList.add('dragon-finale');setMusic('dragon');lowerLightning(ambush.start,true);playStageSound('dragon-roar',.68);}
 else{$('#arena').classList.add('ambushed');effect('ambush');}
 lockControls(true);
}
function endAmbush(){if(!ambush)return;const entry=ambush;ambush=null;const m=C.byMonster[entry.monster],dragon=entry.monster==='dragon';
 showModal(bi((dragon?'Final boss · ':entry.boss?'Mini-boss · ':'Ambush! · ')+m.name,(dragon?'최종 보스 · ':entry.boss?'미니 보스 · ':'기습! · ')+m.ko),'<div class="handover"><p>'+bi(dragon?'Dragon fight preview. Clear it to finish the campaign layout.':entry.boss?'Boss fight preview. Clear it to reveal the next-floor portal.':'Combat preview. Clear it to explore further. Actual combat will be connected later.',dragon?'드래곤 전투 미리보기. 완료하면 캠페인 탐험이 끝나요.':entry.boss?'보스 전투 미리보기. 완료하면 다음 층 포털이 나타나요.':'전투 미리보기. 실제 전투는 추후 연결돼요.')+'</p></div>',btn(dragon?'Test dragon defeated':entry.boss?'Test boss defeated':'Test monster defeated',dragon?'드래곤 처치 테스트':entry.boss?'보스 처치 테스트':'몬스터 처치 테스트','clear-encounter','primary')+btn('Teacher: skip','선생님: 건너뛰기','clear-encounter','secondary'),'encounter');
}
function dismissAmbush(){ambush=null;const a=$('#ambush');if(a){a.hidden=true;a.innerHTML='';}$('#arena')?.classList.remove('ambushed','dragon-finale');}
function openInventory(){showModal(bi('Party inventory','파티 소지품'),'<div class="row inventory-list"><div><h3>Keys · 열쇠</h3>'+(s.keys.length?s.keys.map(c=>'<p><img style="height:45px;vertical-align:middle;'+keyStyle(c)+'" src="'+A+'explore/key.webp" alt=""> '+E.COLORS[c].name+' key · '+E.COLORS[c].ko+' 열쇠</p>').join(''):'<p>No keys yet. · 아직 열쇠가 없어요.</p>')+'</div><div><h3>Notes · 쪽지</h3>'+(s.notes.length?s.notes.map(n=>'<p>Floor '+n.floor+' · '+E.floor(n.floor).byId[n.room].name+'<small>Clue placeholder · 단서 미리보기</small></p>').join(''):'<p>No notes yet. · 아직 쪽지가 없어요.</p>')+'</div></div>',btn('Close','닫기','close','primary'));}
function object(type){if(actionBusy()||E.encounterAt(s,s.room))return;const ob=objectAvailable();if(type&&ob!==type)return;if(['key','note','campfire'].includes(ob))collect(ob);}
function collect(type){
 if(!E.visitObject(s,type)){hideModal();return;}D.event(s,'object',{id:type});effect(type==='campfire'?'fire':type);updateHUD();save();const k=keyInfo();
 showModal(bi(type==='key'?k.name+' key found!':type==='note'?'Letter found!':'Campfire used',type==='key'?k.ko+' 열쇠 발견!':type==='note'?'편지 발견!':'모닥불 사용 완료'),'<div class="handover"><img style="'+(type==='key'?keyStyle(F().lock):'')+'" src="'+A+'explore/'+type+'.webp"><p>'+bi(type==='key'?'This opens the sealed gate on this floor.':type==='note'?'A story clue will be written here in the next development stage.':'The party now has '+s.hp+' HP.',type==='key'?'이 층의 봉인된 문을 열 수 있어요.':type==='note'?'이곳에 이야기 단서가 추가될 예정이에요.':'파티 체력 '+s.hp)+'</p></div>',btn('Continue →','계속','new-navigator','primary'),'activity-done');
}
function handover(){hideModal();const old=$('#puppet');if(!old)return;handoverPending=true;old.classList.add('lower');lockControls(true);setTimeout(()=>{const hs=E.nextNavigator(s);save();updateHUD();$('#puppet').classList.add('lower');showModal(bi('Player '+s.navigator+' — your turn!','학생 '+s.navigator+'번 차례!'),'<div class="handover">'+pic(s.navigatorHero)+'<p>'+bi('Come to the screen and guide the party.','화면 앞으로 나와 파티를 이끌어요.')+'</p>'+(hs.length>1?'<div class="row">'+hs.map(h=>btn(C.byClass[h.id].name,C.byClass[h.id].ko,'navigator-hero','secondary','data-id="'+h.id+'"')).join('')+'</div>':'')+'</div>',btn('Ready →','준비 완료','ready','primary'),'handover');},430);}
function ready(){handoverPending=false;hideModal();const p=$('#puppet');if(p){p.classList.remove('lower');p.classList.add('raise');setTimeout(()=>p.classList.remove('raise'),510);}lockControls(false);save();}
function finish(){s.finished=true;save();showModal(bi('Campaign complete!','캠페인 완료!'),'<div class="handover">'+pic('enemy-dragon')+'<p>'+bi('All four floors are available. This is the exploration preview; the full dragon battle and story ending will be connected later.','4층 탐험 체험판 완료! 실제 드래곤 전투와 이야기 결말은 추후 추가돼요.')+'</p></div>',(test?btn('DM controls','테스트 설정','test-rooms','primary'):btn('Return to setup','설정으로','setup'))+'<a class="action-link primary" href="'+(test?'dm-hub.html':'index.html')+'">'+bi(test?'DM Hub':'Book hub',test?'테스트 메뉴':'책 메뉴')+'</a>','finished');}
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
 const trial=D.makeTrial(c.def,s,c.chosen);showModal('','<div id="activity-stage"></div>','','activity-play');modal.classList.add('activity-modal');updateAudio();activitySession=(typeof PaperFinaleGames!=='undefined'&&PaperFinaleGames.has(trial.id)?PaperFinaleGames:typeof PaperCavernGames!=='undefined'&&PaperCavernGames.has(trial.id)?PaperCavernGames:typeof PaperForestGames!=='undefined'&&PaperForestGames.has(trial.id)?PaperForestGames:typeof PaperStageGames!=='undefined'&&PaperStageGames.has(trial.id)?PaperStageGames:typeof PaperQuestGames!=='undefined'&&PaperQuestGames.has(trial.id)?PaperQuestGames:PaperActivity).start($('#activity-stage'),trial,(r,skip)=>endChallenge(skip,r),effect);
}
function endChallenge(skip=false,r=null){
 const c=challenge;if(!c)return;activitySession?.destroy();activitySession=null;modal.classList.remove('activity-modal');
 const dmg=skip?0:r?.damage??25,stars=skip?0:r?.stars??0,prev=s.hp;
 if(!c.lab){s.hp=Math.max(0,s.hp-dmg);E.complete(s,s.room);if(!skip)E.record(s,c.chosen.map(h=>h.owner),c.mode);D.recordResult(s,c.def,r,skip);save();updateHUD();}
 else labLast={id:c.def.id,stars,dmg,skip};
 showModal(bi(skip?'Activity skipped':c.def.name+' complete!',skip?'활동 건너뛰기':'도전 완료!'),'<div class="activity-result"><img src="'+A+'explore/activities/'+c.def.art+'.webp?v=20261230-11" alt=""><div>'+(skip?'<h3>'+bi('No HP lost.','체력이 줄지 않아요.')+'</h3>':'<div class="result-stars">'+Array.from({length:5},(_,i)=>'<span class="'+(i<stars?'earned':'')+'">★</span>').join('')+'</div><h3>'+bi(stars+' / 5 stars',stars+' / 5 별')+'</h3><p>'+bi((r?.correct??0)+' / '+(r?.total??0)+' completed','완료 '+(r?.correct??0)+' / '+(r?.total??0))+'</p><div class="result-hp">'+bi(c.lab?'Test damage: −'+dmg+' HP':prev+' → '+s.hp+' HP'+(dmg?' (−'+dmg+')':''),c.lab?'테스트 피해량 '+dmg:'파티 체력')+'</div>')+'</div></div>',btn(c.lab?'Back to puzzle lab →':'Continue →',c.lab?'퍼즐 테스트':'계속',c.lab?'puzzle-lab':s.hp<=0?'defeat':'new-navigator','primary'),'activity-done');if(c.lab)setTimeout(()=>{if(activeModal==='activity-done'&&challenge===c)puzzleLab();},3500);
}
function puzzleLab(){
 if(!test){dmHub();return;}activitySession?.destroy();activitySession=null;modal.classList.remove('activity-modal');challenge=null;
 const tabs=E.FLOORS.map(f=>btn(f.number+'. '+f.name,f.ko,'lab-floor',labFloor===f.number?'primary':'secondary','data-floor="'+f.number+'"')).join('');
 const items=D.catalogue.filter(d=>d.floor===labFloor).map(d=>'<button data-act="lab-activity" data-id="'+d.id+'" class="lab-activity '+('rebuilt')+'"><img src="'+A+'explore/activities/'+d.art+'.webp?v=20261230-11" alt=""><span><strong>'+bi(d.name,d.ko)+'</strong>'+('')+'<small>'+bi((d.risk?'Hazard':'Puzzle')+' · '+d.mode,d.risk?'위험':'퍼즐')+'</small></span></button>').join('');
 showModal(bi('Puzzle & hazard lab','퍼즐 및 위험 테스트'),'<div class="lab-settings"><label>'+bi('Students','학생 수')+' <select id="lab-players">'+Array.from({length:9},(_,i)=>'<option value="'+(i+2)+'" '+(i+2===labPlayers?'selected':'')+'>'+(i+2)+'</option>').join('')+'</select></label><label>'+bi('Difficulty','난이도')+' <select id="lab-difficulty">'+['easy','medium','hard'].map(x=>'<option '+(labDifficulty===x?'selected':'')+' value="'+x+'">'+x+' / '+({easy:'쉬움',medium:'보통',hard:'어려움'})[x]+'</option>').join('')+'</select></label></div><div class="lab-tabs">'+tabs+'</div>'+(labLast?'<p class="lab-last">'+bi('Last test: '+D.byId[labLast.id].name+' · '+(labLast.skip?'Skipped':labLast.stars+'/5 stars · '+labLast.dmg+' HP'),'마지막 테스트')+'</p>':'')+'<div class="lab-activities">'+items+'</div>',btn('Exploration controls','탐험 설정','test-lab-back')+'<a class="action-link" href="dm-hub.html">'+bi('DM Hub','테스트 메뉴')+'</a>','lab');
}
function launchLab(id){
 if(!test||!D.byId[id])return;const d=D.byId[id],preferred=[...d.best,...C.CLASSES.map(h=>h.id)].filter((v,i,a)=>a.indexOf(v)===i);
 const party=labPlayers<=3?Math.min(6,labPlayers*2):labPlayers;cfg={...cfg,players:labPlayers,party,difficulty:labDifficulty};s=E.newState(cfg,C.heroesFrom(preferred.slice(0,party),labPlayers));E.enterFloor(s,d.floor);D.ensure(s);D.demo(s);s.activityPlan[d.floor+':'+d.room]=d.id;mount();jump(d.room,faceInto(d.room),false);beginActivity(d,true);
}
function dmHub(){if(activitySession){activitySession.teacher();return;}showModal(bi('DM Hub','던전 테스트'),'<p>'+bi('Testing opens separately. Your exploration stays paused.','테스트는 별도 창에서 열려요. 현재 탐험은 일시 정지돼요.')+'</p><div class="dm-grid"><a target="_blank" rel="noopener" href="combat.html?practice=1&from=dm">'+bi('Combat testing','전투 테스트')+'</a><a target="_blank" rel="noopener" href="combat.html?practice=1&lab=monsters&from=dm">'+bi('Monster information','몬스터 정보')+'</a><a target="_blank" rel="noopener" href="exploration.html?v=20261231-14&amp;test=1">'+bi('Exploration testing','탐험 테스트')+'</a><a target="_blank" rel="noopener" href="exploration.html?v=20261231-14&amp;test=1&lab=puzzles">'+bi('Puzzle testing','퍼즐 테스트')+'</a><a target="_blank" rel="noopener" href="combat.html?practice=1&lab=minis&from=dm">'+bi('Combat mini-games','전투 미니 게임')+'</a>'+btn('Campaign controls','캠페인 설정','teacher')+'</div>',btn('Resume','계속','close','primary'),'dm');}
function teacher(){if(activitySession){activitySession.teacher();return;}if(view!=='explore'){dmHub();return;}showModal(bi('Teacher controls','선생님 설정'),'<p>'+bi('The game is paused.','게임이 일시 정지되었어요.')+'</p><div class="dm-grid">'+btn('Skip current activity','현재 활동 건너뛰기','skip-current')+btn('Restore party HP','파티 체력 회복','heal-party')+btn('Grant floor key','현재 층 열쇠 지급','grant-key')+btn('Reset participation','참여 순서 초기화','reset-rotation')+btn('Retry room activity','방 활동 다시 시도','retry-room')+btn('Skip to next floor','다음 층으로 건너뛰기','teacher-next')+btn('Save and exit','저장 후 종료','save-exit')+btn('DM Hub','테스트 메뉴','dm')+'</div><p>'+bi('Party HP: '+s.hp+' · Set HP:','파티 체력 설정:')+' <input type="range" id="teacher-hp" min="1" max="100" value="'+s.hp+'" style="accent-color:#88482f;width:40%"></p>',btn('Resume','계속','close','primary'),'teacher');}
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
 case 'setting':{let k=b.dataset.key,v=b.dataset.value;cfg[k]=['players','party'].includes(k)?+v:v;if(k==='players')cfg.party=C.partyBounds(cfg.players).def;setup();break;}
 case 'choose':heroes=Array(cfg.party).fill(null);seat=0;select();break;
 case 'seat':seat=+b.dataset.i;select();break;
 case 'hero':{let id=b.dataset.id,i=heroes.indexOf(id);if(i>=0&&i!==seat)seat=i;else if(i===seat)heroes[seat]=null;else{heroes[seat]=id;let n=heroes.findIndex(x=>!x);if(n>=0)seat=n;}select();break;}
 case 'start':start();break;case 'setup':setup();break;
 case 'resume':{const old=read(K+'-save',null);if(E.valid(old)){s=old;cfg={...old.config};mount();if(s.finished)finish();else roomAction();}break;}
 case 'forward':case 'back':case 'left':case 'right':move(a);break;
 case 'door':door();break;
 case 'inventory':openInventory();break;case 'map':showModal(bi('Map · '+roomCount(),'지도'),'<canvas id="large-map" class="map-big"></canvas>',btn('Close','닫기','close','primary'),'map');drawMap($('#large-map'));break;
 case 'object':object(b.dataset.type);break;case 'clear-encounter':{const entry=E.encounterAt(s,s.room);dismissAmbush();if(entry){E.clearEncounter(s,s.room);if(entry.monster==='dragon'){finish();break;}if(entry.boss){effect('portal');toast('Portal revealed! / 포털이 열렸어요!');}save();updateHUD();handover();}else hideModal();break;}case 'retreat-risk':challenge=null;{const dest=F().byId[retreatRoom]&&retreatRoom!==s.room?retreatRoom:F().edges.find(e=>e.includes(s.room))?.find(id=>id!==s.room)||'entry';jump(dest,faceInto(dest),false);}break;
 case 'new-navigator':handover();break;case 'ready':ready();break;case 'navigator-hero':if(s.heroes.some(h=>h.owner===s.navigator&&h.id===b.dataset.id)){s.navigatorHero=b.dataset.id;updateHUD();save();toast(C.byClass[s.navigatorHero].name);}break;
 case 'portal':transitionPortal(false);break;case 'next-portal':transitionPortal(true);break;
 case 'finish':finish();break;case 'teacher-next':nextFloor();break;case 'close':if(s?.finished&&test)finish();else hideModal();break;case 'dm':dmHub();break;case 'teacher':teacher();break;
 case 'heal-party':{const defeated=activeModal==='defeat';s.hp=100;save();updateHUD();if(defeated)handover();else teacher();break;}case 'grant-key':grantKey();save();updateHUD();teacher();break;
 case 'reset-rotation':s.used=[];save();teacher();break;case 'retry-room':{const ob=F().byId[s.room].object;if(E.encounterAt(s,s.room,true)||ob==='risk'||ob==='puzzle'){E.resetEncounter(s,s.room);if(ob==='risk'||ob==='puzzle')s.completed=s.completed.filter(x=>x!==s.room);save();hideModal();updateHUD();roomAction();}else{toast('Collected items stay collected. / 획득한 물건은 유지돼요.');}break;}
 case 'skip-current':{const ob=objectAvailable();if(ob==='key'||ob==='note'){E.visitObject(s,ob);D.event(s,'object',{id:ob});}else if(ob==='encounter'){const enc=E.encounterAt(s,s.room);D.event(s,'monster',{id:enc.monster,boss:enc.boss});E.clearEncounter(s,s.room);if(s.floorNumber===4&&s.room==='gate'){finish();break;}}else if(ob==='exit'){nextFloor();break;}else if(ob){E.complete(s,s.room);const d=D.get(s);if(d)D.recordResult(s,d,null,true);}save();updateHUD();if(ob)handover();else hideModal();break;}
 case 'save-exit':save();location.href='index.html';break;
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
 case 'defeat':showModal(bi('Party defeated','파티 패배'),'<p>'+bi('Emma can restore the party or restart the floor.','파티를 회복하거나 층을 다시 시작해요.')+'</p>',btn('Restore HP','체력 회복','heal-party')+btn('Restart floor','다시 시작','restart-floor')+btn('End','종료','finish'),'defeat');break;
 case 'restart-floor':E.enterFloor(s,s.floorNumber);s.hp=100;mount();break;
 }}
document.addEventListener('change',e=>{const key=e.target.dataset?.layoutKey;if(key)chooseTestMonster(key,e.target.value);if(e.target.dataset?.jumpRoom)jumpDraft=e.target.value;if(e.target.id==='lab-players')labPlayers=+e.target.value;if(e.target.id==='lab-difficulty')labDifficulty=e.target.value;if(test&&e.target.dataset?.activityRoom){const room=e.target.dataset.activityRoom,def=D.byId[e.target.value];if(def?.floor===s.floorNumber&&def.room===room){s.activityPlan[s.floorNumber+':'+room]=def.id;s.completed=s.completed.filter(x=>x!==room);}}});document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)dispatch(b.dataset.act,b);});document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('keydown',e=>{if(view==='explore'&&!activeModal&&!e.repeat){const a={ArrowUp:'forward',ArrowDown:'back',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(a){e.preventDefault();move(a);}}});
$('#teacher').onclick=()=>{if(!motion&&!ambush&&!transitioning&&!handoverPending)teacher()};$('#dm').onclick=()=>{if(!motion&&!ambush&&!transitioning&&!handoverPending)dmHub()};$('#fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{});};$('#sound').onclick=()=>{audioSettings.on=!audioSettings.on;updateAudio();};$('#music').oninput=e=>{audioSettings.music=+e.target.value;updateAudio()};$('#effects').oninput=e=>{audioSettings.effects=+e.target.value;updateAudio()};document.addEventListener('input',e=>{if(e.target.id==='teacher-hp'&&s){s.hp=+e.target.value;save();updateHUD();}});window.addEventListener('resize',()=>{if(view==='explore')drawMap($('#map-canvas'));if(activeModal==='map')drawMap($('#large-map'));});window.addEventListener('pagehide',()=>{stopStageAudio();save();});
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
if(test){document.querySelector('.toolbar a').href='dm-hub.html';document.querySelector('.toolbar a').innerHTML=bi('‹ DM Hub','테스트 메뉴');cfg.players=4;cfg.party=4;s=E.newState(cfg,C.heroesFrom(['barbarian','rogue','knight','wizard'],4));mount();if(params.get('lab')==='puzzles')puzzleLab();}else setup();requestAnimationFrame(frame);
})();
