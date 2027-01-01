(()=>{
'use strict';
const C=SkeletonCore,G=SurgeryGestures,U=SkUI,{app,bi,ko,button,img}=U;
const tools={
 bandage:['Bandage','붕대'],foot:['Foot bone','발뼈'],water:['Water','물'],ice:['Ice pack','얼음주머니'],sponge:['Sponge','스펀지'],toothbrush:['Toothbrush','칫솔'],potion:['Magic potion','마법 물약'],tape:['Tape','테이프'],syringe:['Toy pump','장난감 펌프'],tweezers:['Tweezers','집게'],feather:['Duster','먼지떨이'],stethoscope:['Stethoscope','청진기']
};
let goal=3,game=null,ui=[],phase='setup',guide=0,lastTick=0,ticker=null;
function setup(){phase='setup';game=null;ui=[];U.setup('Skeleton Surgery',bi('Question. Treatment. Recovery.','문제 · 치료 · 회복'),'surgery-art',bi('Two teams answer their own questions and treat five problems to heal each skeleton.','두 팀이 각자 문제를 풀고 다섯 가지 치료를 해서 해골을 회복시켜요.'),
 '<fieldset><legend>'+bi('Patients to heal','회복시킬 환자 수')+'</legend>'+U.choices('goal',[[1,'1','짧게'],[2,'2','빠르게'],[3,'3','보통'],[5,'5','길게'],[0,'Endless','무제한']],goal)+'</fieldset><div class="ss-setup-note">'+U.img('doctor')+'<div><strong>'+bi('Five treatments per patient','환자 한 명당 다섯 번 치료')+'</strong><p>'+bi('Finish a treatment, then swap students. Wrong answer? Swap immediately. Only fully healed patients count.','치료를 마치면 교대해요. 오답이면 바로 교대해요. 완전히 회복한 환자만 점수로 계산해요.')+'</p></div></div>')}
const slides=[
 {title:bi('Answer your team’s question','팀별 문제를 풀어요'),art:'<div class="ss-guide-duo">'+[0,1].map(i=>'<div class="ss-guide-card team-'+i+'"><b>Team '+(i+1)+'</b><strong>'+(i?'What do you drink?':'What is this?')+'</strong>'+img(i?'water':'patient')+'<div class="ss-guide-answers"><span class="correct">'+(i?'Water':'Skeleton')+' ✓</span><span>'+(i?'Book':'Ghost')+'</span></div></div>').join('')+'</div>',text:bi('One student per team answers on the board. The questions are different. A wrong answer means the next student comes forward.','각 팀에서 한 명씩 화면의 문제를 풀어요. 문제는 서로 달라요. 오답이면 다음 학생이 와요.')},
 {title:bi('Choose the correct tool','알맞은 도구를 골라요'),art:'<div class="ss-guide-tools">'+img('patient')+'<div>'+['sponge','bandage','water','ice','toothbrush'].map(id=>'<div class="'+(id==='bandage'?'glowing':'')+'">'+img(id)+'<b>'+tools[id][0]+'</b></div>').join('')+'</div></div>',text:bi('Read the treatment. Tap the right tool. A yellow glow helps if you get stuck.','치료 방법을 읽고 맞는 도구를 누르세요. 어려우면 노란색 빛을 따라요.')},
 {title:bi('Treat the skeleton','해골을 치료해요'),art:'<div class="ss-guide-action">'+img('patient')+'<div>'+img('sponge')+'<span>↔</span>'+img('ice')+'<span>↓</span>'+img('bandage')+'</div></div>',text:bi('Drag, rub, trace or hold as the instructions tell you. Finish the treatment, then go to the back of your line.','지시에 따라 끌기, 문지르기, 따라 그리기, 누르기를 해요. 치료가 끝나면 줄 뒤로 가요.')},
 {title:bi('Heal five problems','다섯 가지 문제를 치료해요'),art:'<div class="ss-guide-win">'+img('doctor')+img('patient')+'<div class="ss-guide-pips">✓ ✓ ✓ ✓ ✓</div></div>',text:bi('Every fully healed skeleton counts as one patient. First to the goal wins. In Endless mode the teacher decides when to finish.','완전히 회복된 해골 한 명이 1점이에요. 먼저 목표에 도달하면 이겨요. 무제한 모드는 선생님이 종료해요.')}
];
function station(s){return '<section class="ss-station team-'+s.side+'" data-side="'+s.side+'" aria-label="Team '+(s.side+1)+' station"><div class="ss-scorebar">'+U.scoreCard(s.side,0,bi('Patients healed','회복한 환자'))+'<div class="ss-goal"><b>'+ (goal?'/ '+goal:'∞')+'</b><span>'+bi('Goal','목표')+'</span></div><div class="ss-patient-progress"><span>'+bi('Patient 1','환자 1')+'</span><div data-pips></div></div></div><div class="ss-content"></div><div class="ss-notice" aria-live="polite"></div></section>'}
function start(){U.clear();phase='game';game=C.makeSurgery({goal,bank:SurgeryQuestions});U.view('game');U.status(goal?'Heal '+goal+' patients':'Endless mode');
 app.innerHTML='<div class="ss-race">'+game.stations.map(station).join('')+'</div>';
 ui=game.stations.map(s=>({root:app.querySelector('[data-side="'+s.side+'"]'),g:null,gestureRoot:null,t:null,tools:[],hintAt:Infinity,readyAt:0,feedbackAt:0,lastProgress:-1,lastIndex:0,epoch:0,complete:false}));
 game.stations.forEach(quiz);lastTick=performance.now();ticker=U.every(35,frame);
}
function score(s){const root=ui[s.side].root;root.querySelector('.sk-score b').textContent=s.score;root.querySelector('.ss-patient-progress>span').innerHTML=bi('Patient '+(s.phase==='patient'||s.phase==='won'?s.score:s.score+1),'환자 '+(s.phase==='patient'||s.phase==='won'?s.score:s.score+1));root.querySelector('[data-pips]').innerHTML=s.plan.map((id,i)=>'<span class="ss-pip '+(i<s.healed?'filled':'')+'" aria-label="'+C.treatmentById[id].name+'">'+(i<s.healed?'✓':img(C.treatmentById[id].tool))+'</span>').join('')}
function notice(s,en,k,cls=''){const el=ui[s.side].root.querySelector('.ss-notice');el.className='ss-notice '+cls;el.innerHTML=bi(en,k)}
function stagePatient(t,cls='',s=null){
 const cured=s?s.plan.slice(0,s.healed):[],missing=t?.id==='foot'||(s?.plan.includes('foot')&&!cured.includes('foot'));
 const marks=cured.map((id,i)=>'<i class="ss-recovered-mark" style="--mark-x:'+(i%2?91:9)+'%;--mark-y:'+(18+Math.floor(i/2)*29)+'%" aria-hidden="true">✦</i>').join('');
 return '<div class="ss-patient '+cls+'" style="--recovery:'+(cured.length*.15)+'">'+img(missing?'patient-missing-foot':'patient','Skeleton patient')+marks+'</div>'
}
function quiz(s){
 const x=ui[s.side];x.epoch++;x.g=null;x.t=null;x.gestureRoot=null;x.complete=false;x.hintAt=Infinity;x.readyAt=performance.now()+450;
 x.root.dataset.phase='quiz';score(s);
 const t=game.active(s);
 x.root.querySelector('.ss-content').innerHTML='<div class="ss-quiz-scene"><div class="ss-doctor">'+img('doctor')+'</div>'+stagePatient(t,'',s)+'<div class="ss-patient-bubble">'+bi('Help me, please!','도와주세요!')+'</div><div class="ss-ailment">'+img(t.tool)+'<b>'+t.name+'</b>'+ko(t.ko)+'</div></div><div class="ss-question"><div class="ss-question-label">'+bi('Answer the question','문제를 풀어요')+'</div><h2>'+U.escape(s.question.question)+ko(s.question.ko)+'</h2><div class="ss-answers">'+s.question.answers.map((a,i)=>'<button type="button" data-answer="'+i+'"><span class="ss-letter">'+String.fromCharCode(65+i)+'</span><b>'+U.escape(a)+'</b></button>').join('')+'</div></div>';
 notice(s,'Your turn!','내 차례예요!');
}
function localLater(s,ms,fn){const x=ui[s.side],e=x.epoch;U.later(ms,()=>{if(phase==='game'&&game&&!game.finished&&ui[s.side]===x&&x.epoch===e)fn()})}
function answer(s,b){
 const x=ui[s.side];if(performance.now()<x.readyAt)return;const r=game.answer(s.side,Number(b.dataset.answer));if(r==='ignored')return;
 x.root.querySelectorAll('[data-answer]').forEach(e=>e.disabled=true);
 b.classList.add(r==='correct'?'correct':'wrong');U.sound(r==='correct'?'good':'wrong');
 if(r==='correct'){notice(s,'Correct! Time to treat the skeleton.','정답! 해골을 치료해요.','good');localLater(s,420,()=>treatmentScreen(s))}
 else{notice(s,'Next student, please!','다음 학생, 앞으로 오세요!','wrong');localLater(s,1200,()=>{if(game.pass(s.side))quiz(s)})}
}
function toolTile(id){return '<button type="button" data-tool="'+id+'" class="ss-tool">'+img(id)+'<b>'+tools[id][0]+'</b>'+ko(tools[id][1])+'</button>'}
function treatmentScreen(s){
 const x=ui[s.side],t=game.active(s);x.t=t;x.hintAt=performance.now()+1300;x.root.dataset.phase='tool';
 x.tools=C.shuffle([t.tool,...C.shuffle(Object.keys(tools).filter(id=>id!==t.tool)).slice(0,5)]);
 x.root.querySelector('.ss-content').innerHTML='<div class="ss-treatment-head"><div class="ss-treatment-icon">'+img(t.tool)+'</div><div><h2>'+bi(t.name,t.ko)+'</h2><p data-help>'+bi('Choose the tool.','도구를 선택하세요.')+'</p></div><div class="ss-treatment-count"><b>'+(s.healed+1)+' / 5</b><span>'+bi('Treatment','치료')+'</span></div></div><div class="ss-workspace">'+stagePatient(t,'',s)+'<div class="ss-tool-wait">'+img('doctor')+'<b>'+bi('Choose a tool!','도구를 골라요!')+'</b></div></div><div class="ss-tray">'+x.tools.map(toolTile).join('')+'</div>';
 notice(s,'Choose the right tool.','알맞은 도구를 골라요.');
}
function selectTool(s,b){
 const x=ui[s.side],r=game.select(s.side,b.dataset.tool);if(r==='ignored')return;
 if(r==='wrong'){b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');U.sound('wrong');notice(s,'Not that tool. Try again!','다른 도구를 골라요!','wrong');x.hintAt=Math.min(x.hintAt,performance.now()+500);return}
 U.sound('good');x.root.dataset.phase='treat';x.root.querySelectorAll('[data-tool]').forEach(e=>{e.disabled=true;e.classList.toggle('selected',e===b);e.classList.remove('ss-highlight')});
 x.root.querySelector('[data-help]').innerHTML=bi(x.t.help,x.t.khelp);
 x.g=G.create(x.t);x.lastProgress=-1;x.lastIndex=0;buildGesture(s);notice(s,x.t.help,x.t.khelp); 
}
function pointHTML(p,cls,content='',extra=''){return '<span class="'+cls+'" style="--x:'+(p[0]*100)+'%;--y:'+(p[1]*100)+'%" '+extra+'>'+content+'</span>'}
function connection(a,b){const dx=(b[0]-a[0])*374/574,dy=b[1]-a[1];return '<i class="ss-trace-line" style="--x:'+(a[0]*100)+'%;--y:'+(a[1]*100)+'%;--len:'+(Math.hypot(dx,dy)*100)+'%;--ang:'+Math.atan2(dy,dx)+'rad"></i>'}
function buildGesture(s){
 const x=ui[s.side],t=x.t,w=x.root.querySelector('.ss-workspace');let markup='';
 const device=['meter','slider'].includes(t.kind);
 if(device){
  if(t.kind==='meter')markup='<div class="ss-device meter-device"><div class="ss-device-title">'+bi('Fill the cup','컵을 채워요')+'</div><div class="ss-vial"><div class="ss-vial-fill"></div><div class="ss-vial-zone"></div><i></i></div><div class="ss-device-tip">'+bi('Hold → release on green','누르고 초록색에서 떼요')+'</div></div>';
  else markup='<div class="ss-device pump-device"><div class="ss-device-title">'+bi('Magic energy','마법 에너지')+'</div><div class="ss-pump-track"><div class="ss-pump-fill"></div></div><div class="ss-pump-knob">'+img('syringe')+'</div><div class="ss-pump-star">★</div></div>';
  w.innerHTML='<div class="ss-device-patient">'+stagePatient(t,'',s)+'</div><div class="ss-focus ss-device-focus">'+markup+'</div>';
 }else{
  if(t.kind==='path')markup=t.points.slice(1).map((p,i)=>connection(t.points[i],p)).join('')+t.points.map((p,i)=>pointHTML(p,'ss-trace-dot',String(i+1),'data-trace="'+i+'"')).join('');
  if(t.kind==='rub')markup=t.spots.map((p,i)=>pointHTML(p,'ss-dirty '+(t.horizontal?'teeth':''),t.horizontal?'':'','data-spot="'+i+'"')).join('');
  if(t.kind==='sweep')markup=t.spots.map((p,i)=>pointHTML(p,'ss-dust','☁','data-spot="'+i+'"')).join('');
  if(t.kind==='drop'||t.kind==='hold'){
   markup+=pointHTML(t.target,'ss-target '+(t.kind==='drop'?'foot-target':''),t.kind==='drop'?img('foot'):'<span>+</span>')+pointHTML(G.start,'ss-drag-start',img(t.tool),'data-drag-start');
  }
  if(t.kind==='sort'){markup=t.spots.map((p,i)=>pointHTML(p,'ss-sticker','✦','data-spot="'+i+'"')).join('')+pointHTML(t.target,'ss-sort-tray','<span>✦</span>')}
  if(t.kind==='rhythm')markup=t.spots.map((p,i)=>pointHTML(p,'ss-heartbeat','★','data-beat="'+i+'"')).join('');
  w.innerHTML='<div class="ss-focus ss-body-focus">'+stagePatient(t,'',s)+'<div class="ss-focus-overlay">'+markup+'<span class="ss-cursor" hidden>'+img(t.tool)+'</span></div></div>';
 }
 w.insertAdjacentHTML('beforeend','<div class="ss-skill-progress"><span>'+bi('Treatment progress','치료 진행')+'</span><div><i></i></div><b>0%</b></div>');
 x.gestureRoot=w.querySelector('.ss-focus');x.gestureRoot.tabIndex=0;x.gestureRoot.setAttribute('aria-label',t.help);updateGesture(s);
}
function coords(root,e){const r=root.getBoundingClientRect();return [(e.clientX-r.left)/Math.max(1,r.width),(e.clientY-r.top)/Math.max(1,r.height)]}
function updateGesture(s){
 const x=ui[s.side],g=x.g,root=x.gestureRoot;if(!g||!root||x.complete)return;
 const t=g.t,work=root.closest('.ss-workspace'),p=Math.round(G.percent(g)*100);
 if(p!==x.lastProgress){x.lastProgress=p;work.querySelector('.ss-skill-progress i').style.width=p+'%';work.querySelector('.ss-skill-progress b').textContent=p+'%'}
 if(t.kind==='path')root.querySelectorAll('[data-trace]').forEach((e,i)=>{e.classList.toggle('done',i<g.index);e.classList.toggle('active',i===g.index)});
 if(['rub','sweep','sort'].includes(t.kind))root.querySelectorAll('[data-spot]').forEach((e,i)=>{e.style.opacity=String(g.spots[i]>=1?0:Math.max(.1,1-g.spots[i]));e.classList.toggle('cleared',g.spots[i]>=1);e.classList.toggle('dragging',t.kind==='sort'&&g.drag===i&&g.pointer!==null)});
 if(t.kind==='rhythm')root.querySelectorAll('[data-beat]').forEach((e,i)=>e.classList.toggle('active',i===g.index&&performance.now()>=g.pulseAt&&!g.done));
 if(t.kind==='meter')root.querySelector('.ss-vial-fill').style.height=(g.fill*100)+'%';
 if(t.kind==='slider'){root.querySelector('.ss-pump-knob').style.top=(18+64*g.progress)+'%';root.querySelector('.ss-pump-fill').style.height=(g.progress*100)+'%'}
 const cursor=root.querySelector('.ss-cursor');
 if(cursor){const show=g.pointer!==null&&g.point&&!g.done&&t.kind!=='rhythm';cursor.hidden=!show;if(show){cursor.style.left=(g.point[0]*100)+'%';cursor.style.top=(g.point[1]*100)+'%'}const start=root.querySelector('[data-drag-start]');if(start)start.classList.toggle('dragging',show)}
 if(g.retry){g.retry=false;root.classList.remove('retry');void root.offsetWidth;root.classList.add('retry');U.sound('wrong');notice(s,'Try again!','다시 해 보세요!','wrong')}
 if(g.index>x.lastIndex){U.sound('dig');x.lastIndex=g.index}
 if(g.done)completed(s);
}
function frame(){if(phase!=='game'||!game||game.finished)return;const now=performance.now(),dt=Math.min(100,now-lastTick);lastTick=now;
 game.stations.forEach(s=>{const x=ui[s.side];if(s.phase==='tool'&&now>=x.hintAt){x.root.querySelector('[data-tool="'+x.t?.tool+'"]')?.classList.add('ss-highlight')}
 if(s.phase==='treat'&&x.g){const changed=G.tick(x.g,now,dt);if(changed||x.t.kind==='rhythm')updateGesture(s)}})}
function completed(s){
 const x=ui[s.side];if(x.complete)return;x.complete=true;
 const r=game.heal(s.side);if(r==='ignored')return;
 x.root.dataset.phase='celebrate';score(s);U.sound(r==='win'||r==='patient'?'win':'good');
 const w=x.root.querySelector('.ss-workspace');w.innerHTML='<div class="ss-success-patient">'+stagePatient(null,'',s)+'<span class="ss-heal-star">✦</span><span class="ss-heal-star second">✧</span></div><div class="ss-celebration-title"><b>'+bi(r==='patient'||r==='win'?'Patient healed!':'Treatment complete!',r==='patient'||r==='win'?'환자 회복 완료!':'치료 완료!')+'</b><p>'+bi(r==='patient'||r==='win'?'+1 patient':'Next student!',r==='patient'||r==='win'?'환자 +1':'다음 학생!')+'</p></div>';
 x.root.querySelector('[data-help]').innerHTML=bi('Well done!','잘했어요!');
 notice(s,'Next student, please!','다음 학생, 앞으로 오세요!','good');
 if(r==='win'){
  phase='finishing';U.stop(ticker);app.querySelectorAll('button').forEach(b=>b.disabled=true);U.later(1900,finish);return;
 }
 localLater(s,r==='patient'?2200:1350,()=>{if(game.pass(s.side))quiz(s)});
}
function finish(){if(!game)return;game.finish();phase='done';const win=game.winner,content='<div class="sk-result-scores">'+game.stations.map(s=>U.scoreCard(s.side,s.score,bi('Patients healed','회복한 환자'))).join('')+'</div>';
 U.result(win===null?bi('It’s a tie!','무승부!'):bi('Team '+(win+1)+' wins!',(win+1)+'팀 승리!'),win===null?bi('Rock, paper, scissors to decide!','가위바위보로 결정하세요!'):bi('Fantastic work, doctors!','훌륭해요, 선생님들!'),content);
}
function getGesture(e){
 if(phase!=='game'||!game||game.finished)return null;
 let target=e.target.closest?.('.ss-focus');
 if(!target)target=ui.find(x=>x.g?.pointer===e.pointerId)?.gestureRoot;
 if(!target)return null;const side=Number(target.closest('[data-side]').dataset.side),s=game.stations[side],x=ui[side];if(s.phase!=='treat'||!x.g||x.complete)return null;return {target,s,x};
}
app.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;const z=getGesture(e);if(!z)return;const {target,s,x}=z;
 if(G.down(x.g,coords(target,e),e.pointerId,performance.now())){e.preventDefault();if(x.g.pointer===e.pointerId){try{target.setPointerCapture(e.pointerId)}catch{}}updateGesture(s)}
});
app.addEventListener('pointermove',e=>{const z=getGesture(e);if(!z)return;const {target,s,x}=z;if(G.move(x.g,coords(target,e),e.pointerId,performance.now())){e.preventDefault();updateGesture(s)}});
function endGesture(e){const z=getGesture(e);if(!z)return;const {target,s,x}=z;if(G.up(x.g,coords(target,e),e.pointerId,e.type!=='pointerup')){e.preventDefault();updateGesture(s)}try{if(target.hasPointerCapture(e.pointerId))target.releasePointerCapture(e.pointerId)}catch{}}
for(const e of ['pointerup','pointercancel','lostpointercapture'])app.addEventListener(e,endGesture);
app.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.setting){goal=Number(b.dataset.value);setup();return}
 switch(b.dataset.action){case 'start':start();return;case 'setup':setup();return;case 'guide':guide=0;U.guide(slides,guide);return;case 'next-guide':U.guide(slides,++guide);return;case 'prev-guide':U.guide(slides,--guide);return}
 if(phase!=='game'||game.finished)return;const root=b.closest('[data-side]');if(!root)return;const s=game.stations[Number(root.dataset.side)];
 if(b.hasAttribute('data-answer'))answer(s,b);if(b.dataset.tool)selectTool(s,b);
});
document.getElementById('restart').onclick=()=>{if(confirm('Restart Skeleton Surgery?'))setup()};document.getElementById('teacher-end').onclick=()=>{if(phase!=='done'&&confirm('Finish and compare patients healed?'))finish()};setup();
})();
