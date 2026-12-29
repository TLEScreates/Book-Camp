/* 30 class-exclusive games + 30 dragon rule sets. Each instance owns its own
   pointer, clock, stage, input and mistakes. All gameplay is local/offline. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.DungeonMinis=api;})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
const W=480,H=280,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),point=(x,y)=>({x,y}),pick=(xs,r)=>xs[Math.floor(r()*xs.length)],rnd=(s,a,b)=>a+s.rng()*(b-a),range=n=>Array.from({length:n},(_,i)=>i);
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const P={
 knight:['#244e75','#afcddd','#e1b869'],barbarian:['#77362a','#e49754','#f0c989'],
 archer:['#254f3b','#a9c56c','#f4cf7a'],wizard:['#49346e','#baa3e4','#f5d897'],
 rogue:['#234d4f','#83c4b3','#e4bb74'],cleric:['#773f52','#f1b7b1','#fff0c8'],
 paladin:['#3c517c','#e6ba58','#fff2c4'],druid:['#31553b','#9bc783','#e1c27b'],
 bard:['#633d63','#e7a6b4','#edc77b'],alchemist:['#285d61','#83d3c6','#dca75c']
};
const defs={
knight:[
 ['intercept','Shield wall','방패 벽','Drag your shield under the falling strikes.','방패를 끌어 떨어지는 공격을 막아요.','Flame barrage','불꽃 세례','Block the fireballs. They can change lanes!','불덩이가 방향을 바꿔요. 모두 막아요.',8800,4],
 ['pressure','Hold the gate','성문 지키기','Hold to raise pressure; release to lower it. Keep inside the green band.','누르면 압력 상승, 놓으면 하강. 초록 구간을 유지해요.','Dragon’s weight','드래곤의 무게','Keep the pressure inside the moving green band.','움직이는 초록 구간 안에 압력을 유지해요.',8500,4],
 ['parry','Parry the blade','검 막기','Swipe in the shown direction before the strike.','공격 전에 화살표 방향으로 밀어요.','Reverse claws','반격 발톱','Gold: swipe with the arrow. Purple: swipe against it.','금색은 화살표대로, 보라색은 반대 방향으로 밀어요.',7600,4]],
barbarian:[
 ['wall','Crack the wall','벽 부수기','Smash cracked stones; leave the smooth supports alone.','금 간 돌만 부숴요. 매끈한 돌은 건드리지 마세요.','Hot scales','뜨거운 비늘','Break cracked scales, but never tap a glowing hot scale.','금 간 비늘을 부숴요. 뜨거운 비늘은 피하세요.',7600,5],
 ['pump','Build your rage','분노 채우기','Drag the handle from bottom to top again and again.','손잡이를 아래에서 위로 반복해서 끌어요.','Furnace bellows','용광로 풀무','Pump in both directions: up, then down, fast!','위로, 아래로 번갈아 빠르게 움직여요.',7500,5],
 ['chain','Break the chains','사슬 부수기','Hit the left and right chains in turn; do not repeat a side.','왼쪽과 오른쪽 사슬을 번갈아 때려요.','Three dragon chains','세 개의 사슬','Hit each chain in the order shown; the order changes.','표시된 순서대로 사슬을 때려요. 순서가 바뀌어요.',6800,6]],
archer:[
 ['bow','Draw your bow','활시위 당기기','Pull back from the bow, aim using the short guide, then release.','활시위를 뒤로 당겨 조준선을 보고 놓아요.','Moving dragon eye','움직이는 드래곤 눈','Aim ahead of the moving eye, then release the bow.','움직이는 눈을 조준해 활시위를 놓아요.',9800,3],
 ['fall','Falling targets','떨어지는 과녁','Tap the green targets before they fall. Avoid red ones.','초록 과녁을 떨어지기 전에 눌러요. 빨간 과녁은 피하세요.','Scale shower','비늘 소나기','Catch gold scales; red and cracked scales are decoys.','금색 비늘만 맞혀요. 빨갛거나 금 간 것은 피하세요.',7600,5],
 ['gate','Arrow through the wheel','회전 과녁','Shoot only when the rotating opening lines up with the arrow.','회전하는 빈틈이 화살표와 일치할 때 쏴요.','Twin fire wheels','쌍불꽃 바퀴','Shoot when both fire-wheel openings line up.','두 불꽃 바퀴의 빈틈이 모두 맞을 때 쏴요.',10000,3]],
wizard:[
 ['rune','Draw the rune','룬 그리기','Trace the glowing rune from the first dot to the last without lifting.','첫 점부터 마지막 점까지 손을 떼지 않고 따라 그려요.','Vanishing rune','사라지는 룬','Study the rune, then trace it when the lines fade.','룬을 보고 선이 사라지면 기억해서 그려요.',9000,2],
 ['constellation','Link the stars','별 연결하기','Drag from one star to its matching numbered star.','별에서 같은 숫자의 별까지 끌어요.','Crossed constellations','교차하는 별자리','Connect each star to its opposite-number partner (1↔4, 2↔3).','서로 반대 숫자의 별을 연결해요 (1↔4, 2↔3).',8500,3],
 ['rings','Spell circle','마법진','Tap each ring button to turn it until the marks meet at the top.','버튼을 눌러 각 고리의 표시를 위로 맞춰요.','Linked spell rings','연결된 마법진','The centre ring also turns the inner ring. Line up all three!','가운데 고리를 돌리면 안쪽도 돌아요. 모두 맞춰요.',9000,2]],
rogue:[
 ['lock','Pick the lock','자물쇠 열기','Slide the pick until it glows, then tap TURN.','열쇠가 빛날 때까지 밀고 돌리기 버튼을 눌러요.','Dragon lock','드래곤 자물쇠','Find the smaller sweet spot with the heat clues; turn carefully.','빛의 단서로 좁은 위치를 찾아 조심히 돌려요.',9500,3],
 ['sneak','Shadow passage','그림자 통로','Drag the rogue through the moving safe gaps. Avoid the light.','도적을 끌어 빛을 피해 움직이는 틈으로 지나가요.','Watchful dragon','감시하는 드래곤','Cross two faster moving light barriers without touching them.','빠르게 움직이는 두 빛의 장벽을 피해서 지나가요.',9000,2],
 ['wire','Disarm the trap','함정 해제','Swipe across the wire with the shown symbol.','표시된 기호와 같은 전선을 가로질러 밀어요.','Double fuse','이중 도화선','Cut the two shown wires in order. Never cut the others.','표시된 두 전선을 순서대로 잘라요. 다른 전선은 피하세요.',7400,4]],
cleric:[
 ['bandage','Wrap the wounds','상처 붕대 감기','Drag the bandage from one end of the glowing wound to the other.','빛나는 상처의 한쪽 끝에서 다른 끝까지 붕대를 끌어요.','Dragon burns','드래곤 화상','Wrap the diagonal burns in the indicated direction.','화살표 방향대로 대각선 상처에 붕대를 감아요.',8500,4],
 ['triage','Help the injured','부상자 돕기','Heal the adventurer with the lowest HP first.','체력이 가장 낮은 모험가부터 치료해요.','Poison triage','독 치료','Heal poisoned adventurers first, then the lowest HP.','독에 걸린 모험가부터, 그다음 체력이 낮은 모험가를 치료해요.',7500,5],
 ['emblem','Restore the healing seal','치유 문장 복구','Drag each missing paper piece into its matching cutout.','빠진 조각을 같은 모양의 빈칸에 끌어 놓아요.','Shattered seal','부서진 문장','Fit the pieces into uncoloured cutouts; one piece is extra.','색 없는 빈칸에 조각을 맞춰요. 남는 조각이 하나 있어요.',8800,4]],
paladin:[
 ['barrier','Build the barrier','보호막 만들기','Tap dark tiles to light them. Tap a tile again to undo it. Match the crest.','어두운 칸을 눌러 밝혀요. 다시 누르면 꺼져요. 문장과 맞춰요.','Chain barrier','연쇄 보호막','Tapping a tile flips it and its neighbours. Match the lit pattern.','칸을 누르면 주변 칸도 바뀌어요. 빛나는 문양을 맞춰요.',10500,2],
 ['mirror','Reflect the light','빛 반사','Tap the mirrors to bend the beam towards the gem.','거울을 눌러 빛을 보석 쪽으로 반사해요.','Dragon crystal beam','드래곤 수정 광선','Turn four mirrors to send the beam around the corners to the gem.','거울 네 개를 돌려 모서리를 지나 보석까지 빛을 보내요.',9500,2],
 ['balance','Balance the platform','균형 잡기','Drag the golden stone to a notch so the beam is level, then release.','금빛 돌을 끌어 저울이 수평인 위치에 놓아요.','Weighted ward','무거운 보호막','A heavier stone changes the balance. Find the correct notch.','무거운 돌 때문에 균형이 달라져요. 올바른 홈을 찾아요.',8200,3]],
druid:[
 ['grow','Grow the seed','씨앗 키우기','Give each seed the exact water and sunlight shown on its label.','씨앗에 표시된 물과 햇빛의 양을 맞춰요.','Scorched seedlings','메마른 새싹','Give the right water and sun, but water slowly evaporates.','물과 햇빛을 맞춰요. 물이 점점 증발해요.',8400,3],
 ['roots','Untangle the roots','뿌리 풀기','Drag root ends to their matching coloured leaves; uncross the roots.','뿌리 끝을 같은 색 잎으로 끌어 교차를 풀어요.','Twisted dragon roots','꼬인 드래곤 뿌리','Untangle five roots using shape marks, not colour alone.','색뿐 아니라 모양도 보고 다섯 뿌리를 풀어요.',9000,1],
 ['guide','Guide the creatures','동물 안내','Set the gate to the matching burrow before the creature arrives.','동물이 도착하기 전에 같은 굴로 문을 맞춰요.','Escape the dragon','드래곤 탈출','Route creatures home and send fire creatures down the red tunnel.','동물은 집으로, 불꽃 동물은 빨간 통로로 보내요.',9200,5]],
bard:[
 ['beat','Keep the beat','박자 맞추기','Tap each note lane when its note reaches the golden line.','음표가 금색 선에 닿으면 해당 칸을 눌러요.','Dragon drum duel','드래곤 북 대결','Tap quick notes and hold long notes until their tail reaches the line.','짧은 음표는 누르고 긴 음표는 끝까지 길게 눌러요.',9000,5],
 ['echo','Echo the melody','멜로디 기억','Remember the order of the glowing notes, then play them back.','빛나는 음표 순서를 기억하고 따라 눌러요.','Reverse echo','거꾸로 메아리','Remember the melody, then play the notes in reverse order.','멜로디를 기억하고 반대 순서로 눌러요.',8800,4],
 ['pitch','Follow the melody','멜로디 따라가기','Drag the note to follow the moving melody line. Stay close to it.','음표를 끌어 움직이는 멜로디 선을 따라가요.','Dragon duet','드래곤 이중주','Follow the faster alternating high and low melody line.','더 빠르게 오르내리는 멜로디 선을 따라가요.',8000,4]],
alchemist:[
 ['pour','Fill the potion','물약 채우기','Hold POUR to fill the bottle. Release inside the marked band.','누르면 병이 차요. 표시된 구간에서 놓아요.','Volatile elixir','불안정한 비약','Release at the narrow mark; the liquid fills faster as it warms.','액체가 빨리 차요. 좁은 표시 안에서 놓아요.',8600,3],
 ['recipe','Balance the recipe','재료 저울','Tap ingredients to reach the exact number of grams shown. Tap again to remove.','표시된 무게에 맞게 재료를 눌러요. 다시 누르면 빼요.','Two-part antidote','두 가지 해독제','Reach both ingredient totals: red and blue, with the correct amounts.','빨간 재료와 파란 재료 각각의 무게를 맞춰요.',10500,2],
 ['sieve','Filter the mixture','혼합물 거르기','Choose the mesh that lets the gold grain pass but stops the dark grain.','금색 알갱이는 통과하고 검은 알갱이는 막는 체를 골라요.','Dragon dust filter','드래곤 가루 거르기','Choose a mesh that passes both useful grains and stops the poison grain.','필요한 두 알갱이는 통과하고 독 알갱이는 막는 체를 골라요.',7200,4]]
};
const V={},Vboss={};
for(const [id,arr] of Object.entries(defs)){
 V[id]=arr.map(a=>[a[1],a[2],a[0],a[3],a[4]]);
 Vboss[id]=arr.map(a=>[a[5],a[6],a[0]+'-dragon',a[7],a[8]]);
}
function create(id,variant,difficulty='medium',boss=false,rng=Math.random){
 const index=((variant%3)+3)%3||0,a=defs[id][index],d=Math.max(0,['easy','medium','hard'].indexOf(difficulty));
 // Each trial has a calibrated timer rather than one generous universal clock.
 const goal=a[10]+(boss&&a[0]==='constellation'?1:0)+(boss&&['intercept','wall','pump','chain','fall','parry','triage','wire','beat','echo','guide','sieve'].includes(a[0])?1:0)+(d===2&&['wall','fall','chain','triage','guide','echo','sieve'].includes(a[0])?1:0);
 let limit=a[9]+(d===0?800:d===2?-650:0)+(boss?850:0);if(['wall','chain','triage','sieve','grow'].includes(a[0]))limit-=1800;
 const s={id,variant:index,v:(boss?Vboss:V)[id][index],mode:a[0],d,boss,rng,elapsed:0,ready:2300,limit,par:Math.round(limit*.76),hits:0,errors:0,goal,done:false,pointer:null,toast:'',toastAt:0,stage:0};
 init(s,true);
 const minimum=({intercept:s.goal*(1100-d*95+(boss?-80:0)),guide:s.goal*(1300-d*100-(boss?90:0)),beat:s.goal*(1350-d*100)+(boss?Math.floor(s.goal/3)*380:0),echo:s.preview+s.goal*150,pressure:s.goal*480+650,pitch:s.goal*520})[s.mode]||0;const quickPar=({wall:s.goal*440+400,chain:s.goal*330+350,triage:s.goal*530+350,sieve:s.goal*600+350,grow:s.goal*1250+400,pump:s.goal*520+350,parry:s.goal*630+350,constellation:s.goal*720+350,emblem:s.goal*750+350,wire:s.goal*(boss?1050:650)+350,bandage:s.goal*720+350,roots:s.goal*800+350,balance:s.goal*950+400})[s.mode];
 s.par=Math.min(s.limit-100,Math.max(quickPar||s.par,Math.round(minimum*1.07)));
 return s;
}
const good=(s,n=1)=>{s.hits=Math.min(s.goal,s.hits+n);s.toast='✓';s.toastAt=s.elapsed;if(s.hits>=s.goal){s.done=true;s.completedAt=s.elapsed;s.pointer=null;}return true;};
function bad(s){s.errors++;s.toast='×';s.toastAt=s.elapsed;return false;}
function pass(s){good(s);if(!s.done)init(s,false);return true;}
function failStage(s){bad(s);if(!s.done)init(s,false);return false;}
const laneX=(i,n=3)=>70+i*(340/Math.max(1,n-1));
const dirs=[[1,0],[0,1],[-1,0],[0,-1]],arrow=['→','↓','←','↑'];
const palette=['#e48268','#e9bc59','#86bb88','#83b5d9','#c8a1dd'];
const glyph=['●','◆','▲','■','✦'];
const rect=(x,y,w,h)=>({x,y,w,h});
const inside=(x,y,r)=>x>=r.x&&y>=r.y&&x<=r.x+r.w&&y<=r.y+r.h;
function nearest(points,x,y,r=35){return points.findIndex(p=>dist(p,{x,y})<=r);}
const tile=(i,n,y=118)=>point(laneX(i,n),y);
function init(s,first=false){
 if(s.done)return;s.stage++;s.start=s.elapsed;s.local=0;s.drag=null;
 const d=s.d,b=s.boss,r=s.rng;
 switch(s.mode){
 case 'intercept':s.lanes=3+(b?1:0);s.lane=Math.floor(r()*s.lanes);s.other=(s.lane+1+Math.floor(r()*(s.lanes-1)))%s.lanes;s.fly=1100-d*95+(b?-80:0);if(first)s.shieldX=240;break;
 case 'pressure':if(first){s.pressure=25;s.held=false;s.charge=0;s.over=false;}break;
 case 'parry':s.dir=Math.floor(r()*4);s.reverse=b&&r()<.45;s.deadline=1400-d*150+(b?-120:0);s.deadline=Math.max(800,s.deadline);break;
 case 'wall':if(first){s.bricks=shuffle(range(12),r).map((_,i)=>({i,cracked:false,hp:0,hot:false}));let active=shuffle(range(12),r).slice(0,s.goal);active.forEach(i=>{s.bricks[i].cracked=true;s.bricks[i].hp=(b||d===2)&&r()<.38?2:1;});if(b){s.bricks.filter(x=>!x.cracked).slice(0,2).forEach(x=>x.hot=true);}}break;
 case 'pump':if(first){s.handleY=213;s.pumpDir=-1;s.rage=14;s.lastStroke=0;}break;
 case 'chain':if(first)s.chainOrder=b?range(s.goal).map((_,i)=>i%3):range(s.goal).map((_,i)=>i%2);if(b&&first)s.chainOrder=shuffle(s.chainOrder,r);if(first)s.chainN=b?3:2;break;
 case 'bow':s.targetY=rnd(s,60,220);s.anglePhase=rnd(s,0,6.28);s.bow=point(96,142);break;
 case 'fall':if(first){s.pieces=[];s.spawnAt=0;s.serial=0;}break;
 case 'gate':s.wheelPeriod=2300-d*210-(b?90:0);s.wheelOffset=rnd(s,0,1);s.secondOffset=b?(.055+d*.018):0;break;
 case 'rune':{const pts=[point(100,75),point(240,57),point(380,75),point(380,210),point(240,230),point(100,210)];s.nodeCandidates=pts;s.nodes=shuffle(pts,r).slice(0,b?5:4+d%2);s.trace=0;s.drawPath=[];s.memory=b?1700:0;break;}
 case 'constellation':{const n=s.goal,ys=range(n).map(i=>52+i*176/Math.max(1,n-1));if(first){s.left=ys.map((y,i)=>({x:92,y,v:i+1}));let order=shuffle(range(n),r);s.right=ys.map((y,i)=>({x:388,y,v:order[i]+1}));s.links=[];}break;}
 case 'rings':s.rings=range(3).map(()=>1+Math.floor(r()*3));s.ringTurns=0;break;
 case 'lock':s.pin=rnd(s,42,438);s.pickX=240;s.lockGlow=0;break;
 case 'sneak':s.runner=point(36,140);s.barriers=b?[170,315]:[240];s.phaseOffsets=s.barriers.map(()=>rnd(s,0,6.28));break;
 case 'wire':s.wires=shuffle(range(4),r);s.cutOrder=shuffle(range(4),r).slice(0,b?2:1);s.cut=[];break;
 case 'bandage':s.bandY=64+(s.hits%4)*49;s.bandA=point((s.hits%2)?382:98,s.bandY);s.bandB=point((s.hits%2)?98:382,s.bandY+(b?((s.hits%2)?-42:42):0));if(first)s.wraps=[];break;
 case 'triage':s.patients=shuffle(range(4).map(i=>({hp:18+i*19+Math.floor(r()*8),poison:b&&i===Math.floor(s.hits%4)})),r);break;
 case 'emblem':if(first){s.shapes=shuffle(range(4),r);s.pieces=shuffle(range(b?5:4),r);s.placed=[];}break;
 case 'barrier':{s.grid=range(9).map(()=>0);s.pattern=b?[1,1,1,1,0,1,1,1,1]:[1,0,1,0,1,0,1,0,1];s.grid=s.pattern.slice();s.scramble=shuffle(range(9),r).slice(0,b?4:3+d%2);for(const i of s.scramble)flip(s,i);break;}
 case 'mirror':s.mirrors=b?[{x:2,y:1,slash:false},{x:2,y:0,slash:false},{x:4,y:0,slash:true},{x:4,y:2,slash:false}]:[{x:2,y:1,slash:false},{x:2,y:0,slash:false}];s.mirrors.forEach(m=>m.slash=r()<.5);if(ray(s).win)s.mirrors[0].slash=!s.mirrors[0].slash;break;
 case 'balance':s.weight=b?2+Math.floor(r()*2):1;s.notch=pick([-2,-1,1,2],r);s.leftTorque=-s.notch*s.weight;s.stoneX=240;break;
 case 'grow':s.needWater=2+Math.floor(r()*2);s.needSun=1+Math.floor(r()*2);s.water=0;s.sun=0;s.evapAt=s.elapsed+1800;break;
 case 'roots':if(first){s.rootN=b?5:4;s.rootOrder=shuffle(range(s.rootN),r);for(let attempt=0;attempt<12&&s.rootOrder.some((v,i)=>v===i);attempt++)s.rootOrder=shuffle(range(s.rootN),r);if(s.rootOrder.some((v,i)=>v===i))s.rootOrder=range(s.rootN).map(i=>(i+1)%s.rootN);s.goal=s.rootN;s.hits=0;}break;
 case 'guide':s.animal=(b&&s.hits%3===2)?3:Math.floor(r()*3);s.routeTime=1300-d*100-(b?90:0);s.gateChoice=-1;break;
 case 'beat':s.noteLane=Math.floor(r()*3);s.noteTravel=1350-d*100; s.long=b&&s.stage%3===0;s.holdStart=null;break;
 case 'echo':if(first){s.pattern=range(s.goal).map(()=>Math.floor(r()*4));s.echoInput=0;s.preview=s.goal*(b?390:440)+400;}break;
 case 'pitch':if(first){s.pitchY=140;s.followMs=0;}break;
 case 'pour':s.amount=0;s.fillHeld=false;s.mark=rnd(s,56,84);s.fillSpeed=46+d*7+(b?13:0);break;
 case 'recipe':s.weights=shuffle([1,2,3,4,5,6],r);s.chosen=[];s.colors=[0,1,0,1,0,1];let sol=b?[pick([0,2,4],r),pick([1,3,5],r)]:shuffle(range(6),r).slice(0,2);if(b){sol.push(pick(range(6).filter(i=>!sol.includes(i)),r));}s.wantRed=sol.filter(i=>!b||s.colors[i]===0).reduce((a,i)=>a+s.weights[i],0);s.wantBlue=b?sol.filter(i=>s.colors[i]===1).reduce((a,i)=>a+s.weights[i],0):0;break;
 case 'sieve':s.small=pick([1,2,3],r);s.large=b?s.small+1:s.small;s.toxic=s.large+1;s.meshes=shuffle([s.large-1,s.large,s.large+1],r);break;
 }
}
function brickBox(i){return rect(38+i%4*105,43+Math.floor(i/4)*67,94,57);}
function bowY(s){return clamp(s.boss?140+Math.sin(s.local/480+s.anglePhase)*78:s.targetY,55,225);}
function pressureBand(s){return [s.boss?53+Math.sin(s.elapsed/800)*13:58, s.boss?74+Math.sin(s.elapsed/800)*13:79];}
function barrierBox(i){return rect(274+(i%3)*61,48+Math.floor(i/3)*61,52,52);}
function flip(s,i){let x=i%3,y=Math.floor(i/3);s.grid[i]^=1;if(s.boss){if(x>0)s.grid[i-1]^=1;if(x<2)s.grid[i+1]^=1;if(y>0)s.grid[i-3]^=1;if(y<2)s.grid[i+3]^=1;}}
function mirrorPoint(m){return point(45+m.x*76,56+m.y*82);}
function ray(s){let x=0,y=1,dx=1,dy=0,pts=[point(8,138)],used=new Set();for(let i=0;i<32;i++){let k=x+','+y+','+dx+','+dy;if(used.has(k))break;used.add(k);pts.push(point(45+x*76,56+y*82));let m=s.mirrors.find(m=>m.x===x&&m.y===y);if(m){[dx,dy]=m.slash?[-dy,-dx]:[dy,dx];}x+=dx;y+=dy;if(x>=6||x<0||y<0||y>2){pts.push(point(clamp(45+x*76,0,480),clamp(56+y*82,0,280)));return {pts,win:x===6&&y===(s.boss?2:0)};}}return {pts,win:false};}
function rootX(i,n){return 52+i*376/Math.max(1,n-1);}
function rootY(s,i){return rootX(i,s.rootN);}
function gapY(s,i){return 140+Math.sin(s.local/(s.boss?490:670)+s.phaseOffsets[i])*65;}
function gapHalf(s){return 50-s.d*5-(s.boss?3:0);}
function pitchTarget(s){return 140+Math.sin(s.elapsed/(s.boss?370:640))*69+Math.sin(s.elapsed/1200)*(s.boss?18:8);}
function recipeTotals(s){return [s.chosen.filter(i=>!s.boss||s.colors[i]===0).reduce((a,i)=>a+s.weights[i],0),s.chosen.filter(i=>s.boss&&s.colors[i]===1).reduce((a,i)=>a+s.weights[i],0)];}
function fallPosition(s,o){return point(o.x,30+(s.elapsed-o.at)/o.duration*225);}
function angle(s){return ((s.local/s.wheelPeriod+s.wheelOffset)%1+1)%1;}
function gapOpen(s){const a=angle(s),near=x=>Math.min(x%1,1-x%1),tol=.105-s.d*.012;return near(a)<=tol&&(!s.boss||near((a+s.secondOffset)%1)<=tol);}
function triageIndex(s){return s.patients.map((p,i)=>({i,priority:(p.poison?-100:0)+p.hp})).sort((a,b)=>a.priority-b.priority)[0].i;}
function wireX(i){return 85+i*103;}
function patientBox(i){return rect(25+i*116,77,108,145);}
function piecePos(i,n){return point(44+i*392/Math.max(1,n-1),225);}
function socketPos(i){return point(75+i*110,89);}
function recipeBox(i){return rect(33+i%3*143,106+Math.floor(i/3)*67,126,56);}
function ringBox(i){return rect(318,53+i*66,130,53);}
function dirOf(dx,dy){return Math.abs(dx)>=Math.abs(dy)?dx>0?0:2:dy>0?1:3;}
function tick(s,ms){
 if(s.done)return;let dt=Math.max(0,Math.min(100,ms));
 if(s.ready>0){s.ready=Math.max(0,s.ready-dt);return;}
 s.elapsed=Math.min(s.limit,s.elapsed+dt);s.local=s.elapsed-s.start;
 switch(s.mode){
 case 'intercept':if(s.local>=s.fly){let lane=s.boss?s.other:s.lane;Math.abs(s.shieldX-laneX(lane,s.lanes))<=49-s.d*5?pass(s):failStage(s);}break;
 case 'pressure':{s.pressure=clamp(s.pressure+(s.held?dt*.060:-dt*.043),0,100);let [lo,hi]=pressureBand(s);if(s.pressure>=lo&&s.pressure<=hi){s.charge+=dt;if(s.charge>=480){s.charge-=480;good(s);}}else if(s.pressure>hi+10){if(!s.over){bad(s);s.over=true;}}else{s.over=false;}break;}
 case 'parry':if(s.local>s.deadline)failStage(s);break;
 case 'pump':s.rage=clamp(s.rage-dt*.008,0,100);break;
 case 'fall':{if(s.elapsed>=s.spawnAt&&s.serial<s.goal+5){const serial=s.serial++;s.pieces.push({x:45+((serial*101+Math.floor(s.rng()*60))%390),at:s.elapsed,duration:1650-s.d*180-(s.boss?180:0),decoy:serial%3===2,kind:serial%2});s.spawnAt=s.elapsed+570-s.d*40;}for(let o of s.pieces.slice()){if(s.elapsed-o.at>=o.duration){s.pieces.splice(s.pieces.indexOf(o),1);if(!o.decoy)bad(s);}}break;}
 case 'sneak':if(s.barriers.some((bx,j)=>Math.abs(s.runner.x-bx)<27&&Math.abs(s.runner.y-gapY(s,j))>gapHalf(s)-11)){bad(s);s.runner=point(36,140);s.sneaking=false;}break;
 case 'grow':if(s.boss&&s.elapsed>=s.evapAt){s.water=Math.max(0,s.water-1);s.evapAt=s.elapsed+1800;}break;
 case 'guide':if(s.local>=s.routeTime){s.gateChoice===s.animal?pass(s):failStage(s);}break;
 case 'beat':{if(s.long){if(s.holdStart!==null&&s.local>=s.noteTravel+380){pass(s);}else if(s.local>s.noteTravel+220&&s.holdStart===null)failStage(s);}else if(s.local>s.noteTravel+220-s.d*25)failStage(s);break;}
 case 'pitch':{if(s.pointer!==null&&Math.abs(s.pitchY-pitchTarget(s))<=25-s.d*3-(s.boss?2:0)){s.followMs+=dt;if(s.followMs>=520){s.followMs-=520;good(s);}}else if(s.elapsed>800&&Math.abs(s.pitchY-pitchTarget(s))>58&&s.elapsed-(s.lastPitchMiss||0)>650){bad(s);s.lastPitchMiss=s.elapsed;}break;}
 case 'pour':if(s.fillHeld){s.amount+=dt/1000*(s.fillSpeed+(s.boss?s.amount*.23:0));if(s.amount>=100){s.amount=100;failStage(s);}}break;
 }
 if(s.elapsed>=s.limit&&!s.done){s.done=true;s.timedOut=true;s.pointer=null;}
}
function score(s){return clamp((s.hits-Math.min(s.errors*.18,s.goal*.6))/s.goal,0,1);}
function result(s){return {score:score(s),complete:s.hits===s.goal,errors:s.errors,elapsed:s.completedAt??s.elapsed,limit:s.limit,par:s.par,hits:s.hits,goal:s.goal};}
/* Every actual gesture is processed only by the board that captured that pointer. */
function input(s,type,x,y,pointer=0){
 if(s.done||s.ready>0)return false;
 x=clamp(x,-10,W+10);y=clamp(y,-10,H+10);
 if(type==='down'){if(s.pointer!==null)return false;if(['wall','chain','triage','grow','recipe','sieve','barrier','rings','mirror','echo','fall'].includes(s.mode)&&s.elapsed-(s.lastPress??-999)<145)return false;s.lastPress=s.elapsed;s.pointer=pointer;s.down=point(x,y);s.pointerAt=s.elapsed;s.drag=point(x,y);}
 else if(s.pointer!==pointer)return false;
 const down=type==='down',move=type==='move',up=type==='up',cancel=type==='cancel';
 const old=s.hits,dx=x-(s.down?.x??x),dy=y-(s.down?.y??y);
 if(cancel){s.pointer=null;s.drag=null;s.held=false;s.fillHeld=false;s.holdStart=null;return false;}
 if(move)s.drag=point(x,y);
 switch(s.mode){
 case 'intercept':if(down||move)s.shieldX=clamp(x,38,442);break;
 case 'pressure':if(down&&inside(x,y,rect(125,180,230,76)))s.held=true;if(up)s.held=false;break;
 case 'parry':if(up){if(Math.hypot(dx,dy)<38){bad(s);break;}let wanted=(s.dir+(s.reverse?2:0))%4;dirOf(dx,dy)===wanted&&s.local<=s.deadline?pass(s):failStage(s);}break;
 case 'wall':if(down){let i=range(12).find(i=>inside(x,y,brickBox(i))),a=s.bricks[i];if(a){if(a.cracked&&a.hp>0){a.hp--;if(!a.hp)good(s);}else bad(s);}}break;
 case 'pump':if(down){s.pumping=dist(point(x,y),point(240,s.pumpDir<0?216:60))<56;}if((move||up)&&s.pumping){s.handleY=clamp(y,55,222);let end=s.pumpDir<0?60:216;if(Math.abs(y-end)<32){s.rage=clamp(s.rage+19,0,100);good(s);s.pumping=false;s.pumpDir=s.boss?-s.pumpDir:-1;s.handleY=s.pumpDir<0?216:60;}}if(up){if(s.pumping&&Math.abs(dy)>20)bad(s);s.pumping=false;s.handleY=s.pumpDir<0?216:60;}break;
 case 'chain':if(down&&y>52&&y<261){let i=range(s.chainN).findIndex(i=>Math.abs(x-laneX(i,s.chainN))<=62);if(i>=0){if(i===s.chainOrder[s.hits])good(s);else bad(s);}}break;
 case 'bow':if(down)s.drawing=dist(s.bow,point(x,y))<55;if(up&&s.drawing){let pull=s.bow.x-x,aim=s.bow.y+(s.bow.y-y)/Math.max(1,pull)*(395-s.bow.x);if(pull>=28&&Math.abs(aim-bowY(s))<=36-s.d*4-(s.boss?4:0)){pass(s);}else bad(s);s.drawing=false;}break;
 case 'fall':if(down){let o=s.pieces.find(o=>dist(fallPosition(s,o),point(x,y))<=26-s.d*2);if(o){s.pieces.splice(s.pieces.indexOf(o),1);o.decoy?bad(s):good(s);}else bad(s);}break;
 case 'gate':if(down&&inside(x,y,rect(142,210,196,55))){gapOpen(s)?pass(s):bad(s);}break;
 case 'rune':if(s.local<s.memory)break;if(down){if(dist(s.nodes[0],point(x,y))<34){s.trace=1;s.drawPath=[point(x,y)];}else bad(s);}if(move&&s.trace>0){let p=point(x,y);s.drawPath.push(p);const next=s.nodes[s.trace];if(next&&dist(next,p)<27-s.d*3){s.trace++;if(s.trace>=s.nodes.length)pass(s);}else if(s.nodes.some((n,i)=>i>s.trace&&dist(n,p)<17)){bad(s);s.trace=0;}}if(up&&s.trace>0&&s.trace<s.nodes.length){bad(s);s.trace=0;s.drawPath=[];}break;
 case 'constellation':if(down){s.linkStart=nearest(s.left,x,y,37);if(s.links.some(l=>l[0]===s.linkStart))s.linkStart=-1;}if(up&&s.linkStart>=0){let j=nearest(s.right,x,y,38),wanted=s.boss?s.goal+1-s.left[s.linkStart].v:s.left[s.linkStart].v;if(j>=0&&s.right[j].v===wanted&&!s.links.some(l=>l[1]===j)){s.links.push([s.linkStart,j]);good(s);}else bad(s);s.linkStart=-1;}break;
 case 'rings':if(down){let i=range(3).find(i=>inside(x,y,ringBox(i)));if(i!==undefined){s.rings[i]=(s.rings[i]+1)%4;if(s.boss&&i===1)s.rings[0]=(s.rings[0]+1)%4;s.ringTurns++;if(s.rings.every(a=>!a))pass(s);}}break;
 case 'lock':if((down||move)&&y>=142&&y<=207){s.pickX=clamp(x,35,445);}if(down&&inside(x,y,rect(155,216,170,50))){Math.abs(s.pickX-s.pin)<(s.boss?16:24)-s.d*3?pass(s):bad(s);}break;
 case 'sneak':if(down){s.sneaking=dist(s.runner,point(x,y))<45;}if(move&&s.sneaking){let prev=s.runner,p=point(clamp(x,28,452),clamp(y,32,248));let steps=Math.max(1,Math.ceil(dist(prev,p)/12));let hit=false;for(let i=1;i<=steps;i++){let q=point(prev.x+(p.x-prev.x)*i/steps,prev.y+(p.y-prev.y)*i/steps);if(s.barriers.some((bx,j)=>Math.abs(q.x-bx)<27&&Math.abs(q.y-gapY(s,j))>gapHalf(s)-11)){hit=true;break;}}if(hit){bad(s);s.runner=point(36,140);s.sneaking=false;}else{s.runner=p;if(p.x>=440){s.sneaking=false;pass(s);}}}if(up)s.sneaking=false;break;
 case 'wire':if(up&&Math.abs(dx)>38){let i=range(4).find(i=>Math.min(x,s.down.x)<=wireX(i)&&Math.max(x,s.down.x)>=wireX(i)&&Math.abs((y+s.down.y)/2-149)<70);if(i!==undefined){let wanted=s.cutOrder[s.cut.length];if(s.wires[i]===wanted&&!s.cut.includes(wanted)){s.cut.push(wanted);if(s.cut.length>=s.cutOrder.length)pass(s);}else bad(s);}}break;
 case 'bandage':if(down)s.wrapping=dist(s.bandA,point(x,y))<42;if(up&&s.wrapping){if(dist(s.bandB,point(x,y))<47){s.wraps.push([s.bandA,s.bandB]);pass(s);}else bad(s);s.wrapping=false;}break;
 case 'triage':if(down){let i=range(4).find(i=>inside(x,y,patientBox(i)));if(i!==undefined){i===triageIndex(s)?pass(s):bad(s);}}break;
 case 'emblem':if(down){s.piece=nearest(s.pieces.map((_,i)=>piecePos(i,s.pieces.length)),x,y,40);if(s.placed.includes(s.pieces[s.piece]))s.piece=-1;}if(up&&s.piece>=0){let socket=nearest(range(4).map(socketPos),x,y,46),v=s.pieces[s.piece];if(socket>=0&&s.shapes[socket]===v&&!s.placed.includes(v)){s.placed.push(v);good(s);}else bad(s);s.piece=-1;}break;
 case 'barrier':if(down){let i=range(9).find(i=>inside(x,y,barrierBox(i)));if(i!==undefined){flip(s,i);if(s.grid.every((v,i)=>v===s.pattern[i]))pass(s);}}break;
 case 'mirror':if(down){let i=nearest(s.mirrors.map(mirrorPoint),x,y,31);if(i>=0){s.mirrors[i].slash=!s.mirrors[i].slash;if(ray(s).win)pass(s);}}break;
 case 'balance':if(down)s.movingStone=dist(point(x,y),point(s.stoneX,124))<48;if(move&&s.movingStone)s.stoneX=clamp(x,100,380);if(up&&s.movingStone){const i=Math.round((x-240)/65);if(Math.abs(x-(240+i*65))<35&&i===s.notch)pass(s);else {bad(s);s.stoneX=240;}s.movingStone=false;}break;
 case 'grow':if(down&&y>=176&&y<=260){if(x>=60&&x<=224)s.water++;else if(x>=256&&x<=420)s.sun++;else break;if(s.water>s.needWater||s.sun>s.needSun){bad(s);s.water=0;s.sun=0;}else if(s.water===s.needWater&&s.sun===s.needSun)pass(s);}break;
 case 'roots':if(down){s.rootDrag=nearest(range(s.rootN).map(i=>point(rootY(s,i),212)),x,y,42);}if(up&&s.rootDrag>=0){let j=nearest(range(s.rootN).map(i=>point(rootY(s,i),212)),x,y,46);if(j>=0&&j!==s.rootDrag){[s.rootOrder[j],s.rootOrder[s.rootDrag]]=[s.rootOrder[s.rootDrag],s.rootOrder[j]];let n=s.rootOrder.filter((v,i)=>v===i).length;if(n<s.hits)bad(s);s.hits=n;if(n===s.goal){s.done=true;s.completedAt=s.elapsed;s.pointer=null;}}else bad(s);s.rootDrag=-1;}break;
 case 'guide':if(down&&y>=183){let i=nearest(range(s.boss?4:3).map(i=>tile(i,s.boss?4:3,225)),x,y,55);if(i>=0)s.gateChoice=i;}break;
 case 'beat':if(down&&y>=175){let lane=Math.floor(clamp(x,0,479)/160);let near=Math.abs(s.local-s.noteTravel)<=220-s.d*22;if(lane===s.noteLane&&near){if(s.long)s.holdStart=s.elapsed;else pass(s);}else bad(s);}if(up&&s.long&&s.holdStart!==null){if(s.local>=s.noteTravel+350)pass(s);else{bad(s);s.holdStart=null;}}break;
 case 'echo':if(down&&s.elapsed>=s.preview){let i=nearest(range(4).map(i=>tile(i,4,200)),x,y,48);if(i>=0){let wanted=s.pattern[s.boss?s.goal-1-s.hits:s.hits];i===wanted?good(s):bad(s);}}break;
 case 'pitch':if(down||move)s.pitchY=clamp(y,27,253);break;
 case 'pour':if(down&&inside(x,y,rect(275,174,174,79)))s.fillHeld=true;if(up&&s.fillHeld){s.fillHeld=false;Math.abs(s.amount-s.mark)<(s.boss?7:11)-s.d*1.5?pass(s):(bad(s),s.amount=0);}break;
 case 'recipe':if(down){let i=range(6).find(i=>inside(x,y,recipeBox(i)));if(i!==undefined){let j=s.chosen.indexOf(i);j>=0?s.chosen.splice(j,1):s.chosen.push(i);let [a,b]=recipeTotals(s);if(a===s.wantRed&&b===s.wantBlue)pass(s);else if(a>s.wantRed||b>s.wantBlue)bad(s);}}break;
 case 'sieve':if(down&&y>=132&&y<=249){let i=nearest(range(3).map(i=>tile(i,3,187)),x,y,63);if(i>=0){s.meshes[i]>=s.large&&s.meshes[i]<s.toxic?pass(s):bad(s);}}break;
 }
 if(up){s.pointer=null;s.drag=null;}
 return s.hits>old;
}
function act(s,x,y){const n=s.hits;input(s,'down',x,y);input(s,'up',x,y);return s.hits>n;}
/* Layered, textured game scenery plus large, readable interactive paper props.
   Illustration files are local WebP; vector shapes are the live game controls. */
const images={};
function background(ctx,s){
 const p=P[s.id],id=s.boss?(['knight','barbarian','archer','paladin','alchemist'].includes(s.id)?'dragon-forge':'dragon-lair'):s.id;
 ctx.clearRect(0,0,W,H);ctx.fillStyle=p[0];ctx.fillRect(0,0,W,H);
 if(typeof Image!=='undefined'){
  if(!images[id]){const im=new Image();im.src='../../../assets/dragon-dungeon/minis/'+id+'.webp?v=1';images[id]=im;}
  const im=images[id];if(im.complete&&im.naturalWidth){let ratio=Math.max(W/im.naturalWidth,H/im.naturalHeight),iw=im.naturalWidth*ratio,ih=im.naturalHeight*ratio;ctx.drawImage(im,(W-iw)/2,(H-ih)/2,iw,ih);}
 }
 ctx.fillStyle=s.id==='cleric'&&!s.boss?'rgba(88,41,51,.33)':'rgba(20,12,18,.23)';ctx.fillRect(0,0,W,H);
 // Ragged card edging used by the physical-paper game aesthetic.
 ctx.strokeStyle=s.boss?'#e09d54':p[2];ctx.lineWidth=2;ctx.strokeRect(7,7,W-14,H-14);
}
function draw(ctx,s){
 background(ctx,s);const p=P[s.id],ink='#39251e',cream='#fff0cf',accent=s.boss?'#efb667':p[1],gold='#f4cb72',green='#96d49a',red='#e77b6c';
 const text=(v,x,y,size=22,c=cream)=>{ctx.font='bold '+size+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(String(v),x,y,W-20);};
 const poly=(pts,fill,outline='#3b2e27',shadow=true)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(shadow){ctx.shadowColor='#100c0b99';ctx.shadowBlur=3;ctx.shadowOffsetY=4;}ctx.fillStyle=fill;ctx.fill();ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;if(outline){ctx.strokeStyle=outline;ctx.lineWidth=2;ctx.stroke();}};
 function paper(x,y,w,h,c=cream,border='#6d4c35'){poly([[x+3,y],[x+w-3,y+1],[x+w,y+h-3],[x+w-3,y+h],[x+1,y+h-1],[x,y+4]],c,border);ctx.fillStyle='#ffffff1f';ctx.fillRect(x+4,y+4,w-8,3);}
 function circle(x,y,r,c=cream,outline='#3a2d27'){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.shadowColor='#100c0b88';ctx.shadowOffsetY=3;ctx.shadowBlur=2;ctx.fill();ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle=outline;ctx.lineWidth=2;ctx.stroke();}
 function line(pts,c=gold,w=5,dash=[]){ctx.beginPath();ctx.setLineDash(dash);pts.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();ctx.setLineDash([]);}
 function heading(v){paper(75,13,330,29,'#211923dc','#d7b078');text(v,240,27,16,gold);}
 function button(x,y,w,h,title,sub='',c=accent){paper(x,y,w,h,c);text(title,x+w/2,y+h*(sub?.35:.5),Math.min(sub?18:20,Math.max(10,(w-12)/(String(title).length*.60))),ink);if(sub)text(sub,x+w/2,y+h*.72,12,ink);}
 function shield(x,y,r,color='#a3c2d7'){poly([[x-r,y-r*.8],[x,y-r],[x+r,y-r*.8],[x+r*.78,y+r*.32],[x,y+r],[x-r*.78,y+r*.32]],color,'#46392d');poly([[x-r*.68,y-r*.55],[x,y-r*.72],[x+r*.68,y-r*.55],[x+r*.48,y+r*.18],[x,y+r*.7],[x-r*.48,y+r*.18]],'#436b8b','#e1c277',false);line([point(x,y-r*.43),point(x,y+r*.43)],gold,5);line([point(x-r*.38,y),point(x+r*.38,y)],gold,5);}
 function target(x,y,r,c=red){circle(x,y,r,'#f0d7a9');circle(x,y,r*.72,c);circle(x,y,r*.38,'#f5d48c');circle(x,y,r*.13,'#7e3d29');}
 function gem(x,y,r,c=accent){poly([[x,y-r],[x+r*.82,y-r*.15],[x+r*.5,y+r*.9],[x-r*.5,y+r*.9],[x-r*.82,y-r*.15]],c,'#594637');poly([[x,y-r],[x+r*.82,y-r*.15],[x,y+r*.25],[x-r*.82,y-r*.15]],'#ffffff45',null,false);}
 function heart(x,y,r,c=red){poly([[x,y+r],[x-r,y],[x-r*.74,y-r*.65],[x-r*.24,y-r*.83],[x,y-r*.45],[x+r*.24,y-r*.83],[x+r*.74,y-r*.65],[x+r,y]],c);}
 function bottle(x,y,r,level,c=accent){poly([[x-r*.36,y-r],[x+r*.36,y-r],[x+r*.36,y-r*.55],[x+r*.76,y-r*.12],[x+r*.68,y+r],[x-r*.68,y+r],[x-r*.76,y-r*.12],[x-r*.36,y-r*.55]],'#cbe8df','#483e35');let h=2*r*clamp(level,0,1);if(h>0){ctx.save();ctx.beginPath();ctx.rect(x-r*.76,y+r*.84-h,r*1.52,h);ctx.clip();poly([[x-r*.33,y-r*.95],[x+r*.33,y-r*.95],[x+r*.36,y-r*.55],[x+r*.74,y-r*.12],[x+r*.65,y+r*.84],[x-r*.65,y+r*.84],[x-r*.74,y-r*.12],[x-r*.36,y-r*.55]],c,null,false);ctx.restore();}paper(x-r*.38,y-r*1.12,r*.76,r*.25,'#977047');}
 function leaf(x,y,r,c=green){poly([[x-r,y+r*.3],[x-r*.35,y-r*.7],[x+r,y-r],[x+r*.55,y+r*.1],[x,y+r*.55]],c);line([point(x-r*.7,y+r*.2),point(x+r*.62,y-r*.65)],'#3b6d49',3);}
 function piece(x,y,r,k,c=palette[k%palette.length],outline='#4b3b2e'){if(k===0)circle(x,y,r,c,outline);else if(k===1)poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],c,outline);else if(k===2)poly([[x,y-r],[x+r,y+r*.8],[x-r,y+r*.8]],c,outline);else if(k===3)paper(x-r,y-r,r*2,r*2,c,outline);else gem(x,y,r,c);}
 function gemCard(x,y,r,k,c=accent){circle(x,y,r,c);text(glyph[k%5],x,y,r*1.13,ink);}
 function darkPlate(x,y,w,h){paper(x,y,w,h,'#241c1baf','#a58a645e');}
 const local=s.local,now=s.elapsed;
 switch(s.mode){
 case 'intercept':{heading(s.boss?'FIREBALLS / 불덩이':'SHIELD THE PARTY / 파티 보호');const f=clamp(local/s.fly,0,1);let x=laneX(s.lane,s.lanes);if(s.boss&&f>.42)x=x+(laneX(s.other,s.lanes)-x)*clamp((f-.42)*4,0,1);for(let i=0;i<s.lanes;i++)line([point(laneX(i,s.lanes),49),point(laneX(i,s.lanes),231)],'#f3d4a25b',2,[8,8]);let y=48+f*165;line([point(x,y-35),point(x,y-14)],s.boss?'#f5ab54':cream,6);s.boss?gem(x,y,24,red):poly([[x-8,y-31],[x+8,y-31],[x+8,y+19],[x,y+32],[x-8,y+19]],'#c6d9df');shield(s.shieldX,240,35);break;}
 case 'pressure':{heading('CONTROL PRESSURE / 압력 조절');darkPlate(49,52,382,112);let [lo,hi]=pressureBand(s),X=70,Y=104,w=340;paper(X,Y,w,36,'#8b5d49');paper(X+w*lo/100,Y,w*(hi-lo)/100,36,green);paper(X+w*s.pressure/100-5,Y-13,10,63,gold);text(Math.round(s.pressure)+'%',240,76,24);button(125,180,230,76,s.held?'RELEASE / 놓기':'HOLD / 누르기','',s.held?gold:accent);shield(75,215,26);shield(405,215,26);break;}
 case 'parry':{heading(s.reverse?'OPPOSITE! / 반대!':'SWIPE / 밀어요');let cx=240,cy=151,rev=s.reverse;circle(cx,cy,91,rev?'#674493':'#c7a154');circle(cx,cy,71,'#231d22');text(arrow[s.dir],cx,cy-1,92,cream);paper(94,249,292,12,'#49332a');paper(94,249,292*clamp(1-local/s.deadline,0,1),12,gold,null);break;}
 case 'wall':{heading('BREAK CRACKED STONE / 금 간 돌');s.bricks.forEach(a=>{let b=brickBox(a.i);if(a.cracked&&a.hp===0){poly([[b.x+5,b.y+36],[b.x+30,b.y+20],[b.x+50,b.y+46],[b.x+70,b.y+21],[b.x+89,b.y+47],[b.x+87,b.y+52],[b.x+10,b.y+54]],'#c09874');return;}paper(b.x,b.y,b.w,b.h,a.hot?'#c75c39':a.cracked?'#b59479':'#6e6458','#563d31');if(a.cracked){line([point(b.x+48,b.y+2),point(b.x+32,b.y+23),point(b.x+54,b.y+32),point(b.x+38,b.y+55)],'#4b3a31',4);if(a.hp>1)text('Ⅱ',b.x+70,b.y+15,14,cream);}else if(a.hot)text('♨',b.x+47,b.y+29,30,cream);});break;}
 case 'pump':{heading('PUMP / 손잡이를 움직여요');darkPlate(160,42,160,218);paper(221,50,38,177,'#8c6948');paper(192,s.handleY-12,96,24,'#c49862');circle(240,s.handleY,22,gold);text(s.pumpDir<0?'↑':'↓',240,s.pumpDir<0?99:178,44,cream);paper(35,68,55,165,'#382c27');paper(40,228-s.rage*1.5,45,s.rage*1.5,red);text('POWER',63,254,12);break;}
 case 'chain':{heading('NEXT / 다음  '+(s.chainOrder[s.hits]===undefined?'✓':s.chainOrder[s.hits]+1));range(s.chainN).forEach(i=>{let x=laneX(i,s.chainN);for(let j=0;j<6;j++){ctx.beginPath();ctx.ellipse(x+(j%2?7:-7),65+25*j,20,16,0,0,Math.PI*2);ctx.strokeStyle=i===s.chainOrder[s.hits]?gold:'#a98d71';ctx.lineWidth=9;ctx.stroke();}button(x-33,218,66,40,String(i+1),'','#d9ba83');});break;}
 case 'bow':{heading('PULL & RELEASE / 당기고 놓기');let y=bowY(s);target(395,y,34-s.d*2);let q=s.drawing&&s.drag?s.drag:point(72,142);line([point(100,87),q,point(100,197)],cream,3);ctx.beginPath();ctx.moveTo(100,87);ctx.quadraticCurveTo(158,142,100,197);ctx.strokeStyle='#ddaa64';ctx.lineWidth=13;ctx.stroke();circle(96,142,19,'#a9754b');if(s.drawing){let pull=s.bow.x-q.x,aim=s.bow.y+(s.bow.y-q.y)/Math.max(1,pull)*130;line([s.bow,point(226,aim)],gold,3,[6,9]);}else text('DRAG ←',65,242,16,gold);break;}
 case 'fall':{heading(s.boss?'GOLD ONLY / 금색만':'GREEN ONLY / 초록색만');line([point(18,256),point(462,256)],red,4,[10,6]);s.pieces.forEach(o=>{let q=fallPosition(s,o);target(q.x,q.y,24,o.decoy?'#b94945':'#8fbf79');if(o.decoy){if(s.boss&&o.kind){gem(q.x,q.y,19,'#77655e');line([point(q.x+3,q.y-15),point(q.x-6,q.y-3),point(q.x+6,q.y+4),point(q.x-3,q.y+16)],ink,3);}else text('×',q.x,q.y,27,ink);}else if(s.boss)gem(q.x,q.y,13,gold);});break;}
 case 'gate':{heading('FIND THE OPENING / 빈틈 찾기');let aa=angle(s)*Math.PI*2;const wheel=(x,a)=>{circle(x,125,68,'#9f6844');ctx.beginPath();ctx.arc(x,125,57,a+.42,a+Math.PI*2-.42);ctx.strokeStyle=s.boss?'#ed9061':'#afc37b';ctx.lineWidth=25;ctx.stroke();line([point(x,125),point(x+Math.cos(a)*67,125+Math.sin(a)*67)],cream,4);};wheel(s.boss?173:240,aa);if(s.boss)wheel(318,aa+s.secondOffset*Math.PI*2);line([point(25,125),point(455,125)],'#f4cf80ac',3,[9,8]);button(142,210,196,55,'SHOOT / 쏘기','',gapOpen(s)?green:accent);break;}
 case 'rune':{heading(s.memory&&local<s.memory?'REMEMBER / 기억해요':'TRACE / 따라 그려요');if(!s.memory||local<s.memory)line(s.nodes,gold,9);else s.nodeCandidates.forEach(n=>circle(n.x,n.y,9,'#67577a','#d3b89a'));if(s.drawPath.length>1)line(s.drawPath,green,7);s.nodes.forEach((n,i)=>{if(!s.memory||local<s.memory||i===0||i<s.trace)gem(n.x,n.y,19,i<s.trace?green:accent);if(i===0)text('1',n.x,n.y,15,ink);});if(s.memory&&local>=s.memory&&s.trace===0)text('Start here / 시작',s.nodes[0].x,s.nodes[0].y+32,13);break;}
 case 'constellation':{heading(s.boss?'OPPOSITES / 반대 숫자':'LINK MATCHES / 같은 숫자');s.links.forEach(([i,j])=>line([s.left[i],s.right[j]],palette[i%5],6));if(s.linkStart>=0&&s.drag)line([s.left[s.linkStart],s.drag],gold,5);for(const n of [...s.left,...s.right]){gem(n.x,n.y,23,palette[(n.v-1)%5]);text(n.v,n.x,n.y,18,ink);}break;}
 case 'rings':{heading('ALIGN THE MARKS / 표시 맞추기');[29,55,83].forEach((r,i)=>{circle(165,151,r+(i===2?6:0),['#b89bd4','#8c72b5','#594379'][i]); // draw outer to inner below for visibility
 });for(let i=2;i>=0;i--){let r=[29,55,83][i];circle(165,151,r,['#c5abd7','#9476b4','#5f4c86'][i]);let a=-Math.PI/2+s.rings[i]*Math.PI/2;gem(165+Math.cos(a)*(r-11),151+Math.sin(a)*(r-11),10,gold);}line([point(165,48),point(165,65)],green,6);for(let i=0;i<3;i++){let b=ringBox(i);button(b.x,b.y,b.w,b.h,['INNER / 안쪽','MIDDLE / 가운데','OUTER / 바깥'][i],'↻',s.rings[i]===0?green:accent);}break;}
 case 'lock':{heading('FIND THE PIN / 위치 찾기');darkPlate(57,43,366,92);circle(240,88,38,'#c4a171');circle(240,88,26,'#5b493a');poly([[232,84],[248,84],[244,108],[236,108]],'#271d1b');let diff=Math.abs(s.pickX-s.pin),tol=(s.boss?16:24)-s.d*3;paper(35,166,410,25,'#a98b66');if(!s.boss)paper(s.pin-tol,166,tol*2,25,green);let c=diff<tol?green:diff<65?gold:red;circle(s.pickX,178,22,c);text(diff<tol?'READY / 준비':diff<65?'WARM / 가까워요':'COLD / 멀어요',240,147,15,c);button(155,216,170,50,'TURN / 돌리기','',diff<tol?green:accent);break;}
 case 'sneak':{heading('STAY IN SHADOW / 빛을 피해요');for(let i=0;i<s.barriers.length;i++){let x=s.barriers[i],y=gapY(s,i),h=gapHalf(s);poly([[x-24,46],[x+24,46],[x+24,y-h],[x-24,y-h]],'#f4ca769f',null,false);poly([[x-24,y+h],[x+24,y+h],[x+24,257],[x-24,257]],'#f4ca769f',null,false);line([point(x,y-h),point(x,y+h)],'#8ec59b',4,[4,5]);}paper(432,54,34,188,'#779a6e');text('→',450,145,27,ink);circle(s.runner.x,s.runner.y,19,'#374c4b');poly([[s.runner.x-19,s.runner.y+4],[s.runner.x,s.runner.y-21],[s.runner.x+19,s.runner.y+4]],'#719a8e');text('●',s.runner.x,s.runner.y+9,15,cream);break;}
 case 'wire':{heading('CUT / 자르기  '+s.cutOrder.map((v,i)=>i<s.cut.length?'✓':glyph[v]).join('  →  '));for(let i=0;i<4;i++){let v=s.wires[i],x=wireX(i);if(!s.cut.includes(v))line([point(x,64),point(x-11,117),point(x+8,176),point(x,242)],palette[v],11);else{line([point(x,64),point(x,120)],palette[v],10);line([point(x,179),point(x,242)],palette[v],10);}gemCard(x,62,22,v,palette[v]);}break;}
 case 'bandage':{heading('WRAP / 붕대 감기');paper(69,52,342,205,'#c48675','#6b4238');for(let i=0;i<4;i++)line([point(105,64+i*49),point(375,64+i*49)],'#b65548',12);s.wraps.forEach(([a,b])=>line([a,b],cream,24));line([s.bandA,s.bandB],gold,8,[8,7]);circle(s.bandA.x,s.bandA.y,24,cream);text('→',s.bandA.x,s.bandA.y,22,ink);circle(s.bandB.x,s.bandB.y,20,green);if(s.wrapping&&s.drag)line([s.bandA,s.drag],cream,20);break;}
 case 'triage':{heading(s.boss?'POISON FIRST / 독 먼저':'LOWEST HP / 낮은 체력');s.patients.forEach((pat,i)=>{let b=patientBox(i);paper(b.x,b.y,b.w,b.h,'#eed8be');circle(b.x+54,b.y+36,23,pat.poison?'#9fb281':'#dcad8b');poly([[b.x+17,b.y+98],[b.x+26,b.y+60],[b.x+82,b.y+60],[b.x+90,b.y+98]],palette[i]);heart(b.x+54,b.y+76,13,pat.poison?'#6e925e':red);paper(b.x+12,b.y+109,84,14,'#9f7460');paper(b.x+12,b.y+109,84*pat.hp/100,14,green,null);text(pat.hp+' HP',b.x+54,b.y+134,18,ink);if(pat.poison)text('POISON',b.x+54,b.y+9,12,'#376541');});break;}
 case 'emblem':{heading('FIT THE PIECES / 조각 맞추기');s.shapes.forEach((v,i)=>{let q=socketPos(i);piece(q.x,q.y,31,s.placed.includes(v)?v:v,s.placed.includes(v)?palette[v]:(s.boss?'#55394a':'#a97b85'),gold);if(s.placed.includes(v))text('✓',q.x,q.y,20,ink);});s.pieces.forEach((v,i)=>{if(s.placed.includes(v))return;let q=piecePos(i,s.pieces.length);if(s.piece===i&&s.drag)q=s.drag;piece(q.x,q.y,29,v,palette[v]);});break;}
 case 'barrier':{heading('MATCH THE CREST / 문장 맞추기');darkPlate(29,48,184,190);range(9).forEach(i=>{let x=44+i%3*54,y=64+Math.floor(i/3)*54;paper(x,y,46,46,s.pattern[i]?gold:'#57495b');});s.grid.forEach((v,i)=>{let b=barrierBox(i);paper(b.x,b.y,b.w,b.h,v?gold:'#514b66');if(v)gem(b.x+26,b.y+26,13,'#fbe7ad');});break;}
 case 'mirror':{heading('REFLECT / 빛 반사');let beam=ray(s);line(beam.pts,'#f5bb42',9);line(beam.pts,'#fff3b4',3);gem(456,s.boss?220:56,23,beam.win?green:gold);s.mirrors.forEach(m=>{let q=mirrorPoint(m);paper(q.x-24,q.y-24,48,48,'#a2cbda');line([point(q.x-16,q.y+(m.slash?16:-16)),point(q.x+16,q.y+(m.slash?-16:16))],cream,7);});break;}
 case 'balance':{heading('LEVEL THE BEAM / 수평 맞추기');let torque=s.leftTorque+Math.round((s.stoneX-240)/65)*s.weight,tilt=clamp(torque*8,-28,28);poly([[240,150],[194,250],[286,250]],'#bf9856');line([point(70,146-tilt),point(410,146+tilt)],'#dabb80',13);range(5).forEach(i=>{let x=110+i*65;circle(x,146+(x-240)/170*tilt,6,cream);});gem(s.stoneX,124,26,gold);text(s.weight,s.stoneX,124,19,ink);text('DRAG THE STONE / 돌을 끌어요',240,69,15,gold);if(!torque)text('LEVEL / 수평',240,190,23,green);break;}
 case 'grow':{heading('GROW YOUR SEED / 씨앗 키우기');paper(56,56,130,105,'#d5e9c2');text('WATER / 물',121,74,14,ink);text(s.water+' / '+s.needWater,121,113,35,ink);paper(294,56,130,105,'#edcd86');text('SUN / 햇빛',359,74,14,ink);text(s.sun+' / '+s.needSun,359,113,35,ink);let h=24+14*(s.water+s.sun);line([point(240,182),point(240,182-h)],'#83b96c',8);leaf(224,182-h,20);leaf(253,192-h,18);poly([[208,177],[272,177],[261,204],[219,204]],'#ae794f');button(60,204,164,52,'+ WATER / 물','', '#a3cee2');button(256,204,164,52,'+ SUN / 햇빛','',gold);break;}
 case 'roots':{heading('UNTANGLE / 뿌리 풀기');for(let i=0;i<s.rootN;i++){let x=rootX(i,s.rootN),j=s.rootOrder.indexOf(i),end=point(rootY(s,j),212),q=s.rootDrag===j&&s.drag?s.drag:end;ctx.beginPath();ctx.moveTo(x,78);ctx.bezierCurveTo(x,130,q.x,160,q.x,q.y);ctx.strokeStyle=palette[i];ctx.lineWidth=8;ctx.stroke();leaf(x,58,23,palette[i]);text(glyph[i],x,58,16,ink);gemCard(q.x,q.y,24,i,palette[i]);}break;}
 case 'guide':{heading('CHOOSE THE BURROW / 굴 선택');let n=s.boss?4:3,px=35+local/s.routeTime*300;line([point(28,116),point(342,116)],'#c59f68',13);circle(px,116,30,s.boss&&s.animal===3?red:palette[s.animal]);text(s.boss&&s.animal===3?'♨':glyph[s.animal],px,116,31,ink);range(n).forEach(i=>{let x=laneX(i,n);line([point(342,116),point(x,196)],i===s.gateChoice?gold:'#9d896a',i===s.gateChoice?7:3);gemCard(x,225,31,i,s.boss&&i===3?red:palette[i]);if(s.boss&&i===3)text('♨',x,225,27,ink);if(i===s.gateChoice)circle(x,181,7,green);});break;}
 case 'beat':{heading(s.long?'HOLD THE LONG NOTE / 길게 누르기':'PLAY ON THE LINE / 선에서 터치');for(let i=0;i<3;i++){darkPlate(27+i*150,49,126,205);button(36+i*150,207,108,48,['Ⅰ','Ⅱ','Ⅲ'][i],'',palette[i]);}line([point(25,188),point(455,188)],gold,5);let x=90+s.noteLane*150,y=56+local/s.noteTravel*132;if(s.long){line([point(x,y-44),point(x,y)],accent,14);if(s.holdStart!==null)line([point(x,188),point(x,238)],green,10);}circle(x,clamp(y,30,259),22,accent);text('♪',x,clamp(y,30,259),25,ink);break;}
 case 'echo':{const show=now<s.preview,index=Math.floor(now/(s.boss?390:440));heading(show?'WATCH / 기억해요':s.boss?'PLAY BACKWARDS / 거꾸로':'YOUR TURN / 내 차례');range(s.goal).forEach(i=>{circle(45+i*390/Math.max(1,s.goal-1),90,16,i<s.hits?green:'#4b394f');if(i<s.hits)text('✓',45+i*390/Math.max(1,s.goal-1),90,16,ink);});range(4).forEach(i=>{let x=laneX(i,4),on=show&&s.pattern[index]===i;gemCard(x,200,on?43:34,i,on?gold:palette[i]);text(['C','D','E','G'][i],x,200,19,ink);});break;}
 case 'pitch':{heading('FOLLOW THE MELODY / 선 따라가기');let pts=range(41).map(i=>point(60+i*9,140+Math.sin((now+(i-18)*32)/(s.boss?370:640))*69+Math.sin((now+(i-18)*32)/1200)*(s.boss?18:8)));line(pts,'#ffdc8577',34-s.d*3);line(pts,gold,4);line([point(222,42),point(222,254)],cream,2,[5,5]);circle(222,s.pitchY,25,Math.abs(s.pitchY-pitchTarget(s))<25-s.d*3?green:accent);text('♪',222,s.pitchY,29,ink);break;}
 case 'pour':{heading('FILL TO THE MARK / 표시까지 채우기');darkPlate(40,48,199,210);bottle(139,151,78,s.amount/100,'#79c6c5');let y=229-s.mark/100*156;line([point(62,y),point(215,y)],gold,4,[7,5]);text(Math.round(s.amount)+'%',350,91,36);text('MARK '+Math.round(s.mark)+'%',350,128,18,gold);button(275,174,174,79,s.fillHeld?'RELEASE / 놓기':'POUR / 따르기','',accent);break;}
 case 'recipe':{let [a,b]=recipeTotals(s);heading(s.boss?'TWO INGREDIENTS / 두 재료':'EXACT WEIGHT / 정확한 무게');paper(65,45,350,50,'#dfc9a2');text(s.boss?'RED '+a+'/'+s.wantRed+'  BLUE '+b+'/'+s.wantBlue:a+' / '+s.wantRed+' g',240,70,23,ink);range(6).forEach(i=>{let b=recipeBox(i),c=s.boss?(s.colors[i]?'#8fb8d8':'#dda087'):palette[i%5];paper(b.x,b.y,b.w,b.h,s.chosen.includes(i)?green:c);gem(b.x+24,b.y+28,13,c);text(s.weights[i]+'g',b.x+73,b.y+28,24,ink);if(s.chosen.includes(i))text('✓',b.x+111,b.y+14,13,ink);});break;}
 case 'sieve':{heading('FILTER / 걸러요');gem(145,80,s.small*4+5,gold);text(s.small,145,80,12,ink);if(s.boss){gem(222,80,s.large*4+5,gold);text(s.large,222,80,12,ink);}gem(335,80,s.toxic*4+5,'#876261');text(s.toxic,335,80,12,cream);text('GOOD / 좋음',182,115,13,gold);text('POISON / 독',335,115,13,red);s.meshes.forEach((v,i)=>{let x=laneX(i,3);circle(x,187,46,'#c5ab84');circle(x,187,36,'#554840');circle(x,187,v*4+5,'#251c1a');for(let j of [-1,1])circle(x+j*24,187,Math.max(3,v*2),'#251c1a');text(v+'',x,248,18,gold);});break;}
 }
 if(s.toast&&s.elapsed-s.toastAt<360){circle(447,32,20,s.toast==='✓'?green:red);text(s.toast,447,32,24,ink);}
 if(s.ready>0){ctx.fillStyle='#1d1823ad';ctx.fillRect(0,0,W,H);paper(96,91,288,98,cream);text('GET READY / 준비',240,119,22,ink);text(Math.ceil(s.ready/1000),240,162,38,p[0]);}
 if(s.done){ctx.fillStyle='#231920c7';ctx.fillRect(0,0,W,H);paper(97,83,286,114,cream);text(s.hits===s.goal?'COMPLETE! / 완료!':'TIME UP / 시간 끝',240,118,20,ink);text(s.hits+' / '+s.goal,240,160,40,p[0]);}
}
return {V,Vboss,create,act,input,tick,score,result,draw,helpers:{gapY,gapHalf,angle,gapOpen,bowY,pressureBand,pitchTarget,triageIndex,ray,flip,fallPosition,recipeTotals,brickBox,barrierBox,recipeBox,ringBox,wireX,socketPos,piecePos,rootX,laneX,mirrorPoint}};
});
