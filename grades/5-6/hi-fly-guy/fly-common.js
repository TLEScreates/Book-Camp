(function(root){
'use strict';
const D=root.FlyData,C=root.FlyCore,A=root.FlyArt,view=document.getElementById('fly-view'),teacher=document.getElementById('teacher-actions');
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const kr=s=>s?'<span lang="ko" class="kr">'+esc(s)+'</span>':'',pair=(en,ko)=>esc(en)+kr(ko);
const img=(name,alt='',cls='')=>'<img class="'+cls+'" src="'+A.path+name+'.webp?v=20270102-2" alt="'+esc(alt)+'" draggable="false">';
const btn=(action,en,ko='',cls='',extra='')=>'<button type="button" class="fly-btn '+cls+'" data-go="'+action+'" '+extra+'>'+pair(en,ko)+'</button>';
const teamStyle=i=>'--team:'+D.teams[i];
const teamName=i=>'Team '+(i+1),teampair=i=>pair(teamName(i),(i+1)+'팀');
const title=(en,ko,detail='',dk='')=>'<header class="screen-heading"><div><h1>'+pair(en,ko)+'</h1>'+(detail?'<p>'+pair(detail,dk)+'</p>':'')+'</div></header>';
const field=(label,k,options,active,key)=>'<div class="setting-field" data-field="'+key+'"><h3>'+pair(label,k)+'</h3><div class="setting-options">'+options.map(([value,en,ko])=>btn('setting',en,ko,String(value)===String(active)?'selected':'','data-key="'+key+'" data-value="'+value+'" aria-pressed="'+(String(value)===String(active))+'"')).join('')+'</div></div>';
const stars=(n,max=5)=>'<span class="star-row" aria-label="'+n+' out of '+max+' stars">'+Array.from({length:max},(_,i)=>'<span class="'+(i<n?'earned':'')+'">★</span>').join('')+'</span>';
let assist=false;try{assist=localStorage.getItem('book-camp-korean-assist')==='on';}catch(_){}
const assistBtn=document.getElementById('kr-toggle');
function applyAssist(){document.documentElement.dataset.campAssist=assist?'on':'off';assistBtn.textContent=assist?'KR Assist: On':'KR Assist: Off';assistBtn.setAttribute('aria-pressed',String(assist));}
assistBtn.addEventListener('click',()=>{assist=!assist;try{localStorage.setItem('book-camp-korean-assist',assist?'on':'off');}catch(_){}applyAssist();});applyAssist();
window.addEventListener('storage',e=>{if(e.key==='book-camp-korean-assist'){assist=e.newValue==='on';applyAssist();}});
let audioCtx=null,music=null,unlocked=false,vol=25,fx=70,sound=true,voice=true,lastVoice=0;
try{let p=JSON.parse(localStorage.getItem('fly-guy-sound')||'null');if(p){vol=C.clamp(Number(p.vol)||0,0,100);fx=C.clamp(Number(p.fx)||0,0,100);sound=p.sound!==false;voice=p.voice!==false;}}catch(_){}
const mi=document.getElementById('music-volume'),fi=document.getElementById('effects-volume'),so=document.getElementById('sound-toggle'),vo=document.getElementById('voice-toggle');mi.value=vol;fi.value=fx;
function syncSound(){if(vo){vo.textContent=voice?'Voice on':'Voice off';vo.setAttribute('aria-pressed',String(voice));}if(!sound||!voice)stopVoice();so.textContent=sound?'Sound on':'Sound off';so.setAttribute('aria-pressed',String(sound));if(music){music.volume=sound?vol*.006:0;if(unlocked&&sound&&vol>0&&!document.hidden)music.play().catch(()=>{});else music.pause();}try{localStorage.setItem('fly-guy-sound',JSON.stringify({vol,fx,sound,voice}));}catch(_){}}
function unlock(){if(unlocked)return;unlocked=true;try{audioCtx=new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume().catch(()=>{});}catch(_){}if(typeof Audio==='function'){music=new Audio(A.path+'theme.mp3');music.loop=true;}syncSound();}
document.addEventListener('pointerdown',unlock,{once:true});document.addEventListener('keydown',unlock,{once:true});document.addEventListener('visibilitychange',syncSound);
vo?.addEventListener('click',()=>{unlock();voice=!voice;syncSound();if(voice)say('Voice on',true);});
so.addEventListener('click',()=>{unlock();sound=!sound;syncSound();});mi.addEventListener('input',()=>{unlock();vol=+mi.value;syncSound();});fi.addEventListener('input',()=>{fx=+fi.value;syncSound();});syncSound();
function stopVoice(){try{window.speechSynthesis?.cancel();}catch(_){}}
function say(text,priority=false){if(!sound||!voice||!unlocked||!fx||!window.speechSynthesis||!window.SpeechSynthesisUtterance||document.hidden)return;try{const synth=window.speechSynthesis,now=Date.now();if(!priority&&(synth.speaking||synth.pending||now-lastVoice<800))return;if(priority)synth.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=1.06;u.pitch=1.03;u.volume=fx/100;const voices=synth.getVoices(),chosen=voices.find(v=>v.localService&&/^en-GB/i.test(v.lang))||voices.find(v=>v.localService&&/^en/i.test(v.lang));if(chosen)u.voice=chosen;synth.speak(u);lastVoice=now;}catch(_){}}
window.addEventListener('pagehide',stopVoice);
function sfx(kind){if(!sound||!unlocked||!audioCtx||!fx)return;try{const notes={good:[587,784],bad:[277,207],ready:[440,587],start:[392,523,784],win:[523,659,784,1046],tap:[550],tick:[440],note0:[392],note1:[523],note2:[659],note3:[784],count:[659],perfect:[659,784,988,1318]}[kind]||[440];notes.forEach((f,i)=>{const t=audioCtx.currentTime+i*.095,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=kind==='bad'?'triangle':'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(Math.max(.001,fx*.0011),t+.012);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+.17);});}catch(_){}}
function setTeacher(html=''){teacher.innerHTML=html||'<p class="teacher-hint">'+pair('Choose a game option.','게임 옵션을 선택하세요.')+'</p>';}
function screen(html,cls=''){view.className='fly-view '+cls;view.innerHTML=html;}
function handle(fn){document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b||b.disabled)return;unlock();fn(b.dataset.go,b.dataset,b);});}
function setText(el,s){if(el&&el.textContent!==s)el.textContent=s;}
function setHTML(el,s){if(el&&el.innerHTML!==s)el.innerHTML=s;}
function canvasLayer(el,logicalW=C.W,logicalH=C.H){
 let ctx=el.getContext('2d'),size={w:0,h:0,s:1,x:0,y:0},r;
 function sync(){
  r=el.getBoundingClientRect();const d=Math.min(1.75,window.devicePixelRatio||1),w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));
  if(w!==size.w||h!==size.h){el.width=w;el.height=h;size={w,h,s:Math.min(w/logicalW,h/logicalH),x:0,y:0};size.x=(w-logicalW*size.s)/2;size.y=(h-logicalH*size.s)/2;}
 }
 return {el,paint(draw){sync();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#e7ede5';ctx.fillRect(0,0,size.w,size.h);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.save();ctx.translate(size.x,size.y);ctx.scale(size.s,size.s);ctx.beginPath();ctx.rect(0,0,logicalW,logicalH);ctx.clip();draw(ctx);ctx.restore();},point(e){sync();return {x:C.clamp(((e.clientX-r.left)*size.w/r.width-size.x)/size.s,0,logicalW),y:C.clamp(((e.clientY-r.top)*size.h/r.height-size.y)/size.s,0,logicalH)};}};
}
function pointer(layer,callbacks){
 const el=layer.el;let id=null;
 el.addEventListener('pointerdown',e=>{if(e.button===2||id!==null)return;e.preventDefault();id=e.pointerId;try{el.setPointerCapture(id);}catch(_){}const p=layer.point(e);callbacks.down?.(p,e);});
 el.addEventListener('pointermove',e=>{if(id!==e.pointerId)return;e.preventDefault();callbacks.move?.(layer.point(e),e);});
 const finish=(e,cancel)=>{if(id!==e.pointerId)return;e.preventDefault();id=null;callbacks.up?.(layer.point(e),cancel,e);};
 el.addEventListener('pointerup',e=>finish(e,false));el.addEventListener('pointercancel',e=>finish(e,true));el.addEventListener('lostpointercapture',e=>finish(e,true));return ()=>{if(id!==null){try{el.releasePointerCapture(id);}catch(_){}id=null;callbacks.up?.(null,true);}};
}
function loading(){screen('<div class="loading">'+img('fly','')+'<h1>'+pair('Getting ready…','준비 중이에요…')+'</h1></div>');setTeacher();}
const U={D,C,A,view,teacher,esc,kr,pair,img,btn,teamStyle,teamName,teampair,title,field,stars,setTeacher,screen,handle,setText,setHTML,canvasLayer,pointer,sfx,say,stopVoice,loading,unlock};
root.FlyUI=U;
})(window);
