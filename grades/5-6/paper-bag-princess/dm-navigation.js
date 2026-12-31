/* Bilingual controls for the two standalone teacher menus. */
(()=>{
 const full=document.querySelector('[data-dm-fullscreen]');
 if(!full)return;
 function label(en,ko){full.textContent=en;const kr=document.createElement('small');kr.lang='ko';kr.textContent=ko;full.appendChild(kr)}
 function refresh(){document.fullscreenElement?label('Exit full screen','전체 화면 종료'):label('Full screen','전체 화면')}
 if(!document.documentElement.requestFullscreen){full.hidden=true;return}
 full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();refresh()}catch{label('Unavailable','사용할 수 없어요');setTimeout(refresh,1800)}});
 document.addEventListener('fullscreenchange',refresh);refresh();
})();
