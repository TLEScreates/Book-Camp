/* Offline classroom preferences; CSS changes apply on the current screen, no render/reset required. */
(() => {
'use strict';
const key='book-camp-korean-assist',root=document.documentElement;
let assist=false;
try{assist=localStorage.getItem(key)==='on'}catch(e){}
const apply=()=>{root.dataset.campAssist=assist?'on':'off';if(toggle){toggle.setAttribute('aria-pressed',String(assist));toggle.textContent=assist?'KR Assist: On':'KR Assist: Off';}document.dispatchEvent(new CustomEvent('camp-assist-change',{detail:assist}));};
const host=document.querySelector('.top-actions,.snow-actions,.garden-actions,.heist-nav,.game-tools,.farm-header nav');
let toggle=null;
if(!host)return;
document.body.classList.add('camp-game');
host.classList.add('camp-tools');
toggle=document.createElement('button');toggle.type='button';toggle.className='camp-assist';toggle.title='Korean assistance · 한국어 도움말';host.append(toggle);
toggle.addEventListener('click',()=>{assist=!assist;try{localStorage.setItem(key,assist?'on':'off')}catch(e){}apply()});
window.addEventListener('storage',e=>{if(e.key===key){assist=e.newValue==='on';apply()}});
window.addEventListener('pageshow',()=>{try{assist=localStorage.getItem(key)==='on'}catch(e){}apply()});
apply();
const labels={'Book hub':'책 메뉴','‹ Book hub':'책 메뉴','Full screen':'전체 화면','Exit full screen':'전체 화면 종료','Restart':'다시 시작','How to play':'게임 방법','Play':'시작','Start game':'게임 시작','Start game →':'게임 시작','Number of rounds':'라운드 수','Number of teams':'팀 수','Number of players':'인원 수','Difficulty':'난이도','Easy':'쉬움','Medium':'보통','Hard':'어려움','Next question →':'다음 문제','First question →':'첫 문제','Reveal answer':'정답 공개','Reveal answer →':'정답 공개','Next round':'다음 라운드','Next round →':'다음 라운드','Finish':'끝내기','All Correct':'모두 정답','All Wrong':'모두 오답','Accept':'확인','Accept →':'확인','Write 1, 2, 3 or 4.':'정답 번호를 쓰세요.','Check your whiteboards.':'화이트보드를 확인하세요.','Show image':'그림 보기','Remember the toppings!':'토핑을 기억하세요!','Choose a game':'게임을 선택하세요','Game settings':'게임 설정','Try practice':'연습하기','Start turn →':'차례 시작','Skip practice →':'연습 건너뛰기','Exit practice':'연습 종료','Sound on':'소리 켜짐','Sound off':'소리 꺼짐','Music on':'음악 켜짐','Music off':'음악 꺼짐','Effects':'효과음','Music':'음악','Get ready to work!':'일할 준비를 하세요!','Read the instructions. Work together. Build a fair world for the animals!':'지시를 읽고 함께 동물들의 세상을 만들어요!','Read carefully, share the screen and race the clock. Earn one point per completed task.':'잘 읽고 화면을 나누어 쓰세요. 과제를 완료하면 1점을 얻어요.','Answer the question':'문제를 풀어요','Try another question':'다른 문제를 풀어요','Get ready for the next question.':'다음 문제를 준비하세요.'};
Object.assign(labels,{"Answer time":"정답을 쓸 시간","How long do pupils have to answer each question?":"문제마다 정답을 쓸 시간은 몇 초인가요?","10 seconds to remember the pizza. When the answer timer ends, reveal the answer when everyone is ready.":"피자를 10초 동안 기억하세요. 시간이 끝나면 모두 준비됐을 때 정답을 공개하세요.","Which topping is missing?":"어떤 토핑이 사라졌나요?","The missing topping!":"사라진 토핑!","The missing toppings!":"사라진 토핑들!","Write the missing number on your whiteboard.":"화이트보드에 사라진 토핑의 번호를 쓰세요.","2–10 toppings · 1 disappears · 10 seconds to memorise":"토핑 2~10개 · 1개가 사라져요 · 10초 동안 기억하세요","5–10 toppings · 2 or 3 disappear · 10 seconds to memorise":"토핑 5~10개 · 2~3개가 사라져요 · 10초 동안 기억하세요","Play game →":"게임 시작","Wait for the topping!":"토핑이 나올 때까지 기다리세요!","Skip round":"라운드 건너뛰기","Game length":"게임 길이","Game mode":"게임 방식","Goal":"목표","Back":"뒤로","‹ Back":"뒤로","Play →":"시작","Pause":"일시 정지","Resume":"계속하기","End game":"게임 종료","Clear":"선택 취소","All correct":"모두 정답","All wrong":"모두 오답","♫ Music on":"음악 켜짐","♫ Music off":"음악 꺼짐"});
const translate=key=>labels[key]||(/^Which [23] toppings are missing\?$/.test(key)?key.match(/\d/)[0]+"개의 어떤 토핑이 사라졌나요?":/^Write [23] missing numbers on your whiteboard\.$/.test(key)?"화이트보드에 사라진 토핑 "+key.match(/\d/)[0]+"개의 번호를 쓰세요.":null);
const scan=()=>{for(const el of document.querySelectorAll('button,a,label,h1,h2,h3,p,.hint,.phase-label,.memory-instruction,.mode-info,.touch-round-label,.touch-bottom>span')){if(el.closest('.camp-assist,.camp-always-ko')||el.querySelector('[lang=ko]'))continue;const key=el.textContent.trim(),k=translate(key);if(!k)continue;const s=document.createElement('span');s.lang='ko';s.className='camp-translation';s.textContent=k;el.dataset.campLabel=key;el.append(s);}};
scan();let queued=false;new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;scan()})}}).observe(document.body,{childList:true,subtree:true});
})();
