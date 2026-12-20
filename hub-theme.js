/* Dark mode is shared by the navigation hubs, not the themed book pages. */
(function(){
 'use strict';
 const key='reading-camp-hub-theme';
 let dark=false;
 try{dark=localStorage.getItem(key)==='dark';}catch(e){}
 const root=document.documentElement;
 function apply(){root.dataset.hubTheme=dark?'dark':'light';}
 apply();
 function init(){
  const button=document.querySelector('[data-hub-theme-toggle]');if(!button)return;
  const meta=document.querySelector('meta[name="theme-color"]');
  const update=()=>{
   apply();
   button.setAttribute('aria-pressed',String(dark));
   button.innerHTML='<span class="theme-icon" aria-hidden="true">'+(dark?'☀':'☾')+'</span><span>'+(dark?'Light mode':'Dark mode')+'</span>';
   if(meta)meta.content=dark?'#181d29':'#fcfaf5';
  };
  update();
  button.addEventListener('click',()=>{dark=!dark;update();try{localStorage.setItem(key,dark?'dark':'light');}catch(e){}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
