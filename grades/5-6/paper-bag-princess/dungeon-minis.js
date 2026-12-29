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
 ["pump","Build your rage","분노 채우기","Tap the war drum as fast as you can!","전쟁 북을 최대한 빠르게 눌러요!","Dragon fury","드래곤의 분노","Tap the drum rapidly to fill your rage.","북을 빠르게 눌러 분노를 채워요.",7600,26],
 ["chain","Break the chains","사슬 부수기","Grab each shackle and pull down to break it.","고리를 잡고 아래로 당겨 사슬을 끊어요.","Dragon chains","드래곤 사슬","Pull down the shackles. Reinforced chains need two pulls.","고리를 아래로 당겨요. 두꺼운 사슬은 두 번 당겨요.",8500,3]],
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
 ["emblem","Cleanse the healing seal","치유 문장 정화","Touch and hold each dark curse until it disappears.","검은 저주를 사라질 때까지 누르고 있어요.","Purge the dragon curse","드래곤 저주 정화","Hold every curse until the seal shines again.","모든 저주를 사라질 때까지 눌러 문장을 정화해요.",9200,5]],
paladin:[
 ["barrier","Build the barrier","보호막 만들기","Light the empty tiles to match the pattern on the left.","빈 칸을 눌러 왼쪽 문양과 똑같이 만들어요.","Dragon barrier","드래곤 보호막","Match the bigger 4 × 4 pattern. Tap again to turn a tile off.","더 큰 4 × 4 문양을 맞춰요. 다시 누르면 꺼져요.",10500,5],
 ["mirror","Crystal circuit","수정 회로","Turn the tiles to connect the light from crystal to crystal.","칸을 돌려 두 수정 사이에 빛을 연결해요.","Dragon crystal circuit","드래곤 수정 회로","Turn the crystal tiles to complete the longer light path.","수정 칸을 돌려 더 긴 빛의 길을 완성해요.",12000,5],
 ["balance","Balance the magic scale","마법 저울","Hold the magic button to add weight. Release when the pans are level.","마법 버튼을 눌러 무게를 더해요. 저울이 수평이 되면 놓아요.","Weighted ward","균형의 보호막","Hold magic and release when the scale balances. Be precise!","마법을 누르고 저울이 수평일 때 정확히 놓아요.",9000,3]],
druid:[
 ['grow','Grow the seed','씨앗 키우기','Give each seed the exact water and sunlight shown on its label.','씨앗에 표시된 물과 햇빛의 양을 맞춰요.','Scorched seedlings','메마른 새싹','Give the right water and sun, but water slowly evaporates.','물과 햇빛을 맞춰요. 물이 점점 증발해요.',8400,3],
 ['roots','Untangle the roots','뿌리 풀기','Drag root ends to their matching coloured leaves; uncross the roots.','뿌리 끝을 같은 색 잎으로 끌어 교차를 풀어요.','Twisted dragon roots','꼬인 드래곤 뿌리','Untangle five roots using shape marks, not colour alone.','색뿐 아니라 모양도 보고 다섯 뿌리를 풀어요.',9000,1],
 ['guide','Guide the creatures','동물 안내','Set the gate to the matching burrow before the creature arrives.','동물이 도착하기 전에 같은 굴로 문을 맞춰요.','Escape the dragon','드래곤 탈출','Choose the matching tunnel and send fire creatures down the red tunnel.','같은 기호의 통로를 선택해요. 불꽃 동물은 빨간 통로로 보내요.',9200,5]],
bard:[
 ['beat','Keep the beat','박자 맞추기','Tap each note lane when its note reaches the golden line.','음표가 금색 선에 닿으면 해당 칸을 눌러요.','Dragon drum duel','드래곤 북 대결','Tap quick notes and hold long notes until their tail reaches the line.','짧은 음표는 누르고 긴 음표는 끝까지 길게 눌러요.',9000,5],
 ['echo','Echo the melody','멜로디 기억','Remember the order of the glowing notes, then play them back.','빛나는 음표 순서를 기억하고 따라 눌러요.','Reverse echo','거꾸로 메아리','Remember the melody, then play the notes in reverse order.','멜로디를 기억하고 반대 순서로 눌러요.',8800,4],
 ['pitch','Follow the melody','멜로디 따라가기','Drag the note to follow the moving melody line. Stay close to it.','음표를 끌어 움직이는 멜로디 선을 따라가요.','Dragon duet','드래곤 이중주','Follow the faster alternating high and low melody line.','더 빠르게 오르내리는 멜로디 선을 따라가요.',8000,4]],
alchemist:[
 ['pour','Fill the potion','물약 채우기','Hold POUR to fill the bottle. Release inside the marked band.','누르면 병이 차요. 표시된 구간에서 놓아요.','Volatile elixir','불안정한 비약','Release at the narrow mark; the liquid fills faster as it warms.','액체가 빨리 차요. 좁은 표시 안에서 놓아요.',8600,3],
 ['recipe','Balance the recipe','재료 저울','Tap ingredients to reach the exact number of grams shown. Tap again to remove.','표시된 무게에 맞게 재료를 눌러요. 다시 누르면 빼요.','Two-part antidote','두 가지 해독제','Reach both ingredient totals: red and blue, with the correct amounts.','빨간 재료와 파란 재료 각각의 무게를 맞춰요.',10500,2],
 ["sieve","Sort the reagents","재료 분류","Drag each reagent to the jar with the matching symbol.","재료를 같은 기호가 있는 병에 끌어 놓아요.","Purify dragon dust","드래곤 가루 정화","Sort crystals and poison into their matching jars.","수정과 독을 같은 기호가 있는 병에 분류해요.",8500,5]]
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
 let limit=a[9]+(d===0?800:d===2?-650:0)+(boss?850:0);if(['wall','triage','grow'].includes(a[0]))limit-=1800;
 const s={id,variant:index,v:(boss?Vboss:V)[id][index],mode:a[0],d,boss,rng,elapsed:0,ready:2300,limit,par:Math.round(limit*.76),hits:0,errors:0,goal,done:false,pointer:null,toast:'',toastAt:0,stage:0};
 init(s,true);
 const minimum=({intercept:s.goal*(1100-d*95+(boss?-80:0)),guide:s.goal*(1300-d*100-(boss?90:0)),beat:s.goal*(1350-d*100)+(boss?Math.floor(s.goal/3)*380:0),echo:s.preview+s.goal*150,pressure:s.goal*480+650,pitch:s.goal*520})[s.mode]||0;const quickPar=({wall:s.goal*440+400,chain:s.goal*1150+700,triage:s.goal*530+350,sieve:s.goal*800+500,grow:s.goal*1250+400,pump:s.goal*170+600,parry:s.goal*630+350,constellation:s.goal*720+350,emblem:s.goal*(s.cleanAt+220)+350,wire:s.goal*(boss?1050:650)+350,bandage:s.goal*720+350,roots:s.goal*800+350,balance:s.goal*1800+400})[s.mode];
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
 case 'pump':if(first){s.goal=20+d*6+(b?8:0);s.rage=0;s.beatAt=-999;}break;
 case 'chain':if(first){s.chainN=b||d===2?4:3;s.goal=s.chainN;s.chains=range(s.chainN).map((i)=>({hp:b&&i%2===0?2:1,max:b&&i%2===0?2:1,brokenAt:null}));s.chainDrag=-1;s.chainPull=0;}break;
 case 'bow':s.targetY=rnd(s,70,218);s.anglePhase=rnd(s,0,6.28);s.bow=point(96,142);s.shot=null;s.drawing=false;s.flightMs=450;break;
 case 'fall':if(first){s.pieces=[];s.spawnAt=0;s.serial=0;}break;
 case 'gate':s.wheelPeriod=2300-d*210-(b?90:0);s.wheelOffset=rnd(s,0,1);s.secondOffset=b?(.055+d*.018):0;break;
 case 'rune':{const pts=[point(100,75),point(240,57),point(380,75),point(380,210),point(240,230),point(100,210)];s.nodeCandidates=pts;s.nodes=shuffle(pts,r).slice(0,b?5:4+d%2);s.trace=0;s.drawPath=[];s.memory=b?1700:0;break;}
 case 'constellation':{const n=s.goal,ys=range(n).map(i=>65+i*165/Math.max(1,n-1));if(first){s.left=ys.map((y,i)=>({x:92,y,v:i+1}));let order=shuffle(range(n),r);s.right=ys.map((y,i)=>({x:388,y,v:order[i]+1}));s.links=[];}break;}
 case 'rings':s.rings=range(3).map(()=>1+Math.floor(r()*3));s.ringTurns=0;break;
 case 'lock':s.pin=rnd(s,42,438);s.pickX=240;s.lockGlow=0;break;
 case 'sneak':s.runner=point(36,140);s.barriers=b?[170,315]:[240];s.phaseOffsets=s.barriers.map(()=>rnd(s,0,6.28));break;
 case 'wire':s.wires=shuffle(range(4),r);s.cutOrder=shuffle(range(4),r).slice(0,b?2:1);s.cut=[];s.wireNextAt=null;break;
 case 'bandage':if(first){s.wounds=range(4).map((i)=>{let y=75+i*48,reverse=(i%2===1),tilt=(b?12:8)*(i%2===0?1:-1);let a=point(108,y-tilt),z=point(372,y+tilt);return reverse?[z,a]:[a,z];});s.wraps=[];}[s.bandA,s.bandB]=s.wounds[s.hits];s.wrapping=false;break;
 case 'triage':s.patients=shuffle(range(4).map(i=>({hp:18+i*19+Math.floor(r()*8),poison:b&&i===Math.floor(s.hits%4)})),r);break;
 case 'emblem':if(first){let n=b?7:5+d%2;s.goal=n;s.spots=range(n).map((i)=>{let a=i/n*Math.PI*2-Math.PI/2;return {x:240+Math.cos(a)*103,y:151+Math.sin(a)*83,charge:0,cleared:false};});s.cleanAt=b?640-d*80:410-d*55;}break;
 case 'barrier':if(first){s.n=b?4:3;let n=s.n*s.n,lit=b?7+d:4+d%2;s.grid=range(n).map(()=>0);s.pattern=s.grid.slice();shuffle(range(n),r).slice(0,lit).forEach(i=>s.pattern[i]=1);s.goal=lit;}break;
 case 'mirror':if(first)makeCircuit(s);break;
 case 'balance':s.heavy=r()<.5?-1:1;s.needWeight=rnd(s,40,65);s.magic=0;s.balanceHeld=false;s.balanceSpeed=48+d*5+(b?7:0);s.balanceNextAt=null;break;
 case 'grow':s.needWater=2+Math.floor(r()*2);s.needSun=1+Math.floor(r()*2);s.water=0;s.sun=0;s.evapAt=s.elapsed+1800;break;
 case 'roots':if(first){s.rootN=b?5:4;s.rootOrder=shuffle(range(s.rootN),r);for(let attempt=0;attempt<12&&s.rootOrder.some((v,i)=>v===i);attempt++)s.rootOrder=shuffle(range(s.rootN),r);if(s.rootOrder.some((v,i)=>v===i))s.rootOrder=range(s.rootN).map(i=>(i+1)%s.rootN);s.goal=s.rootN;s.hits=0;}break;
 case 'guide':s.animal=(b&&s.hits%3===2)?3:Math.floor(r()*3);s.routeTime=1300-d*100-(b?90:0);s.gateChoice=-1;s.ballX=240;break;
 case 'beat':s.noteLane=Math.floor(r()*3);s.noteTravel=1350-d*100; s.long=b&&s.stage%3===0;s.holdStart=null;break;
 case 'echo':if(first){s.pattern=range(s.goal).map(()=>Math.floor(r()*4));s.echoInput=0;s.preview=s.goal*(b?390:440)+400;}break;
 case 'pitch':if(first){s.pitchY=140;s.followMs=0;}break;
 case 'pour':s.amount=0;s.fillHeld=false;s.mark=rnd(s,56,84);s.fillSpeed=46+d*7+(b?13:0);break;
 case 'recipe':s.weights=shuffle([1,2,3,4,5,6],r);s.chosen=[];s.colors=[0,1,0,1,0,1];let sol=b?[pick([0,2,4],r),pick([1,3,5],r)]:shuffle(range(6),r).slice(0,2);if(b){sol.push(pick(range(6).filter(i=>!sol.includes(i)),r));}s.wantRed=sol.filter(i=>!b||s.colors[i]===0).reduce((a,i)=>a+s.weights[i],0);s.wantBlue=b?sol.filter(i=>s.colors[i]===1).reduce((a,i)=>a+s.weights[i],0):0;break;
 case 'sieve':s.mineralType=Math.floor(r()*(b?3:2));s.jarOrder=b?shuffle(range(3),r):range(2);s.sieveDrag=false;break;
 }
}
function brickBox(i){return rect(38+i%4*105,43+Math.floor(i/4)*67,94,57);}
function bowY(s,at=s.local){return clamp(s.boss?140+Math.sin(at/660+s.anglePhase)*72:s.targetY,65,218);}
function pressureBand(s){return [s.boss?53+Math.sin(s.elapsed/800)*13:58, s.boss?74+Math.sin(s.elapsed/800)*13:79];}
function barrierBox(s,i,reference=false){let step=s.n===4?43:57,sz=step-5,cx=reference?124:356;return rect(cx-step*s.n/2+i%s.n*step+2,156-step*s.n/2+Math.floor(i/s.n)*step+2,sz,sz);}
function flip(s,i){s.grid[i]^=1;}
function circuitBox(s,i){let step=56,cx=240;return rect(cx-s.cols*step/2+i%s.cols*step+2,150-84+Math.floor(i/s.cols)*step+2,52,52);}
function circuitPoint(s,i){let b=circuitBox(s,i);return point(b.x+b.w/2,b.y+b.h/2);}
function rotatedPorts(m){return m.ports.map(p=>(p+m.rot)%4);}
function portsCorrect(m){return rotatedPorts(m).every(p=>m.ports.includes(p));}
function makeCircuit(s){
 s.cols=s.boss?4:3;s.cells=range(s.cols*3).map(()=>null);let row=Math.floor(s.rng()*3),path=[],start=row;
 for(let x=0;x<s.cols;x++){path.push(row*s.cols+x);if(x===1||(s.boss&&x===2)||((s.boss||x!==0)&&s.rng()<.4)){let newRow=row===0?1:row===2?1:pick([0,2],s.rng);path.push(newRow*s.cols+x);row=newRow;}}
 s.entry=start*s.cols;s.exit=row*s.cols+s.cols-1;s.path=path;s.goal=path.length;
 function dir(a,b){let dx=b%s.cols-a%s.cols,dy=Math.floor(b/s.cols)-Math.floor(a/s.cols);return dx>0?0:dy>0?1:dx<0?2:3;}
 path.forEach((i,j)=>{let ports=[j?dir(i,path[j-1]):2,j<path.length-1?dir(i,path[j+1]):0];let m={i,ports,rot:1+Math.floor(s.rng()*3)};if(portsCorrect(m))m.rot=1;s.cells[i]=m;});
}
function ray(s){
 let i=s.entry,from=2,pts=[point(42,circuitPoint(s,i).y)],seen=new Set();
 for(let step=0;step<30;step++){let m=s.cells[i],q=circuitPoint(s,i);if(!m||seen.has(i))break;seen.add(i);let ports=rotatedPorts(m);if(!ports.includes(from)){let [dx,dy]=dirs[from];pts.push(point(q.x+dx*24,q.y+dy*24));break;}pts.push(q);let out=ports.find(p=>p!==from),[dx,dy]=dirs[out],x=i%s.cols+dx,y=Math.floor(i/s.cols)+dy;pts.push(point(q.x+dx*28,q.y+dy*28));if(x===s.cols&&i===s.exit&&out===0){pts.push(point(438,q.y));return {pts,win:true};}if(x<0||x>=s.cols||y<0||y>=3)break;i=y*s.cols+x;from=(out+2)%4;}
 return {pts,win:false};
}
function balanceTol(s){return (s.boss?7:9)-s.d*1.5;}
function reagentX(s,i){return laneX(s.jarOrder.indexOf(i),s.boss?3:2);}
function rootX(i,n){return 52+i*376/Math.max(1,n-1);}
function rootY(s,i){return rootX(i,s.rootN);}
function gapY(s,i){return 140+Math.sin(s.local/(s.boss?490:670)+s.phaseOffsets[i])*65;}
function gapHalf(s){return 50-s.d*5-(s.boss?3:0);}
function pitchTarget(s){return 140+Math.sin(s.elapsed/(s.boss?370:640))*69+Math.sin(s.elapsed/1200)*(s.boss?18:8);}
function recipeTotals(s){return [s.chosen.filter(i=>!s.boss||s.colors[i]===0).reduce((a,i)=>a+s.weights[i],0),s.chosen.filter(i=>s.boss&&s.colors[i]===1).reduce((a,i)=>a+s.weights[i],0)];}
function fallPosition(s,o){return point(o.x,65+(s.elapsed-o.at)/o.duration*187);}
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
 case 'pump':break;
 case 'bow':if(s.shot&&s.local>=s.shot.at+s.shot.duration){if(!s.shot.impact){s.shot.impact=true;s.shot.hit=Math.abs(s.shot.aim-bowY(s,s.shot.at+s.shot.duration))<=36-s.d*4-(s.boss?4:0);}if(s.local>=s.shot.at+s.shot.duration+240){let hit=s.shot.hit;s.shot=null;hit?pass(s):bad(s);}}break;
 case 'wire':if(s.wireNextAt!==null&&s.elapsed>=s.wireNextAt)pass(s);break;
 case 'emblem':if(s.pointer!==null&&s.drag){let spot=s.spots.find(q=>!q.cleared&&dist(q,s.drag)<34);if(spot){spot.charge+=dt;if(spot.charge>=s.cleanAt){spot.cleared=true;spot.clearedAt=s.elapsed;good(s);}}}break;
 case 'balance':if(s.balanceNextAt!==null&&s.elapsed>=s.balanceNextAt)pass(s);else if(s.balanceHeld)s.magic=Math.min(s.needWeight+30,s.magic+dt*s.balanceSpeed/1000);break;
 case 'fall':{if(s.elapsed>=s.spawnAt&&s.serial<s.goal+5){const serial=s.serial++;s.pieces.push({x:45+((serial*101+Math.floor(s.rng()*60))%390),at:s.elapsed,duration:1650-s.d*180-(s.boss?180:0),decoy:serial%3===2,kind:serial%2});s.spawnAt=s.elapsed+570-s.d*40;}for(let o of s.pieces.slice()){if(s.elapsed-o.at>=o.duration){s.pieces.splice(s.pieces.indexOf(o),1);if(!o.decoy)bad(s);}}break;}
 case 'sneak':if(s.barriers.some((bx,j)=>Math.abs(s.runner.x-bx)<27&&Math.abs(s.runner.y-gapY(s,j))>gapHalf(s)-11)){bad(s);s.runner=point(36,140);s.sneaking=false;}break;
 case 'grow':if(s.boss&&s.elapsed>=s.evapAt){s.water=Math.max(0,s.water-1);s.evapAt=s.elapsed+1800;}break;
 case 'guide':s.ballX+=( (s.gateChoice<0?240:laneX(s.gateChoice,s.boss?4:3))-s.ballX)*Math.min(1,dt*.008);if(s.local>=s.routeTime){s.gateChoice===s.animal?pass(s):failStage(s);}break;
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
 if(type==='down'){if(s.pointer!==null)return false;if(s.mode==='pump'&&s.elapsed-(s.lastPress??-999)<60)return false;if(['wall','chain','triage','grow','recipe','sieve','barrier','rings','mirror','echo','fall'].includes(s.mode)&&s.elapsed-(s.lastPress??-999)<145)return false;s.lastPress=s.elapsed;s.pointer=pointer;s.down=point(x,y);s.pointerAt=s.elapsed;s.drag=point(x,y);}
 else if(s.pointer!==pointer)return false;
 const down=type==='down',move=type==='move',up=type==='up',cancel=type==='cancel';
 const old=s.hits,dx=x-(s.down?.x??x),dy=y-(s.down?.y??y);
 if(cancel){s.pointer=null;s.drag=null;s.held=false;s.fillHeld=false;s.holdStart=null;s.balanceHeld=false;s.chainDrag=-1;s.sieveDrag=false;s.drawing=false;return false;}
 if(move)s.drag=point(x,y);
 switch(s.mode){
 case 'intercept':if(down||move)s.shieldX=clamp(x,38,442);break;
 case 'pressure':if(down&&inside(x,y,rect(125,180,230,76)))s.held=true;if(up)s.held=false;break;
 case 'parry':if(up){if(Math.hypot(dx,dy)<38){bad(s);break;}let wanted=(s.dir+(s.reverse?2:0))%4;dirOf(dx,dy)===wanted&&s.local<=s.deadline?pass(s):failStage(s);}break;
 case 'wall':if(down){let i=range(12).find(i=>inside(x,y,brickBox(i))),a=s.bricks[i];if(a){if(a.cracked&&a.hp>0){a.hp--;if(!a.hp)good(s);}else bad(s);}}break;
 case 'pump':if(down&&inside(x,y,rect(145,42,300,175))){s.beatAt=s.elapsed;good(s);s.rage=s.hits/s.goal*100;}break;
 case 'chain':if(down){s.chainDrag=range(s.chainN).findIndex(i=>s.chains[i].hp>0&&dist(point(x,y),point(laneX(i,s.chainN),147))<46);s.chainPull=0;}if((move||up)&&s.chainDrag>=0){s.chainPull=clamp(dy,0,95);if(up){if(s.chainPull>=63){let c=s.chains[s.chainDrag];c.hp--;if(!c.hp){c.brokenAt=s.elapsed;good(s);}}else bad(s);s.chainDrag=-1;s.chainPull=0;}}break;
 case 'bow':if(down&&!s.shot)s.drawing=dist(s.bow,point(x,y))<55;if(up&&s.drawing){let pull=s.bow.x-x,aim=s.bow.y+(s.bow.y-y)/Math.max(1,pull)*(395-s.bow.x);if(pull>=28)s.shot={at:s.local,aim,duration:s.flightMs,impact:false};else bad(s);s.drawing=false;}break;
 case 'fall':if(down){let o=s.pieces.find(o=>dist(fallPosition(s,o),point(x,y))<=26-s.d*2);if(o){s.pieces.splice(s.pieces.indexOf(o),1);o.decoy?bad(s):good(s);}else bad(s);}break;
 case 'gate':if(down&&inside(x,y,rect(142,210,196,55))){gapOpen(s)?pass(s):bad(s);}break;
 case 'rune':if(s.local<s.memory)break;if(down){if(dist(s.nodes[0],point(x,y))<34){s.trace=1;s.drawPath=[point(x,y)];}else bad(s);}if(move&&s.trace>0){let p=point(x,y);s.drawPath.push(p);const next=s.nodes[s.trace];if(next&&dist(next,p)<27-s.d*3){s.trace++;if(s.trace>=s.nodes.length)pass(s);}else if(s.nodes.some((n,i)=>i>s.trace&&dist(n,p)<17)){bad(s);s.trace=0;}}if(up&&s.trace>0&&s.trace<s.nodes.length){bad(s);s.trace=0;s.drawPath=[];}break;
 case 'constellation':if(down){s.linkStart=nearest(s.left,x,y,37);if(s.links.some(l=>l[0]===s.linkStart))s.linkStart=-1;}if(up&&s.linkStart>=0){let j=nearest(s.right,x,y,38),wanted=s.boss?s.goal+1-s.left[s.linkStart].v:s.left[s.linkStart].v;if(j>=0&&s.right[j].v===wanted&&!s.links.some(l=>l[1]===j)){s.links.push([s.linkStart,j]);good(s);}else bad(s);s.linkStart=-1;}break;
 case 'rings':if(down){let i=range(3).find(i=>inside(x,y,ringBox(i)));if(i!==undefined){s.rings[i]=(s.rings[i]+1)%4;if(s.boss&&i===1)s.rings[0]=(s.rings[0]+1)%4;s.ringTurns++;if(s.rings.every(a=>!a))pass(s);}}break;
 case 'lock':if((down||move)&&y>=142&&y<=207){s.pickX=clamp(x,35,445);}if(down&&inside(x,y,rect(155,216,170,50))){Math.abs(s.pickX-s.pin)<(s.boss?16:24)-s.d*3?pass(s):bad(s);}break;
 case 'sneak':if(down){s.sneaking=dist(s.runner,point(x,y))<45;}if(move&&s.sneaking){let prev=s.runner,p=point(clamp(x,28,452),clamp(y,32,248));let steps=Math.max(1,Math.ceil(dist(prev,p)/12));let hit=false;for(let i=1;i<=steps;i++){let q=point(prev.x+(p.x-prev.x)*i/steps,prev.y+(p.y-prev.y)*i/steps);if(s.barriers.some((bx,j)=>Math.abs(q.x-bx)<27&&Math.abs(q.y-gapY(s,j))>gapHalf(s)-11)){hit=true;break;}}if(hit){bad(s);s.runner=point(36,140);s.sneaking=false;}else{s.runner=p;if(p.x>=440){s.sneaking=false;pass(s);}}}if(up)s.sneaking=false;break;
 case 'wire':if(up&&s.wireNextAt===null&&Math.abs(dx)>38){let hits=range(4).filter(i=>Math.min(x,s.down.x)<=wireX(i)&&Math.max(x,s.down.x)>=wireX(i)&&Math.abs((y+s.down.y)/2-149)<70);if(hits.length){let wanted=s.cutOrder[s.cut.length];if(hits.length===1&&s.wires[hits[0]]===wanted&&!s.cut.includes(wanted)){s.cut.push(wanted);s.cutAt=s.elapsed;if(s.cut.length>=s.cutOrder.length)s.wireNextAt=s.elapsed+400;}else bad(s);}}break;
 case 'bandage':if(down)s.wrapping=dist(s.bandA,point(x,y))<42;if(up&&s.wrapping){if(dist(s.bandB,point(x,y))<47){s.wraps.push([s.bandA,s.bandB]);pass(s);}else bad(s);s.wrapping=false;}break;
 case 'triage':if(down){let i=range(4).find(i=>inside(x,y,patientBox(i)));if(i!==undefined){i===triageIndex(s)?pass(s):bad(s);}}break;
 case 'emblem':break;
 case 'barrier':if(down){let i=range(s.grid.length).find(i=>inside(x,y,barrierBox(s,i)));if(i!==undefined){flip(s,i);if(s.grid[i]&&!s.pattern[i])bad(s);s.hits=Math.max(0,s.grid.reduce((n,v,j)=>n+(v?(s.pattern[j]?1:-1):0),0));if(s.grid.every((v,j)=>v===s.pattern[j])){s.done=true;s.completedAt=s.elapsed;s.pointer=null;}}}break;
 case 'mirror':if(down){let m=s.cells.find(m=>m&&inside(x,y,circuitBox(s,m.i)));if(m){m.rot=(m.rot+1)%4;s.hits=s.cells.filter(m=>m&&portsCorrect(m)).length;if(ray(s).win){s.hits=s.goal;s.done=true;s.completedAt=s.elapsed;s.pointer=null;}}}break;
 case 'balance':if(down&&s.balanceNextAt===null&&inside(x,y,rect(143,219,194,47)))s.balanceHeld=true;if(up&&s.balanceHeld){s.balanceHeld=false;if(Math.abs(s.magic-s.needWeight)<=balanceTol(s))s.balanceNextAt=s.elapsed+240;else{bad(s);s.magic=0;}}break;
 case 'grow':if(down&&y>=176&&y<=260){if(x>=60&&x<=224)s.water++;else if(x>=256&&x<=420)s.sun++;else break;if(s.water>s.needWater||s.sun>s.needSun){bad(s);s.water=0;s.sun=0;}else if(s.water===s.needWater&&s.sun===s.needSun)pass(s);}break;
 case 'roots':if(down){s.rootDrag=nearest(range(s.rootN).map(i=>point(rootY(s,i),212)),x,y,42);}if(up&&s.rootDrag>=0){let j=nearest(range(s.rootN).map(i=>point(rootY(s,i),212)),x,y,46);if(j>=0&&j!==s.rootDrag){[s.rootOrder[j],s.rootOrder[s.rootDrag]]=[s.rootOrder[s.rootDrag],s.rootOrder[j]];let n=s.rootOrder.filter((v,i)=>v===i).length;if(n<s.hits)bad(s);s.hits=n;if(n===s.goal){s.done=true;s.completedAt=s.elapsed;s.pointer=null;}}else bad(s);s.rootDrag=-1;}break;
 case 'guide':if(down&&y>=183){let i=nearest(range(s.boss?4:3).map(i=>tile(i,s.boss?4:3,225)),x,y,55);if(i>=0)s.gateChoice=i;}break;
 case 'beat':if(down&&y>=175){let lane=Math.floor(clamp(x,0,479)/160);let near=Math.abs(s.local-s.noteTravel)<=220-s.d*22;if(lane===s.noteLane&&near){if(s.long)s.holdStart=s.elapsed;else pass(s);}else bad(s);}if(up&&s.long&&s.holdStart!==null){if(s.local>=s.noteTravel+350)pass(s);else{bad(s);s.holdStart=null;}}break;
 case 'echo':if(down&&s.elapsed>=s.preview){let i=nearest(range(4).map(i=>tile(i,4,200)),x,y,48);if(i>=0){let wanted=s.pattern[s.boss?s.goal-1-s.hits:s.hits];i===wanted?good(s):bad(s);}}break;
 case 'pitch':if(down||move)s.pitchY=clamp(y,27,253);break;
 case 'pour':if(down&&inside(x,y,rect(275,174,174,79)))s.fillHeld=true;if(up&&s.fillHeld){s.fillHeld=false;Math.abs(s.amount-s.mark)<(s.boss?7:11)-s.d*1.5?pass(s):(bad(s),s.amount=0);}break;
 case 'recipe':if(down){let i=range(6).find(i=>inside(x,y,recipeBox(i)));if(i!==undefined){let j=s.chosen.indexOf(i);j>=0?s.chosen.splice(j,1):s.chosen.push(i);let [a,b]=recipeTotals(s);if(a===s.wantRed&&b===s.wantBlue)pass(s);else if(a>s.wantRed||b>s.wantBlue)bad(s);}}break;
 case 'sieve':if(down)s.sieveDrag=dist(point(x,y),point(240,101))<52;if(up&&s.sieveDrag){let i=range(s.boss?3:2).findIndex(i=>Math.abs(x-reagentX(s,i))<65&&y>=165);s.sieveDrag=false;i===s.mineralType?pass(s):bad(s);}break;
 }
 if(up){s.pointer=null;s.drag=null;}
 return s.hits>old;
}
function act(s,x,y){const n=s.hits;input(s,'down',x,y);input(s,'up',x,y);return s.hits>n;}
/* Layered, textured game scenery plus large, readable interactive paper props.
   Illustration files are local WebP; vector shapes are the live game controls. */
const images={};
function sprite(ctx,name,x,y,w,h,rot=0,hero=false){
 if(typeof Image==='undefined')return false;
 let key=(hero?'hero/':'prop/')+name;
 if(!images[key]){let im=new Image();im.src='../../../assets/dragon-dungeon/'+(hero?'paper/':'minis/props/')+name+'.webp?v=20261229-5';images[key]=im;}
 let im=images[key];if(!im.complete||!im.naturalWidth)return false;
 let f=Math.min(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*f,ih=im.naturalHeight*f;
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.drawImage(im,-iw/2,-ih/2,iw,ih);ctx.restore();return true;
}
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
 const text=(v,x,y,size=22,c=cream,maxW=Infinity)=>{v=String(v);let w=Math.max(12,Math.min(maxW,2*Math.min(x-9,W-9-x)));ctx.font='bold '+size+'px CampCanvas, Malgun Gothic, Noto Sans CJK KR, DejaVu Sans, sans-serif';let m=ctx.measureText?.(v)?.width;if(m>w){size=Math.max(9,size*w/m);ctx.font='bold '+size+'px CampCanvas, Malgun Gothic, Noto Sans CJK KR, DejaVu Sans, sans-serif';}ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(v,x,y,w);};
 const poly=(pts,fill,outline='#3b2e27',shadow=true)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(shadow){ctx.shadowColor='#100c0b99';ctx.shadowBlur=3;ctx.shadowOffsetY=4;}ctx.fillStyle=fill;ctx.fill();ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;if(outline){ctx.strokeStyle=outline;ctx.lineWidth=2;ctx.stroke();}};
 function paper(x,y,w,h,c=cream,border='#6d4c35'){poly([[x+3,y],[x+w-3,y+1],[x+w,y+h-3],[x+w-3,y+h],[x+1,y+h-1],[x,y+4]],c,border);ctx.fillStyle='#ffffff1f';ctx.fillRect(x+4,y+4,w-8,3);}
 function circle(x,y,r,c=cream,outline='#3a2d27'){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.shadowColor='#100c0b88';ctx.shadowOffsetY=3;ctx.shadowBlur=2;ctx.fill();ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle=outline;ctx.lineWidth=2;ctx.stroke();}
 function line(pts,c=gold,w=5,dash=[]){ctx.beginPath();ctx.setLineDash(dash);pts.forEach((q,i)=>i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();ctx.setLineDash([]);}
 function heading(v){paper(87,10,306,27,'#211923ed','#d7b078');text(v,240,23.5,15,gold,288);}
 function button(x,y,w,h,title,sub='',c=accent){paper(x,y,w,h,c);text(title,x+w/2,y+h*(sub?.35:.5),Math.min(sub?18:20,Math.max(10,(w-12)/(String(title).length*.60))),ink,w-12);if(sub)text(sub,x+w/2,y+h*.72,12,ink,w-12);}
 function shield(x,y,r,color='#a3c2d7'){if(sprite(ctx,'shield',x,y,r*2.2,r*2.2))return;poly([[x-r,y-r*.8],[x,y-r],[x+r,y-r*.8],[x+r*.78,y+r*.32],[x,y+r],[x-r*.78,y+r*.32]],color,'#46392d');poly([[x-r*.68,y-r*.55],[x,y-r*.72],[x+r*.68,y-r*.55],[x+r*.48,y+r*.18],[x,y+r*.7],[x-r*.48,y+r*.18]],'#436b8b','#e1c277',false);line([point(x,y-r*.43),point(x,y+r*.43)],gold,5);line([point(x-r*.38,y),point(x+r*.38,y)],gold,5);}
 function target(x,y,r,c=red){if(sprite(ctx,'archery-target',x,y,r*2,r*2)){if(c==='#8fbf79')circle(x,y,r*.28,green);else if(c==='#b94945')circle(x,y,r*.28,red);return;}circle(x,y,r,'#f0d7a9');circle(x,y,r*.72,c);circle(x,y,r*.38,'#f5d48c');circle(x,y,r*.13,'#7e3d29');}
 function gem(x,y,r,c=accent){poly([[x,y-r],[x+r*.82,y-r*.15],[x+r*.5,y+r*.9],[x-r*.5,y+r*.9],[x-r*.82,y-r*.15]],c,'#594637');poly([[x,y-r],[x+r*.82,y-r*.15],[x,y+r*.25],[x-r*.82,y-r*.15]],'#ffffff45',null,false);}
 function heart(x,y,r,c=red){poly([[x,y+r],[x-r,y],[x-r*.74,y-r*.65],[x-r*.24,y-r*.83],[x,y-r*.45],[x+r*.24,y-r*.83],[x+r*.74,y-r*.65],[x+r,y]],c);}
 function bottle(x,y,r,level,c=accent){poly([[x-r*.36,y-r],[x+r*.36,y-r],[x+r*.36,y-r*.55],[x+r*.76,y-r*.12],[x+r*.68,y+r],[x-r*.68,y+r],[x-r*.76,y-r*.12],[x-r*.36,y-r*.55]],'#cbe8df','#483e35');let h=2*r*clamp(level,0,1);if(h>0){ctx.save();ctx.beginPath();ctx.rect(x-r*.76,y+r*.84-h,r*1.52,h);ctx.clip();poly([[x-r*.33,y-r*.95],[x+r*.33,y-r*.95],[x+r*.36,y-r*.55],[x+r*.74,y-r*.12],[x+r*.65,y+r*.84],[x-r*.65,y+r*.84],[x-r*.74,y-r*.12],[x-r*.36,y-r*.55]],c,null,false);ctx.restore();}paper(x-r*.38,y-r*1.12,r*.76,r*.25,'#977047');}
 function leaf(x,y,r,c=green){poly([[x-r,y+r*.3],[x-r*.35,y-r*.7],[x+r,y-r],[x+r*.55,y+r*.1],[x,y+r*.55]],c);line([point(x-r*.7,y+r*.2),point(x+r*.62,y-r*.65)],'#3b6d49',3);}
 function piece(x,y,r,k,c=palette[k%palette.length],outline='#4b3b2e'){if(k===0)circle(x,y,r,c,outline);else if(k===1)poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],c,outline);else if(k===2)poly([[x,y-r],[x+r,y+r*.8],[x-r,y+r*.8]],c,outline);else if(k===3)paper(x-r,y-r,r*2,r*2,c,outline);else gem(x,y,r,c);}
 function gemCard(x,y,r,k,c=accent){circle(x,y,r,c);text(glyph[k%5],x,y,r*1.13,ink);}
 function darkPlate(x,y,w,h){paper(x,y,w,h,'#241c1baf','#a58a645e');}
 const local=s.local,now=s.elapsed;
 switch(s.mode){
 case 'intercept':{heading(s.boss?'FIREBALLS / 불덩이':'SHIELD THE PARTY / 파티 보호');const f=clamp(local/s.fly,0,1);let x=laneX(s.lane,s.lanes);if(s.boss&&f>.42)x=x+(laneX(s.other,s.lanes)-x)*clamp((f-.42)*4,0,1);for(let i=0;i<s.lanes;i++)line([point(laneX(i,s.lanes),65),point(laneX(i,s.lanes),231)],'#f3d4a25b',2,[8,8]);let y=72+f*141;line([point(x,y-35),point(x,y-14)],s.boss?'#f5ab54':cream,6);s.boss?gem(x,y,24,red):poly([[x-8,y-31],[x+8,y-31],[x+8,y+19],[x,y+32],[x-8,y+19]],'#c6d9df');shield(s.shieldX,240,35);break;}
 case 'pressure':{heading('CONTROL PRESSURE / 압력 조절');darkPlate(49,52,382,112);let [lo,hi]=pressureBand(s),X=70,Y=104,w=340;paper(X,Y,w,36,'#8b5d49');paper(X+w*lo/100,Y,w*(hi-lo)/100,36,green);paper(X+w*s.pressure/100-5,Y-13,10,63,gold);text(Math.round(s.pressure)+'%',240,76,24);button(125,180,230,76,s.held?'RELEASE / 놓기':'HOLD / 누르기','',s.held?gold:accent);shield(75,215,26);shield(405,215,26);break;}
 case 'parry':{heading(s.reverse?'OPPOSITE! / 반대!':'SWIPE / 밀어요');let cx=240,cy=151,rev=s.reverse;circle(cx,cy,91,rev?'#674493':'#c7a154');circle(cx,cy,71,'#231d22');text(arrow[s.dir],cx,cy-1,92,cream);paper(94,249,292,12,'#49332a');paper(94,249,292*clamp(1-local/s.deadline,0,1),12,gold,null);break;}
 case 'wall':{heading('BREAK CRACKED STONE / 금 간 돌');s.bricks.forEach(a=>{let b=brickBox(a.i),cx=b.x+b.w/2,cy=b.y+b.h/2;if(a.cracked&&a.hp===0){for(let j=0;j<3;j++){let x=b.x+22+j*26;if(!sprite(ctx,'stone-cracked',x,b.y+43,31,21,(j-1)*.33))poly([[x-14,b.y+53],[x-7,b.y+31],[x+14,b.y+51]],'#bda17f');}return;}let name=s.boss?(a.hot?'scale-hot':a.cracked?'scale-cracked':'stone-smooth'):(a.cracked?'stone-cracked':'stone-smooth');let loaded=sprite(ctx,name,cx,cy,b.w,b.h);if(!loaded){paper(b.x,b.y,b.w,b.h,a.hot?'#c75c39':a.cracked?'#b59479':'#6e6458','#563d31');if(a.cracked)line([point(b.x+48,b.y+2),point(b.x+32,b.y+23),point(b.x+54,b.y+32),point(b.x+38,b.y+55)],'#4b3a31',4);}if(a.hp>1)text('Ⅱ',b.x+74,b.y+15,14,cream);else if(a.hot)text('♨',cx,cy,30,cream);});break;}
 case 'pump':{heading('TAP FAST! / 빠르게 눌러요');let pulse=clamp(1-(now-s.beatAt)/130,0,1);sprite(ctx,'barbarian',85,146-6*pulse,140,185,0,true);darkPlate(157,46,296,170);if(!sprite(ctx,'drum',305,128,220+10*pulse,156+8*pulse)){circle(305,124,63,red);circle(305,115,56,'#d4ab79');}if(pulse){ctx.globalAlpha=pulse*.8;circle(305,99,24+20*(1-pulse),gold);ctx.globalAlpha=1;}paper(30,229,420,29,'#3a2628');if(s.hits)paper(34,233,412*s.hits/s.goal,21,red,null);text(s.hits+' / '+s.goal,240,243,19,cream);break;}
 case 'chain':{heading('PULL DOWN / 아래로 당겨요');s.chains.forEach((c,i)=>{let x=laneX(i,s.chainN),pull=s.chainDrag===i?s.chainPull:0;if(c.hp===0){text('✓',x,134,40,green);for(let j=0;j<2;j++)sprite(ctx,'chain',x+(j?12:-12),61+j*20,45,35,.35*j);sprite(ctx,'shackle',x,223,64,61,.3);text('BROKEN',x,260,12,green,90);return;}for(let j=0;j<4;j++){let yy=53+j*(24+pull/7);if(!sprite(ctx,'chain',x,yy,44,37,j%2?.35:-.15)){ctx.beginPath();ctx.ellipse(x,yy,16,12,0,0,Math.PI*2);ctx.strokeStyle='#ba9870';ctx.lineWidth=7;ctx.stroke();}}if(!sprite(ctx,'chain',x,147+pull,65,65))circle(x,147+pull,25,gold);if(c.hp===2){circle(x+24,125,12,'#d6aa6a');text('2',x+24,125,14,ink);}if(pull<25)text('↓',x,202,36,gold);text(c.hp===2?'2 PULLS':c.max===2?'1 LEFT':'PULL',x,252,15,cream,90);});break;}
 case 'bow':{heading('PULL & RELEASE / 당기고 놓기');let y=bowY(s,s.shot?.impact?s.shot.at+s.shot.duration:s.local);target(395,y,34-s.d*2);let q=s.drawing&&s.drag?s.drag:point(87,142);line([point(100,81),q,point(100,202)],cream,3);if(!sprite(ctx,'bow',116,142,78,139)){ctx.beginPath();ctx.moveTo(100,81);ctx.quadraticCurveTo(155,142,100,202);ctx.strokeStyle='#ddaa64';ctx.lineWidth=13;ctx.stroke();}function shotArrow(x,y,a){if(!sprite(ctx,'arrow',x,y,102,24,a)){line([point(x-43*Math.cos(a),y-43*Math.sin(a)),point(x+43*Math.cos(a),y+43*Math.sin(a))],gold,5);}}
 if(s.drawing){let pull=s.bow.x-q.x,a=Math.atan2(s.bow.y-q.y,Math.max(1,pull));shotArrow(q.x+44*Math.cos(a),q.y+44*Math.sin(a),a);line([s.bow,point(226,s.bow.y+130*Math.tan(a))],gold,3,[6,9]);}else if(s.shot){let f=clamp((local-s.shot.at)/s.shot.duration,0,1),a=Math.atan2(s.shot.aim-142,299);let ax=96+f*299-37*Math.cos(a),ay=142+f*(s.shot.aim-142)-37*Math.sin(a);if(f>0&&f<1)line([point(ax-59*Math.cos(a),ay-59*Math.sin(a)),point(ax-38*Math.cos(a),ay-38*Math.sin(a))],'#ffdf8188',3);shotArrow(ax,ay,a);if(s.shot.impact)text(s.shot.hit?'✦':'×',395,clamp(s.shot.aim,46,247),30,s.shot.hit?green:red);}else{shotArrow(121,142,0);text('← DRAG',94,243,16,gold);}break;}
 case 'fall':{heading(s.boss?'GOLD ONLY / 금색만':'GREEN ONLY / 초록색만');line([point(18,256),point(462,256)],red,4,[10,6]);s.pieces.forEach(o=>{let q=fallPosition(s,o);target(q.x,q.y,24,o.decoy?'#b94945':'#8fbf79');if(o.decoy){if(s.boss&&o.kind){gem(q.x,q.y,19,'#77655e');line([point(q.x+3,q.y-15),point(q.x-6,q.y-3),point(q.x+6,q.y+4),point(q.x-3,q.y+16)],ink,3);}else text('×',q.x,q.y,27,ink);}else if(s.boss){if(!sprite(ctx,'amber',q.x,q.y,31,31))gem(q.x,q.y,13,gold);}else text('✓',q.x,q.y,20,'#183b2a');});break;}
 case 'gate':{heading('FIND THE OPENING / 빈틈 찾기');let aa=angle(s)*Math.PI*2;const wheel=(x,a)=>{circle(x,125,68,'#9f6844');ctx.beginPath();ctx.arc(x,125,57,a+.42,a+Math.PI*2-.42);ctx.strokeStyle=s.boss?'#ed9061':'#afc37b';ctx.lineWidth=25;ctx.stroke();line([point(x,125),point(x+Math.cos(a)*67,125+Math.sin(a)*67)],cream,4);};wheel(s.boss?173:240,aa);if(s.boss)wheel(318,aa+s.secondOffset*Math.PI*2);line([point(25,125),point(455,125)],'#f4cf80ac',3,[9,8]);button(142,210,196,55,'SHOOT / 쏘기','',gapOpen(s)?green:accent);break;}
 case 'rune':{heading(s.memory&&local<s.memory?'REMEMBER / 기억해요':'TRACE / 따라 그려요');if(!s.memory||local<s.memory)line(s.nodes,gold,9);else s.nodeCandidates.forEach(n=>circle(n.x,n.y,9,'#67577a','#d3b89a'));if(s.drawPath.length>1)line(s.drawPath,green,7);s.nodes.forEach((n,i)=>{if(!s.memory||local<s.memory||i===0||i<s.trace)gem(n.x,n.y,19,i<s.trace?green:accent);if(i===0)text('1',n.x,n.y,15,ink);});if(s.memory&&local>=s.memory&&s.trace===0)text('Start here / 시작',s.nodes[0].x,s.nodes[0].y+32,13);break;}
 case 'constellation':{heading(s.boss?'OPPOSITES / 반대 숫자':'LINK MATCHES / 같은 숫자');s.links.forEach(([i,j])=>line([s.left[i],s.right[j]],palette[i%5],6));if(s.linkStart>=0&&s.drag)line([s.left[s.linkStart],s.drag],gold,5);for(const n of [...s.left,...s.right]){if(!sprite(ctx,'star',n.x,n.y,50,50))gem(n.x,n.y,23,palette[(n.v-1)%5]);circle(n.x,n.y,13,palette[(n.v-1)%5]);text(n.v,n.x,n.y,15,ink);}break;}
 case 'rings':{heading('ALIGN THE MARKS / 표시 맞추기');[29,55,83].forEach((r,i)=>{circle(165,151,r+(i===2?6:0),['#b89bd4','#8c72b5','#594379'][i]); // draw outer to inner below for visibility
 });for(let i=2;i>=0;i--){let r=[29,55,83][i];circle(165,151,r,['#c5abd7','#9476b4','#5f4c86'][i]);let a=-Math.PI/2+s.rings[i]*Math.PI/2;gem(165+Math.cos(a)*(r-11),151+Math.sin(a)*(r-11),10,gold);}line([point(165,48),point(165,65)],green,6);for(let i=0;i<3;i++){let b=ringBox(i);button(b.x,b.y,b.w,b.h,['INNER / 안쪽','MIDDLE / 가운데','OUTER / 바깥'][i],'↻',s.rings[i]===0?green:accent);}break;}
 case 'lock':{heading('FIND THE PIN / 위치 찾기');darkPlate(57,43,366,92);if(!sprite(ctx,'lock',240,88,88,87)){circle(240,88,38,'#c4a171');circle(240,88,26,'#5b493a');}let diff=Math.abs(s.pickX-s.pin),tol=(s.boss?16:24)-s.d*3;paper(35,166,410,25,'#8b715c');let c=diff<tol?green:diff<65?gold:red;circle(s.pickX,178,22,c);text(diff<tol?'READY / 준비':diff<65?'WARM / 가까워요':'COLD / 멀어요',240,147,15,c);button(155,216,170,50,'TURN / 돌리기','',diff<tol?green:accent);break;}
 case 'sneak':{heading('STAY IN SHADOW / 빛을 피해요');for(let i=0;i<s.barriers.length;i++){let x=s.barriers[i],y=gapY(s,i),h=gapHalf(s);poly([[x-24,46],[x+24,46],[x+24,y-h],[x-24,y-h]],'#f4ca769f',null,false);poly([[x-24,y+h],[x+24,y+h],[x+24,257],[x-24,257]],'#f4ca769f',null,false);line([point(x,y-h),point(x,y+h)],'#8ec59b',4,[4,5]);}paper(432,54,34,188,'#779a6e');text('→',450,145,27,ink);if(!sprite(ctx,'rogue',s.runner.x,s.runner.y,42,51,0,true))circle(s.runner.x,s.runner.y,19,'#374c4b');break;}
 case 'wire':{heading('CUT / 자르기  '+s.cutOrder.map((v,i)=>i<s.cut.length?'✓':glyph[v]).join('  →  '));for(let i=0;i<4;i++){let v=s.wires[i],x=wireX(i),cut=s.cut.includes(v);if(!cut){line([point(x,80),point(x-11,117),point(x+8,176),point(x,241)],'#342b28',15);line([point(x,80),point(x-11,117),point(x+8,176),point(x,241)],palette[v],9);}else{line([point(x,80),point(x-11,117),point(x+15,127)],palette[v],10);line([point(x-15,185),point(x+8,205),point(x,241)],palette[v],10);text('✦',x,155,28,green);if(now-s.cutAt<260)text('✧',x+19,146,18,gold);}gemCard(x,62,22,v,palette[v]);paper(x-19,236,38,12,'#b69b70');}break;}
 case 'bandage':{heading('WRAP / 붕대 감기');paper(61,44,358,223,'#c48675','#6b4238');s.wounds.forEach(([a,b])=>line([a,b],'#a54b42',12));s.wraps.forEach(([a,b])=>{line([a,b],'#d2bb96',25);line([a,b],cream,19);});line([s.bandA,s.bandB],gold,5,[8,7]);if(s.wrapping&&s.drag)line([s.bandA,s.drag],cream,20);let a=s.bandA,b=s.bandB,angle=Math.atan2(b.y-a.y,b.x-a.x);if(!sprite(ctx,'bandage',a.x,a.y,50,49))circle(a.x,a.y,24,cream);circle(b.x,b.y,17,green);ctx.save();ctx.translate((a.x+b.x)/2,(a.y+b.y)/2);ctx.rotate(angle);line([point(-23,0),point(24,0)],'#fff5ce',4);poly([[24,-10],[39,0],[24,10]],'#fff5ce','#8e5d3c',false);ctx.restore();break;}
 case 'triage':{heading(s.boss?'POISON FIRST / 독 먼저':'LOWEST HP / 낮은 체력');s.patients.forEach((pat,i)=>{let b=patientBox(i);paper(b.x,b.y,b.w,b.h,'#eed8be');if(!sprite(ctx,['knight','barbarian','archer','wizard'][i],b.x+54,b.y+61,77,91,0,true)){circle(b.x+54,b.y+36,23,pat.poison?'#9fb281':'#dcad8b');heart(b.x+54,b.y+76,13,pat.poison?'#6e925e':red);}paper(b.x+12,b.y+109,84,14,'#9f7460');paper(b.x+12,b.y+109,84*pat.hp/100,14,green,null);text(pat.hp+' HP',b.x+54,b.y+134,18,ink);if(pat.poison)text('POISON',b.x+54,b.y+9,12,'#376541');});break;}
 case 'emblem':{heading('CLEANSE THE CURSE / 저주 정화');if(!sprite(ctx,'seal',240,151,232,210)){circle(240,151,90,gold);text('✚',240,151,80,cream);}s.spots.forEach(q=>{if(q.cleared){text('✦',q.x,q.y,26,green);return;}if(!sprite(ctx,'curse',q.x,q.y,70,67))circle(q.x,q.y,27,'#50304c');if(q.charge){ctx.beginPath();ctx.arc(q.x,q.y,33,-Math.PI/2,-Math.PI/2+q.charge/s.cleanAt*Math.PI*2);ctx.strokeStyle=green;ctx.lineWidth=5;ctx.stroke();}text('✦',q.x,q.y,22,'#d6a0e3');});if(s.pointer!==null&&s.drag){ctx.beginPath();ctx.arc(s.drag.x,s.drag.y,16,0,Math.PI*2);ctx.strokeStyle='#fff5bb';ctx.lineWidth=3;ctx.stroke();}break;}
 case 'barrier':{heading('MATCH THE PATTERN / 문양 맞추기');darkPlate(24,43,200,221);darkPlate(256,43,200,221);text('PATTERN / 문양',124,55,13,gold,190);text('YOUR BARRIER / 보호막',356,55,13,gold,190);for(let ref of [true,false])range(s.grid.length).forEach(i=>{let q=barrierBox(s,i,ref),v=(ref?s.pattern:s.grid)[i];paper(q.x,q.y,q.w,q.h,v?'#ddae4d':'#3c3c58',v?'#fff0a8':'#6e7292');if(v)gem(q.x+q.w/2,q.y+q.h/2,q.w*.27,'#fff0b5');});break;}
 case 'mirror':{heading('CONNECT THE LIGHT / 빛 연결');darkPlate(108,45,264,210);s.cells.forEach((m,i)=>{let q=circuitBox(s,i),p=circuitPoint(s,i);paper(q.x,q.y,q.w,q.h,m?'#385c66':'#293440',m?'#99c7c5':'#454e58');if(m){let ports=rotatedPorts(m);let path=[point(p.x+dirs[ports[0]][0]*24,p.y+dirs[ports[0]][1]*24),p,point(p.x+dirs[ports[1]][0]*24,p.y+dirs[ports[1]][1]*24)];line(path,'#132c39',13);line(path,'#8ab5bc',7);circle(p.x,p.y,7,'#c7e0d5');}});let beam=ray(s);line(beam.pts,'#ffd468',10);line(beam.pts,'#fffbe0',3);let a=circuitPoint(s,s.entry),z=circuitPoint(s,s.exit);if(!sprite(ctx,'crystal',42,a.y,63,72))gem(42,a.y,26,green);if(!sprite(ctx,'amber',438,z.y,60,68))gem(438,z.y,25,gold);break;}
 case 'balance':{heading('BALANCE THE SCALES / 저울 균형');let diff=s.needWeight-s.magic,level=Math.abs(diff)<=balanceTol(s),tilt=clamp(diff/65,-1,1)*s.heavy*31;let cy=82,l=point(104,cy-tilt),r=point(376,cy+tilt);if(!sprite(ctx,'pedestal',240,136,108,131))paper(223,71,34,127,'#c3a166');line([l,point(240,cy),r],'#6c4828',15);line([l,point(240,cy),r],gold,8);circle(240,cy,10,'#d7b660');[l,r].forEach((p,i)=>{let heavy=(i===0?-1:1)===s.heavy;let yy=p.y+79;if(!sprite(ctx,'pan',p.x,p.y+45,94,91)){line([p,point(p.x-36,yy),point(p.x+36,yy),p],'#c7a46a',3);poly([[p.x-45,yy],[p.x+45,yy],[p.x+31,yy+15],[p.x-31,yy+15]],gold);}let w=heavy?s.needWeight:s.magic;if(w>0){let size=22+w*.45;if(!sprite(ctx,heavy?'amber':'crystal',p.x,yy-size*.36,size,size))gem(p.x,yy-size*.36,size*.35,heavy?gold:green);}});paper(151,197,178,20,'#2b2423dc','#b69562');text(level?'LEVEL! / 수평!':'HOLD UNTIL LEVEL',240,207,13,level?green:cream,168);button(143,219,194,47,s.balanceHeld?'RELEASE / 놓기':'HOLD MAGIC / 누르기','',level?green:accent);break;}
 case 'grow':{heading('GROW YOUR SEED / 씨앗 키우기');paper(56,56,130,105,'#d5e9c2');text('WATER / 물',121,74,14,ink);text(s.water+' / '+s.needWater,121,113,35,ink);paper(294,56,130,105,'#edcd86');text('SUN / 햇빛',359,74,14,ink);text(s.sun+' / '+s.needSun,359,113,35,ink);let h=45+12*(s.water+s.sun);if(!sprite(ctx,'seedling',240,203-h/2,Math.min(102,h),h)){line([point(240,182),point(240,195-h)],'#83b96c',8);leaf(224,195-h,20);leaf(253,202-h,18);poly([[208,177],[272,177],[261,204],[219,204]],'#ae794f');}button(60,204,164,52,'+ WATER / 물','', '#a3cee2');button(256,204,164,52,'+ SUN / 햇빛','',gold);break;}
 case 'roots':{heading('UNTANGLE / 뿌리 풀기');for(let i=0;i<s.rootN;i++){let x=rootX(i,s.rootN),j=s.rootOrder.indexOf(i),end=point(rootY(s,j),212),q=s.rootDrag===j&&s.drag?s.drag:end;ctx.beginPath();ctx.moveTo(x,78);ctx.bezierCurveTo(x,130,q.x,160,q.x,q.y);ctx.strokeStyle=palette[i];ctx.lineWidth=8;ctx.stroke();leaf(x,58,23,palette[i]);text(glyph[i],x,58,16,ink);gemCard(q.x,q.y,24,i,palette[i]);}break;}
 case 'guide':{heading(s.boss?'ESCAPE! / 탈출!':'CHOOSE THE BURROW / 굴 선택');let n=s.boss?4:3,progress=clamp(local/s.routeTime,0,1),y=(s.boss?119:99)+progress*(s.boss?65:85);range(n).forEach(i=>{let x=laneX(i,n);line([point(240,105),point(x,193)],i===s.gateChoice?gold:'#ad92735e',i===s.gateChoice?7:3,[5,5]);circle(x,225,34,i===s.gateChoice?gold:'#ad9776');circle(x,225,27,'#302d30');text(s.boss&&i===3?'×':glyph[i],x,225,28,s.boss&&i===3?red:palette[i]);});circle(s.ballX,y,25,s.boss&&s.animal===3?red:palette[s.animal]);text(s.boss&&s.animal===3?'×':glyph[s.animal],s.ballX,y,23,ink);if(s.boss)sprite(ctx,'druid',s.ballX,y-47,61,66,0,true);else sprite(ctx,'owl',s.ballX,y-29,42,42);break;}
 case 'beat':{heading(s.long?'HOLD THE LONG NOTE / 길게 누르기':'PLAY ON THE LINE / 선에서 터치');for(let i=0;i<3;i++){darkPlate(27+i*150,49,126,205);button(36+i*150,207,108,48,['Ⅰ','Ⅱ','Ⅲ'][i],'',palette[i]);}line([point(25,188),point(455,188)],gold,5);let x=90+s.noteLane*150,y=56+local/s.noteTravel*132;if(s.long){line([point(x,y-44),point(x,y)],accent,14);if(s.holdStart!==null)line([point(x,188),point(x,238)],green,10);}circle(x,clamp(y,30,259),22,accent);if(!sprite(ctx,'note',x,clamp(y,43,259),32,32))text('♪',x,clamp(y,43,259),25,ink);break;}
 case 'echo':{const show=now<s.preview,index=Math.floor(now/(s.boss?390:440));heading(show?'WATCH / 기억해요':s.boss?'PLAY BACKWARDS / 거꾸로':'YOUR TURN / 내 차례');range(s.goal).forEach(i=>{circle(45+i*390/Math.max(1,s.goal-1),90,16,i<s.hits?green:'#4b394f');if(i<s.hits)text('✓',45+i*390/Math.max(1,s.goal-1),90,16,ink);});range(4).forEach(i=>{let x=laneX(i,4),on=show&&s.pattern[index]===i;circle(x,200,on?43:36,on?gold:palette[i]);sprite(ctx,'tambourine',x,200,on?83:67,on?83:67);circle(x,200,22,on?gold:palette[i]);text(['C','D','E','G'][i],x,200,22,ink);});break;}
 case 'pitch':{heading('FOLLOW THE MELODY / 선 따라가기');let pts=range(41).map(i=>point(60+i*9,140+Math.sin((now+(i-18)*32)/(s.boss?370:640))*69+Math.sin((now+(i-18)*32)/1200)*(s.boss?18:8)));line(pts,'#ffdc8577',34-s.d*3);line(pts,gold,4);line([point(222,42),point(222,254)],cream,2,[5,5]);circle(222,s.pitchY,25,Math.abs(s.pitchY-pitchTarget(s))<25-s.d*3?green:accent);if(!sprite(ctx,'note',222,s.pitchY,36,36))text('♪',222,s.pitchY,29,ink);break;}
 case 'pour':{heading('FILL TO THE MARK / 표시까지 채우기');darkPlate(40,48,199,210);if(sprite(ctx,'flask',139,151,160,197)){let yy=227-s.amount/100*148;if(s.amount>0){ctx.save();ctx.beginPath();ctx.moveTo(116,80);ctx.lineTo(162,80);ctx.lineTo(163,126);ctx.bezierCurveTo(167,142,199,147,198,182);ctx.bezierCurveTo(199,218,175,227,139,227);ctx.bezierCurveTo(103,227,79,218,80,182);ctx.bezierCurveTo(79,147,111,142,115,126);ctx.closePath();ctx.clip();ctx.fillStyle='#6cc9bcbf';ctx.fillRect(78,yy,122,227-yy);ctx.fillStyle='#c6f8e3b0';ctx.fillRect(78,yy,122,3);ctx.restore();}}else bottle(139,151,78,s.amount/100,'#79c6c5');let y=227-s.mark/100*148;line([point(62,y),point(215,y)],gold,4,[7,5]);text(Math.round(s.amount)+'%',350,91,36);text('MARK '+Math.round(s.mark)+'%',350,128,18,gold);button(275,174,174,79,s.fillHeld?'RELEASE / 놓기':'POUR / 따르기','',accent);break;}
 case 'recipe':{let [a,b]=recipeTotals(s);heading(s.boss?'TWO INGREDIENTS / 두 재료':'EXACT WEIGHT / 정확한 무게');paper(65,45,350,50,'#dfc9a2');text(s.boss?'RED '+a+'/'+s.wantRed+'  BLUE '+b+'/'+s.wantBlue:a+' / '+s.wantRed+' g',240,70,23,ink);range(6).forEach(i=>{let b=recipeBox(i),c=s.boss?(s.colors[i]?'#8fb8d8':'#dda087'):palette[i%5];paper(b.x,b.y,b.w,b.h,s.chosen.includes(i)?green:c);if(!sprite(ctx,s.boss&&s.colors[i]?'crystal':'amber',b.x+24,b.y+28,29,31))gem(b.x+24,b.y+28,13,c);text(s.weights[i]+'g',b.x+73,b.y+28,24,ink);if(s.chosen.includes(i))text('✓',b.x+111,b.y+14,13,ink);});break;}
 case 'sieve':{heading('SORT THE REAGENTS / 재료 분류');let n=s.boss?3:2;const sym=['◆','✦','×'],colors=[gold,'#a8d9ea',red],names=['amber','crystal','curse'],jars=['jar-green','jar-blue','jar-red'];for(let i=0;i<n;i++){let x=reagentX(s,i);darkPlate(x-57,160,114,104);if(!sprite(ctx,jars[i],x,205,83,82))bottle(x,202,32,.7,colors[i]);circle(x,252,16,colors[i]);text(sym[i],x,252,20,ink);}let q=s.sieveDrag&&s.drag?s.drag:point(240,101),i=s.mineralType;if(!sprite(ctx,names[i],q.x,q.y,77,75))gem(q.x,q.y,32,colors[i]);circle(q.x+38,q.y+30,16,colors[i]);text(sym[i],q.x+38,q.y+30,20,ink);break;}
 }
 if(s.mode!=='pump'&&s.toast&&s.elapsed-s.toastAt<360){circle(447,32,20,s.toast==='✓'?green:red);text(s.toast,447,32,24,ink);}
 if(s.ready>0){ctx.fillStyle='#1d1823ad';ctx.fillRect(0,0,W,H);paper(96,91,288,98,cream);text('GET READY / 준비',240,119,22,ink);text(Math.ceil(s.ready/1000),240,162,38,p[0]);}
 if(s.done){paper(87,10,306,27,s.hits===s.goal?'#3c7148':'#864136','#ffe1a1');text((s.hits===s.goal?'COMPLETE! / 완료!':'TIME UP / 시간 끝')+'  ·  '+s.hits+'/'+s.goal,240,23.5,15,cream,290);}
}
return {V,Vboss,create,act,input,tick,score,result,draw,helpers:{gapY,gapHalf,angle,gapOpen,bowY,pressureBand,pitchTarget,triageIndex,ray,flip,fallPosition,recipeTotals,brickBox,barrierBox,recipeBox,ringBox,wireX,socketPos,piecePos,rootX,laneX,circuitBox,portsCorrect,balanceTol,reagentX}};
});
