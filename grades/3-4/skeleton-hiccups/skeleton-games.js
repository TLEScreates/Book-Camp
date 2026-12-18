/* Classroom games: no network calls; all assets and question banks are local. */
(() => {
'use strict';
const ASSET = '../../../assets/';
const bones = [
 ['skull','Skull','머리뼈'],
 ['ribs','Ribs','갈비뼈'],
 ['spine','Spine','척추'],
 ['pelvis','Hip bone','골반뼈'],
 ['femur','Thigh bone','허벅지뼈'],
 ['lower-leg','Lower leg bones','아랫다리뼈'],
 ['humerus','Upper arm bone','위팔뼈'],
 ['forearm','Forearm bones','아래팔뼈'],
 ['hand','Hand bones','손뼈'],
 ['foot','Foot bones','발뼈'],
 ['shoulder','Shoulder blade','어깨뼈'],
 ['jaw','Jawbone','턱뼈'],
].map(([id,en,ko])=>({id,en,ko,src:ASSET+'bones/'+id+'.webp'}));
const creatures = [
 ['cat','Cat','고양이'],['elephant','Elephant','코끼리'],['giraffe','Giraffe','기린'],
 ['crocodile','Crocodile','악어'],['penguin','Penguin','펭귄'],['dragon','Dragon','용'],
 ['dog','Dog','개'],['horse','Horse','말'],['rabbit','Rabbit','토끼'],['snake','Snake','뱀'],
 ['turtle','Turtle','거북이'],['trex','T. rex','티라노사우루스']
].map(([id,en,ko])=>({id,en,ko,src:ASSET+'creatures/'+id+'-skeleton.webp',real:ASSET+'creatures/'+id+'-living.webp'}));
const fossils = ['skull','ribs','thigh','claw','footprint','plate','vertebra','tail','horn','hand'].map(id=>({id,src:ASSET+'fossils/'+id+'.webp'}));
const modes = {
 'guess-the-bone':{title:'Guess the Bone',pool:bones,preview:bones[1].src,prompt:'What bone is it?',kprompt:'무슨 뼈일까요?',instructions:'Watch the image slowly become clear. Write the number of the answer on your whiteboard.',kinstructions:'그림을 보고 정답 번호를 화이트보드에 쓰세요.',rounds:[6,10,12],def:10},
 'bone-trouble':{title:'Bone Trouble',pool:fossils,preview:fossils[0].src,prompt:'Remember the bones!',kprompt:'화석과 번호를 기억하세요!',instructions:'Remember all ten fossils and their numbers. When one disappears, write its number on your whiteboard.',kinstructions:'화석과 번호를 기억하고 사라진 화석의 번호를 쓰세요.',rounds:[5,8,10],def:8},
 'guess-the-creature':{title:'Guess the Creature',pool:creatures,preview:creatures[2].src,prompt:'What creature is it?',kprompt:'어떤 동물일까요?',instructions:'Look at the skeleton. Write the number of the animal or fantasy creature on your whiteboard.',kinstructions:'뼈를 보고 정답 번호를 화이트보드에 쓰세요.',rounds:[6,10,12],def:10}
};
const mode = document.body.dataset.game, config=modes[mode], play=document.getElementById('play');
const progress=document.getElementById('progress'), roundLabel=document.getElementById('round'), restart=document.getElementById('restart');
let total=config.def, questions=[], round=0, phase='setup', answer=null, options=[], digItems=[], missingId='', imageTimer=null;
const $=(s,root=document)=>root.querySelector(s);
const shuffle=arr=>{const out=arr.slice();for(let n=out.length-1;n>0;n--){const i=Math.floor(Math.random()*(n+1));[out[n],out[i]]=[out[i],out[n]]}return out};
function korean(text){return '<span class="korean" lang="ko">'+text+'</span>'}
function prompt(en,ko){return '<h2 class="round-prompt">'+en+' '+korean(ko)+'</h2>'}
function htmlImg(src,alt='',className=''){return '<img src="'+src+'" alt="'+alt+'" class="'+className+'" draggable="false">'}
function setView(html){play.innerHTML=html;play.scrollTop=0;document.querySelectorAll('[data-main]').forEach(b=>b.addEventListener('click',advance));}
function toolbar(hint,main,secondary=''){return '<div class="toolbar"><span class="hint">'+hint+'</span><div class="actions">'+secondary+'<button class="primary" data-main>'+main+' <span aria-hidden="true">→</span></button></div></div>'}
function setProgress(show=true){
 roundLabel.hidden=!show;progress.hidden=!show;restart.hidden=!show;
 if(show){roundLabel.textContent='Round '+(round+1)+' / '+total;$('.progress-fill').style.width=((round+1)/total*100)+'%'}
}
function setup(){
 phase='setup';clearTimeout(imageTimer);setProgress(false);
 setView('<div class="setup"><div class="setup-art">'+htmlImg(config.preview,'Game preview')+'</div><div><h2>How to play</h2><p>'+config.instructions+korean(config.kinstructions)+'</p><label>Number of rounds</label><div class="settings" role="group" aria-label="Number of rounds">'+config.rounds.map(n=>'<button class="setting-button" data-count="'+n+'" aria-pressed="'+(n===total)+'">'+n+'</button>').join('')+'</div><button class="primary" id="start">Start game <span aria-hidden="true">→</span></button></div></div>');
 document.querySelectorAll('[data-count]').forEach(btn=>btn.addEventListener('click',()=>{total=Number(btn.dataset.count);document.querySelectorAll('[data-count]').forEach(b=>b.setAttribute('aria-pressed',b===btn?'true':'false'))}));
 $('#start').addEventListener('click',start);
}
function start(){
 round=0;
 // No repeated correct answer within a game. The simpler words appear first on short bone rounds.
 if(mode==='guess-the-bone' && total===6)questions=shuffle(bones.filter(x=>['skull','ribs','spine','pelvis','hand','foot'].includes(x.id)));
 else questions=shuffle(config.pool).slice(0,total);
 // Preload question assets (works from file:// as well as GitHub Pages).
 config.pool.forEach(item=>{new Image().src=item.src;if(item.real)new Image().src=item.real});
 beginRound();
}
function beginRound(){
 clearTimeout(imageTimer);
 answer=questions[round];phase='question';setProgress();
 if(mode==='bone-trouble'){
   const shuffledNumbers=shuffle([1,2,3,4,5,6,7,8,9,10]);
   digItems=shuffle(fossils).map((item,i)=>({...item,number:shuffledNumbers[i],angle:[-9,8,-6,10,0,7,-10,6,-4,5][i],dy:[3,-5,7,-4,3,-4,4,-5,3,-3][i]}));
   missingId=answer.id;drawDig();return;
 }
 const lookalikes={femur:'humerus',humerus:'femur','lower-leg':'forearm',forearm:'lower-leg'};
 const wrong=shuffle(config.pool.filter(item=>item.id!==answer.id&&(mode!=='guess-the-bone'||item.id!==lookalikes[answer.id]))).slice(0,3);
 options=shuffle([answer,...wrong]);drawQuiz();
}
function choicesMarkup(revealed=false){
 return '<div class="choice-list" role="list" aria-label="Answer choices">'+options.map((item,i)=>{
   let cls='choice', check='';
   if(revealed){cls+=item.id===answer.id?' correct':' incorrect';if(item.id===answer.id)check='<span class="answer-check" aria-label="Correct">✓</span>'}
   return '<div class="'+cls+'" role="listitem"><span class="choice-number">'+(i+1)+'</span><span class="choice-label"><span class="english">'+item.en+'</span>'+korean(item.ko)+'</span>'+check+'</div>';
 }).join('')+'</div>';
}
function drawQuiz(){
 const revealed=phase==='revealed';
 if(revealed&&mode==='guess-the-creature'){
   const correctNumber=options.findIndex(item=>item.id===answer.id)+1;
   setView(prompt('Answer: '+correctNumber+'. '+answer.en,answer.ko)+'<div class="quiz-layout"><div class="pair-panel"><div class="pair-card">'+htmlImg(answer.src,answer.en+' skeleton')+'<div class="pair-caption">Skeleton '+korean('뼈')+'</div></div><div class="pair-card">'+htmlImg(answer.real,answer.en)+'<div class="pair-caption">'+answer.en+' '+korean(answer.ko)+'</div></div></div></div>'+toolbar('Check your whiteboards.',round===total-1?'Finish':'Next round'));
   return;
 }
 const imageClass=(mode==='guess-the-bone'&&!revealed)?'mystery-image':'';
 const heading=revealed?'Answer: '+(options.findIndex(item=>item.id===answer.id)+1)+'. '+answer.en:config.prompt;
 setView(prompt(heading,revealed?answer.ko:config.kprompt)+'<div class="quiz-layout"><div class="image-panel">'+htmlImg(answer.src,revealed?answer.en:'Mystery illustration',imageClass)+'</div>'+choicesMarkup(revealed)+'</div>'+toolbar(revealed?'Check your whiteboards.':'Write 1, 2, 3 or 4.',revealed?(round===total-1?'Finish':'Next round'):'Reveal answer',(!revealed&&mode==='guess-the-bone')?'<button class="secondary" id="clear-image">Show image</button>':''));
 const clear=$('#clear-image');if(clear)clear.addEventListener('click',()=>{$('.mystery-image').classList.add('clear');clear.disabled=true;clear.textContent='Image shown'});
}
function drawDig(){
 const missing=digItems.find(item=>item.id===missingId);
 const memorize=phase==='question',hidden=phase==='missing',reveal=phase==='revealed';
 const heading=memorize?prompt(config.prompt,config.kprompt):hidden?prompt('Which number is missing?','어떤 번호가 사라졌나요?'):prompt('Answer: '+missing.number,'정답: '+missing.number+'번');
 const board='<div class="dig-board" aria-label="'+(memorize?'Ten numbered fossils':hidden?'One fossil is missing':'Missing fossil revealed')+'">'+digItems.map(item=>{
   const vanished=hidden&&item.id===missingId,highlight=reveal&&item.id===missingId;
   const tag=memorize||reveal?'<span class="tag">'+item.number+'</span>':'';
   return '<div class="fossil'+(vanished?' missing':'')+(highlight?' highlight':'')+'" style="--angle:'+item.angle+'deg;--dy:'+item.dy+'px">'+(vanished?'':htmlImg(item.src,'Fossil'))+tag+'</div>';
 }).join('')+'</div>';
 setView(heading+board+toolbar(memorize?'Look carefully at the numbers.':hidden?'Write the missing number (1–10).':'The missing fossil was number '+missing.number+'.',memorize?'Hide a bone':hidden?'Reveal answer':round===total-1?'Finish':'Next round'));
}
function advance(){
 if(phase==='setup'||phase==='done')return;
 if(mode==='bone-trouble'&&phase==='question'){phase='missing';drawDig();return;}
 if(phase==='question'||phase==='missing'){phase='revealed';if(mode==='bone-trouble')drawDig();else drawQuiz();return;}
 if(phase==='revealed'){
   if(round+1>=total){finish();return}
   round++;beginRound();
 }
}
function finish(){
 phase='done';setProgress(false);
 setView('<div class="end-screen"><div class="end-mark" aria-hidden="true">✦</div><h2>Well done!</h2><p>'+korean('잘했어요!')+'<br>You completed '+total+' rounds.</p><div class="actions"><button class="primary" id="again">Play again</button><a class="secondary" href="index.html">Back to book hub</a></div></div>');
 $('#again').addEventListener('click',setup);
}
restart.addEventListener('click',()=>{if(phase!=='setup'&&confirm('Restart this game? The current rounds will be lost.'))setup()});
document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('button,a,input,select,textarea'))return;if(e.code==='Space'||e.key==='ArrowRight'){if(phase!=='setup'&&phase!=='done'){e.preventDefault();advance()}}});
setup();
})();
