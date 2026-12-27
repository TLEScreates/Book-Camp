/* Background music for the Skeleton Hiccups and Pete's a Pizza pages.
   Original locally hosted recordings; no external requests or dependencies. */
(function(){
 'use strict';
 const book=document.body.dataset.book;
 const tracks={skeleton:'skeleton-swing.mp3',pizza:'pizza-arcade.mp3'};
 if(!tracks[book])return;
 const host=document.querySelector('.top-actions');
 if(!host)return;
 const base=new URL('.',document.currentScript.src);
 const prefs='camp-music-'+book,position=prefs+'-position',begun=prefs+'-begun';
 let enabled=true,volume=24,started=false,initialTime=0,pending=null;
 try{const p=JSON.parse(localStorage.getItem(prefs)||'null');if(p){enabled=p.enabled!==false;volume=Math.max(0,Math.min(100,Number.isFinite(p.volume)?p.volume:24));}initialTime=Math.max(0,Number(sessionStorage.getItem(position))||0);started=sessionStorage.getItem(begun)==='1';}catch(e){}
 const audio=new Audio(new URL('assets/music/'+tracks[book]+(book==='pizza'?'?v=20261227-pizza-arcade':'?v=20261223-2'),base).href);
 audio.loop=true;audio.preload='metadata';audio.volume=volume/100;
 const controls=document.createElement('div');controls.className='book-music';controls.setAttribute('aria-label','Background music');
 controls.innerHTML='<button class="toplink book-music-toggle" type="button" aria-pressed="false"><span aria-hidden="true">♫</span> <span class="book-music-name">Music</span></button><label class="book-music-range"><span class="music-visually-hidden">Music volume</span><input type="range" min="0" max="100" step="1" value="'+volume+'" aria-label="Music volume"></label>';
 host.insertBefore(controls,host.firstChild);
 const toggle=controls.querySelector('button'),name=controls.querySelector('.book-music-name'),range=controls.querySelector('input');
 function save(){try{localStorage.setItem(prefs,JSON.stringify({enabled,volume}));}catch(e){}}
 function saveTime(){try{if(Number.isFinite(audio.currentTime)&&audio.currentTime>0)sessionStorage.setItem(position,String(audio.currentTime));if(started)sessionStorage.setItem(begun,'1');}catch(e){}}
 function sync(){toggle.setAttribute('aria-pressed',String(enabled));toggle.title=enabled?'Mute background music':'Turn background music on';name.textContent=enabled?'Music on':'Music off';controls.classList.toggle('is-muted',!enabled);range.value=volume;audio.volume=volume/100;}
 function play(){
  if(!enabled||!volume||document.hidden||!audio.paused||pending)return;
  try{const result=audio.play();if(result&&typeof result.then==='function'){pending=result;result.then(()=>{pending=null;started=true;saveTime();if(!enabled||!volume||document.hidden)audio.pause();},()=>{pending=null;});}else{started=true;saveTime();}}catch(e){pending=null;}
 }
 audio.addEventListener('loadedmetadata',()=>{if(initialTime&&Number.isFinite(audio.duration)&&audio.duration>0){try{audio.currentTime=initialTime%audio.duration;}catch(e){}initialTime=0;}});
 toggle.addEventListener('click',()=>{enabled=!enabled;sync();save();if(enabled)play();else{saveTime();audio.pause();}});
 range.addEventListener('input',()=>{volume=Number(range.value);if(volume>0)enabled=true;sync();save();if(volume&&enabled)play();else audio.pause();});
 // The first classroom interaction unlocks playback if autoplay was denied.
 document.addEventListener('click',e=>{if(!controls.contains(e.target))play();},true);
 document.addEventListener('keydown',e=>{if(!controls.contains(e.target))play();},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){saveTime();audio.pause();}else if(started)play();});
 window.addEventListener('pagehide',()=>{saveTime();audio.pause();});
 window.addEventListener('pageshow',()=>{if(started)play();});
 sync();if(started)play();
})();
