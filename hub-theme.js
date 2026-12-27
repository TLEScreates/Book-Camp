/* One saved preference across all navigation hubs; never loaded by games. */
(function(){
 'use strict';
 const key='reading-camp-hub-theme';
 let dark=false;
 const root=document.documentElement;
 function readPreference(){
  try{dark=localStorage.getItem(key)==='dark';}catch(e){}
 }
 function apply(){root.dataset.hubTheme=dark?'dark':'light';}
 readPreference();apply();
 function init(){
  const button=document.querySelector('[data-hub-theme-toggle]');if(!button)return;
  const meta=document.querySelector('meta[name="theme-color"]');
  const update=()=>{
   apply();
   button.setAttribute('aria-pressed',String(dark));
   button.innerHTML='<span class="theme-icon" aria-hidden="true">'+(dark?'☀':'☾')+'</span><span>'+(dark?'Light mode':'Dark mode')+'</span>';
   if(meta){
    const bookColor=typeof getComputedStyle==='function'?getComputedStyle(root).getPropertyValue('--hub-browser-color').trim():'';
    meta.content=bookColor||(dark?'#181d29':'#fcfaf5');
   }
  };
  const refresh=()=>{readPreference();update();};
  update();
  button.addEventListener('click',()=>{dark=!dark;try{localStorage.setItem(key,dark?'dark':'light');}catch(e){}update();});
  // A page restored by Back/Forward can have a stale in-memory mode.
  if(typeof window!=='undefined'){
   window.addEventListener('pageshow',refresh);
   window.addEventListener('storage',event=>{if(event.key===key||event.key===null)refresh();});
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
