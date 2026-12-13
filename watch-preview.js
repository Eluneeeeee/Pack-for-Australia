/* Watch Preview is independent of the player's packing/declaring choices. */
(()=>{
  'use strict';
  const dialog=document.getElementById('preview'),video=document.getElementById('watch-video');
  if(!dialog||!video)return;
  const status=dialog.querySelector('[data-watch-status]'),error=dialog.querySelector('[data-watch-error]');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let request=0;
  async function play(){
    const token=++request;error.hidden=true;status.textContent='Loading preview…';
    try{await video.play();if(token!==request)return;if(!dialog.open)video.pause();}
    catch(e){if(token!==request||!dialog.open)return;status.textContent='Press Play to watch the preview.';}
  }
  document.addEventListener('click',event=>{
    if(!event.target.closest('[data-open="preview"]'))return;
    ++request;error.hidden=true;video.currentTime=0;
    if(reduced.matches)status.textContent='Press Play to watch the preview.';else play();
  });
  dialog.addEventListener('close',()=>{++request;video.pause();status.textContent='';error.hidden=true;});
  video.addEventListener('playing',()=>{
    if(!dialog.open){video.pause();return;}
    error.hidden=true;status.textContent='';
  });
  video.addEventListener('waiting',()=>{if(dialog.open)status.textContent='Loading preview…';});
  video.addEventListener('ended',()=>{if(dialog.open)status.textContent='Ready to try? Start your own packing round below.';});
  video.addEventListener('error',()=>{if(dialog.open){error.hidden=false;status.textContent='';}});
  dialog.querySelector('[data-watch-retry]').addEventListener('click',()=>{video.load();play();});
  dialog.querySelector('[data-watch-start]').addEventListener('click',()=>{
    dialog.close();
    requestAnimationFrame(()=>{
      const area=document.querySelector('#packing-game .game-area');
      area.focus({preventScroll:true});area.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
      if(location.hash!=='#packing-game')history.pushState(null,'','#packing-game');
    });
  });
})();
