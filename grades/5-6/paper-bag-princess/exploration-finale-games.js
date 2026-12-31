/* The four trials of Dragon's Mountain — independent paper-theatre renderer and testable state. */
(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.PaperFinaleGames=api;})(globalThis,root=>{
'use strict';
const W=1440,H=760,A='../../../assets/dragon-dungeon/',S=A+'explore/stage-games/',V='20261231-14',FONT='"Bree Serif","Quest Korean",sans-serif';
const spec={
 windy:['Place the monsters in the order you met them. Finish the bridge together.','만난 몬스터를 순서대로 놓고 함께 다리를 건너요.'],
 burning:['Did you meet this monster? Drag it into the YES or NO pyre.','우리 모험에서 본 몬스터인가요? 예 또는 아니요 불꽃에 끌어 놓아요.'],
 lava:['Read the question. Tap the hero who matches the achievement.','질문을 읽고 활약에 맞는 영웅을 눌러요.'],
 memories:['Place the four pictures in story order. Complete all three spreads.','그림 네 장을 이야기 순서대로 놓아요. 세 장면을 모두 완성해요.']
};
const TYPES=Object.keys(spec),has=id=>TYPES.includes(id),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>{t=clamp(t);return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t;
const current=s=>s.rounds[Math.min(s.round,s.rounds.length-1)];
const mix=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function create(trial,r=Math.random){
 const id=trial.id,steps=trial.lanes[0].steps,heroes=trial.finale?.heroes?.length?trial.finale.heroes:trial.lanes.map(l=>l.hero),stats=trial.finale?.stats||{},leader=trial.lanes[0].hero;
 let rounds=[];
 if(id==='windy')rounds=steps.map(q=>({answer:q.answers.map(a=>a[0]),items:mix(q.items,r),en:q.en,ko:q.ko}));
 if(id==='burning'){const q=steps[0];rounds=mix(q.items,r).map(item=>({item,answer:q.mapping[item.id][0]==='Met'}));}
 if(id==='lava')rounds=steps.map(q=>({answer:q.answers[0].map(Number),en:q.en,ko:q.ko,key:q.stat,value:q.value,side:r()<.5?0:1}));
 if(id==='memories')rounds=steps.map((q,i)=>({answer:q.answers.map(a=>a[0]),items:mix(q.items,r),en:['Before the adventure','Outsmart the dragon','A different ending'][i],ko:['모험의 시작','드래곤을 이겨요','새로운 결말'][i]}));
 const total=id==='windy'||id==='memories'?rounds.reduce((n,q)=>n+q.answer.length,0):rounds.length;
 return {trial,id,rounds,heroes,stats,leader,total,correct:0,errors:0,elapsed:0,think:0,round:0,placed:{},phase:'play',at:0,fx:null,done:false,perfectTime:Math.max(60,total*(id==='memories'?15:14))};
}
function identify(it){return it?.art?.startsWith('monster:')?it.art.split(':')[1]:it?.label?.toLowerCase();}
function tell(s,good,en,ko,extra={}){s.fx={good,en,ko,...extra};s.at=s.elapsed;s.phase=good?'success':'miss';if(good)s.correct++;else s.errors++;return good;}
function action(s,a){
 if(s.done||s.phase!=='play')return false;
 const q=current(s);
 if(s.id==='windy'||s.id==='memories'){
  if(a.type!=='place'||!Number.isInteger(a.slot)||a.slot<0||a.slot>=q.answer.length||s.placed[a.slot]||Object.values(s.placed).includes(a.id))return false;
  const it=q.items.find(it=>it.id===a.id),answer=q.items.find(it=>it.id===q.answer[a.slot]);
  if(!it)return false;
  // Repeated monster occurrences in an older saved campaign are interchangeable.
  const valid=s.id==='windy'?it.id===answer.id||identify(it)===identify(answer):it.id===answer.id;
  if(!valid)return tell(s,false,'Not quite. Try a different place.','다른 자리에 놓아 봐요.',{slot:a.slot,id:a.id});
  s.placed[a.slot]=a.id;
  return tell(s,true,s.id==='windy'?'A step closer!':'Memory found! ',s.id==='windy'?'한 걸음 더!':'기억을 찾았어요!',{slot:a.slot,id:a.id});
 }
 if(s.id==='burning'){
  if(a.type!=='offer'||typeof a.yes!=='boolean')return false;
  return tell(s,a.yes===q.answer,a.yes===q.answer?(a.yes?'Yes, we met it!':'No, we did not!'):'Think back to your adventure.',a.yes===q.answer?(a.yes?'만난 몬스터예요!':'처음 보는 몬스터예요!'):'모험을 다시 떠올려요.',{yes:a.yes,id:q.item.id});
 }
 if(s.id==='lava'){
  if(a.type!=='hero')return false;const h=s.heroes.find(h=>h.id===a.id);if(!h)return false;const val=s.stats[h.owner]?.[q.key],good=q.answer.includes(h.owner);
  return tell(s,good,good?'The whole party can cross!':'Not this time — try again!',good?'모두 함께 건너요!':'다시 도전해요!',{hero:h.id,owner:h.owner,value:val,side:good?q.side:1-q.side});
 }
 return false;
}
function finishRound(s){
 s.round++;s.placed={};s.fx=null;s.at=s.elapsed;
 if(s.round>=s.rounds.length){s.phase='ending';return;}s.phase='play';
}
function tick(s,dt){
 if(s.done)return;dt=Math.max(0,dt);s.elapsed+=dt;if(s.phase==='play')s.think+=dt;
 const age=s.elapsed-s.at;
 if(s.phase==='miss'&&age>=(s.id==='lava'?2.15:1.25)){s.fx=null;s.phase='play';}
 if(s.phase==='success'){
  const t={windy:1.45,burning:1.55,lava:2.65,memories:.7}[s.id];
  if(age>=t){
   if(s.id==='windy'||s.id==='memories'){
    if(Object.keys(s.placed).length===current(s).answer.length){
     if(s.id==='memories'){s.phase='imprint';s.at=s.elapsed;}else finishRound(s);
    }else{s.phase='play';s.fx=null;}
   }else finishRound(s);
  }
 }
 if(s.phase==='imprint'&&age>=2.45)finishRound(s);
 if(s.phase==='ending'&&s.elapsed-s.at>=3.2){s.phase='finished';s.done=true;}
}
function result(s,forced=false){
 const D=root.ExploreActivities||(typeof require==='function'?require('./exploration-activities-data.js'):null),stars= D.rate(s.correct,s.total,s.errors,s.think,s.perfectTime,s.done&&!forced);
 return {stars,damage:(5-stars)*5,correct:s.correct,total:s.total,miss:s.errors,elapsed:s.elapsed,lanes:[{owner:s.leader.owner,correct:s.correct,total:s.total,miss:s.errors,elapsed:s.elapsed,stars}]};
}
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=src=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src=src;});
function start(container,trial,onFinish,sound=()=>{}){
 const s=create(trial),id=s.id,m=spec[id],images={};
 let hits=[],drag=null,selected=null,ptr=null,ready=false,ended=false,paused=false,raf=0,last=0,lastDraw=0,oldStatus='',oldClock='',oldRound=-1;
 container.innerHTML='<div class="stage-game quest-game theme-mountain"><header class="sg-header"><div><h2>'+esc(trial.def.name)+' <small>'+esc(trial.def.ko)+'</small></h2></div><div class="sg-status"><span data-progress></span><span data-clock></span></div></header><div class="sg-theatre"><canvas class="sg-canvas" aria-label="'+esc(m[0])+'"></canvas><div class="sg-loading">Preparing the mountain…<small>산 준비 중…</small></div></div><footer class="sg-footer"><div>'+m[0]+'<small>'+m[1]+'</small></div><button data-teacher>Teacher <small>선생님</small></button><button data-finish>Finish <small>종료</small></button></footer><div class="sg-pause" hidden><section><h2>Paused <small>일시 정지</small></h2><button data-resume>Resume <small>계속</small></button><button data-skip>Skip — no HP lost <small>건너뛰기 · 피해 없음</small></button></section></div></div>';
 const el=container.querySelector('.sg-theatre'),canvas=container.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),loading=container.querySelector('.sg-loading'),progress=container.querySelector('[data-progress]'),clock=container.querySelector('[data-clock]'),pause=container.querySelector('.sg-pause');
 const src={},asset=k=>src[k]=S+'finale-'+k+'.webp?v='+V;
 const props={windy:['bridge','gate','door-left','door-right','cloud1','cloud2','gust1','gust2'],burning:['gate','door-left','door-right','brazier','green-fire','red-fire'],lava:['lava','dream','stone','wisp'],memories:['dream','book','wisp']}[id];props.forEach(asset);
 src.sign=S+'castle-clue.webp';src.star=S+'castle-star.webp';
 for(const h of s.heroes)src['hero:'+h.id]=A+'paper/'+h.id+'.webp';
 for(const q of s.rounds){for(const it of q.items||[q.item].filter(Boolean)){
  const k=it.art?.startsWith('monster:')?it.art.split(':')[1]:null;
  if(k)src[it.art]=['slime','goblin','mushroom','cyclops'].includes(k)?S+'finale-'+k+'.webp?v='+V:A+'paper/enemy-'+k+'.webp';
  else if(it.art?.startsWith('story:'))src[it.art]=S+'finale-story-'+it.art.split(':')[1]+'.webp?v='+V;
  else src[it.id]=A+'explore/'+({castle:'exploration-preview',forest:'forest-vista',caverns:'cavern-vista'}[it.label?.toLowerCase()]||'note')+'.webp';
 }}
 Promise.all([...Object.entries(src).map(async([k,v])=>images[k]=await load(v)),...(document.fonts?.load?[document.fonts.load('32px "Bree Serif"').catch(()=>{}),document.fonts.load('20px "Quest Korean"').catch(()=>{})]:[])]).then(()=>{if(ended)return;ready=true;loading.hidden=true;resize();last=performance.now();raf=requestAnimationFrame(frame);});
 function resize(){if(ended)return;const b=el.getBoundingClientRect(),scale=Math.min(b.width/W,b.height/H),w=Math.max(1,Math.min(1800,Math.round(scale*W*Math.min(1.25,root.devicePixelRatio||1))));canvas.style.width=W*scale+'px';canvas.style.height=H*scale+'px';if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*H/W);}if(ready)render();}
 const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;ro?.observe(el);root.addEventListener('resize',resize);
 const age=()=>s.elapsed-s.at;
 function txt(t,x,y,size=34,color='#fff3d7',max=1240){t=String(t);ctx.font=size+'px '+FONT;while(size>12&&ctx.measureText(t).width>max)ctx.font=(--size)+'px '+FONT;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(t,x,y);}
 function rect(x,y,w,h,c,stroke=null,r=10,lw=3){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}
 function circle(x,y,r,c,stroke=null,lw=3){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}
 function line(points,c,w=5){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();}
 function img(k,x,y,w,h,angle=0,alpha=1,mode='fit'){const im=images[k];if(!im)return false;const r=mode==='cover'?Math.max(w/im.width,h/im.height):Math.min(w/im.width,h/im.height);ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(angle);ctx.globalAlpha=alpha;if(mode==='stretch')ctx.drawImage(im,-w/2,-h/2,w,h);else{if(mode==='cover'){ctx.beginPath();ctx.rect(-w/2,-h/2,w,h);ctx.clip();}ctx.drawImage(im,-im.width*r/2,-im.height*r/2,im.width*r,im.height*r);}ctx.restore();return true;}
 function paper(x,y,w,h,color='#f2d69c',edge='#bd914f'){ctx.save();ctx.shadowColor='#150918a0';ctx.shadowBlur=8;ctx.shadowOffsetY=6;ctx.beginPath();ctx.moveTo(x+6,y+1);ctx.lineTo(x+w-5,y+4);ctx.lineTo(x+w,y+h-5);ctx.lineTo(x+3,y+h);ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=3;ctx.stroke();ctx.restore();}
 function sign(en,ko,x=220,y=14,w=1000,h=99){paper(x,y,w,h,'#f1d9ac','#ac8049');txt(en,x+w/2,y+h*.34,38,'#34263b',w-48);txt(ko,x+w/2,y+h*.73,23,'#5c3e45',w-48);}
 function shade(y=500){const g=ctx.createLinearGradient(0,y,0,H);g.addColorStop(0,'#1b142700');g.addColorStop(.25,'#221727d4');g.addColorStop(1,'#211521f5');ctx.fillStyle=g;ctx.fillRect(0,y,W,H-y);}
 function bg(k,z=1){ctx.fillStyle='#291b2f';ctx.fillRect(0,0,W,H);img(k,(W-W*z)/2,(H-H*z)/2,W*z,H*z,0,1,'cover');}
 function hit(x,y,w,h,data){hits.push({x,y,w,h,...data});}
 function mark(x,y,good,r=27){circle(x,y,r,good?'#347851':'#a03540','#ffe3a5',3);if(good)line([[x-r*.55,y],[x-r*.12,y+r*.4],[x+r*.56,y-r*.48]],'#fff5d1',8);else{line([[x-r*.4,y-r*.4],[x+r*.4,y+r*.4]],'#fff0cf',8);line([[x-r*.4,y+r*.4],[x+r*.4,y-r*.4]],'#fff0cf',8);}}
 function spark(x,y,scale=1){const t=age();for(let i=0;i<9;i++){const a=i*Math.PI*2/9,r=(25+55*Math.min(1,t))*scale;img('star',x+Math.cos(a)*r-10,y+Math.sin(a)*r-10,20*scale,20*scale,a,Math.max(0,1-t/2));}}
 function title(en,ko,y=124){ctx.save();ctx.shadowColor='#211529';ctx.shadowBlur=7;txt(en,W/2,y,47);txt(ko,W/2,y+45,26);ctx.restore();}
 function card(it,x,y,w,h,sel=false,story=false,alpha=1){
  ctx.save();ctx.globalAlpha=alpha;
  paper(x,y,w,h,sel?'#ffe3a0':'#443044',sel?'#fff2b8':'#d4ab77');if(story){img(it.art,x+6,y+6,w-12,h-12);}
  else{img(it.art||it.id,x+8,y+6,w-16,h-31);txt(it.label,x+w/2,y+h-14,22,'#fff0cf',w-12);}
  ctx.restore();
 }
 function glow(x,y,w,h){const grad=ctx.createRadialGradient(x,y,0,x,y,Math.max(w,h)/2);grad.addColorStop(0,'#ffed9690');grad.addColorStop(1,'#fff2b800');ctx.fillStyle=grad;ctx.fillRect(x-w/2,y-h/2,w,h);}
 function windy(q){
  const ending=s.phase==='ending'||s.phase==='finished',p=s.correct/s.total,prev=Math.max(0,s.correct-(s.phase==='success'?1:0))/s.total,k=lerp(prev,p,s.phase==='success'?ease(age()/1.35):1);
  if(ending){bg('gate');gateDoors(0);title('The Burning Gate awaits','불타는 문이 기다려요',105);return;}
  bg('bridge',1+k*1.8); // first-person camera moves forward, not just a progress bar.
  for(let i=0;i<2;i++){const n=i===0?'cloud1':'cloud2',x=i===0?0:W-230;img(n,x,82+12*Math.sin(s.elapsed*1.9+i),230,200,Math.sin(s.elapsed*1.4+i)*.05);}
  for(let i=0;i<4;i++){const t=(s.elapsed*(.22+i*.025)+i*.31)%1,x=1480-t*1640;img(i%2?'gust1':'gust2',x,186+i*44,170,115,-.1,.75*Math.sin(t*Math.PI));}
  sign(s.fx?.en||'Put the monsters in the order you met them.',s.fx?.ko||'만난 몬스터를 순서대로 놓아요.',230,14,980,91);
  const n=q.answer.length,w=Math.min(180,(W-100)/n-14),gap=14,span=n*(w+gap)-gap,x0=(W-span)/2,sy=470,ch=150,cy=594;
  shade(430);
  for(let i=0;i<n;i++){const x=x0+i*(w+gap),it=q.items.find(it=>it.id===s.placed[i]);paper(x,sy,w,110,it?'#56454d':'#322532',it?'#ffd38a':'#c1a47a');txt(String(i+1),x+w/2,sy+17,23,'#f5d296');if(it){img(it.art||it.id,x+8,sy+27,w-16,77);if(s.fx?.slot===i&&s.phase==='success')spark(x+w/2,sy+56,.65);}else txt('?',x+w/2,sy+62,44,'#c6a87d');if(s.phase==='play'&&!it)hit(x,sy,w,110,{kind:'slot',slot:i});if(s.phase==='miss'&&s.fx.slot===i)mark(x+w/2,sy+61,false);}
  q.items.forEach((it,i)=>{const x=x0+i*(w+gap),used=Object.values(s.placed).includes(it.id);if(used){txt('✓',x+w/2,cy+70,36,'#dec49d');return;}if(drag?.id!==it.id)card(it,x,cy,w,ch,selected===it.id);if(s.phase==='play')hit(x,cy,w,ch,{kind:'item',id:it.id});});
 }
 function gateDoors(open){
  // Door leaves slide behind the arch, revealing the fixed painted volcano.
  const x=455,y=128,w=522,h=467,half=w/2;ctx.save();ctx.beginPath();ctx.moveTo(x,y+h);ctx.lineTo(x,y+235);ctx.bezierCurveTo(x,y+70,x+126,y,720,y);ctx.bezierCurveTo(x+w-126,y,x+w,y+70,x+w,y+235);ctx.lineTo(x+w,y+h);ctx.closePath();ctx.clip();
  for(const [leaf,dx] of [['door-left',x-open*half],['door-right',x+half+open*half]]){ctx.fillStyle='#793040';ctx.fillRect(dx,y,half+1,h);img(leaf,dx-1,y-5,half+3,h+10,0,1,'stretch');}ctx.restore();
 }
 function burning(q){
  bg('gate');const ending=['ending','finished'].includes(s.phase),p=s.correct/s.total,prev=Math.max(0,s.correct-(s.phase==='success'?1:0))/s.total,open=lerp(prev,p,s.phase==='success'?ease(age()/1.5):1);gateDoors(open);
  if(ending){title('The gate is open!','문이 열렸어요!',125);return;}
  sign('Did we meet this monster?','우리 모험에서 본 몬스터인가요?',240,15,960,94);
  const pyres=[{yes:true,x:90},{yes:false,x:1060}];
  for(const {x,yes} of pyres){
   const active=s.fx?.yes===yes&&s.phase!=='play',flame=active?(yes?'green-fire':'red-fire'):'red-fire';
   if(active)glow(x+145,455,440,440);
   img('brazier',x,480,290,245);
   if(active)img(flame,x+27,290+6*Math.sin(s.elapsed*10),240,230,Math.sin(s.elapsed*8)*.025,1);
   else img(flame,x+95,421,100,99,Math.sin(s.elapsed*4)*.06,.8);
   paper(x+3,680,284,66,yes?'#305b4a':'#7d3138','#e5b269');txt(yes?'YES · 예':'NO · 아니요',x+145,712,34);
   if(s.phase==='play')hit(x,325,290,420,{kind:'pyre',yes});
   if(active)mark(x+145,390,s.fx.good,38);
  }
  const it=q.item,x=578,y=397,w=284,h=280;
  if(s.phase==='success'||s.phase==='miss'){
   const t=ease(Math.min(1,age()/.65)),tx=s.fx.yes?235:1205,ty=470;
   img(it.art,lerp(720,tx,t)-100,lerp(520,ty,t)-110,200,220,-t*.12,Math.max(.05,1-(Math.max(0,t-.7)*2)));
  }else if(drag?.id!==it.id){card(it,x,y,w,h,selected===it.id);}
  if(s.phase==='play')hit(x,y,w,h,{kind:'item',id:it.id});
  if(s.fx&&s.phase!=='play'){paper(428,126,584,76,s.fx.good?'#385e4d':'#71313e','#e6c184');txt(s.fx.en,720,149,29);txt(s.fx.ko,720,181,20);}
 }
 function statText(key,v){if(v==null||!Number.isFinite(v))return '—';return key==='best'?v.toFixed(1)+' sec':key==='stars'?v+' stars':key==='walk'?v+' rooms':v+' activities';}
 function hero(h,x,y,w,hgt,angle=0,alpha=1,scorch=false){
  ctx.save();if(scorch&&'filter' in ctx)ctx.filter='sepia(0.75) brightness(0.57)';img('hero:'+h.id,x,y,w,hgt,angle,alpha);ctx.restore();
 }
 function lava(q){
  const ending=s.phase==='ending'||s.phase==='finished';
  if(ending){bg('dream');for(let i=0;i<5;i++){const x=300+i*205+Math.sin(s.elapsed*.8+i)*30,y=180+Math.cos(s.elapsed*.9+i)*70;img('wisp',x,y,130,150,Math.sin(s.elapsed+i)*.16,.85);}title('The cavern of memories','기억의 동굴',115);return;}
  const n=s.heroes.length;
  bg('lava',1+Math.min(.36,s.round*.065));
  for(let j=3;j>=0;j--){const d=1-j*.21,cy=480-j*84;for(let i=0;i<2;i++){const cx=720+(i===0?-1:1)*220*d;img('stone',cx-142*d,cy-45*d,284*d,124*d,0,.95);}}
  sign(q.en,q.ko,182,14,1076,94);
  const w=Math.min(142,(W-60)/n-8),gap=8,x0=(W-(n*(w+gap)-gap))/2;shade(569);
  const fx=s.fx,animated=s.phase==='success'||s.phase==='miss',selectedHero=fx?.hero,tx=fx?.side===0?500:940,ty=470;
  for(let i=0;i<n;i++){const h=s.heroes[i],x=x0+i*(w+gap),sx=x+w/2,sy=650;
   const main=h.id===selectedHero,follow=animated&&s.phase==='success'&&!main;
   let t=0;if(animated){t=main?clamp(age()/.82):follow?clamp((age()-.92-i*.07)/.8):0;}
   const otherIndex=s.heroes.filter(ch=>ch.id!==selectedHero).findIndex(ch=>ch.id===h.id),col=otherIndex%5,row=Math.floor(otherIndex/5),cols=Math.min(5,n-1),dx=follow?(col-(cols-1)/2)*42:0,dy=follow?25+row*39:-22;
   let jumpX=lerp(sx,tx+dx,ease(t)),jumpY=lerp(sy,ty+dy,ease(t))-Math.sin(t*Math.PI)*125;
   let size=lerp(1,follow?.49:.69,ease(t)),scorch=false;
   if(animated&&s.phase==='miss'&&main&&age()>.83){const ret=ease((age()-.83)/.91);jumpX=lerp(tx,sx,ret);jumpY=lerp(ty,sy,ret)-Math.sin(ret*Math.PI)*95;size=lerp(.69,1,ret);scorch=true;}
   if(!animated||!t){hero(h,x+3,574,w-6,135,Math.sin(s.elapsed*1.3+i)*.025);txt('P'+h.owner,sx,728,23,'#fff0cb');}
   else{hero(h,jumpX-w*size/2,jumpY-78*size,w*size,140*size,Math.sin(t*Math.PI)*.13,1,scorch);if(main&&scorch){for(let j=0;j<3;j++){circle(jumpX+Math.sin(j+age())*18,jumpY-92-j*18-8*Math.sin(age()*2+j),8,'#554652aa');}}txt('P'+h.owner,jumpX,jumpY+68*size,19);}
   if(s.phase==='play')hit(x,565,w,186,{kind:'hero',id:h.id});
  }
  if(animated&&age()>.64){
   const h=s.heroes.find(h=>h.id===fx.hero);paper(436,133,568,105,fx.good?'#365947':'#743643','#e3c08a');
   txt('Player '+fx.owner+' · '+statText(q.key,fx.value),720,161,32);
   txt(fx.en,720,198,26);txt(fx.ko,720,221,17);
   mark(tx,430,fx.good,33);
   if(fx.good)spark(tx,474,.85);
  }
 }
 function memories(q){
  bg('dream');for(let i=0;i<3;i++)img('wisp',i===0?30:i===1?1260:1140,140+i*96+Math.sin(s.elapsed+i)*20,125,145,.1,.75);
  const ending=['ending','finished'].includes(s.phase);if(ending){sign('The story is complete!','이야기가 완성됐어요!',225,9,990,78);q=s.rounds.at(-1);}
  const imprinted=s.phase==='imprint'||ending;
  if(!ending)sign(q.en+' · '+(s.round+1)+' / 3',q.ko+' · 그림을 순서대로 놓아요.',225,9,990,84);
  // The artwork on a completed spread stays in the book rather than jumping to the next question.
  img('book',222,87,996,498);
  const pageX=[255,735],pageY=[119,309],w=450,h=177;
  for(let i=0;i<4;i++){const x=pageX[Math.floor(i/2)],y=pageY[i%2],it=q.items.find(it=>it.id===(ending?q.answer[i]:s.placed[i]));
   if(it){img(it.art,x+7,y+5,w-14,h-10);if(!imprinted){rect(x,y,w,h,'#ffffff00','#c2a573',4,3);if(s.phase==='success'&&s.fx?.slot===i)spark(x+w/2,y+h/2,.75);}}
   else{rect(x,y,w,h,'#d0b58c55','#a99377',4,2);txt(String(i+1),x+w/2,y+h/2,62,'#866a55');}
   if(s.phase==='play'&&!it)hit(x,y,w,h,{kind:'slot',slot:i});
   if(s.phase==='miss'&&s.fx?.slot===i)mark(x+w/2,y+h/2,false,37);
  }
  if(imprinted){if(!ending){const a=Math.max(0,1-age()/1.1);ctx.save();ctx.globalAlpha=a*.38;rect(255,119,930,413,'#fff2b1',null,2);ctx.restore();if(age()>1.82&&s.round<2){const f=ease((age()-1.82)/.63),edge=lerp(1185,255,f);ctx.save();ctx.globalAlpha=.95;ctx.beginPath();ctx.moveTo(720,108);ctx.quadraticCurveTo(edge+110,110,edge,120);ctx.lineTo(edge,535);ctx.quadraticCurveTo(edge+100,548,720,555);ctx.closePath();ctx.fillStyle='#e9cfa1';ctx.fill();ctx.strokeStyle='#b38a61';ctx.lineWidth=3;ctx.stroke();ctx.restore();}}paper(460,580,520,85,'#60486b','#e2be80');txt(ending?'Remembered forever':'The pages come to life!',720,606,32);txt(ending?'영원히 기억해요':'기억이 그림책에 새겨져요!',720,641,23);return;}
  shade(553);
  const cw=252,ch=167,gap=22,x0=(W-(4*cw+3*gap))/2,y=580;
  q.items.forEach((it,i)=>{const x=x0+i*(cw+gap),used=Object.values(s.placed).includes(it.id);
   if(used){txt('✓',x+cw/2,y+ch/2,36,'#e7d6a1');return;}
   if(drag?.id!==it.id)card(it,x,y,cw,ch,selected===it.id,true);
   if(s.phase==='play')hit(x,y,cw,ch,{kind:'item',id:it.id});
  });
 }
 function render(){if(!ready||ended)return;ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);hits=[];const q=current(s);({windy,burning,lava,memories})[id](q);if(drag&&s.phase==='play'){const it=id==='burning'?q.item:q.items.find(it=>it.id===drag.id);if(it){const w=id==='memories'?204:155,h=id==='memories'?135:165;card(it,drag.x-w/2,drag.y-h/2,w,h,true,id==='memories',.95);}}}
 function point(e){const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};}
 function at(p){return [...hits].reverse().find(h=>p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h);}
 function act(a){const prev=s.phase,good=action(s,a);if(s.phase!==prev){sound(good?'key':'wrong');selected=null;}render();}
 function down(e){if(!ready||paused||ended||s.phase!=='play'||ptr)return;const p=point(e),h=at(p);if(!h)return;e.preventDefault();canvas.setPointerCapture?.(e.pointerId);ptr={id:e.pointerId,h,p,moved:false};if(h.kind==='item'){drag={id:h.id,x:p.x,y:p.y};}render();}
 function move(e){if(!ptr||e.pointerId!==ptr.id)return;const p=point(e);if(Math.hypot(p.x-ptr.p.x,p.y-ptr.p.y)>12)ptr.moved=true;if(drag){drag.x=p.x;drag.y=p.y;}render();}
 function drop(h,key){if(h?.kind==='slot')act({type:'place',slot:h.slot,id:key});if(h?.kind==='pyre')act({type:'offer',yes:h.yes});}
 function up(e,cancel=false){if(!ptr||e.pointerId!==ptr.id)return;const p=point(e),h=at(p),old=ptr;ptr=null;const d=drag;drag=null;
  if(cancel||s.phase!=='play'){render();return;}
  if(d){if(h?.kind==='slot'||h?.kind==='pyre')drop(h,d.id);else if(!old.moved)selected=d.id;}
  else if(!old.moved){if(h?.kind==='hero'&&h.id===old.h.id)act({type:'hero',id:h.id});else if(h?.kind==='slot'&&selected)drop(h,selected);else if(h?.kind==='pyre')drop(h,selected);}
  render();
 }
 function release(e){up(e);}function cancel(e){up(e,true);}
 function clear(){ptr=null;drag=null;selected=null;}
 function frame(now){if(ended)return;raf=requestAnimationFrame(frame);if(paused||document.hidden){last=now;return;}const dt=clamp((now-last)/1000,0,.25);last=now;tick(s,dt);if(s.round!==oldRound){clear();oldRound=s.round;}
  const st=s.correct+' / '+s.total,t=Math.floor(s.elapsed)+'s · 초';if(st!==oldStatus){progress.textContent=st;oldStatus=st;}if(t!==oldClock){clock.textContent=t;oldClock=t;}
  if(now-lastDraw>=33){render();lastDraw=now;}if(s.done)finish(true);
 }
 function teacher(){if(ended||paused)return;paused=true;clear();pause.hidden=false;}
 function destroy(){if(ended)return;ended=true;cancelAnimationFrame(raf);ro?.disconnect();root.removeEventListener('resize',resize);clear();canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',release);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('lostpointercapture',cancel);canvas.removeEventListener('contextmenu',context);container.removeEventListener('click',click);}
 function finish(full=false,skip=false){if(ended)return;const r=result(s,!full);destroy();onFinish(r,skip);}
 function context(e){e.preventDefault();}
 function click(e){const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-teacher'))teacher();if(b.hasAttribute('data-finish'))finish(false);if(b.hasAttribute('data-resume')){paused=false;pause.hidden=true;last=performance.now();render();}if(b.hasAttribute('data-skip'))finish(false,true);}
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('lostpointercapture',cancel);canvas.addEventListener('contextmenu',context);container.addEventListener('click',click);
 return {teacher,destroy,finish};
}
return {TYPES,has,create,action,tick,result,current,start};
});
