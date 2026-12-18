(function(){
 const full=document.querySelector('[data-fullscreen]');if(!full)return;
 const refresh=()=>{full.textContent=document.fullscreenElement?'Exit full screen':'Full screen'};
 if(!document.documentElement.requestFullscreen){full.hidden=true;return;}
 full.addEventListener('click',async()=>{try{if(document.fullscreenElement){await document.exitFullscreen()}else{await document.documentElement.requestFullscreen()}refresh()}catch(e){full.textContent='Full screen unavailable';setTimeout(refresh,2000)}});
 document.addEventListener('fullscreenchange',refresh);
})();
