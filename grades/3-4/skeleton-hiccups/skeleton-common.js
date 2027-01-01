/* Shared presentation, safe timers and lightweight original sound cues. */
window.SkUI=(()=>{
'use strict';
const app=document.getElementById('sk-app'),base='../../../assets/kawaii/',art=base+'skeleton-revamp/';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ko=s=>'<span class="sk-ko" lang="ko">'+escape(s)+'</span>';
const bi=(en,k)=>escape(en)+' '+ko(k);
const img=(id,alt='',cls='')=>'<img class="'+cls+'" src="'+art+id+'.webp" alt="'+escape(alt)+'" draggable="false">';
const bone=(b,alt='',cls='')=>'<img src="'+base+b.dir+'/'+b.id+'.webp" alt="'+escape(alt)+'" class="'+cls+'" draggable="false">';
const fossil=id=>'<img src="'+base+'fossils/'+id+'.webp" alt="" draggable="false">';
const button=(en,k,action,cls='sk-primary')=>'<button type="button" class="'+cls+'" data-action="'+action+'">'+bi(en,k)+'</button>';
const choices=(key,items,selected)=>'<div class="sk-options" role="group">'+items.map(([v,en,k])=>'<button class="sk-option" type="button" data-setting="'+key+'" data-value="'+v+'" aria-pressed="'+(String(v)===String(selected))+'"><strong>'+escape(en)+'</strong>'+ko(k)+'</button>').join('')+'</div>';
let callbacks=new Set(),intervals=new Set(),epoch=0;
function clear(){epoch++;for(const n of callbacks)clearTimeout(n);for(const n of intervals)clearInterval(n);callbacks.clear();intervals.clear()}
function later(ms,fn){const e=epoch;const n=setTimeout(()=>{callbacks.delete(n);if(e===epoch)fn()},ms);callbacks.add(n);return n}
function every(ms,fn){const n=setInterval(fn,ms);intervals.add(n);return n}
function stop(n){clearInterval(n);intervals.delete(n);clearTimeout(n);callbacks.delete(n)}
function view(v){document.body.dataset.view=v;document.getElementById('restart').hidden=!['game','round'].includes(v);document.getElementById('teacher-end').hidden=!['game','round'].includes(v);document.getElementById('header-status').textContent=''}
function status(s){document.getElementById('header-status').textContent=s}
function setup(title,kicker,illustration,copy,settings,action='Start game'){
 clear();view('setup');
 const setupArt=illustration==='surgery-art'
 ? img('doctor','','sa-character')+img('patient','','sa-patient')+img('ice','','sa-small')+img('bandage','','sa-lower')
 : img('prospector','','sa-character')+(illustration==='trouble-art'?'<img class="sa-large" src="'+base+'fossils/skull.webp" alt=""><img class="sa-small" src="'+base+'fossils/ribs.webp" alt="">':'<img class="sa-large" src="'+base+'bones/skull.webp" alt=""><img class="sa-small" src="'+base+'bones/hand.webp" alt="">'+img('basket','','sa-lower'));
 app.innerHTML='<div class="sk-setup camp-always-ko"><div class="sk-setup-art '+illustration+'"><div class="sk-art-sprites" aria-hidden="true">'+setupArt+'</div><div class="sk-art-copy"><h2>'+title+'</h2><p>'+kicker+'</p></div></div><section class="sk-settings"><div class="sk-settings-intro"><h2>'+bi('Game settings','게임 설정')+'</h2><p>'+copy+'</p></div>'+settings+'<div class="sk-setup-actions">'+button('How to play','게임 방법','guide','sk-secondary')+button(action,'게임 시작','start')+'</div></section></div>';
}
function guide(slides,index){view('guide');const s=slides[index];app.innerHTML='<section class="sk-guide camp-always-ko"><div class="sk-guide-top"><h2>'+s.title+'</h2><b>'+(index+1)+' / '+slides.length+'</b></div><div class="sk-guide-visual">'+s.art+'</div><div class="sk-guide-text">'+s.text+'</div><div class="sk-guide-nav">'+button(index?'Back':'Settings',index?'이전':'설정',index?'prev-guide':'setup','sk-secondary')+'<div class="sk-guide-dots">'+slides.map((_,i)=>'<i class="'+(i===index?'active':'')+'"></i>').join('')+'</div>'+button(index===slides.length-1?'Play':'Next',index===slides.length-1?'시작':'다음',index===slides.length-1?'start':'next-guide')+'</div></section>'}
function result(title,desc,content){clear();view('done');app.innerHTML='<section class="sk-result camp-always-ko">'+img('doctor','','sk-result-mascot')+'<h2>'+title+'</h2><p>'+desc+'</p>'+content+'<div class="sk-result-actions">'+button('Game settings','게임 설정','setup','sk-secondary')+button('Play again','다시 하기','start')+'</div></section>'}
function scoreCard(side,score,label=''){return '<div class="sk-score team-'+side+'"><div>'+bi('Team '+(side+1),(side+1)+'팀')+'<small>'+label+'</small></div><b>'+score+'</b></div>'}
let fx=true,context;
try{fx=localStorage.getItem('skeleton-arcade-effects')!=='off'}catch{}
const effects=document.getElementById('effects');function sync(){effects.textContent=fx?'Effects on':'Effects off';effects.setAttribute('aria-pressed',String(fx))}
effects.onclick=()=>{fx=!fx;try{localStorage.setItem('skeleton-arcade-effects',fx?'on':'off')}catch{}sync();if(fx)sound('good')};sync();
function sound(kind){if(!fx)return;try{context ||= new (window.AudioContext||window.webkitAudioContext)();if(context.state==='suspended')context.resume().catch(()=>{});const t=context.currentTime;
 const notes={good:[523,783],wrong:[235],win:[523,659,783,1047],dig:[340,510],tick:[440],ready:[660]}[kind]||[440];
 notes.forEach((f,i)=>{let o=context.createOscillator(),g=context.createGain(),at=t+i*.075;o.type=kind==='wrong'?'triangle':'sine';o.frequency.setValueAtTime(f,at);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.042,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+.11);o.connect(g).connect(context.destination);o.start(at);o.stop(at+.12)})}catch{}}
function burst(el,x=50,y=50,kind='good'){const effect=document.createElement('span');effect.className='sk-burst '+kind;effect.style.left=x+'%';effect.style.top=y+'%';effect.textContent=kind==='wrong'?'×':'✦';el.append(effect);later(800,()=>effect.remove())}
function confetti(){return '<div class="sk-confetti" aria-hidden="true">'+Array.from({length:28},(_,i)=>'<i style="--x:'+((i*37.73)%100)+'%;--d:'+((i%8)*.08)+'s;--c:'+['#ffcb64','#8ddbc4','#f69baa','#a9a0e9'][i%4]+'"></i>').join('')+'</div>'}
window.addEventListener('pagehide',clear);
document.addEventListener('dragstart',e=>e.preventDefault());
return {app,base,art,escape,ko,bi,img,bone,fossil,button,choices,clear,later,every,stop,view,status,setup,guide,result,scoreCard,sound,burst,confetti};
})();
