/* Independent touch challenge state for each student. No global pointer state. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.DungeonMinis=api;})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
const V={
knight:[['Shield timing','방패 타이밍','timing','Tap when the marker is in the green zone.','초록색 구간에서 터치하세요.','⬟'],['Guard the gates','문을 지켜요','match','Tap the matching shield.','같은 방패를 터치하세요.','⬟'],['Block the blows','공격 막기','fall','Tap the falling shields before they land.','떨어지는 방패를 바닥에 닿기 전에 터치하세요.','⬟']],
barbarian:[['Power strike','강한 일격','target','Tap the targets as they appear.','나타나는 목표물을 터치하세요.','✦'],['Hammer swing','망치 휘두르기','timing','Tap in the green zone to strike.','초록색 구간에서 터치하세요.','✦'],['Crush the rocks','바위 부수기','shrink','Tap the shrinking targets.','작아지는 목표물을 터치하세요.','✦']],
archer:[['Bullseye','과녁 맞히기','move','Tap the moving target.','움직이는 과녁을 터치하세요.','◎'],['Quick shot','빠른 화살','shrink','Tap the target before it shrinks.','과녁이 작아지기 전에 터치하세요.','◎'],['Arrow practice','활쏘기 연습','target','Tap each new bullseye.','새 과녁을 터치하세요.','◎']],
wizard:[['Rune spell','룬 마법','sequence','Tap the runes in the order shown.','보이는 순서대로 룬을 터치하세요.','✧'],['Memory spell','기억 마법','memory','Remember the runes, then copy them.','룬을 기억하고 같은 순서로 터치하세요.','✧'],['Magic match','마법 짝 맞추기','match','Find the matching rune.','같은 룬을 찾으세요.','✧']],
rogue:[['Pick the lock','자물쇠 열기','timing','Tap while the pick is in the green zone.','초록색 구간에서 터치하세요.','⚿'],['Find the key','열쇠 찾기','match','Tap the matching key symbol.','같은 열쇠 기호를 터치하세요.','⚿'],['Secret code','비밀 암호','sequence','Copy the code in order.','암호를 순서대로 터치하세요.','⚿']],
cleric:[['Healing light','치유의 빛','target','Collect the healing lights.','치유의 빛을 모으세요.','✚'],['Restore','회복 주문','match','Choose the matching healing symbol.','같은 치유 기호를 터치하세요.','✚'],['Healing pulse','치유의 파동','timing','Tap in the green zone.','초록색 구간에서 터치하세요.','✚']],
paladin:[['Holy barrier','신성한 보호막','timing','Tap in the green zone.','초록색 구간에서 터치하세요.','⬡'],['Sacred seals','신성한 문장','match','Tap the matching seal.','같은 문장을 터치하세요.','⬡'],['Ward pattern','보호 문양','sequence','Copy the shield symbols in order.','방패 기호를 순서대로 터치하세요.','⬡']],
druid:[['Forest memory','숲의 기억','memory','Remember and copy the symbols.','기호를 기억하고 같은 순서로 터치하세요.','❋'],['Nature match','자연 짝 맞추기','match','Find the matching leaf symbol.','같은 잎 기호를 찾으세요.','❋'],['Gather seeds','씨앗 모으기','fall','Tap the falling seeds.','떨어지는 씨앗을 터치하세요.','❋']],
bard:[['Keep the beat','박자 맞추기','timing','Tap when the marker enters the green zone.','초록색 구간에 들어오면 터치하세요.','♫'],['Song pattern','노래 문양','sequence','Tap the notes in the order shown.','보이는 순서대로 음표를 터치하세요.','♫'],['Echo melody','메아리','memory','Remember and repeat the note pattern.','음표를 기억하고 같은 순서로 터치하세요.','♫']],
alchemist:[['Brew a potion','물약 만들기','sequence','Add the symbols in recipe order.','조리법 순서대로 기호를 터치하세요.','♧'],['Catch the drops','물방울 잡기','fall','Tap the falling potion drops.','떨어지는 물약을 터치하세요.','♧'],['Potion match','물약 짝 맞추기','match','Find the matching ingredient.','같은 재료 기호를 찾으세요.','♧']]
};
const symbols=['●','▲','■','◆','✚','★'];const colors=['#e9b86d','#81c9ab','#a4b9ef','#e6a4c3','#f4d99c','#c7a6e5'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pick=(a,r)=>a[Math.floor(r()*a.length)];
function create(id,variant,difficulty='medium',boss=false,rng=Math.random){
 const list=V[id],v=list[variant%3||0],level=['easy','medium','hard'].indexOf(difficulty),d=Math.max(0,level)+(boss?1:0),mode=v[2];
 const s={id,v,mode,d,boss,rng,elapsed:0,limit:boss?11000:9000,hits:0,errors:0,goal:mode==='sequence'||mode==='memory'?3+d:mode==='timing'?2+d:3+d,done:false,toast:'',toastAt:0,attempt:0,lastTap:-1000,phase:0,start:0};
 if(['sequence','memory'].includes(mode)){s.pattern=Array.from({length:s.goal},()=>Math.floor(rng()*Math.min(3+d,6)));s.options=Array.from({length:Math.min(3+d,6)},(_,i)=>i);s.preview=mode==='memory'?Math.max(1400,2400-d*180):0;s.limit+=s.preview;}
 else if(mode==='match')nextMatch(s);
 else if(mode!=='timing')nextTarget(s);
 return s;
}
function nextMatch(s){s.options=Array.from({length:Math.min(3+s.d,6)},(_,i)=>i);s.want=pick(s.options,s.rng);}
function nextTarget(s){s.start=s.elapsed;s.x=65+s.rng()*350;s.y=s.mode==='fall'?35:80+s.rng()*140;s.dir=s.rng()<.5?-1:1;}
function target(s){let t=(s.elapsed-s.start)/1000,r=clamp(52-s.d*5,28,52),x=s.x,y=s.y;if(s.mode==='move')x=240+Math.sin(t*(1.4+s.d*.3)+s.x)*170;if(s.mode==='fall')y=35+(t*(55+s.d*13))%211;if(s.mode==='shrink')r=Math.max(17,r-t*(5+s.d*2));return {x,y,r};}
function marker(s){return ((s.elapsed-s.start)/(1650-s.d*160))%1;}
function zone(s){return {left:.40+s.d*.018,right:.70-s.d*.025};}
function tick(s,ms){if(s.done)return;s.elapsed+=Math.max(0,ms);if(s.elapsed>=s.limit){s.elapsed=s.limit;s.done=true;}if(s.hits>=s.goal)s.done=true;}
function buttons(s){const a=s.options||[];let n=a.length,gap=10,bw=Math.min(100,(456-(n-1)*gap)/n),start=(480-n*bw-(n-1)*gap)/2;return a.map((v,i)=>({v,x:start+i*(bw+gap),y:155,w:bw,h:86}));}
function act(s,x,y){if(s.done||s.elapsed-s.lastTap<125||s.elapsed<(s.preview||0))return false;s.lastTap=s.elapsed;let ok=false,valid=true;
 if(s.mode==='timing'){const z=zone(s);ok=marker(s)>=z.left&&marker(s)<=z.right;s.start=s.elapsed;}
 else if(['sequence','memory','match'].includes(s.mode)){let b=buttons(s).find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);if(!b)return false;ok=b.v===(s.mode==='match'?s.want:s.pattern[s.hits]);if(ok&&s.mode==='match')nextMatch(s);}
 else{let a=target(s);ok=Math.hypot(x-a.x,y-a.y)<=a.r+8;if(ok)nextTarget(s);}
 if(valid){if(ok){s.hits++;s.toast='✓';}else{s.errors++;s.toast='×';}s.toastAt=s.elapsed;s.attempt++;}
 if(s.hits>=s.goal)s.done=true;return ok;
}
function score(s){return clamp((s.hits-Math.min(s.errors*.10,s.goal*.3))/s.goal,0,1);}
function draw(ctx,s,theme='dark'){
 const paper=theme==='paper',W=480,H=280,ink=paper?'#473a31':'#efe6cf',palette=paper?['#946027','#287858','#405a9a','#9b365f','#89703d','#795292']:colors;ctx.clearRect(0,0,W,H);ctx.fillStyle=paper?'#f4e5c6':'#121f30';ctx.fillRect(0,0,W,H);
 ctx.strokeStyle=paper?'#c6aa83':'#33445a';ctx.lineWidth=1;for(let x=0;x<W;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(let y=0;y<H;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
 function label(str,x,y,size=24,color=ink){ctx.font='bold '+size+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(str,x,y);}
 function box(x,y,w,h,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=2;ctx.strokeStyle=stroke;ctx.stroke();}}
 if(s.mode==='timing'){const z=zone(s),x=35,y=119,w=410,h=35;label(s.v[5],240,63,54);box(x,y,w,h,paper?'#c1a77f':'#3b4d63');box(x+w*z.left,y,w*(z.right-z.left),h,'#67af75');let m=x+w*marker(s);ctx.fillStyle=paper?'#49372c':'#fff6ce';ctx.fillRect(m-5,y-14,10,h+28);box(128,184,224,68,paper?'#d8b978':'#344b64',paper?'#92734e':'#8aacc4');label('TAP',240,218,32);}
 else if(['sequence','memory','match'].includes(s.mode)){const a=s.mode==='match'?[s.want]:s.pattern,show=s.mode!=='memory'||s.elapsed<s.preview;label(s.mode==='match'?'MATCH':s.mode==='memory'&&!show?'YOUR TURN':'COPY',240,27,19);a.forEach((v,i)=>{let w=Math.min(63,420/a.length),x=240-(a.length*w)/2+i*w;box(x+3,48,w-6,58,i<s.hits&&s.mode!=='match'?'#5fa36b':paper?'#e6d6b5':'#26394e');label(i<s.hits&&s.mode!=='match'?'✓':show?symbols[v]:'?',x+w/2,77,33,show?palette[v]:ink);});buttons(s).forEach(b=>{box(b.x,b.y,b.w,b.h,paper?'#ddc7a1':'#2a4057',paper?'#987957':'#6a859d');label(symbols[b.v],b.x+b.w/2,b.y+b.h/2,42,palette[b.v]);});}
 else{let a=target(s);ctx.beginPath();ctx.arc(a.x,a.y,a.r+7,0,Math.PI*2);ctx.fillStyle=paper?'#e7b97e':'#29465c';ctx.fill();ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,Math.PI*2);ctx.strokeStyle='#e8c379';ctx.lineWidth=5;ctx.stroke();ctx.beginPath();ctx.arc(a.x,a.y,a.r*.55,0,Math.PI*2);ctx.fillStyle=paper?'#b66a45':'#a96b62';ctx.fill();label(s.v[5],a.x,a.y,Math.max(20,a.r*.78),'#fff4dd');}
 if(s.toast&&s.elapsed-s.toastAt<350)label(s.toast,445,32,36,s.toast==='✓'?'#65b97f':'#d27667');
 if(s.done){ctx.fillStyle=paper?'rgba(238,220,185,.8)':'rgba(11,24,39,.83)';ctx.fillRect(0,0,W,H);label(score(s)>=.85?'PERFECT!':score(s)>=.48?'GOOD!':'PARTIAL',240,116,40);label(s.hits+' / '+s.goal,240,169,30);}
}
return {V,create,act,tick,score,draw,target,marker,zone,buttons};
});
