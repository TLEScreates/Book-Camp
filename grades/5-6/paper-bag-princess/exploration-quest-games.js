/* Paper theatre: authored scene-specific challenges; deterministic rules with no DOM dependencies. */
(function(root,factory){const api=factory(root);if(typeof module==='object'&&module.exports)module.exports=api;else root.PaperQuestGames=api;})(globalThis,root=>{
'use strict';
const W=1440,H=760,A='../../../assets/dragon-dungeon/',S=A+'explore/stage-games/',P=A+'explore/activities/';
const C={red:'#b94e47',blue:'#397da8',green:'#669251',yellow:'#d2aa42',purple:'#8a649e',orange:'#c78142'},colors=Object.keys(C).slice(0,5);
const rand=(a,r)=>a[Math.floor(r()*a.length)],shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;},take=(a,n,r)=>shuffle(a,r).slice(0,n),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const tokens=['berry','bird','crown','deer','fern','fish','frog','gear','grass','hammer','ice','key','leaf','moon','mushroom','owl','rabbit','rope','rose','stone','sun','sword','tree','wood'];
const animal=['rabbit','bird','deer','fish','frog','owl'],tools=['hammer','gear','key','rope','wood','stone'],plants=['rose','grass','mushroom','leaf','fern','berry'];
const wordBank=[['big','small','long','blue'],['hot','cold','wet','red'],['left','right','up','down'],['open','closed','fast','slow'],['day','night','sun','moon'],['old','new','high','low'],['happy','sad','tall','short']];
const pretty=x=>String(x).replace(/^[a-z]/,c=>c.toUpperCase()),t=(id,art=id,label=pretty(id))=>({id,art,label}),words=a=>a.map(x=>t(x,'',x)),things=a=>a.map(x=>t(x,x,pretty(x))),colored=a=>a.map(x=>t(x,'color:'+x,pretty(x)));
const spec={
 typewriter:{mechanic:'type',prop:'typewriter',help:['Tap the typewriter keys to build each sentence.','타자기 자판을 눌러 문장을 만들어요.']},
 password:{mechanic:'dial',prop:'lock',help:['Turn the three letter wheels, then unlock. One student at a time.','글자 바퀴를 돌려 잠금을 풀어요. 한 명씩 해요.']},
 bridge:{mechanic:'bridge',prop:'castle-deck-plank',help:['Drag the word that completes the sentence into the missing bridge plank.','문장을 완성하는 단어 널빤지를 빈 곳에 끌어 놓아요.']},
 arrows:{mechanic:'dodge',prop:'castle-arrow-slit',help:['Unscramble the word. Slide your puppet beside the matching word before the arrows fire!','뒤섞인 단어를 맞히고 화살이 발사되기 전에 인형을 옮겨요!']},
 trees:{mechanic:'tree',prop:'forest-0',help:['Listen to the trees’ clues and give each spirit its leaf.','나무의 단서를 읽고 잎을 찾아 줘요.']},
 mushrooms:{mechanic:'music',prop:'forest-1',help:['Watch and listen, then play the mushroom melody back.','버섯의 멜로디를 듣고 같은 순서로 눌러요.']},
 creatures:{mechanic:'guide',prop:'forest-2',help:['Reader opens the animal’s address; guide takes it to its home.','독자가 주소를 열고 안내자가 동물을 집으로 데려가요.']},
 post:{mechanic:'mail',prop:'mailbox',help:['Read the address on each letter. Drop it into the matching mailbox.','편지를 읽고 알맞은 우체통에 넣어요.']},
 potion:{mechanic:'pour',prop:'forest-4',help:['Reader opens the recipe. Brewer pours the correct bottles in order.','독자는 제조법을 열고 제조자는 순서대로 물약을 부어요.']},
 river:{mechanic:'balance',prop:'rope',help:['Hold toward the safe side until the puppet balances.','안전한 방향을 길게 눌러 균형을 잡아요.']},
 pollen:{mechanic:'fan',prop:'hazards-4',help:['One student holds the fan. The other collects the described safe plant.','한 명은 부채를 잡고 다른 한 명은 안전한 식물을 모아요.']},
 constellation:{mechanic:'trace',prop:'cavern-0',help:['Draw the constellation by connecting the crystals in English order.','영어 순서에 맞게 수정을 이어 별자리를 만들어요.']},
 inscription:{mechanic:'rubbing',prop:'cavern-1',help:['One student rubs the stone to reveal it. The other matches the word.','한 명이 돌을 문질러 그림을 찾고 다른 한 명이 단어를 골라요.']},
 echo:{mechanic:'echo',prop:'cavern-2',help:['Listen to the words echo, then tap the pictured crystals in order.','메아리 단어를 듣고 그림 수정을 순서대로 눌러요.']},
 workshop:{mechanic:'assemble',prop:'cavern-3',help:['Supplier gives the correct part. Builder fits it into the machine.','공급자는 부품을 주고 조립자는 기계에 끼워요.']},
 guardians:{mechanic:'guardians',prop:'cavern-4',help:['Hold the shield, align the rune, then aim the third guardian together.','방패를 잡고 룬을 맞춘 뒤 세 번째 수호자의 방향을 맞춰요.']},
 oracle:{mechanic:'oracle',prop:'cavern-5',help:['Read the oracle’s story, offer the right crystal privately.','신탁 이야기를 읽고 알맞은 수정을 한 명씩 바쳐요.']},
 cavein:{mechanic:'hammer',prop:'cavern-6',help:['Read the clue and strike the matching rock twice to clear the tunnel.','단서를 읽고 맞는 돌을 두 번 쳐 터널을 열어요.']},
 lake:{mechanic:'boat',prop:'boat',help:['Drag the boat along the English directions across the lake.','영어 방향대로 배를 끌어 호수를 건너요.']},
 overload:{mechanic:'overload',prop:'hazards-0',help:['Match the crystal and valve, then fit the correct shape to cool it.','수정과 밸브를 맞추고 알맞은 모양을 끼워 식혀요.']},
 stones:{mechanic:'spell',prop:'hazards-1',help:['Repair the missing letter, then cross the repaired stepping stone.','빠진 글자를 채워 디딤돌을 고치고 건너요.']},
 gas:{mechanic:'plug',prop:'hazards-2',help:['One student clears the gas with the pump. The other plugs the named leak.','한 명은 펌프로 가스를 빼고 다른 한 명은 알맞은 구멍을 막아요.']},
 curse:{mechanic:'seal',prop:'hazards-3',help:['One student holds the seal while the other connects matching runes.','한 명은 봉인을 잡고 다른 한 명은 알맞은 룬을 이어요.']},
 burning:{mechanic:'gate',prop:'castle-6',help:['Extinguish the gate by placing memories into the true or false flames.','실제 기억과 아닌 기억을 불꽃에 놓아 문을 열어요.']},
 windy:{mechanic:'wind',prop:'hazards-5',help:['Put the monsters you met on the bridge in encounter order.','만난 몬스터를 순서대로 다리 위에 놓아요.']},
 lava:{mechanic:'lava',prop:'hazards-6',help:['Discuss your party’s achievements and step onto the correct hero’s rock.','파티의 활약을 떠올리고 알맞은 영웅의 돌을 밟아요.']},
 memories:{mechanic:'story',prop:'hazards-7',help:['Arrange the scenes of your actual adventure in the storybook.','실제 모험 장면을 이야기책에 순서대로 놓아요.']}
};
const has=id=>!!spec[id],Q=(en,items,answer,extra={})=>({en,items,answer:Array.isArray(answer)?answer:[answer],...extra});
const dirs=['left','right','up','down'],arrows={left:'←',right:'→',up:'↑',down:'↓'},delta={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
const easyOf=trial=>trial.lanes.some(l=>l.easy);
function originalItems(q){return q.items.map(i=>({...i,art:i.art||''}));}
function trialRounds(trial,r){
 const id=trial.id,easy=easyOf(trial),n=easy?3:4,seq=()=>take(colors,easy?3:4,r),opps=()=>take(wordBank,n,r).map(([a,b,c,d])=>Q('Find the opposite of '+a+'.',words(shuffle([b,c,d],r)),b));
 if(id==='typewriter'){
  const sentences=[['I','have','a','key.'],['The','door','is','closed.'],['We','can','see','a','ghost.'],['The','key','is','small.'],['I','like','the','moon.'],['A','bird','can','fly.'],['The','frog','is','green.']];
  return take(sentences,n,r).map(a=>{const mapped=a.map((x,i)=>t('w'+i,'',x));return Q('Build the sentence.',shuffle(mapped,r),mapped.map(x=>x.id),{sentence:a.join(' '),art:a.includes('key.')?'key':a.includes('moon.')?'moon':a.includes('fly.')?'bird':a.includes('green.')?'frog':a.includes('ghost.')?'monster:ghost':a.includes('closed.')?'castle-door':'',hint:'Build the sentence. Start with a capital letter.'});});
 }
 if(id==='password'){return trial.lanes.map(l=>{const q=l.steps[0],a=q.answers.map(x=>q.items.find(i=>i.id===x[0])?.label||x[0]);const wheels=a.map(letter=>shuffle([letter,...take('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(x=>x!==letter),easy?3:5,r)],r));return Q(q.en,[],a,{wheels,owner:l.hero.owner,hero:l.hero});});}
 if(id==='bridge'){
  const bank=[
   ['I open a door with a ___.','key','shoe','moon','fish'],['A bird can ___.','fly','read','cook','write'],['A fish lives in ___.','water','fire','sand','snow'],['The opposite of hot is ___.','cold','tall','old','long'],['At night we can see the ___.','moon','chair','apple','shoe'],['We wear shoes on our ___.','feet','hands','ears','eyes'],['The opposite of up is ___.','down','left','open','big'],['I read a ___.','book','rock','tree','ball'],['A spider has eight ___.','legs','wings','tails','noses'],['A king wears a ___.','crown','rope','book','bell'],['We use a hammer to hit a ___.','nail','cloud','flower','star'],['A door is locked. Find a ___.','key','cake','ball','leaf'],['We use an umbrella when it ___.','rains','sings','sleeps','reads'],['The opposite of slow is ___.','fast','wet','soft','sad'],['A rabbit has long ___.','ears','wings','fins','necks'],['Snow is very ___.','cold','hot','loud','fast']
  ];
  return take(bank,5,r).map(([en,answer,...rest])=>Q(en,words(shuffle([answer,...rest.slice(0,easy?2:3)],r)),answer));
 }
 if(id==='arrows'){
  const simple=['cat','dog','sun','hat','key','cup','bed','pen','box','bag','red','run','map','book','door','fish','moon','tree','star','frog','bird','blue','gold','ship','king','bell','wood','rock'];
  const medium=['book','door','fish','moon','tree','star','frog','bird','blue','gold','ship','king','bell','wood','rock','sword','crown','torch','water','bread','green','stone','ghost','horse','night','light','cloud','plant','queen','mouse'];
  const hard=['sword','crown','torch','water','bread','green','stone','ghost','horse','night','light','cloud','plant','queen','mouse','castle','dragon','bridge','forest','flower','silver','rabbit','winter','shield','potion','little','yellow','purple','puzzle','animal'];
  const pool=easy?simple:trial.duration===36?hard:medium;
  return take(pool,5,r).map(answer=>{
   const opts=shuffle([answer,...take(pool.filter(x=>x!==answer&&x.length===answer.length),4,r)],r);
   if(opts.length<5)opts.push(...take(pool.filter(x=>!opts.includes(x)),5-opts.length,r));
   // The resting position is never a free point.
   if(opts[2]===answer)[opts[1],opts[2]]=[opts[2],opts[1]];
   let scrambled=answer;for(let i=0;i<16&&scrambled===answer;i++)scrambled=shuffle(answer.split(''),r).join('');
   if(scrambled===answer)scrambled=answer.slice(1)+answer[0];
   return Q('Unscramble: '+scrambled.toUpperCase(),words(opts),answer,{scrambled});
  });
 }
 if(id==='trees'){const extra=[['The tree with red leaves.','red'],['The tree with blue leaves.','blue'],['The tree with yellow leaves.','yellow'],['The tree with green leaves.','green'],['The tree with purple leaves.','purple']];return take(extra,n,r).map(([en,a])=>Q('Give a leaf to '+en.toLowerCase(),colored(colors),a));}
 if(id==='mushrooms'){return Array.from({length:3},(_,i)=>{const a=Array.from({length:3+i},()=>rand(colors,r));return Q('Watch the '+(i+1)+' mushroom melody.',colored(colors),a,{preview:a});});}
 if(id==='creatures'){const m=[['fish','pond','I live in water.'],['rabbit','burrow','I live in a hole under the ground.'],['bird','nest','I build a nest in a tree.'],['owl','nest','I sleep in a tree.'],['deer','forest','I live among trees.'],['frog','pond','I live near a pond.']];return take(m,n,r).map(([a,b,en])=>Q(en,things(['pond','burrow','nest','forest']),b,{source:t(a),read:true}));}
 if(id==='post'){return take(colors,n,r).map((c,i)=>Q('Deliver to the '+c.toUpperCase()+' house.',colored(colors),c,{source:t('letter','envelope','Letter '+(i+1))}));}
 if(id==='potion')return Array.from({length:2},()=>{const a=seq();return Q('Add '+a.join(', ')+'.',colored(colors),a,{read:true});});
 if(id==='river')return Array.from({length:easy?4:5},(_,i)=>{const d=rand(['left','right'],r);return Q('Lean '+d.toUpperCase()+' to balance!',words(['left','right']),d);});
 if(id==='pollen'){const types=take(plants,n,r);return types.map((a,i)=>Q('Collect the '+(i%2?'yellow':'green')+' '+a+'.',shuffle([t('safe',a,pretty(a)),t('bad',a,pretty(a)),t('other',plants.find(p=>p!==a),pretty(plants.find(p=>p!==a)))],r),'safe',{hue:i%2?'yellow':'green'}));}
 if(id==='constellation')return Array.from({length:3},()=>{const a=seq();return Q('Connect '+a.join(' → ')+'.',colored(colors),a);});
 if(id==='inscription')return take([...animal,...tools],n,r).map(a=>Q('Reveal the carving. Match the English word.',words(shuffle([a,...take([...animal,...tools].filter(x=>x!==a),3,r)],r)),a,{source:t(a)}));
 if(id==='echo')return Array.from({length:3},(_,i)=>{const a=take(animal,3+i,r);return Q('Listen. Which animals do you hear?',things(animal),a,{preview:a});});
 if(id==='workshop')return take(tools,n,r).map(a=>Q('Fit the '+a+' into the machine.',things(shuffle([a,...take(tools.filter(x=>x!==a),3,r)],r)),a));
 if(id==='guardians')return Array.from({length:n},()=>{let a=rand(colors,r),d=rand(dirs,r);return Q('Shield up · '+a.toUpperCase()+' rune · Aim '+d.toUpperCase(),colored(colors),d,{a,dir:d});});
 if(id==='oracle')return trial.lanes.map(l=>{const q=l.steps[0];return Q(q.en.replace(/Place the matching crystal\\.?/,'').trim(),originalItems(q),q.answers[0],{owner:l.hero.owner,hero:l.hero,secret:true});});
 if(id==='cavein')return opps().map(q=>({...q,en:q.en.replace('Find','Break the rock with')})); 
 if(id==='lake'){let x=1,y=1;return Array.from({length:easy?4:5},()=>{const valid=dirs.filter(d=>x+delta[d][0]>=0&&x+delta[d][0]<3&&y+delta[d][1]>=0&&y+delta[d][1]<3),d=rand(valid,r);x+=delta[d][0];y+=delta[d][1];return Q('Row '+d.toUpperCase()+'.',words(dirs),d,{x,y});});}
 if(id==='overload')return Array.from({length:n},()=>{let a=rand(colors,r),b=rand(['open','close'],r),shape=rand(['circle','star','square'],r);return Q(a.toUpperCase()+' crystal · '+b.toUpperCase()+' valve · '+shape.toUpperCase(),colored(colors),shape,{a,b,shape});});
 if(id==='stones'){const a=take(['bridge','water','stone','green','light','castle','dragon','forest','magic','river'],easy?4:5,r);return a.map(w=>{let j=1+Math.floor(r()*(w.length-2)),ch=w[j];return Q('Repair the spelling: '+w.slice(0,j)+'_'+w.slice(j+1),words(shuffle([ch,...take('abcdefghijklmnopqrstuvwxyz'.split('').filter(c=>c!==ch),3,r)],r)),ch,{word:w,blank:j});});}
 if(id==='gas')return take(colors,n,r).map((c,i)=>Q('Seal the '+c.toUpperCase()+' leak.',colored(colors),c,{source:t('plug','seal','Plug')}));
 if(id==='curse')return Array.from({length:n},()=>{const a=take(colors,easy?2:3,r);return Q('Hold the seal. Link '+a.join(' then ')+'.',colored(colors),a);});
 // The four volcano trials deliberately use the campaign's actual history.
 const qs=trial.lanes[0].steps;
 if(id==='burning')return qs.flatMap(q=>q.mode==='sort'?q.items.map(i=>Q(q.en,[t('true','flame','Yes'),t('false','ice','No')],q.mapping[i.id][0]==='Met'||q.mapping[i.id][0]==='Collected'?'true':'false',{source:i})): [Q(q.en,originalItems(q),q.answers.map(a=>a[0]),{sequence:true})]);
 if(id==='windy'||id==='memories')return qs.map(q=>Q(q.en,originalItems(q),q.answers.map(a=>a[0]),{equivalent:!!q.equivalent}));
 if(id==='lava')return qs.map(q=>Q(q.en,originalItems(q),q.answers[0],{any:true})); 
 return [];
}
function create(trial,rng=Math.random){
 if(!has(trial.id))throw Error('Unknown activity '+trial.id);const rounds=trialRounds(trial,rng),mechanic=spec[trial.id].mechanic,heroes=trial.lanes.map(x=>x.hero),secret=trial.secret;
 if(!rounds.length)throw Error('No stage rounds '+trial.id);
 const total=rounds.reduce((sum,q)=>sum+((['type','music','echo','trace','pour','seal','wind','story'].includes(mechanic)||q.sequence)?q.answer.length:1),0);
 const waveSeconds=easyOf(trial)?9.5:trial.duration===36?7:8.5;
 const duration=trial.id==='arrows'?rounds.length*(waveSeconds+2.55)+4:trial.id==='bridge'?(easyOf(trial)?72:trial.duration===36?58:65):trial.def.risk&&trial.def.floor!==4?(easyOf(trial)?64:trial.duration===36?49:57):null;
 return {trial,id:trial.id,mechanic,rounds,heroes,secret,round:0,part:0,correct:0,total,errors:0,elapsed:0,duration,perfectTime:duration?(trial.id==='arrows'?duration:duration*.92):secret?rounds.length*35:Math.max(55,total*12),done:false,feedback:null,phase:secret?'handoff':trial.id==='arrows'?'arrow-ready':'play',started:0,previewStarted:0,previewDone:false,selected:null,holds:{},holdAt:{},latch:0,ready:{},rubbing:0,hitCount:0,dials:[0,0,0],placed:[],scores:heroes.map(h=>({owner:h.owner,correct:0,total:secret?1:total,miss:0,elapsed:0})),pos:{x:1,y:1},steps:[],lastAction:0,waveSeconds,lane:2,waveAt:0,shotAt:0,impactAt:0,lockedLane:null,castleFx:null,settleAt:0,bridgeWord:null,bridgeGood:false,secretAt:0};
}
const current=s=>s.rounds[Math.min(s.round,s.rounds.length-1)],expected=s=>current(s).answer[s.part],tell=(s,en,ko,good=false)=>{if(!s.secret)s.feedback={en,ko,good,until:s.elapsed+1.15};},sc=s=>s.secret?s.scores[s.round]:null;
function fail(s,en='Try again.',ko='다시 해 봐요.'){s.errors++;if(sc(s))sc(s).miss++;tell(s,en,ko);return false;}
function hit(s,good=true){if(good){s.correct++;if(sc(s))sc(s).correct++;tell(s,'Well done!','잘했어요!',true);}else fail(s);s.lastAction=s.elapsed;}
function advance(s){
 if(sc(s))sc(s).elapsed=Math.max(.1,s.elapsed-s.started);
 s.round++;s.part=0;s.selected=null;s.ready={};s.holds={};s.holdAt={};s.latch=0;s.hitCount=0;s.rubbing=0;s.dials=[0,0,0];s.placed=[];s.previewDone=false;s.previewStarted=s.elapsed;s.started=s.elapsed;
 if(s.round>=s.rounds.length){s.done=true;s.phase='finished';}else s.phase=s.secret?'handoff':'play';
}
function succeed(s,id){hit(s);s.placed.push(id);s.part++;if(s.part>=current(s).answer.length)advance(s);return true;}
function succeedOne(s,id){hit(s);s.placed.push(id);advance(s);return true;}
const held=s=>!!s.holds.support&&s.elapsed-(s.holdAt.support??s.elapsed)>=.25||s.heroes.length===2&&s.latch>s.elapsed;
function match(s,id){const q=current(s);return q.any?q.answer.includes(id):q.equivalent?q.items.find(x=>x.id===id)?.label===q.items.find(x=>x.id===expected(s))?.label:expected(s)===id;}
function act(s,a){
 if(s.done)return false;const q=current(s),m=s.mechanic;s.lastAction=s.elapsed;
 if(m==='dodge'){
  if(a.type==='begin'&&s.phase==='arrow-ready'){s.phase='aim';s.waveAt=s.elapsed;return true;}
  if(a.type==='aim'&&s.phase==='aim'&&Number.isInteger(a.lane)&&a.lane>=0&&a.lane<5){s.lane=a.lane;return true;}
  return false;
 }
 if(m==='bridge'){
  if(s.phase!=='play'||!['choose','drop'].includes(a.type)||!q.items.some(x=>x.id===a.id))return false;
  const good=match(s,a.id);s.bridgeWord=a.id;s.bridgeGood=good;s.settleAt=s.elapsed;s.phase='bridge-settle';
  if(good){hit(s);s.steps.push(a.id);tell(s,'A safe plank!','안전한 널빤지!',true);}
  else fail(s,'The plank breaks!','널빤지가 부서져요!');
  return good;
 }
 if(s.phase==='secret-recorded'||s.phase==='type-settle')return false;
 if(a.type==='ready'&&s.phase==='handoff'){s.phase='play';s.started=s.elapsed;return true;}if(s.phase==='handoff')return false;
 if(a.type==='hold'){if(s.holds[a.id])return false;s.holds[a.id]=true;s.holdAt[a.id]=s.elapsed;return true;}
 if(a.type==='release'){delete s.holds[a.id];delete s.holdAt[a.id];return true;}
 if(a.type==='read'&&q.read){s.ready.read=true;return true;}
 if(a.type==='rub'&&m==='rubbing'){s.rubbing=Math.min(1,s.rubbing+a.amount);return true;}
 if(m==='dial'){if(a.type==='turn'&&q.wheels[a.i]){s.dials[a.i]=(s.dials[a.i]+a.dir+q.wheels[a.i].length)%q.wheels[a.i].length;return true;}if(a.type==='unlock'){const ok=q.wheels.every((w,i)=>w[s.dials[i]]===q.answer[i]);hit(s,ok);s.secretAt=s.elapsed;s.phase='secret-recorded';return ok;}return false;}
 if(m==='music'||m==='echo'){if(!s.previewDone)return false;if(a.type==='replay'&&s.part===0){s.previewDone=false;s.previewStarted=s.elapsed;return true;}}
 if(m==='balance')return false; // solved by holding while the puppet balances
 if(m==='assemble'){if(a.type==='supply'){if(a.id!==q.answer[0])return fail(s,'Read the part name.','부품 이름을 읽어요.');s.ready.part=a.id;return true;}if(a.type==='fit'){if(s.ready.part!==q.answer[0])return false;return succeedOne(s,s.ready.part);}return false;}
 if(m==='guardians'||m==='overload'){
  if(a.type==='setting'){const good=a.key==='a'?a.id===q.a:a.key==='b'?a.id===q.b:false;s.ready[a.key]=a.id;if(!good)return fail(s,'Check the clue.','단서를 확인해요.');return true;}
  if(a.type==='execute'){const ready=m==='guardians'?held(s)&&s.ready.a===q.a:s.ready.a===q.a&&s.ready.b===q.b;if(!ready){tell(s,'Wait for the other guardians.','다른 친구를 기다려요.');return false;}return match(s,a.id)?succeedOne(s,a.id):fail(s);}return false;
 }
 if(m==='rubbing'&&s.rubbing<.95){tell(s,'Reveal the carving first.','먼저 그림을 찾으세요.');return false;}
 if(q.read&&!s.ready.read)return false;
 if(['fan','plug','seal'].includes(m)&&!held(s)){tell(s,'Hold the other control first.','다른 장치를 먼저 잡아요.');return false;}
 if(m==='story'){
  if(a.type==='place'){if(!q.items.some(it=>it.id===a.id)||!Number.isInteger(a.slot)||a.slot<0||a.slot>=q.answer.length)return false;const old=s.placed.indexOf(a.id);if(old>=0)s.placed[old]=null;s.placed[a.slot]=a.id;return true;}
  if(a.type==='check'&&Array.from({length:q.answer.length},(_,i)=>s.placed[i]).every(Boolean)){const hits=q.answer.map((id,i)=>id===s.placed[i]);s.correct+=hits.filter(Boolean).length;s.errors+=hits.filter(v=>!v).length;advance(s);return hits.every(Boolean);}return false;
 }
 if(a.type!=='choose'&&a.type!=='trace'&&a.type!=='drop')return false;
 if(m==='oracle'){const good=q.answer.includes(a.id);hit(s,good);advance(s);return good;}
 if(m==='hammer'){if(!match(s,a.id)){s.hitCount=0;return fail(s);}s.hitCount++;if(s.hitCount<2){tell(s,'One more hit!','한 번 더!',true);return true;}return succeedOne(s,a.id);}
 if(m==='type'){
  if(s.placed.includes(a.id))return false;
  s.castleFx={id:a.id,good:match(s,a.id),at:s.elapsed};
  if(!s.castleFx.good)return fail(s,'Try another word.','다른 단어를 골라요.');
  hit(s);s.placed.push(a.id);s.part++;
  if(s.part>=q.answer.length){s.phase='type-settle';s.settleAt=s.elapsed;tell(s,'Sentence complete!','문장이 완성됐어요!',true);}
  return true;
 }
 if(m==='dodge'||m==='boat'){if(!match(s,a.id))return fail(s,'That direction is not safe.','그 방향은 안전하지 않아요.');if(m==='boat')s.pos={x:q.x,y:q.y};s.steps.push(a.id);return succeedOne(s,a.id);}
 if(m==='bridge'||m==='spell'){if(!match(s,a.id)){s.steps.push('fall');fail(s,'The stone cracks!','돌이 깨져요!');advance(s);return false;}s.steps.push(a.id);return succeedOne(s,a.id);}
 if(m==='lava'){if(!q.answer.includes(a.id))return fail(s);return succeedOne(s,a.id);}
 if(['type','music','echo','trace','pour','seal','wind','story'].includes(m)||q.sequence){
  if(s.placed.includes(a.id)&&!['music','echo'].includes(m))return false;
  if(!match(s,a.id))return fail(s);return succeed(s,a.id);
 }
 if(!match(s,a.id))return fail(s);
 return succeedOne(s,a.id);
}
function tick(s,dt){if(s.done||s.phase==='handoff'||s.phase==='arrow-ready')return;s.elapsed+=Math.max(0,dt);const q=current(s),m=s.mechanic;
 if(m==='bridge'&&s.phase==='bridge-settle'&&s.elapsed-s.settleAt>=1.55){
  if(s.bridgeGood)advance(s);else{s.phase='play';s.bridgeWord=null;}
 }
 if(m==='type'&&s.phase==='type-settle'&&s.elapsed-s.settleAt>=1.35){advance(s);s.castleFx=null;}
 if(m==='dial'&&s.phase==='secret-recorded'&&s.elapsed-s.secretAt>=.95)advance(s);
 if(m==='dodge'){
  // Select before the deadline; only a real volley decides the result.
  if(s.phase==='aim'&&s.elapsed-s.waveAt>=s.waveSeconds){s.phase='volley';s.shotAt=s.elapsed;s.lockedLane=s.lane;}
  else if(s.phase==='volley'&&s.elapsed-s.shotAt>=.65){
   const good=q.items[s.lockedLane]?.id===q.answer[0];
   hit(s,good);s.steps.push(good?'safe':'hit');s.impactAt=s.elapsed;s.phase='arrow-impact';
   tell(s,good?'You dodged the arrows!':'Hit! The safe word was '+q.answer[0]+'.',good?'화살을 피했어요!':'화살에 맞았어요!',good);
  }else if(s.phase==='arrow-impact'&&s.elapsed-s.impactAt>=1.75){
   advance(s);if(!s.done){s.phase='aim';s.lane=2;s.lockedLane=null;s.waveAt=s.elapsed;}
  }
 }
 if(s.done)return;
 if((m==='music'||m==='echo')&&!s.previewDone&&s.elapsed-s.previewStarted>=q.preview.length*.85+1)s.previewDone=true;
 if(m==='balance'){const h=Object.keys(s.holds)[0];if(h&&s.elapsed-s.holdAt[h]>=.85){if(h===q.answer[0])succeedOne(s,h);else{fail(s,'Careful! Lean the other way.','조심! 반대쪽으로 기울여요.');delete s.holds[h];delete s.holdAt[h];}}}
 if(s.heroes.length===2&&m==='guardians'&&s.holds.support&&s.elapsed-s.holdAt.support>.65)s.latch=s.elapsed+8;
 if(s.duration&&s.elapsed>=s.duration){if(['bridge-settle','arrow-impact'].includes(s.phase)&&s.round===s.rounds.length-1&&s.correct===s.total){s.done=true;s.phase='finished';}else{s.elapsed=s.duration;s.done=true;s.phase='finished';}}
}
function result(s,force=false){const D=root.ExploreActivities||(typeof require==='function'?require('./exploration-activities-data.js'):null),full=s.correct===s.total,stars=D.rate(s.correct,s.total,s.errors,s.elapsed,s.perfectTime,full&&!force);const lanes=s.secret?s.scores.map(l=>({...l,stars:D.rate(l.correct,l.total,l.miss,l.elapsed,35,l.correct===l.total)})):s.heroes.map(h=>({owner:h.owner,correct:s.correct,total:s.total,miss:s.errors,elapsed:s.elapsed,stars}));return {stars,damage:(5-stars)*5,correct:s.correct,total:s.total,miss:s.errors,elapsed:s.elapsed,lanes};}
/* Rendering toolkit: sprites, irregular paper surfaces and physical hit areas.
   Static scenes are drawn only when changed; active animations are capped at 30 Hz. */
const cache=new Map(),stages=['castle-bridge-frame','castle-typewriter','castle-deck-plank','castle-arrow','castle-arrow-slit','castle-clue','castle-star','castle-broken-plank','typewriter','lock','mailbox','bottle','plank','boat','rock','rune','valve','fan','mask','crystal','burrow','nest','pond','cave','cubby','mallet','seal','signpost','envelope','barrel','socket','gate','openbook','book','shelf','slab','brace','wheel','lever','twigs'];
const font='"Bree Serif","Quest Korean",sans-serif';
const clean=x=>String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
function resolveArt(key){
 if(!key)return null;const [a,b]=key.split(':');
 if(a==='monster'||a==='hero')return A+'paper/'+(a==='monster'?'enemy-':'')+b+'.webp';
 if(a==='scene'){const d=root.ExploreActivities?.byId?.[b];return d?P+d.art+'.webp?v=20261230-10':null;}
 if(a==='object'){const map={castle:'castle-0',forest:'forest-0',cavern:'cavern-0',mountain:'hazards-6',door:'gate',note:'envelope'};return resolveArt(map[b]||b);}
 if(a==='color'||a==='shape'||a==='dir')return null;
 if(stages.includes(key)||key.startsWith('sign-')||key.endsWith('-background'))return S+key+'.webp?v=20261230-11';
 if(tokens.includes(key))return P+'token-'+key+'.webp';
 if(key==='castle-door')return A+'explore/door.webp';
 if(key==='forest')return P+'forest-0.webp?v=20261230-10';
 if(key==='flame')return A+'explore/torch.webp';
 if(key==='campfire')return A+'explore/campfire.webp';
 if(/^(castle|forest|cavern|hazards)-\d+$/.test(key))return P+key+'.webp?v=20261230-10';
 return null;
}
function load(url){if(!url)return Promise.resolve(null);if(cache.has(url))return cache.get(url);const p=new Promise(resolve=>{const img=new Image();let ended=false;const fin=x=>{if(ended)return;ended=true;clearTimeout(timer);resolve(x);},timer=setTimeout(()=>fin(null),5000);img.onload=()=>{if(img.decode)img.decode().catch(()=>{}).then(()=>fin(img));else fin(img);};img.onerror=()=>fin(null);img.src=url;});cache.set(url,p);return p;}
function start(container,trial,onFinish,playEffect=()=>{}){
 const s=create(trial),d=spec[s.id],theme=['','castle','forest','cavern','mountain'][trial.def.floor],bg=theme==='castle'?(trial.id==='bridge'?'castle-bridge-background':trial.id==='arrows'?'castle-arrows-background':trial.def.risk?'ceiling-background':'library-background'):theme==='forest'?(trial.def.risk?'vines-background':'giant-background'):theme+'-background';
 let ended=false,paused=false,raf=0,nowLast=0,lastDraw=0,dirty=true,ready=false,hitAreas=[],drag=null,selected=null,pointers=new Map(),finishAt=null,clockPrev='',progressPrev='',lastSpeak='',sound=null,roundSeen=0,flashAt=0;const images={};
 container.innerHTML='<div class="stage-game quest-game theme-'+theme+'"><header class="sg-header"><div><h2>'+clean(trial.def.name)+' <small>'+clean(trial.def.ko)+'</small></h2></div><div class="sg-status"><span data-quest-progress></span><span data-quest-clock></span></div></header><div class="sg-theatre"><canvas class="sg-canvas" aria-label="'+clean(trial.def.name+' — '+d.help[0])+'"></canvas><div class="sg-loading"><span>Preparing the paper theatre…</span><small>종이 극장 준비 중…</small></div></div><footer class="sg-footer"><div>'+clean(d.help[0])+'<small>'+clean(d.help[1])+'</small></div><button data-quest-teacher>Teacher <small>선생님</small></button><button data-quest-finish>Finish <small>종료</small></button></footer><div class="sg-pause" hidden><section><h2>Activity paused <small>활동 일시 정지</small></h2><button data-quest-resume>Resume <small>계속</small></button><button data-quest-skip>Skip — no HP lost <small>건너뛰기 · 피해 없음</small></button></section></div></div>';
 const theatre=container.querySelector('.sg-theatre'),canvas=container.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),loading=container.querySelector('.sg-loading'),clock=container.querySelector('[data-quest-clock]'),progress=container.querySelector('[data-quest-progress]'),pause=container.querySelector('.sg-pause');
 const assets=new Set([bg,theme==='castle'?'castle-clue':'sign-'+theme,d.prop,...s.heroes.map(h=>'hero:'+h.id)]);if(theme==='castle')assets.add('castle-star');
 // Only decode the specific props and vocabulary used by this activity.
 const common={type:['castle-typewriter','typewriter'],dial:['lock'],bridge:['castle-deck-plank','castle-broken-plank','castle-bridge-frame'],dodge:['castle-arrow','castle-arrow-slit'],tree:['forest-0','leaf','tree'],music:['mushroom'],guide:['burrow','nest','pond','forest','envelope'],mail:['mailbox','envelope'],pour:['bottle','barrel','forest-4','openbook'],balance:['plank','rope','pond'],fan:['fan','barrel'],trace:['crystal'],rubbing:['rock','rune'],echo:['crystal','cavern-2'],assemble:['gear','socket','cubby','mallet','valve'],guardians:['rune','seal','crystal'],oracle:['crystal','cavern-5'],hammer:['rock','mallet'],boat:['boat','pond','stone'],overload:['crystal','valve','socket'],spell:['rock','stone'],plug:['valve','fan','mask','bottle'],seal:['seal','rune','crystal'],gate:['gate','flame','ice'],wind:['plank','rock'],lava:['rock','hazards-6'],story:['openbook','book']}[s.mechanic]||[];
 common.forEach(k=>assets.add(k));for(const q of s.rounds){for(const i of q.items)if(i.art)assets.add(i.art);if(q.art)assets.add(q.art);if(q.source?.art)assets.add(q.source.art);if(q.hero)assets.add('hero:'+q.hero.id);}
 // Front-facing character is intentionally the same papercraft puppet as combat.
 const promises=[...assets].map(async k=>images[k]=await load(resolveArt(k)));
 if(document.fonts?.load)promises.push(document.fonts.load('30px "Bree Serif"').catch(()=>{}),document.fonts.load('20px "Quest Korean"').catch(()=>{}));
 Promise.all(promises).then(()=>{if(ended)return;ready=true;loading.hidden=true;resize();nowLast=performance.now();raf=requestAnimationFrame(frame);});
 function resize(){if(ended)return;const b=theatre.getBoundingClientRect(),scale=Math.min(b.width/W,b.height/H),w=Math.max(1,Math.min(1800,Math.round(W*scale*Math.min(1.25,root.devicePixelRatio||1))));canvas.style.width=W*scale+'px';canvas.style.height=H*scale+'px';if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*H/W);}dirty=true;if(ready)draw();}
 const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;ro?.observe(theatre);root.addEventListener('resize',resize);
 function txt(value,x,y,size=28,ink='#ffefcb',align='center',max){ctx.font=size+'px '+font;ctx.fillStyle=ink;ctx.textAlign=align;ctx.textBaseline='middle';if(max)ctx.fillText(String(value),x,y,max);else ctx.fillText(String(value),x,y);}
 function wrap(value,x,y,w,size=28,ink='#ffefcb',line=size*1.18){ctx.font=size+'px '+font;let row='',yy=y;for(const part of String(value).split(' ')){const next=row?row+' '+part:part;if(row&&ctx.measureText(next).width>w){txt(row,x,yy,size,ink,'left');yy+=line;row=part;}else row=next;}if(row)txt(row,x,yy,size,ink,'left');return yy;}
 function rect(x,y,w,h,c='#dbca98',stroke='#684a33',r=7){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.stroke();}}
 function poly(p,c,stroke){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.stroke();}}
 function line(p,c,w=6){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();}
 function circle(x,y,r,c,stroke){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.lineWidth=3;ctx.strokeStyle=stroke;ctx.stroke();}}
 function shadow(fn){ctx.save();ctx.shadowColor='#10091099';ctx.shadowBlur=5;ctx.shadowOffsetX=4;ctx.shadowOffsetY=6;fn();ctx.restore();}
 function img(k,x,y,w,h,angle=0,tint=null){const a=images[k];if(!a)return false;const r=Math.min(w/a.width,h/a.height),dw=a.width*r,dh=a.height*r;ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(angle);if(tint){const palette=['mushroom','mailbox','valve'].includes(k)?{red:0,yellow:58,green:115,blue:200,purple:280}:k==='leaf'?{red:260,yellow:315,green:0,blue:100,purple:175}:{red:140,blue:0,green:265,yellow:180,purple:55,orange:160};ctx.filter='hue-rotate('+(palette[tint]||0)+'deg)';};ctx.drawImage(a,-dw/2,-dh/2,dw,dh);ctx.restore();return true;}
 function water(x,y,w,h){poly([[x+35,y+15],[x+w-70,y],[x+w,y+50],[x+w-15,y+h-55],[x+w-80,y+h],[x+25,y+h-15],[x,y+55]],'#345c64','#7bafa9');if(images.pond)ctx.drawImage(images.pond,x,y,w,h);}
 function backdrop(){ctx.fillStyle='#2b222d';ctx.fillRect(0,0,W,H);const a=images[bg];if(a){const r=Math.max(W/a.width,H/a.height);ctx.drawImage(a,(W-a.width*r)/2,(H-a.height*r)/2,a.width*r,a.height*r);}ctx.fillStyle='#16151b19';ctx.fillRect(0,0,W,H);}
 function region(x,y,w,h,data){hitAreas.push({x,y,w,h,...data});}
 function button(x,y,w,h,en,a,opts={}){const c=opts.color||'#754c35';shadow(()=>poly([[x+5,y],[x+w-5,y+2],[x+w,y+h-7],[x+w-7,y+h],[x,y+h-4]],c,opts.active?'#ffed9a':'#cdb080'));txt(en,x+w/2,y+h/2,opts.size||30,opts.ink||'#fff4d5','center',w-16);if(a)region(x,y,w,h,{kind:'press',a});}
 function label(x,y,t,w=170){rect(x-w/2,y-20,w,40,'#2d2432e8','#ae936a',5);txt(t,x,y,24,'#ffeaca','center',w-12);}
 function hero(h,x,y,w=110,hh=135,angle=0){if(h)img('hero:'+h.id,x,y,w,hh,angle);}
 function role(i,x,y){const h=s.heroes[i];if(!h)return;hero(h,x,y,90,110);}
 function artItem(it,x,y,w,h){if(!it)return;const art=it.art;if(art?.startsWith('color:')){const c=art.split(':')[1];circle(x+w/2,y+h/2,Math.min(w,h)*.32,C[c]||'#d7c5a4','#e9c790');}else if(art?.startsWith('shape:')){shape(art.split(':')[1],x+w/2,y+h/2,Math.min(w,h)*.32,'#d4bb65');}else if(!img(art,x,y,w,h)&&!art?.startsWith('dir:'))txt(it.label,x+w/2,y+h/2,32,'#fff1cf','center',w-8);}
 function shape(name,x,y,r,c){if(name==='circle')circle(x,y,r,c,'#5f4737');else if(name==='square')rect(x-r,y-r,r*2,r*2,c,'#5f4737',2);else{const p=Array.from({length:10},(_,i)=>[x+Math.cos(i*Math.PI/5-Math.PI/2)*(i%2?r*.47:r),y+Math.sin(i*Math.PI/5-Math.PI/2)*(i%2?r*.47:r)]);poly(p,c,'#5f4737');}}
 function fitText(t,x,y,maxW,start=37,min=22,ink='#3b2a22'){let size=start;ctx.font=size+'px '+font;while(size>min&&ctx.measureText(t).width>maxW){size--;ctx.font=size+'px '+font;}txt(t,x,y,size,ink,'center',maxW);}
 function castleSign(en,ko){
  const x=202,y=8,w=1036,h=113,art=images['castle-clue'];if(art){const e=Math.round(art.width*.18),dw=Math.min(110,Math.round(e/art.height*h));ctx.drawImage(art,0,0,e,art.height,x,y,dw,h);ctx.drawImage(art,e,0,art.width-2*e,art.height,x+dw,y,w-2*dw,h);ctx.drawImage(art,art.width-e,0,e,art.height,x+w-dw,y,dw,h);}else shadow(()=>poly([[x+12,y+4],[x+w-12,y],[x+w,y+h-7],[x+8,y+h],[x,y+12]],'#e9cf9f','#aa8055'));
  fitText(en,W/2,ko?y+45:y+56,w-118,42,23);if(ko)fitText(ko,W/2,y+81,w-118,19,15,'#765338');
 }
 function clue(q,override){const en=override||q.en;if(theme==='castle'){castleSign(en,s.mechanic==='dodge'?'글자 순서를 맞혀요.':s.mechanic==='bridge'?'빈칸에 알맞은 단어를 넣어요.':s.mechanic==='dial'?'단서를 읽고 비밀 단어를 찾아요.':'문장을 완성해요.');return;}const sign=images['sign-'+theme],w=Math.min(1250,Math.max(700,en.length*15)),x=(W-w)/2,y=8,h=125;
  // The ends of the real paper prop are kept at their original scale, the centre extends to fit the text.
  if(sign){const e=Math.round(sign.width*.20),dw=Math.min(145,sign.width/sign.height*h*.20);ctx.drawImage(sign,0,0,e,sign.height,x,y,dw,h);ctx.drawImage(sign,e,0,sign.width-2*e,sign.height,x+dw,y,w-2*dw,h);ctx.drawImage(sign,sign.width-e,0,e,sign.height,x+w-dw,y,dw,h);}
  else poly([[x+15,y+10],[x+w-12,y],[x+w,y+h],[x,y+h-10]],'#cdb88c','#997456');
  const light=theme==='forest',ink=light?'#fff2d2':'#38271e';if(en.length<72)txt(en,W/2,70,35,ink,'center',w-45);else{const at=Math.floor(en.length/2),i=en.indexOf(' ',at);const b=i<0?at:i;txt(en.slice(0,b),W/2,54,30,ink,'center',w-45);txt(en.slice(b).trim(),W/2,88,30,ink,'center',w-45);}
 }
 function itemCard(it,x,y,w,h,kind='press',opts={}){
  const color=opts.color||'#5c493c';shadow(()=>poly([[x+8,y],[x+w-7,y+3],[x+w,y+h-8],[x+w-9,y+h],[x,y+h-5]],color,(opts.active||kind==='drag'&&selected?.id===it.id)?'#ffe69b':'#c2a277'));
  if(it.art)artItem(it,x+9,y+8,w-18,h-48);txt(it.label,x+w/2,y+h-(it.art?22:h/2),opts.size||29,'#fff1d2','center',w-12);
  if(kind==='drag')region(x,y,w,h,{kind:'drag',id:it.id,item:it});else if(kind)region(x,y,w,h,{kind:'press',a:{type:opts.action||'choose',id:it.id}});
 }
 function target(x,y,w,h,id,caption,art,opts={}){
  if(art)img(art,x,y,w,h-38,0,opts.tint);else rect(x+10,y+8,w-20,h-25,'#71594c85','#d3b784');
  if(caption)label(x+w/2,y+h-22,caption,Math.min(w,220));
  region(x,y,w,h,{kind:'target',id,drop:opts.drop||((src)=>({type:'drop',id:opts.useSource?src:id}))});
 }
 function holdButton(x,y,w,h,caption,id='support',art='seal'){shadow(()=>img(art,x,y,w,h-45,s.holds[id]?-.05:0));button(x+8,y+h-55,w-16,49,caption,null,{active:!!s.holds[id],color:s.holds[id]?'#55784b':'#77523c',size:25});region(x,y,w,h,{kind:'hold',id});}
 function progressDots(x=720,y=714,n=s.rounds.length,done=s.round){for(let i=0;i<n;i++){const w=Math.min(38,600/n);circle(x+(i-(n-1)/2)*w,y,Math.min(12,w*.35),i<done?'#8abb79':i===done?'#f7d27d':'#353c33','#bba879');}}
 function stripPieces(items,y=530,kind='drag',max=12,opts={}){const all=items.slice(0,max),w=Math.min(166,Math.floor(1250/all.length)-9),gap=10,xx=(W-(w*all.length+gap*(all.length-1)))/2;all.forEach((it,i)=>{if(opts.hidePlaced&&s.placed.includes(it.id))return;itemCard(it,xx+i*(w+gap),y,w,Math.min(155,690-y),kind,{active:selected?.id===it.id,...opts});});}
 function displayFeedback(){if(!s.feedback||s.feedback.until<s.elapsed)return;const f=s.feedback;ctx.save();ctx.fillStyle=f.good?'#517b3de8':'#9b4846ed';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(405,674,630,49,12);else ctx.rect(405,674,630,49);ctx.fill();txt(f.en,720,693,24,'#fff4d1','center',600);txt(f.ko,720,709,15,'#fff4d1','center',600);ctx.restore();}
 function typewriter(q){
  // Paper protrudes from the roller; word keys sit below the machine, not on top of the artwork.
  const complete=s.phase==='type-settle',n=q.answer.length,w=Math.min(205,750/n),x=(W-n*w)/2;
  // The full cut-out includes a blank sheet, roller and paper keys, at its natural ratio.
  if(!img('castle-typewriter',250,130,940,470)){
   shadow(()=>poly([[275,150],[1165,150],[1153,299],[287,299]],'#f2ddb2','#99754c'));
   img('typewriter',465,285,510,310);
  }
  if(q.art)img(q.art,40,348,195,190);
  const next=s.part,fx=s.castleFx,age=fx?s.elapsed-fx.at:99;
  for(let i=0;i<n;i++){const xx=x+i*w+6,it=q.items.find(t=>t.id===s.placed[i]);line([[xx,255],[xx+w-12,255]],i===next?'#a97a36':'#bd9d69',i===next?5:2);if(it)fitText(it.label,xx+(w-12)/2,221,w-17,38,22,'#382d24');}
  const keys=q.items,kw=Math.min(214,Math.floor(1140/keys.length)),kx=(W-kw*keys.length)/2;
  keys.forEach((it,i)=>{const xx=kx+i*kw+6,y=605,used=s.placed.includes(it.id),bad=fx?.id===it.id&&!fx.good&&age<.75,good=fx?.id===it.id&&fx.good&&age<.75;
   ctx.save();if(bad)ctx.translate(Math.sin(age*45)*8,0);
   shadow(()=>{rect(xx,y+8,kw-12,82,'#5c4934','#322719',9);rect(xx,y,kw-12,82,used?'#8b8069':bad?'#b85e50':good?'#789555':'#ead4a7','#ad8952',9);});
   if(used){tickMark(xx+(kw-12)/2,y+37,20,'#e8dabb');}else fitText(it.label,xx+(kw-12)/2,y+37,kw-26,39,23,'#3c2c20');
   if(!used&&s.phase==='play')region(xx,y,kw-12,89,{kind:'press',a:{type:'choose',id:it.id}});ctx.restore();
  });
  if(complete){successBurst(1205,220,76);fitText('Sentence complete!',720,166,740,25,20,'#42723f');}
 }
 function crossMark(x,y,r=16,color='#ffad9a'){line([[x-r,y-r],[x+r,y+r]],color,Math.max(5,r*.22));line([[x+r,y-r],[x-r,y+r]],color,Math.max(5,r*.22));}
 function tickMark(x,y,r=20,color='#dbe8ba'){line([[x-r,y],[x-r*.25,y+r*.7],[x+r,y-r*.7]],color,Math.max(5,r*.24));}
 function successBurst(x,y,size=95){ctx.save();ctx.fillStyle='#f6d27725';circle(x,y,size*.78,'#f6d27730');for(let i=0;i<8;i++){const a=i*Math.PI/4;line([[x+Math.cos(a)*size*.72,y+Math.sin(a)*size*.72],[x+Math.cos(a)*size,y+Math.sin(a)*size]],'#ffdfa1',5);}if(!img('castle-star',x-size*.54,y-size*.54,size*1.08,size*1.08))txt('✓',x,y,size*.85,'#c6e9ae');ctx.restore();}

 function password(q){
  if(s.phase==='secret-recorded'){ctx.fillStyle='#211d26f7';ctx.fillRect(0,0,W,H);img('lock',600,160,240,280);txt('Answer recorded.',720,495,47);txt('답을 기록했어요.',720,548,25);return;}
  img('lock',405,132,630,511);
  // Letter wheels are grouped on a single bronze lock plate.
  const bx=484,by=350,bw=472,bh=159;
  shadow(()=>{rect(bx,by,bw,bh,'#977346','#4b3625',18);rect(bx+11,by+11,bw-22,bh-22,'#59432d','#c6a063',12);});
  for(let i=0;i<3;i++){const x=562+i*158;
   button(x-60,265,120,68,'',{type:'turn',i,dir:1},{color:'#856039'});poly([[x,282],[x-24,314],[x+24,314]],'#f5dda9','#c19c63');
   rect(x-66,by+17,132,125,'#e7cda1','#a87d4f',9);line([[x-57,by+28],[x+57,by+28]],'#ffefd1',5);
   txt(q.wheels[i][s.dials[i]],x,by+78,66,'#452e22');region(x-66,by+17,132,125,{kind:'dial-wheel',i});
   button(x-60,523,120,68,'',{type:'turn',i,dir:-1},{color:'#856039'});poly([[x-24,542],[x+24,542],[x,574]],'#f5dda9','#c19c63');
  }
  button(542,635,356,70,'Unlock · 열기',{type:'unlock'},{color:'#896530',size:32});
 }
 function bridge(q){
  const n=s.rounds.length,from=248,to=1192,pw=(to-from)/n,deckY=421,w=pw-8,idx=Math.min(s.round,n-1),gx=from+idx*pw+4,settling=s.phase==='bridge-settle',age=settling?s.elapsed-s.settleAt:0;
  // The bridge is a single continuous suspended crossing. Only actual boards are drawn.
  const rope=(y,col,width)=>line([[135,y-18],[from,y],[to,y],[1317,y-18]],col,width);
  if(!img('castle-bridge-frame',85,117,1270,425)){
   rope(deckY+29,'#3a2720',16);rope(deckY+29,'#947655',9);rope(deckY+69,'#483021',10);rope(deckY+69,'#bea07b',5);
  }
  for(let i=0;i<n;i++){
   const x=from+i*pw+4,y=deckY+10;
   if(i<s.round||settling&&s.bridgeGood&&i===idx){const word=s.steps[i]||s.bridgeWord;img('castle-deck-plank',x,y,w,83);fitText(word,x+w/2,y+39,w-28,31,20,'#3c291e');}
   else if(i===idx){ctx.save();ctx.strokeStyle='#f3d091';ctx.lineWidth=4;ctx.setLineDash([8,7]);ctx.strokeRect(x+4,y+5,w-8,71);ctx.restore();if(!settling){txt('?',x+w/2,y+38,35,'#ffdaa1');region(x-12,y-24,w+24,137,{kind:'target',id:'gap',drop:id=>({type:'drop',id})});}}
  }
  // Hero wobbles forward only after the board is secured.
  const walk=settling&&s.bridgeGood?clamp((age-.12)/1.02,0,1):0;const x=from-55+s.round*pw+pw*walk;
  let wobble=settling&&!s.bridgeGood?Math.sin(age*24)*.15*Math.max(0,1-age):Math.sin(walk*Math.PI*6)*.08;
  hero(s.heroes[0],x-73,deckY-157-Math.sin(walk*Math.PI)*14+(settling&&!s.bridgeGood?Math.sin(Math.min(1,age)*Math.PI)*24:0),146,188,wobble); // upright cut-out puppet
  if(settling&&!s.bridgeGood){const f=clamp(age/1.05,0,1),dy=280*f*f;ctx.save();ctx.globalAlpha=1-Math.max(0,(f-.7)/.3);img('castle-broken-plank',gx,deckY+9+dy,w,83,wobble);ctx.restore();if(age<1.15)crossMark(gx+w/2,deckY-31,22,'#ee8b79');}
  if(settling&&s.bridgeGood&&age<1.4)successBurst(gx+w/2,deckY-58,50);
  const supplyW=230,sw=Math.min(supplyW,1120/q.items.length-15),left=(W-q.items.length*(sw+16)+16)/2;
  if(!settling)q.items.forEach((it,i)=>{
   const xx=left+i*(sw+16),yy=605;
   if(drag?.item.id===it.id)return;
   shadow(()=>img('castle-deck-plank',xx,yy,sw,84));if(selected?.id===it.id){ctx.strokeStyle='#ffde98';ctx.lineWidth=5;ctx.strokeRect(xx+2,yy+4,sw-4,76);}
   fitText(it.label,xx+sw/2,yy+41,sw-29,34,22,'#3c291e');region(xx,yy,sw,88,{kind:'drag',id:it.id,item:it});
  });
  if(!settling){fitText('Complete the gap',720,565,800,25,20,'#f7dfb9');}
  if(settling){fitText(s.bridgeGood?'Safe crossing!':'That plank crumbled.',720,610,900,36,25,s.bridgeGood?'#dbefad':'#ffb3a2');if(!s.bridgeGood)fitText('Try another plank. · 다른 널빤지를 골라요.',720,653,930,24,19,'#f7dfb9');}
 }
 const laneY=i=>202+i*109;
 let arrowVisual=laneY(2),arrowRound=-1;
 function dodge(q){
  const aim=s.phase==='aim',intro=s.phase==='arrow-ready',firing=s.phase==='volley',impact=s.phase==='arrow-impact',safe=q.items.findIndex(it=>it.id===q.answer[0]),left=118;
  const t=aim?Math.max(0,s.waveSeconds-(s.elapsed-s.waveAt)):0;
  // Timer bar is separate from the playing field. The five paths have no drawn lane dividers.
  rect(443,130,554,20,'#392a2a','#b69a74',7);if(aim){rect(447,134,546*t/s.waveSeconds,12,t<2.1?'#c5654a':'#cfb66a',null,5);txt(t<2.1?'Arrows ready!':'Arrows in '+Math.ceil(t)+'s',720,167,23,t<2.1?'#ffc394':'#f7e4c4');}else if(intro)txt('Read the word and move the puppet.',720,167,25);else if(firing)txt('Volley!',720,166,30,'#ffdd9e');
  const selectedLane=firing||impact?s.lockedLane:s.lane;
  if(arrowRound!==s.round){arrowRound=s.round;arrowVisual=laneY(2);}
  arrowVisual+= (laneY(selectedLane??2)-arrowVisual)*(firing||impact?1:.58);
  for(let i=0;i<5;i++){
   const y=laneY(i),it=q.items[i];
   img('castle-arrow-slit',30,y-48,180,96); 
   const selected=i===selectedLane,showAnswer=impact&&i===safe;
   if(showAnswer){shadow(()=>rect(924,y-34,278,68,'#526e48','#d8d998',10));}
   else if(selected){shadow(()=>rect(924,y-34,278,68,'#786247','#f2d091',10));}
   fitText(it.label,1063,y,255,42,28,showAnswer?'#fff1c6':'#f4e1bc');
   if(firing||impact){
    if(i!==safe){const progress=firing?clamp((s.elapsed-s.shotAt)/.65,0,1):1,x=left+progress*1190;const fade=impact?Math.max(0,1-(s.elapsed-s.impactAt)/.55):1;
     ctx.save();ctx.globalAlpha=fade;img('castle-arrow',x-170,y-23,170,46);ctx.restore();}
   }else if(aim&&t<1.8&&Math.floor(t*5)%2===0){ctx.save();ctx.globalAlpha=.32;circle(119,y,34,'#f19a5b');ctx.restore();}
  }
  ctx.save();const bad=impact&&s.steps.at(-1)==='hit',age=impact?s.elapsed-s.impactAt:0;
  if(bad){ctx.translate(Math.sin(age*36)*12*Math.max(0,1-age),0);ctx.rotate(0);}
  hero(s.heroes[0],1210,arrowVisual-65,135,130);
  if(impact&&age<1.5){if(bad){circle(1277,arrowVisual,52,'#ab463d33','#da806f');crossMark(1277,arrowVisual-59,20,'#ff9f91');}else successBurst(1277,arrowVisual-49,48);}
  ctx.restore();
  if(aim)region(900,147,540,592,{kind:'arrow-aim'});
  if(impact){const good=s.steps.at(-1)==='safe';shadow(()=>rect(370,328,590,112,good?'#405e43ee':'#743f3aee',good?'#c4d797':'#eaa18b',12));fitText(good?'Safe!':'Hit! '+q.answer[0].toUpperCase()+' was safe.',665,371,540,39,26,'#fff1d1');fitText(good?'화살을 피했어요!':'알맞은 단어를 확인해요.',665,412,540,22,16,'#ffe2c1');}
  if(intro){ctx.fillStyle='#201b23d9';ctx.fillRect(0,0,W,H);castleSign('Arrow Trap','화살 함정');fitText('Find the correct word and drag the puppet to it.',720,250,1020,42,28,'#fff1cf');fitText('The arrows fire when time runs out.',720,308,1020,33,24,'#edd2a4');fitText('시간이 끝나기 전에 알맞은 단어로 이동해요.',720,360,1000,23,17,'#edd2a4');hero(s.heroes[0],650,382,140,160);button(530,602,380,81,'Ready · 준비',{type:'begin'},{color:'#54764b',size:36});}
 }
 function trees(q){const items=q.items;items.forEach((it,i)=>{const x=55+i*273;img('tree',x,172,245,350);circle(x+122,338,29,C[it.id],'#d4c994');img('leaf',x+73,296,104,95,0,it.id);label(x+122,535,it.label,170);region(x,175,245,382,{kind:'target',id:it.id,drop:()=>({type:'drop',id:it.id})});});const source=t('leaf','leaf','Leaf');itemCard(source,644,578,152,121,'drag',{color:'#496d43'});}
 function mushroom(q){const p=s.previewDone?-1:Math.floor((s.elapsed-s.previewStarted)/.85),active=q.preview[p];q.items.forEach((it,i)=>{const x=68+i*266;const y=active===it.id?250:280;img('mushroom',x,y,234,250,0,it.id);circle(x+116,y+104,25,C[it.id],'#eed6a0');label(x+117,548,it.label,175);if(active===it.id)circle(x+115,219,22,'#fff0ac','#f2bd66');region(x,205,235,374,{kind:'press',a:{type:'choose',id:it.id}});});if(!s.previewDone)txt('Watch and listen… · 기억해요',720,625,34);else{txt('Play it back · 따라 연주해요',720,618,30);for(let i=0;i<q.answer.length;i++)circle(720+(i-(q.answer.length-1)/2)*50,664,15,i<s.part?'#88bd74':'#655e4e','#d0bc80');}}
 function guide(q){role(0,85,145);role(1,1190,145);if(!s.ready.read){img('envelope',510,178,420,300);button(550,487,340,72,'Open address · 주소',{type:'read'});return;}q.items.forEach((it,i)=>{const x=50+i*344;target(x,228,310,285,it.id,it.label,it.art);});itemCard(q.source,600,543,240,150,'drag',{color:'#65523d'});}
 function post(q){q.items.forEach((it,i)=>{const x=43+i*275;img('mailbox',x,220,250,310,0,it.id);circle(x+125,353,28,C[it.id],'#d9bd8b');label(x+125,548,it.label,170);region(x,220,250,360,{kind:'target',id:it.id,drop:()=>({type:'drop',id:it.id})});});itemCard(q.source,590,578,260,125,'drag');}
 function potion(q){role(0,65,160);role(1,1230,160);img('forest-4',508,180,425,315);if(!s.ready.read){img('openbook',410,190,620,340);button(500,448,440,75,'Open recipe · 제조법',{type:'read'});return;}for(let i=0;i<q.answer.length;i++){circle(720+(i-(q.answer.length-1)/2)*65,443,24,i<s.part?C[q.answer[i]]:'#413b37','#c5aa75');}q.items.forEach((it,i)=>{const x=70+i*260;img('bottle',x,500,220,168,0,it.id);circle(x+110,551,21,C[it.id],'#efc98d');label(x+110,675,it.label,160);region(x,493,220,205,{kind:'drag',id:it.id,item:it});});region(520,208,400,255,{kind:'target',id:'cauldron',drop:id=>({type:'drop',id})});}
 function river(q){water(140,350,1160,330);line([[190,465],[1250,465]],'#b69363',15);line([[190,471],[1250,471]],'#704c2f',5);const x=180+(s.round/s.rounds.length)*1020,h=Object.keys(s.holds)[0];hero(s.heroes[0],x-60,276,120,185);if(h){ctx.save();ctx.translate(x,450);ctx.rotate(h==='left'?-.15:.15);line([[-90,-12],[90,-12]],'#efcc94',14);ctx.restore();}for(let i=0;i<2;i++){const id=['left','right'][i];holdButton(i?1040:100,170,300,210,arrows[id]+' '+pretty(id),id,'plank');}txt('Balance · 균형',720,648,29);}
 function pollen(q){role(0,68,146);role(1,1240,146);holdButton(80,300,300,300,'Hold fan · 부채','support','fan');const fog=s.holds.support?'.1':'.55';ctx.fillStyle='rgba(200,174,72,'+fog+')';ctx.fillRect(480,177,880,380);q.items.forEach((it,i)=>{const x=475+i*280;const hue=it.id==='safe'?q.hue:it.id==='bad'?'red':'blue';circle(x+116,370,95,C[hue],'#d7cda8');artItem(it,x+10,260,210,200);label(x+116,490,pretty(hue)+' '+it.label,250);region(x,245,245,285,{kind:'press',a:{type:'choose',id:it.id}});});}
 const crystalPoints=[[355,246],[700,210],[1048,268],[980,540],[455,550]];
 function crystals(q,seal=false){if(seal){role(0,40,145);role(1,1280,145);holdButton(30,310,270,300,'Hold seal · 봉인','support','seal');}
  const points=seal?[[490,245],[760,200],[1078,245],[1000,545],[560,545]]:crystalPoints;
  const path=s.placed.map(id=>{const i=q.items.findIndex(it=>it.id===id);return points[i];}).filter(Boolean);if(path.length>1)line(path,'#f3d78e',11);
  q.items.forEach((it,i)=>{const [x,y]=points[i];if(s.placed.includes(it.id))circle(x,y,87,'#bfa85755','#ffdb82');img('crystal',x-72,y-92,144,173,0,it.id);circle(x,y+18,19,C[it.id],'#ead49c');label(x,y+100,it.label,145);region(x-89,y-92,178,190,{kind:'trace',id:it.id});});
 }
 function rubbing(q){role(0,52,145);role(1,1260,145);img('rock',110,205,620,420);if(s.rubbing<.95){ctx.globalAlpha=clamp(1-s.rubbing,.12,1);img('rune',260,274,320,270);ctx.globalAlpha=1;txt('Rub the carving',420,590,30);region(110,205,620,420,{kind:'rub'});rect(200,640,430,28,'#554a54','#c4a277');rect(200,640,430*s.rubbing,28,'#baaf78',null);}else{artItem(q.source,220,210,400,350);txt('Carving revealed!',420,590,32);}q.items.forEach((it,i)=>{button(830+(i%2)*255,262+Math.floor(i/2)*153,234,118,it.label,{type:'choose',id:it.id},{color:'#635349',active:s.rubbing>=.95});});}
 function echo(q){img('cavern-2',515,142,430,270);const p=s.previewDone?-1:Math.floor((s.elapsed-s.previewStarted)/.85);if(!s.previewDone){const a=q.preview[p];txt(a?pretty(a):'Listen…',720,388,50,'#ffe4a3');}else txt('Repeat the echo · 메아리 따라하기',720,385,32);q.items.forEach((it,i)=>{const x=45+i*232;img('crystal',x,455,200,180,0,colors[i%5]);artItem(it,x+38,448,124,110);label(x+100,664,it.label,170);region(x,435,200,250,{kind:'press',a:{type:'choose',id:it.id}});});}
 function workshop(q){role(0,65,145);role(1,1220,145);img('cubby',75,195,580,438);q.items.forEach((it,i)=>{const x=120+(i%2)*248,y=242+Math.floor(i/2)*176;itemCard(it,x,y,210,158,'press',{action:'supply',color:'#694831',active:s.ready.part===it.id});});img('cavern-3',763,180,600,442);img('socket',925,286,250,250);if(s.ready.part){const p=q.items.find(x=>x.id===s.ready.part);artItem(p,980,343,142,142);button(888,595,326,68,'Fit part · 조립',{type:'fit'},{color:'#507c4c'});}else label(1050,634,'Waiting for part',265);}
 function guardians(q){role(0,65,155);role(1,560,155);role(s.heroes.length===2?1:2,1110,155);holdButton(85,245,345,315,'Hold shield · 방패','support','seal');if(held(s))label(257,600,'SHIELD READY',230);
  img('rune',495,237,410,345);colors.forEach((c,i)=>{const x=523+i*78;circle(x,565,32,C[c],s.ready.a===c?'#fff5bb':'#826749');region(x-37,528,74,74,{kind:'press',a:{type:'setting',key:'a',id:c}});});
  img('cavern-4',1010,215,340,315);dirs.forEach((dir,i)=>button(1014+(i%2)*192,550+Math.floor(i/2)*65,177,58,arrows[dir]+' '+pretty(dir),{type:'execute',id:dir},{size:24,color:held(s)&&s.ready.a===q.a?'#52744e':'#785737'}));}
 function oracle(q){img('cavern-5',495,145,450,320);q.items.forEach((it,i)=>{const w=Math.min(320,1240/q.items.length),x=(W-w*q.items.length)/2+i*w;img('crystal',x+20,452,w-40,210,0,colors[i%5]);label(x+w/2,647,it.label,w-25);region(x,420,w,265,{kind:'press',a:{type:'choose',id:it.id}});});}
 function cavein(q){q.items.forEach((it,i)=>{const x=165+i*390,angle=s.hitCount&&it.id===q.answer[0]?Math.sin(s.elapsed*18)*.025:0;img('rock',x,245,340,340,angle);label(x+170,465,it.label,240);if(s.hitCount&&it.id===q.answer[0])line([[x+160,310],[x+145,370],[x+175,405],[x+145,450]],'#14141e',12);region(x,230,340,380,{kind:'press',a:{type:'choose',id:it.id}});});img('mallet',610,558,210,160,-.3);}
 function lake(q){water(185,145,1045,535);for(let y=0;y<3;y++)for(let x=0;x<3;x++){const px=366+x*350,py=253+y*166,dx=x-s.pos.x,dy=y-s.pos.y,dir=dirs.find(d=>delta[d][0]===dx&&delta[d][1]===dy);circle(px,py,52,'#4e8e9e88','#c1e0cd');if(dir){txt(arrows[dir],px,py,47);region(px-78,py-72,156,144,{kind:'press',a:{type:'choose',id:dir}});}}const px=366+s.pos.x*350,py=253+s.pos.y*166;img('boat',px-92,py-78,184,158);region(px-93,py-82,186,164,{kind:'swipe'});}
 function overload(q){role(0,50,150);role(1,560,150);role(s.heroes.length===2?1:2,1110,150);img('crystal',110,235,300,315,0,s.ready.a||'blue');colors.forEach((c,i)=>{const x=68+i*88;circle(x,605,35,C[c],s.ready.a===c?'#fff2c2':'#685038');region(x-40,565,80,80,{kind:'press',a:{type:'setting',key:'a',id:c}});});img('valve',550,212,350,340,s.ready.b==='open'?-.15:s.ready.b==='close'?.7:0);['open','close'].forEach((b,i)=>button(526+i*195,575,185,65,pretty(b),{type:'setting',key:'b',id:b},{active:s.ready.b===b}));img('socket',1012,214,300,315);['circle','star','square'].forEach((name,i)=>{const x=1008+i*148;shape(name,x,602,47,'#e1b663');region(x-54,546,108,108,{kind:'press',a:{type:'execute',id:name}});});}
 function spell(q){for(let i=0;i<s.rounds.length;i++){const x=90+i*(1250/s.rounds.length);img('stone',x,490,200,150);if(i<s.round)label(x+100,635,s.steps[i]==='fall'?'×':'✓',90);}const n=q.word.length,w=Math.min(130,850/n),x=(W-n*w)/2;for(let i=0;i<n;i++){const a=q.word[i];img('rock',x+i*w,220,w,145);txt(i===q.blank?'?':a.toUpperCase(),x+i*w+w/2,294,44,'#f5deaa');}hero(s.heroes[0],60+s.round*230,350,125,165);stripPieces(q.items,392,'press',12,{size:45,color:'#745c51'});}
 function gas(q){role(0,60,150);role(1,1230,150);holdButton(75,250,320,325,'Pump · 펌프','support','fan');for(let i=0;i<q.items.length;i++){const it=q.items[i],x=450+i*181;img('valve',x,245,165,210,0,it.id);circle(x+82,352,29,C[it.id],'#e2bd89');label(x+82,484,it.label,155);region(x,240,165,270,{kind:'target',id:it.id,drop:()=>({type:'drop',id:it.id})});}ctx.fillStyle=s.holds.support?'#9db35422':'#a6c06075';ctx.fillRect(444,202,922,270);itemCard(q.source,780,543,215,150,'drag');}
 function gate(q){img('gate',470,156,495,465);if(q.sequence){wind(q);return;}target(90,240,410,325,'true','Yes · 맞아요','flame');target(940,240,410,325,'false','No · 아니에요','ice');itemCard(q.source,600,522,240,170,'drag',{color:'#65503f'});}
 function wind(q,story=false){const n=q.answer.length,w=Math.min(210,1280/n),gap=5,x=(W-n*w)/2;if(story)img('openbook',85,164,1270,340);
  for(let i=0;i<n;i++){const xx=x+i*w;const placed=q.items.find(it=>it.id===s.placed[i]);if(story)rect(xx+8,270,w-16,210,'#bfa77c','#9b7650');else img('plank',xx+3,335,w-5,154);if(placed){artItem(placed,xx+10,story?275:205,w-20,160);txt(placed.label,xx+w/2,story?450:394,22,story?'#402e24':'#fff0cb','center',w-14);}else{txt(String(i+1),xx+w/2,story?362:390,35,story?'#513c2d':'#fff0cb');}
   region(xx+5,story?270:325,w-10,185,{kind:'target',id:String(i),drop:id=>story?{type:'place',id,slot:i}:i===s.part?{type:'drop',id}:null});}
  stripPieces(q.items,527,'drag',16,{hidePlaced:!story,color:story?'#795347':'#6d5849',size:23});if(story)button(1115,692,280,54,'Check story · 확인',{type:'check'},{color:'#54794d',size:24});}
 function lava(q){const n=q.items.length,cols=Math.min(5,n),w=245,rows=Math.ceil(n/cols);q.items.forEach((it,i)=>{const x=(W-cols*w)/2+(i%cols)*w,y=183+Math.floor(i/cols)*(rows===1?0:238);img('rock',x,y+78,w-15,164);artItem(it,x+40,y,w-95,180);label(x+(w-15)/2,y+200,it.label,w-32);region(x,y,w-10,224,{kind:'press',a:{type:'choose',id:it.id}});});}
 function handoff(q){ctx.fillStyle='#211d26f8';ctx.fillRect(0,0,W,H);hero(q.hero||s.heroes[s.round],540,114,360,350);txt('Player '+(q.owner||s.heroes[s.round]?.owner)+' — your turn!',720,490,42);txt('다른 학생은 화면을 보지 마세요.',720,541,26);button(535,590,370,72,'Ready · 준비',{type:'ready'},{color:'#58794d'});}
 function draw(){if(!ready||ended||!ctx)return;ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);backdrop();hitAreas=[];const q=current(s);
  if(s.phase==='handoff'){handoff(q);dirty=false;return;}const m=s.mechanic;
  if(s.done){if(theme==='castle'){successBurst(720,315,160);fitText(s.correct===s.total?'Challenge complete!':'Trial ended',720,542,1080,51,32,'#ffe7b5');}else{img(d.prop,480,145,480,430);txt(s.correct===s.total?'Challenge complete!':'Trial ended',720,620,45);}dirty=false;return;}
  const override=q.read&&!s.ready.read?'Open the '+(m==='guide'?'animal’s address.':'potion recipe.'):m==='rubbing'&&s.rubbing<.95?'Rub the stone to reveal its picture.':null;
  clue(q,override);
  switch(m){case'type':typewriter(q);break;case'dial':password(q);break;case'bridge':bridge(q);break;case'dodge':dodge(q);break;case'tree':trees(q);break;case'music':mushroom(q);break;case'guide':guide(q);break;case'mail':post(q);break;case'pour':potion(q);break;case'balance':river(q);break;case'fan':pollen(q);break;case'trace':crystals(q);break;case'rubbing':rubbing(q);break;case'echo':echo(q);break;case'assemble':workshop(q);break;case'guardians':guardians(q);break;case'oracle':oracle(q);break;case'hammer':cavein(q);break;case'boat':lake(q);break;case'overload':overload(q);break;case'spell':spell(q);break;case'plug':gas(q);break;case'seal':crystals(q,true);break;case'gate':gate(q);break;case'wind':wind(q);break;case'lava':lava(q);break;case'story':wind(q,true);break;}
  if(drag){const it=drag.item;if(s.mechanic==='bridge'){img('castle-deck-plank',drag.x-105,drag.y-44,210,88);fitText(it.label,drag.x,drag.y,178,34,22,'#3b291d');}else if(it.art)artItem(it,drag.x-60,drag.y-55,120,110);else{rect(drag.x-73,drag.y-35,146,70,'#f0d89d','#8d6943');txt(it.label,drag.x,drag.y,27,'#37291d','center',138);}}
  if(theme==='castle'){if(s.mechanic==='type'&&s.castleFx&&!s.castleFx.good&&s.elapsed-s.castleFx.at<.9){fitText('Try another word.',720,565,800,27,21,'#ffb4a4');}if(!s.secret&&s.mechanic!=='dodge')progressDots(720,732);}else if(s.feedback&&s.feedback.until>=s.elapsed)displayFeedback();else if(!['pollen','post','potion','story','wind','echo','music','lava'].includes(m))progressDots(720,728);dirty=false;
 }
 function point(e){const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*W/b.width,y:(e.clientY-b.top)*H/b.height};}
 function targetAt(p){return [...hitAreas].reverse().find(v=>p.x>=v.x&&p.x<=v.x+v.w&&p.y>=v.y&&p.y<=v.y+v.h);}
 function apply(a){if(!a)return false;const prev=s.round,old=s.phase,errors=s.errors,correct=s.correct,ok=act(s,a);
  if(theme==='castle'){if(s.mechanic==='dial'&&ok&&a.type==='turn')playEffect('note');else if(s.mechanic==='dial'&&a.type==='unlock')playEffect('note');else if(s.errors>errors&&!s.secret)playEffect('ambush');else if(s.correct>correct&&!s.secret)playEffect(s.mechanic==='bridge'?'door':'key');}if(s.round!==prev){selected=null;roundSeen=s.round;}if(old!==s.phase||ok||s.feedback)dirty=true;return ok;}
 function onDown(e){if(ended||paused||!ready||s.done)return;e.preventDefault();const p=point(e),h=targetAt(p);if(!h)return;try{canvas.setPointerCapture(e.pointerId);}catch{}const i={h,start:p,last:p,round:s.round,moved:false,visited:new Set()};pointers.set(e.pointerId,i);
  if(h.kind==='arrow-aim'){i.arrow=true;apply({type:'aim',lane:clamp(Math.round((p.y-laneY(0))/109),0,4)});}
  if(h.kind==='hold'&&apply({type:'hold',id:h.id}))i.ownsHold=true;
  if(h.kind==='drag'&&!drag){drag={pointer:e.pointerId,item:h.item,x:p.x,y:p.y};i.drag=true;}
  if(h.kind==='trace'){i.visited.add(h.id);apply({type:'trace',id:h.id});}
  dirty=true;
 }
 function segment(a,b,p){const dx=b.x-a.x,dy=b.y-a.y,k=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p.x-a.x-dx*k,p.y-a.y-dy*k);}
 function onMove(e){const i=pointers.get(e.pointerId);if(!i||paused||ended)return;const p=point(e);if(Math.hypot(p.x-i.start.x,p.y-i.start.y)>12)i.moved=true;
  if(i.arrow&&i.round===s.round)apply({type:'aim',lane:clamp(Math.round((p.y-laneY(0))/109),0,4)});
  if(i.drag&&drag?.pointer===e.pointerId){drag.x=p.x;drag.y=p.y;}
  if(i.h.kind==='rub'&&i.round===s.round&&p.x>110&&p.x<730&&p.y>205&&p.y<625)apply({type:'rub',amount:Math.hypot(p.x-i.last.x,p.y-i.last.y)/950});
  if(i.h.kind==='trace'&&i.round===s.round){const hits=hitAreas.filter(h=>h.kind==='trace'&&!i.visited.has(h.id)).map(h=>({h,d:segment(i.last,p,{x:h.x+h.w/2,y:h.y+h.h/2})})).filter(h=>h.d<65).sort((a,b)=>Math.hypot(a.h.x-i.last.x,a.h.y-i.last.y)-Math.hypot(b.h.x-i.last.x,b.h.y-i.last.y));for(const {h} of hits){if(i.round!==s.round)break;i.visited.add(h.id);apply({type:'trace',id:h.id});}}
  i.last=p;dirty=true;
 }
 function onUp(e,cancel=false){const i=pointers.get(e.pointerId);if(!i)return;pointers.delete(e.pointerId);const p=point(e);
  if(i.ownsHold){if(i.round===s.round)apply({type:'release',id:i.h.id});}
  else if(i.drag&&drag?.pointer===e.pointerId){const a=drag.item;drag=null;if(!cancel&&i.round===s.round){const dest=targetAt(p);if(dest?.kind==='target'){apply(dest.drop(a.id));selected=null;}else if(!i.moved)selected={id:a.id,item:a};}}
  else if(!cancel&&i.round===s.round){if(i.h.kind==='press'&&!i.moved)apply(i.h.a);else if(i.h.kind==='target'&&selected){apply(i.h.drop(selected.id));selected=null;}else if(i.h.kind==='dial-wheel'){const dy=p.y-i.start.y;if(Math.abs(dy)>24)apply({type:'turn',i:i.h.i,dir:dy<0?1:-1});}
  else if(i.h.kind==='swipe'){const dx=p.x-i.start.x,dy=p.y-i.start.y;if(Math.hypot(dx,dy)>36)apply({type:'choose',id:Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down')});}else if(i.h.kind==='rub'&&!i.moved)apply({type:'rub',amount:.16});}
  dirty=true;
 }
 const cancel=e=>onUp(e,true),up=e=>onUp(e,false);
 const soundEnabled=()=>{try{const a=JSON.parse(localStorage.getItem('bookcamp-dungeon-papercraft-5-sound')||'{}');return a.on?(a.effects??70)/100:0;}catch{return 0;}};
 function cue(q){if(!['music','echo'].includes(s.mechanic)||s.phase!=='play'||s.previewDone)return;const i=Math.floor((s.elapsed-s.previewStarted)/.85),id=q.preview?.[i],tag=s.round+':'+s.previewStarted+':'+i;if(!id||tag===lastSpeak)return;lastSpeak=tag;const vol=soundEnabled();if(!vol)return;try{if(s.mechanic==='echo'&&root.speechSynthesis&&root.SpeechSynthesisUtterance){const u=new SpeechSynthesisUtterance(id);u.lang='en-US';u.rate=.86;u.volume=vol;root.speechSynthesis.cancel();root.speechSynthesis.speak(u);}else{sound=sound||new (root.AudioContext||root.webkitAudioContext)();const oscillator=sound.createOscillator(),gain=sound.createGain(),time=sound.currentTime;oscillator.type='sine';oscillator.frequency.value=[330,392,440,523,587][Math.max(0,colors.indexOf(id))];gain.gain.setValueAtTime(vol*.12,time);gain.gain.exponentialRampToValueAtTime(.001,time+.36);oscillator.connect(gain);gain.connect(sound.destination);oscillator.start();oscillator.stop(time+.37);}}catch{}}
 function frame(now){if(ended)return;raf=requestAnimationFrame(frame);if(paused||document.hidden){nowLast=now;return;}const dt=clamp((now-nowLast)/1000,0,.25),p=s.round,phase=s.phase,preview=s.previewDone;nowLast=now;tick(s,dt);if(s.round!==p||phase!==s.phase||preview!==s.previewDone){dirty=true;selected=null;if(s.mechanic==='dodge'&&phase!==s.phase){if(s.phase==='volley')playEffect('note');if(s.phase==='arrow-impact')playEffect(s.steps.at(-1)==='safe'?'key':'ambush');}}if(s.feedback&&s.feedback.until<s.elapsed){s.feedback=null;dirty=true;}if(!s.done)cue(current(s));
  const time=(s.mechanic==='dodge'?(s.phase==='aim'?Math.max(0,Math.ceil(s.waveSeconds-(s.elapsed-s.waveAt))):'—'):s.duration?Math.max(0,Math.ceil(s.duration-s.elapsed)):Math.floor(s.elapsed))+'s · 초';if(time!==clockPrev){clock.textContent=time;clockPrev=time;}const n=s.secret?'Player '+Math.min(s.round+1,s.rounds.length)+' / '+s.rounds.length:s.correct+' / '+s.total;if(n!==progressPrev){progress.textContent=n;progressPrev=n;}
  const animate=['dodge','balance','music','echo','fan','plug'].includes(s.mechanic)||s.phase==='bridge-settle'||s.phase==='type-settle'||s.phase==='secret-recorded'||s.feedback||s.castleFx&&s.elapsed-s.castleFx.at<1||Object.keys(s.holds).length;if(dirty||animate&&now-lastDraw>=34){draw();lastDraw=now;}
  if(s.done){if(finishAt===null)finishAt=now;if(now-finishAt>=(theme==='castle'?1300:800))finish(true);}
 }
 function clearPointers(){pointers.clear();s.holds={};s.holdAt={};s.latch=0;drag=null;selected=null;}
 function teacher(){if(ended||paused)return;paused=true;clearPointers();pause.hidden=false;dirty=true;try{root.speechSynthesis?.cancel()}catch{}}
 function destroy(){if(ended)return;ended=true;cancelAnimationFrame(raf);ro?.disconnect();root.removeEventListener('resize',resize);clearPointers();canvas.removeEventListener('pointerdown',onDown);canvas.removeEventListener('pointermove',onMove);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('lostpointercapture',cancel);container.removeEventListener('click',click);try{root.speechSynthesis?.cancel();sound?.close()}catch{}}
 function finish(full=false,skip=false){if(ended)return;const r=result(s,!full);destroy();onFinish(r,skip);}
 function click(e){const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-quest-teacher'))teacher();else if(b.hasAttribute('data-quest-finish'))finish(false);else if(b.hasAttribute('data-quest-resume')){paused=false;pause.hidden=true;nowLast=performance.now();dirty=true;}else if(b.hasAttribute('data-quest-skip'))finish(false,true);}
 canvas.addEventListener('pointerdown',onDown);canvas.addEventListener('pointermove',onMove);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('lostpointercapture',cancel);container.addEventListener('click',click);resize();return {destroy,teacher,finish,timed:!!s.duration,extend(seconds){if(s.duration)s.duration+=seconds;}};
}
return {has,create,act,tick,result,spec,current,held,start};
});
