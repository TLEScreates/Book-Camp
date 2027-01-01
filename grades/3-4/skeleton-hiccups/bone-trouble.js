(()=>{
'use strict';
const C=SkeletonCore,U=SkUI,{app,bi,ko,button}=U;
let pref={mode:'easy',rounds:8,time:0},round=0,board,missing,phase='setup',timer=null,deadline=0,paused=false,lastMissing=null,guide=0;
function settings(){
 phase='setup';U.setup('Bone Trouble',bi('Dig, remember, discover.','화석을 기억하고 찾아요!'),'trouble-art',bi('Remember each fossil and its number. One will disappear.','화석과 번호를 기억하세요. 하나가 사라져요.'),
 '<fieldset><legend>'+bi('Difficulty','난이도')+'</legend>'+U.choices('mode',[['easy','Easy · 10','쉬움'],['medium','Medium · 20','보통'],['hard','Hard · 30','어려움'],['insane','Insane · 40','최고 난이도']],pref.mode)+'</fieldset><fieldset><legend>'+bi('Rounds','라운드 수')+'</legend>'+U.choices('rounds',[[5,'5','짧게'],[8,'8','보통'],[10,'10','길게']],pref.rounds)+'</fieldset><fieldset><legend>'+bi('Memory time','기억하는 시간')+'</legend>'+U.choices('time',[[0,'Teacher','선생님 조절'],[15,'15s','15초'],[30,'30s','30초'],[45,'45s','45초']],pref.time)+'</fieldset>');
}
const slides=[
 {title:bi('Remember the fossils','화석을 기억하세요'),art:'<div class="demo-fossils">'+[1,2,3,4].map((n,i)=>'<div>'+U.fossil(C.fossilIds[i])+'<b>'+n+'</b></div>').join('')+'</div>',text:bi('Look carefully at the fossils and their numbers.','화석과 번호를 잘 보세요.')},
 {title:bi('Which one disappeared?','어느 것이 사라졌나요?'),art:'<div class="demo-fossils">'+[0,1,2,3].map(n=>'<div>'+ (n===2?'<span class="demo-hole">?</span>':U.fossil(C.fossilIds[n]))+'</div>').join('')+'</div>',text:bi('Write the missing number on your whiteboard.','사라진 번호를 화이트보드에 쓰세요.')},
 {title:bi('Reveal the answer','정답을 확인하세요'),art:'<div class="demo-fossils">'+U.fossil('thigh')+'<strong>3 ✓</strong></div>',text:bi('The teacher reveals the fossil. Check your answer!','선생님이 정답을 공개해요. 정답을 확인하세요!')}
];
function start(){U.clear();round=0;lastMissing=null;begin()}
function begin(){U.clear();board=C.digBoard(pref.mode);let eligible=board.items.filter(i=>i.number!==lastMissing);missing=C.shuffle(eligible)[0];lastMissing=missing.number;phase='memory';paused=false;draw();if(pref.time){deadline=Date.now()+pref.time*1000;timer=U.every(100,tick);tick()}}
function tick(){if(phase!=='memory'||paused)return;const remain=Math.ceil(Math.max(0,deadline-Date.now())/1000);const el=document.getElementById('dig-clock');if(el)el.textContent=remain+'s';if(remain<=0)hide()}
function draw(){
 U.view('round');U.status('Round '+(round+1)+' / '+pref.rounds);
 let title=phase==='memory'?bi('Remember the fossils and numbers!','화석과 번호를 기억하세요!'):phase==='missing'?bi('Which number is missing?','어떤 번호가 사라졌나요?'):bi('The missing fossil was number '+missing.number+'!','사라진 화석의 번호는 '+missing.number+'번!');
 app.innerHTML='<section class="bt-screen"><div class="bt-top"><div class="bt-round"><b>'+(round+1)+' / '+pref.rounds+'</b><span>'+bi('Round','라운드')+'</span></div><h2>'+title+'</h2><div class="bt-time">'+(phase==='memory'&&pref.time?'<b id="dig-clock">'+pref.time+'s</b>'+button('Pause','정지','pause','sk-secondary'):U.img('prospector','','bt-prospector'))+'</div></div><div class="bt-board" style="--cols:'+board.cols+';--rows:'+board.rows+'">'+board.items.map(i=>'<div class="bt-item '+(phase==='missing'&&i.key===missing.key?'missing':'')+' '+(phase==='reveal'&&i.key===missing.key?'revealed':'')+'" style="--x:'+i.x+'%;--y:'+i.y+'%;--rot:'+i.rotation+'deg" data-key="'+i.key+'">'+(phase==='missing'&&i.key===missing.key?'<div class="bt-hole"></div>':U.fossil(i.id)+(phase==='missing'?'':'<b class="bt-tag '+(i.tagLeft?'left':'right')+'">'+i.number+'</b>'))+'</div>').join('')+'</div><div class="bt-bottom">'+button(phase==='memory'?'Hide a bone':phase==='missing'?'Reveal answer':round===pref.rounds-1?'Finish':'Next round',phase==='memory'?'화석 숨기기':phase==='missing'?'정답 공개':round===pref.rounds-1?'끝내기':'다음 라운드','advance')+'<p>'+ (phase==='memory'?bi('Look carefully!','잘 보세요!'):phase==='missing'?bi('Write a number from 1 to '+board.items.length+'.','1부터 '+board.items.length+'까지 번호를 쓰세요.'):bi('Check your whiteboards.','화이트보드를 확인하세요.'))+'</p><div class="bt-progress">'+Array.from({length:pref.rounds},(_,i)=>'<i class="'+(i<=round?'filled':'')+'"></i>').join('')+'</div></div></section>';
 if(phase==='reveal'){const el=app.querySelector('.bt-item.revealed');U.burst(el,50,50);U.sound('good')}
}
function hide(){if(phase!=='memory')return;U.stop(timer);phase='missing';U.sound('dig');draw()}
function advance(){if(phase==='memory')hide();else if(phase==='missing'){phase='reveal';draw()}else if(phase==='reveal'){if(++round>=pref.rounds)finish();else begin()}}
function finish(){phase='done';U.result(bi('Great digging!','잘했어요!'),bi('You explored the fossil site.','화석 발굴을 마쳤어요.'),'<div class="sk-result-illustration">'+U.fossil('skull')+U.img('prospector')+'</div>')}
function onAction(a){if(a==='start')start();if(a==='setup')settings();if(a==='guide'){guide=0;U.guide(slides,guide)}if(a==='next-guide')U.guide(slides,++guide);if(a==='prev-guide')U.guide(slides,--guide);if(a==='advance')advance();if(a==='pause'&&phase==='memory'){const b=app.querySelector('[data-action="pause"]');if(!paused){paused=Date.now();b.innerHTML=bi('Resume','계속')}else{deadline+=Date.now()-paused;paused=false;b.innerHTML=bi('Pause','정지')}}}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.setting){pref[b.dataset.setting]=b.dataset.setting==='mode'?b.dataset.value:Number(b.dataset.value);settings()}else onAction(b.dataset.action)});
document.getElementById('restart').onclick=()=>{if(confirm('Restart Bone Trouble?'))settings()};document.getElementById('teacher-end').onclick=()=>{if(confirm('Finish the game?'))finish()};settings();
})();
