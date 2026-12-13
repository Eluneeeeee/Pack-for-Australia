const dialogs=[...document.querySelectorAll('dialog')];
document.addEventListener('click',e=>{const trigger=e.target.closest('[data-open]');if(trigger){document.getElementById(trigger.dataset.open).showModal();return;}if(e.target.closest('[data-close]'))e.target.closest('dialog').close();});
for(const dialog of dialogs){dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});}

// Clear the white veil as the reader scrolls past the introductory copy.
const stage=document.querySelector('.stage');
const compactView=window.matchMedia('(max-width: 900px) and (pointer: coarse)');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let revealFrame=0;
function updateSceneReveal(){
  revealFrame=0;
  if(!compactView.matches){stage.style.removeProperty('--scene-wash-opacity');return;}
  if(reducedMotion.matches){stage.style.setProperty('--scene-wash-opacity','0.9');return;}
  const distance=Math.max(0,-stage.getBoundingClientRect().top);
  const revealDistance=Math.min(300,Math.max(1,document.documentElement.scrollHeight-window.innerHeight));
  const progress=Math.min(1,distance/revealDistance);
  const eased=progress*progress*(3-2*progress);
  stage.style.setProperty('--scene-wash-opacity',(1-eased).toFixed(3));
}
function scheduleSceneReveal(){if(!revealFrame)revealFrame=requestAnimationFrame(updateSceneReveal);}
window.addEventListener('scroll',scheduleSceneReveal,{passive:true});
window.addEventListener('resize',scheduleSceneReveal);
window.addEventListener('pageshow',scheduleSceneReveal);
compactView.addEventListener('change',scheduleSceneReveal);
reducedMotion.addEventListener('change',scheduleSceneReveal);
updateSceneReveal();

// Fill a shared viewer from the clicked card; native dialog handles focus and Esc.
const storyboardPreview=document.getElementById('storyboard-preview');
document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-storyboard]');
  if(!trigger)return;
  const card=trigger.closest('.storyboard-card');
  const source=trigger.querySelector('img');
  const image=document.getElementById('storyboard-preview-image');
  image.src=source.src;
  image.alt=source.alt;
  document.getElementById('storyboard-preview-title').textContent=`${card.querySelector('.story-number').textContent.trim()} · ${card.querySelector('h3').textContent.trim()}`;
  document.getElementById('storyboard-preview-caption').textContent=card.querySelector('p').textContent.trim().replace(/\s+/g,' ');
  storyboardPreview.showModal();
});

// The homepage entry locates the game without starting or resetting it.
document.querySelectorAll('[data-game-link]').forEach(link=>{
  link.addEventListener('click',event=>{
    event.preventDefault();
    const area=document.querySelector('#packing-game .game-area');
    area.focus({preventScroll:true});
    area.scrollIntoView({behavior:reducedMotion.matches?'instant':'smooth',block:'center'});
    if(location.hash!=='#packing-game')history.pushState(null,'','#packing-game');
  });
});
