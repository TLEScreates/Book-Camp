(function(root,factory){const value=factory();if(typeof module==='object'&&module.exports)module.exports=value;else root.GardenCore=value;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const COLS=8,ROWS=6,COUNT=COLS*ROWS,DIGS=3,SECONDS=10,LENGTHS=[5,8,12];
const COLORS=['#ff8a80','#79c5ff','#a2e99c','#ffda77','#c7a0ff','#ffb383'];
const POWERS={
 zombie:{name:'Gravestone',ko:'묘비',description:'Marks half your zombies (at least one).',kr:'좀비의 절반 위치를 알려 줘요. (최소 하나)'},
 bat:{name:'Golden Face Mask',ko:'황금 마스크',description:'Bats fly away and never steal your digs.',kr:'박쥐가 도망가서 기회를 뺏기지 않아요.'},
 ghost:{name:'Ghost Detector',ko:'유령 탐지기',description:'Highlights a 2 × 2 area where the ghost hides.',kr:'유령이 숨어 있는 2 × 2 구역을 알려 줘요.'},
 vampire:{name:'Stinky Garlic',ko:'냄새나는 마늘',description:'Transfer only 25 points, to a team you choose.',kr:'25점만 원하는 팀에 줘요.'},
 spider:{name:'Bug Spray',ko:'벌레 퇴치제',description:'You can dig spider-closed plots and ignore spider closures.',kr:'거미가 막은 곳도 팔 수 있어요.'},
 witch:{name:'Love Letter',ko:'러브 레터',description:'The witch doubles your next treasure find instead of cursing you.',kr:'마녀를 만나면 다음 발견의 점수가 두 배가 돼요.'},
 skeleton:{name:'Wiener Dogs',ko:'닥스훈트',description:'Dogs mark plots containing your missing skeleton bones.',kr:'아직 모으지 않은 뼈가 있는 곳에 강아지가 앉아요.'}
};
const MONSTERS={
 zombie:{name:'Zombie',kr:'좀비',desc:'Lose 30 points. One extra zombie joins your garden.'},
 bat:{name:'Bat',kr:'박쥐',desc:'Lose your next dig.'},
 ghost:{name:'Ghost',kr:'유령',desc:'Lose 30 points. This ghost now haunts shallow plots only.'},
 vampire:{name:'Vampire',kr:'뱀파이어',desc:'Transfer 50 points to another team.'},
 spider:{name:'Giant Spider',kr:'거대 거미',desc:'Closes this plot for everyone except teams with Bug Spray.'},
 witch:{name:'Witch',kr:'마녀',desc:'Lose half of all treasure points this turn.'},
 skeleton:{name:'Skeleton',kr:'해골',desc:'Each bone gives 150 points. Collect all four and the skeleton resets your score!'}
};
const BONES=['head','shoulders','knees','toes'];
const BONE_NAMES={head:'Head',shoulders:'Shoulders',knees:'Knees',toes:'Toes'};
const LOOT=[
 {id:'button',name:'Old Button',value:10},{id:'acorn',name:'Acorn',value:10},{id:'key',name:'Rusty Key',value:15},
 {id:'carrot',name:'Carrot',value:15},{id:'mushroom',name:'Mushroom',value:20},{id:'pumpkin',name:'Little Pumpkin',value:20},{id:'coin',name:'Old Coin',value:30}
];
const JEWELS=[{id:'ring',name:'Golden Ring',value:50},{id:'necklace',name:'Pearl Necklace',value:60},{id:'ruby',name:'Ruby',value:75},{id:'emerald',name:'Emerald',value:85},{id:'crown',name:'Royal Crown',value:100}];
const keys=Object.keys(POWERS);
const int=(rng,n)=>Math.floor(rng()*n),pick=(xs,rng)=>xs[int(rng,xs.length)];
function shuffle(xs,rng=Math.random){const arr=xs.slice();for(let i=arr.length-1;i>0;i--){let j=int(rng,i+1);[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;}
function garden(rng,kind='start',generation=0){return {kind,generation,plots:Array.from({length:COUNT},(_,id)=>({id,depth:0,max:2+int(rng,4),closed:false}))};}
function newTeam(id){return {id,score:0,powers:[],bones:[],zombies:1,ghostShallow:false,location:'start',danger:{},communalTokens:null,boost:false,skipNext:false};}
function canDig(plot,team){return !!plot&&plot.depth<plot.max&&(!plot.closed||team.powers.includes('spider'));}
function field(m,t){return t.location==='communal'?m.communal:m.start;}
function dangerKey(g,p){return g.kind+':'+g.generation+':'+p.id;}
function danger(t,g,p){return t.danger[dangerKey(g,p)]||0;}
function slots(g,t,type,used){
 const arr=[];
 for(const p of g.plots){if(!canDig(p,t))continue;
 for(let depth=p.depth+1;depth<=p.max;depth++){
 if(type==='ghost'&&t.ghostShallow&&depth>2)continue;
 if(used.some(x=>x.plot===p.id&&x.depth===depth))continue;
 // Deeper plots attract creatures. Previous encounters and near-surface openings favour residence.
 let weight=(1+depth*.7+p.depth*1.05)*(1+danger(t,g,p)*1.35)*(depth===p.depth+1?2.9:.43);
 if(type==='ghost'&&t.ghostShallow)weight=depth===1?3:2;
 arr.push({plot:p.id,depth,weight});
 }}
 return arr;
}
function weighted(xs,rng){if(!xs.length)return null;let n=rng()*xs.reduce((a,b)=>a+b.weight,0);for(const x of xs){n-=x.weight;if(n<0)return x;}return xs[xs.length-1];}
function spawn(g,t,tokens,type,rng,part=null,preferred=null,chainChance=0){
 if(type==='bat'&&t.powers.includes('bat'))return null;
 const a=slots(g,t,type,tokens);let slot=null;
 if(preferred!==null&&rng()<chainChance){const near=a.filter(x=>x.plot===preferred);if(near.length)slot=near[0];}
 slot=slot||weighted(a,rng);
 if(slot){const token={type,part,plot:slot.plot,depth:slot.depth};
 if(type==='ghost'){const col=slot.plot%COLS,row=Math.floor(slot.plot/COLS);token.gx=Math.max(0,Math.min(COLS-2,col-int(rng,2)));token.gy=Math.max(0,Math.min(ROWS-2,row-int(rng,2)));}
 tokens.push(token);return token;}return null;
}
function populate(g,t,rng){
 const out=[];const order=shuffle([...Array.from({length:Math.min(t.zombies,COUNT*5)},()=>({type:'zombie'})),...['bat','ghost','vampire','spider','witch'].map(type=>({type})),...BONES.filter(b=>!t.bones.includes(b)).map(part=>({type:'skeleton',part}))],rng);
 for(const x of order)spawn(g,t,out,x.type,rng,x.part||null);
 return out;
}
function createMatch(teamCount,rounds,questions,rng=Math.random){
 if(!Number.isInteger(teamCount)||teamCount<2||teamCount>6||!LENGTHS.includes(rounds))throw Error('Invalid setup');
 const groups={E:[],M:[],H:[]};for(const q of questions){(groups[q.level]||groups.M).push(q);}
 for(const level of Object.keys(groups))groups[level]=shuffle(groups[level],rng);
 const pattern=rounds===5?['E','M','M','H','M']:rounds===8?['E','E','M','M','H','M','M','H']:['E','E','M','M','H','M','E','M','H','M','M','H'];
 const queue=pattern.map(level=>groups[level].pop()).filter(Boolean);
 if(queue.length!==rounds)throw Error('Not enough questions');
 return {rng,teams:Array.from({length:teamCount},(_,i)=>newTeam(i)),rounds,questionIndex:0,questions:queue,question:null,start:garden(rng),communal:garden(rng,'communal'),queue:[],turn:null};
}
function nextQuestion(m){if(m.questionIndex>=m.rounds)return null;const q=m.questions[m.questionIndex++];const options=shuffle(q.options,m.rng);m.question={...q,options,correct:options.indexOf(q.options[0])};return m.question;}
function mark(m,ids){m.queue=shuffle([...new Set(ids)].filter(i=>Number.isInteger(i)&&m.teams[i]),m.rng);return m.queue;}
function enterGarden(m,t){
 if(!field(m,t).plots.some(p=>canDig(p,t))){
 if(t.location==='start'){t.location='communal';t.communalTokens=null;}
 if(!m.communal.plots.some(p=>canDig(p,t))){
 // A fresh patch preserves permanent closures in the old garden, but gives the class usable soil.
 m.communal=garden(m.rng,'communal',m.communal.generation+1);
 for(const team of m.teams)team.communalTokens=null;
 }
 }
 return field(m,t);
}
function beginTurn(m){
 if(m.turn||!m.queue.length)return null;
 const team=m.teams[m.queue.shift()],old=team.location, g=enterGarden(m,team);
 let tokens;
 if(g.kind==='communal'){if(!team.communalTokens)team.communalTokens=populate(g,team,m.rng);tokens=team.communalTokens;}
 else tokens=populate(g,team,m.rng);
 const remaining=DIGS-(team.skipNext?1:0);team.skipNext=false;
 m.turn={team:team.id,garden:g.kind,generation:g.generation,remaining,started:false,earned:0,witchLoss:0,cursed:false,tokens,awaiting:null,moved:old!==team.location};
 return m.turn;
}
// A voluntary one-way move is available before a team's first dig, after at
// least half the quiz rounds have been completed. Auto-migration remains unchanged.
function canMoveToCommunal(m){
 const a=m?.turn,t=a&&m.teams[a.team];
 return !!(t&&t.location==='start'&&a.remaining>0&&!a.started&&!a.awaiting&&m.questionIndex>Math.ceil(m.rounds/2));
}
function moveToCommunal(m){
 if(!canMoveToCommunal(m))return false;
 const a=m.turn,t=m.teams[a.team];
 t.location='communal';
 const g=enterGarden(m,t); // refresh a completely unavailable communal patch if needed
 t.communalTokens=t.communalTokens||populate(g,t,m.rng);
 a.garden=g.kind;a.generation=g.generation;a.tokens=t.communalTokens;a.moved=true;
 return true;
}
function markers(m){
 if(!m.turn)return {};
 const turn=m.turn,t=m.teams[turn.team],g=field(m,t),active=turn.tokens.filter(x=>canDig(g.plots[x.plot],t));
 const out={};const add=(id,s)=>{(out[id]||(out[id]=[])).push(s);};
 if(t.powers.includes('zombie')){
 const zombies=active.filter(x=>x.type==='zombie');
 // Stable order within a turn: never reroll a marker without a change in resident population.
 for(const token of zombies.slice(0,Math.min(zombies.length,Math.max(1,Math.floor(t.zombies/2)))))add(token.plot,'zombie');
 }
 if(t.powers.includes('ghost')){
 const a=active.find(x=>x.type==='ghost');
 if(a){const col=a.plot%COLS,row=Math.floor(a.plot/COLS);const x=a.gx??Math.min(col,COLS-2),y=a.gy??Math.min(row,ROWS-2);for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++)add((y+dy)*COLS+x+dx,'ghost');}
 }
 if(t.powers.includes('skeleton'))for(const token of active.filter(x=>x.type==='skeleton'))add(token.plot,'skeleton');
 return out;
}
function lose(t,n){const amount=Math.min(t.score,Math.max(0,Math.floor(n)));t.score-=amount;return amount;}
function earn(t,turn,base){
 const doubled=t.boost;t.boost=false;const gross=base*(doubled?2:1);turn.earned+=gross;
 const totalTax=turn.cursed?Math.floor(turn.earned/2):0,extraTax=totalTax-turn.witchLoss;
 turn.witchLoss=totalTax;const net=gross-extraTax;t.score+=net;
 return {base,gross,delta:net,doubled,cursed:turn.cursed};
}
function treasure(m,t,turn,p){
 const rng=m.rng,available=keys.filter(x=>!t.powers.includes(x));
 // Independent private loot at every depth. The flat power-up chance is independent of depth.
 if(available.length&&rng()<.14){const power=pick(available,rng);t.powers.push(power);if(power==='bat'){t.skipNext=false;for(let i=turn.tokens.length-1;i>=0;i--)if(turn.tokens[i].type==='bat')turn.tokens.splice(i,1);}
 return {kind:'power',id:power,name:POWERS[power].name,description:POWERS[power].description,...earn(t,turn,50)};}
 const jewelChance=Math.min(.72,.10+(p.depth-1)*.145);
 const item=pick(rng()<jewelChance?JEWELS:LOOT,rng);
 return {kind:JEWELS.includes(item)?'jewel':'loot',...item,...earn(t,turn,item.value)};
}
function transfer(m,target){
 const turn=m.turn;if(!turn||!turn.awaiting)return null;
 const t=m.teams[turn.team],other=m.teams[target];if(!other||target===t.id)return null;
 const scoreBefore=t.score,targetBefore=other.score,n=lose(t,turn.awaiting.amount);other.score+=n;turn.awaiting=null;return {delta:-n,target,amount:n,scoreBefore,scoreAfter:t.score,targetBefore,targetAfter:other.score};
}
function dig(m,id){
 const turn=m.turn;if(!turn||turn.remaining<=0||turn.awaiting)return null;
 const t=m.teams[turn.team],g=field(m,t),p=g.plots[id];if(!canDig(p,t))return null;
 const scoreBefore=t.score;turn.started=true;p.depth++;turn.remaining--;
 // Hidden residents do not disappear when another team excavates a layer in the communal garden.
 // If it is still accessible, a resident exposed by that excavation is encountered on this team's next dig.
 const idx=turn.tokens.findIndex(x=>x.plot===id&&x.depth<=p.depth);
 if(idx<0){const found=treasure(m,t,turn,p);return {...found,scoreBefore,scoreAfter:t.score,plot:id,depth:p.depth,remaining:turn.remaining};}
 const token=turn.tokens.splice(idx,1)[0],type=token.type,r={kind:'monster',id:type,name:MONSTERS[type].name,description:MONSTERS[type].desc,delta:0,scoreBefore,plot:id,depth:p.depth};
 const dk=dangerKey(g,p);t.danger[dk]=(t.danger[dk]||0)+1;
 const chain=Math.min(.85,.25+.20*(t.danger[dk]-1)),respawn=(x=type,part=null,prefer=true)=>spawn(g,t,turn.tokens,x,m.rng,part,prefer?id:null,prefer?chain:0);
 switch(type){
 case 'zombie':r.delta=-lose(t,30);t.zombies++;respawn();respawn();r.description='Lose up to 30 points. '+t.zombies+' zombies now haunt your garden.';break;
 case 'bat':if(t.powers.includes(type)){r.description='Your Golden Face Mask scared the bat away!';r.protected=true;}else{const n=Math.min(1,turn.remaining);turn.remaining-=n;if(!n)t.skipNext=true;r.description=n?'The bat steals one more dig.':'The bat steals your first dig next turn.';respawn();}break;
 case 'ghost':r.delta=-lose(t,30);t.ghostShallow=true;respawn(type,null,false);break;
 case 'vampire':if(t.powers.includes(type)){turn.awaiting={amount:25};r.chooseTeam=true;r.description='Stinky Garlic! Choose which team receives up to 25 points.';}else{turn.awaiting={amount:50};const other=pick(m.teams.filter(x=>x.id!==t.id),m.rng);Object.assign(r,transfer(m,other.id));r.description='Team '+(other.id+1)+' receives '+r.amount+' points.';}respawn();break;
 case 'spider':p.closed=true;r.protected=t.powers.includes(type);if(r.protected)r.description='Bug Spray protects you. Other teams cannot dig here.';respawn(type,null,false);break;
 case 'witch':if(t.powers.includes(type)){t.boost=true;r.protected=true;r.description='Love Letter! Your next treasure find is doubled.';}else{turn.cursed=true;const tax=Math.floor(turn.earned/2)-turn.witchLoss;turn.witchLoss+=tax;r.delta=-lose(t,tax);r.description='Half your treasure points this turn are lost.';}respawn();break;
 case 'skeleton':
 if(!t.bones.includes(token.part)){t.bones.push(token.part);t.score+=150;r.boneAward=150;r.delta=150;}
 r.part=token.part;r.name=BONE_NAMES[token.part]+' bone';r.boneCount=t.bones.length;r.description=t.bones.length+' / 4 bones collected. Be careful!';
 if(t.bones.length===4){r.wipe=true;r.name='Skeleton rises!';r.beforeWipe=t.score;r.wipeAmount=lose(t,t.score);r.delta=t.score-scoreBefore;t.bones=[];r.description='All four bones assembled! All points lost. The four bones scatter again.';for(const b of BONES)respawn('skeleton',b,false);}
 break;
 }
 r.remaining=turn.remaining;r.scoreAfter=t.score;return r;
}
function timeout(m){if(!m.turn||m.turn.awaiting||m.turn.remaining<=0)return false;m.turn.started=true;m.turn.remaining--;return true;}
function hasDig(m){return !!m.turn&&m.turn.remaining>0&&field(m,m.teams[m.turn.team]).plots.some(p=>canDig(p,m.teams[m.turn.team]));}
function advanceGardenIfNeeded(m){if(!m.turn||m.turn.remaining<=0)return false;const t=m.teams[m.turn.team],old=field(m,t);if(old.plots.some(p=>canDig(p,t)))return false;
 const g=enterGarden(m,t);m.turn.garden=g.kind;m.turn.generation=g.generation;m.turn.tokens=t.communalTokens||(t.communalTokens=populate(g,t,m.rng));m.turn.moved=true;return true;
}
function endTurn(m){if(!m.turn||m.turn.awaiting)return false;m.turn=null;return true;}
function winners(m){const max=Math.max(...m.teams.map(t=>t.score));return m.teams.filter(t=>t.score===max);}
return {COLS,ROWS,COUNT,DIGS,SECONDS,LENGTHS,COLORS,POWERS,MONSTERS,BONES,BONE_NAMES,LOOT,JEWELS,shuffle,garden,newTeam,canDig,field,danger,createMatch,nextQuestion,mark,beginTurn,canMoveToCommunal,moveToCommunal,markers,dig,transfer,timeout,hasDig,advanceGardenIfNeeded,endTurn,winners,populate};
});
