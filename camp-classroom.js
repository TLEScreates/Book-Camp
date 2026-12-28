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
const scan=()=>{for(const el of document.querySelectorAll('button,a,label,h1,h2,h3,p,.guide-paper,.practice-title>span,.action-help,.hint,.phase-label,.memory-instruction,.mode-info,.touch-round-label,.touch-bottom>span')){if(el.closest('.camp-assist,.camp-context-controls')||el.querySelector('[lang=ko]'))continue;const key=el.textContent.trim(),k=translate(key);if(!k)continue;const s=document.createElement('span');s.lang='ko';s.className='camp-translation';s.textContent=k;el.dataset.campLabel=key;el.append(s);}};
// Instructions are bilingual independently of the live-game Assist switch.
const tutorialAreas='.tutorial,.snow-tutorial,.heist-guide,.guide-shell,.setup,.pizza-time-setup,.touch-setup,.delivery-setup,.frz-setup-wrap,.heist-setup,.garden-menu,.snow-menu,.snow-map-menu,.ingredient-grid,.mode-grid,.pizza-header,body[data-pizza-phase="intro"] .pizza-prompt,.mode-screen,.pixel-title,.play-layout:has(.practice-title)';
Object.assign(labels,{
 'Choose your teams':'팀을 선택하세요','Three chances to dig':'세 번의 발굴 기회','Risk versus reward':'위험과 보상','Creatures of the night':'밤의 괴물들','Four bones':'네 개의 뼈','Permanent treasures':'특별한 보물','The communal garden':'공동 정원','Highest score wins':'점수가 가장 높은 팀이 이겨요',
 'How to play Farmyard Frenzy':'팜야드 프렌지 게임 방법','Normal mode':'일반 모드','Hard mode':'어려운 모드','Next →':'다음','Previous':'이전','‹ Setup':'게임 설정','Start cooking →':'요리 시작','Play again':'다시 하기','Back to book hub':'책 메뉴로 돌아가기','Game setup':'게임 설정','Finish game →':'게임 종료','Skip (−5s) →':'건너뛰기 (−5초)','See results →':'결과 보기','Image shown':'그림 공개 완료','Dig for treasure. Beware the monsters! · 2–6 teams':'보물을 찾아요. 괴물을 조심하세요! · 2~6팀','Put the apple in the food basket.':'사과를 음식 바구니에 넣으세요.',
 '1. Read your question':'1. 문제를 읽어요','2. Add the sauce':'2. 소스를 넣어요','3. Tap the right amount':'3. 알맞은 개수만큼 눌러요','4. Wrong topping? Yuck!':'4. 잘못된 토핑? 으악!','5. Complete the order':'5. 주문을 완성해요',
 'Choose your game':'게임을 선택하세요','Choose your battle':'대결 방식을 선택하세요','Choose an animal':'동물을 선택하세요','Skip':'건너뛰기','Close ×':'닫기','Ready!':'준비!','Seconds':'초','seconds':'초','Drag an animal':'동물을 끌어서 옮기세요','Work with a partner':'친구와 함께 하세요','Line up the animals':'동물을 줄 세우세요','Tap a switch':'스위치를 누르세요','Drag or tap to place.':'끌거나 눌러 옮기세요.','Two people can drag at once.':'두 명이 동시에 옮길 수 있어요.','Use the numbered spots.':'번호가 있는 곳을 사용하세요.','Tap to change the switch.':'스위치를 눌러 바꾸세요.'

});
const markTutorials=()=>{for(const el of document.querySelectorAll(tutorialAreas))el.classList.add('camp-always-ko');};
const context=document.createElement('div');context.className='camp-context-controls';context.setAttribute('aria-label','Teacher controls');host.append(context);
// Only teacher actions are mirrored: the game board, team targets, quiz answers
// and student drag/touch controls remain exactly where the game places them.
const teacherSelectors=[
 '.toolbar button','.memory-controls button','.touch-bottom button','.touch-winner button','.pizza-finish .actions button',
 '.delivery-footer-controls button','.quiz-actions button','.award-shortcuts button','.winner-actions button',
 '.battle-footer button','.quiz-controls button','.mark-go button','.song-options button','.power-card button','.win-controls button','.coin-panel button',
 '.snow-footer-actions button','.snow-dialog-actions button','.snow-center-dialog button',
 '.garden-game .modal-actions button','.garden-game .next-line button','.garden-game .turn-modal button','.garden-game .result-modal button','button[data-act="close-inventory"]','.garden-game .winner-modal button',
 '.game-overlay .modal-actions button','.action-buttons button','.action-bar button','.practice-title button',
 '.tutorial-nav button','.tutorial-footer button','.tutorial-foot button','.snow-tutorial-nav button','.guide-nav button','.farm-guide-pager button',
 '.menu-actions button','.mode-back button','.snow-map-foot button','.end-screen .actions button','.guide-footer nav a','.win-controls a','.winner-actions a','.pizza-finish .actions a','.end-screen .actions a','.setup-footer button','.setup-actions button','.time-setup-actions button','.frz-setup-actions button','.touch-setup-copy>button','.delivery-setup .start-race','.setup-start button','.snow-menu-buttons button','.title-options button','.battle-win button',
 'button#start','button#exit-practice','button#practice-skip',
 'button[data-action="question"]','button[data-action="reveal"]','button[data-action="accept"]','button[data-action="next"]','button[data-action="start"]','button[data-action="guide"]','button[data-act="question"]','button[data-act="next"]','button[data-act="reveal"]','button[data-act="accept"]','button[data-act="all"]','button[data-act="none"]','button[data-act="play"]','button[data-act="tutorial"]','button[data-act="setup"]','button[data-act="tut-back"]','button[data-act="tut-next"]',
 '.pizza-question button[data-action="clear"]','.heist-win button','.win-actions button'
].join(',');
const teamSelector='button[data-act="mark"],button[data-action="team"],button[data-action="correct"]';
const proxies=new Map();
const visible=el=>!el.closest('[hidden]')&&!el.closest('.camp-tools')&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el.parentElement).display!=='none';
function syncTeacherControls(){
 const overlays=[...document.querySelectorAll('.game-overlay,.snow-overlay,.arena-overlay,.delivery-overlay,.garden-game .overlay')].filter(el=>!el.closest('[hidden]')&&getComputedStyle(el).display!=='none');
 const modal=overlays.at(-1);
 const originals=[...document.querySelectorAll(teacherSelectors+','+teamSelector)].filter(el=>visible(el)&&(!modal||modal.contains(el)));
 for(const [source,proxy] of proxies){if(!originals.includes(source)){source.classList.remove('camp-context-source');proxy.remove();proxies.delete(source);}}
 for(const source of originals){
  let proxy=proxies.get(source);
  if(!proxy){proxy=document.createElement('button');proxy.type='button';proxy.className='camp-context-button';if(source.matches(teamSelector))proxy.classList.add('camp-team-action');context.append(proxy);proxies.set(source,proxy);
   proxy.addEventListener('click',()=>{if(source.isConnected&&!source.disabled&&source.getAttribute('aria-disabled')!=='true')source.click()});source.classList.add('camp-context-source');if(document.activeElement===source&&window.matchMedia?.('(min-width:1024px) and (min-height:520px) and (orientation:landscape)').matches)proxy.focus({preventScroll:true});}
  const signature=source.innerHTML;
  if(proxy.dataset.sourceMarkup!==signature){proxy.dataset.sourceMarkup=signature;proxy.innerHTML=signature;for(const image of proxy.querySelectorAll('img,svg'))image.remove();}
  const disabled=!!source.disabled||source.getAttribute('aria-disabled')==='true';if(proxy.disabled!==disabled)proxy.disabled=disabled;
  proxy.classList.toggle('camp-always-ko',!!source.closest('.camp-always-ko'));
  const pressed=source.getAttribute('aria-pressed');if(pressed!==null&&proxy.getAttribute('aria-pressed')!==pressed)proxy.setAttribute('aria-pressed',pressed);
 }
}
function guidePager(){
 const guide=document.querySelector('.guide-shell .guide-content');if(!guide)return;
 const steps=[...guide.querySelectorAll('.guide-step')];if(steps.length<2)return;
 const nav=document.createElement('div');nav.className='farm-guide-pager';let page=0;
 const back=document.createElement('button'),next=document.createElement('button'),count=document.createElement('strong');
 back.type=next.type='button';back.innerHTML='‹ Previous <span lang="ko" class="camp-translation">이전</span>';next.innerHTML='Next → <span lang="ko" class="camp-translation">다음</span>';count.setAttribute('aria-live','polite');nav.append(back,count,next);guide.after(nav);
 const draw=()=>{steps.forEach((step,i)=>step.hidden=i!==page);back.disabled=page===0;next.disabled=page===steps.length-1;count.textContent=(page+1)+' / '+steps.length;};
 back.addEventListener('click',()=>{page=Math.max(0,page-1);draw()});next.addEventListener('click',()=>{page=Math.min(steps.length-1,page+1);draw()});draw();
}
guidePager();
const update=()=>{markTutorials();scan();syncTeacherControls();};
update();let queued=false;
new MutationObserver(records=>{if(records.every(r=>context.contains(r.target)))return;if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;update()})}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','disabled','aria-disabled','aria-pressed']});
})();
