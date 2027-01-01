/* Shared, offline game rules. Each touchscreen side has separate state. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SkeletonCore=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const shuffle=(arr,rng=Math.random)=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const bones=[
 ['skull','Human skull','사람 머리뼈'],['ribs','Ribs','갈비뼈'],['spine','Spine','척추'],['pelvis','Hip bone','골반뼈'],
 // Avoid visually indistinguishable arm/leg silhouettes on the classroom board.
 ['dinosaur-skull','Dinosaur skull','공룡 머리뼈','fossils'],['plate','Dinosaur plate','공룡 등판','fossils'],['humerus','Upper arm bone','위팔뼈'],
 ['forearm','Lower arm bones','아래팔뼈'],['hand','Hand bones','손뼈'],['foot','Foot bones','발뼈'],
 ['shoulder','Shoulder bone','어깨뼈'],['jaw','Jaw bone','턱뼈'],['claw','Claw','발톱','fossils'],['horn','Horn','뿔','fossils'],['tail','Tail bones','꼬리뼈','fossils']
].map(([id,en,ko,dir='bones'])=>({id,en,ko,dir}));
const byId=Object.fromEntries(bones.map(b=>[b.id,b]));
const fossilIds=['skull','ribs','thigh','claw','footprint','plate','vertebra','tail','horn','hand'];
const modes={easy:10,medium:20,hard:30,insane:40};
function digBoard(mode,rng=Math.random){
 const n=modes[mode];if(!n)throw Error('Invalid dig mode');
 const cols=n===10?5:n===20?5:n===30?6:8, rows=n/cols;
 const numbers=shuffle(Array.from({length:n},(_,i)=>i+1),rng);
 const ids=Array.from({length:n},(_,i)=>fossilIds[i%10]);
 return {cols,rows,items:shuffle(ids,rng).map((id,i)=>({id,key:i,number:numbers[i],x:(i%cols+.5+(rng()-.5)*.14)*100/cols,y:(Math.floor(i/cols)+.5+(rng()-.5)*.13)*100/rows,rotation:Math.round(rng()*30-15),tagLeft:rng()<.5}))};
}
function findBoard(count=1,rng=Math.random,avoid=[]){
 if(![1,2,3].includes(count))throw Error('Invalid target count');
 const order=shuffle(bones,rng);
 const pieces=order.map((b,i)=>({id:b.id,x:(i%5+.5+(rng()-.5)*.09)*20,y:(Math.floor(i/5)+.5+(rng()-.5)*.09)*100/3,rotation:Math.round(rng()*60-30)}));
 const eligible=shuffle(order.filter(b=>!avoid.includes(b.id)),rng);
 const target=(eligible.length>=count?eligible:shuffle(order,rng)).slice(0,count).map(b=>b.id);
 return {pieces,target,winner:null,teams:[0,1].map(()=>({found:new Set(),wrong:[],lockUntil:0}))};
}
function findHit(board,side,id,now){
 const team=board.teams[side];if(!team||board.winner!==null||!byId[id]||team.found.has(id))return 'ignored';
 if(now<team.lockUntil)return 'locked';
 if(board.target.includes(id)){team.found.add(id);if(team.found.size===board.target.length){board.winner=side;return 'win'}return 'found'}
 team.wrong=team.wrong.filter(t=>now-t<=2200);team.wrong.push(now);
 if(team.wrong.length>=3){team.wrong=[];team.lockUntil=now+3000;return 'timeout'}
 return 'wrong';
}
const treatments=[
 {id:'wrap',tool:'bandage',name:'Wrap the arm',ko:'팔에 붕대를 감아요',help:'Slide across the arm, back and forth.',khelp:'팔 위를 좌우로 움직이세요.',kind:'path',points:[[.16,.55],[.29,.55],[.12,.59],[.25,.59],[.10,.63],[.20,.63]]},
 {id:'foot',tool:'foot',name:'Find the missing foot',ko:'잃어버린 발뼈를 찾아요',help:'Drag the foot bone into the empty shape.',khelp:'발뼈를 빈 모양으로 끌어요.',kind:'drop',target:[.64,.95]},
 {id:'hiccup',tool:'water',name:'Stop the hiccups',ko:'딸꾹질을 멈춰요',help:'Drag the cup to the mouth. Hold it there!',khelp:'컵을 입으로 끌고 잠시 누르세요.',kind:'hold',target:[.50,.36],duration:1600},
 {id:'cool',tool:'ice',name:'Cool the skull',ko:'머리를 시원하게 해요',help:'Move the ice pack to the head. Hold it there!',khelp:'얼음주머니를 머리로 끌고 잠시 누르세요.',kind:'hold',target:[.50,.09],duration:2000},
 {id:'clean',tool:'sponge',name:'Wash the dirty bones',ko:'더러운 뼈를 닦아요',help:'Rub away all three spots.',khelp:'얼룩 세 개를 문질러 없애세요.',kind:'rub',spots:[[.38,.18],[.60,.55],[.39,.79]],need:.32},
 {id:'brush',tool:'toothbrush',name:'Brush the teeth',ko:'이를 닦아요',help:'Brush left and right until the teeth shine.',khelp:'이를 좌우로 문질러 깨끗하게 해요.',kind:'rub',spots:[[.50,.36]],need:.78,horizontal:true},
 {id:'potion',tool:'potion',name:'Fill the magic cup',ko:'마법 컵을 채워요',help:'Hold to fill. Let go in the green band.',khelp:'눌러서 채우고 초록색 칸에서 손을 떼세요.',kind:'meter'},
 {id:'tape',tool:'tape',name:'Repair the rib',ko:'갈비뼈를 고쳐요',help:'Follow the dotted crack from top to bottom.',khelp:'위에서 아래로 점선을 따라가세요.',kind:'path',points:[[.52,.46],[.45,.49],[.55,.52],[.47,.56],[.52,.60]]},
 {id:'boost',tool:'syringe',name:'Give a magic energy boost',ko:'마법 에너지를 채워요',help:'Slide the toy pump down until the star is full.',khelp:'장난감 펌프를 아래로 밀어 별을 채워요.',kind:'slider'},
 {id:'stickers',tool:'tweezers',name:'Remove the prickly stickers',ko:'가시 스티커를 떼어요',help:'Drag the three stickers into the tray.',khelp:'스티커 세 개를 쟁반으로 끌어요.',kind:'sort',spots:[[.32,.17],[.67,.52],[.39,.76]],target:[.89,.78]},
 {id:'dust',tool:'feather',name:'Dust off the skeleton',ko:'뼈에 묻은 먼지를 털어요',help:'Sweep through the dusty clouds.',khelp:'먼지 구름을 쓸어 없애세요.',kind:'sweep',spots:[[.30,.16],[.71,.35],[.30,.66],[.65,.82]]},
 {id:'heart',tool:'stethoscope',name:'Find the magic heartbeat',ko:'마법 심장 소리를 찾아요',help:'Tap the glowing stars as they appear.',khelp:'빛나는 별이 나타나면 터치하세요.',kind:'rhythm',spots:[[.50,.51],[.37,.54],[.61,.57],[.50,.51],[.50,.58]]}
];
const treatmentById=Object.fromEntries(treatments.map(t=>[t.id,t]));
function makeSurgery({goal=3,bank,rng=Math.random}){
 if(![1,2,3,5,0].includes(goal)||bank.length<2)throw Error('Invalid surgery setup');
 let questions=[],last=null;const usedTreatments=[];
 function nextQ(){if(!questions.length){questions=shuffle(bank,rng);if(questions[0].id===last)[questions[0],questions[1]]=[questions[1],questions[0]]}
 const q=questions.shift();last=q.id;const answers=shuffle([q.answer,...q.options],rng);return {...q,answers,correct:answers.indexOf(q.answer)}}
 function plan(n){while(usedTreatments.length<=n){
 const previous=usedTreatments.at(-1)||[];const fresh=shuffle(treatments.map(t=>t.id).filter(id=>!previous.includes(id)),rng);
 usedTreatments.push(fresh.slice(0,5));}return usedTreatments[n]}
 const stations=[0,1].map(side=>({side,score:0,healed:0,turn:1,phase:'quiz',question:nextQ(),serial:1,plan:plan(0),wrong:0}));
 const game={goal,stations,finished:false,winner:null};
 function active(s){return treatmentById[s.plan[s.healed]]}
 function next(s){s.turn++;s.serial++;s.question=nextQ();s.phase='quiz'}
 function answer(side,index){const s=stations[side];if(game.finished||!s||s.phase!=='quiz'||index<0||index>=s.question.answers.length)return 'ignored';
 if(index!==s.question.correct){s.wrong++;s.phase='wrong';return 'wrong'}s.phase='tool';return 'correct'}
 function select(side,tool){const s=stations[side];if(game.finished||!s||s.phase!=='tool')return 'ignored';if(tool!==active(s).tool)return 'wrong';s.phase='treat';return 'correct'}
 function heal(side){const s=stations[side];if(game.finished||s?.phase!=='treat')return 'ignored';s.healed++;if(s.healed===5){s.score++;s.phase='patient';if(goal&&s.score>=goal){game.finished=true;game.winner=side;return 'win'}return 'patient'}s.phase='healed';return 'healed'}
 function pass(side){const s=stations[side];if(game.finished||!s||!['wrong','healed','patient'].includes(s.phase))return false;
 if(s.phase==='patient'){s.healed=0;s.plan=plan(s.score)}next(s);return true}
 function finish(){if(game.finished)return;game.finished=true;game.winner=stations[0].score===stations[1].score?null:stations[0].score>stations[1].score?0:1}
 return Object.assign(game,{active,answer,select,heal,pass,finish,plan});
}
return {shuffle,bones,byId,fossilIds,modes,digBoard,findBoard,findHit,treatments,treatmentById,makeSurgery};
});
