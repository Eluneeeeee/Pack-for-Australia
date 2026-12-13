/* Closing layers preserve the player's selected items; no fixed packed video. */
(() => {
  'use strict';
  const area=document.querySelector('#packing-game .game-area');if(!area)return;
  const screen=area.querySelector('[data-ending-screen]'),canvas=screen.querySelector('[data-ending-canvas]');
  const finish=screen.querySelector('[data-ending-finish]'),skip=screen.querySelector('[data-ending-skip]'),loading=screen.querySelector('[data-ending-loading]');
  const config=window.PackingEndingConfig,reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const review=area.querySelector('[data-learn-screen]');
  const cache=new Map();let token=0,raf=0,active=false,ready=false,chosen=[];
  function image(src){
    if(!cache.has(src))cache.set(src,new Promise((resolve,reject)=>{
      const img=new Image();let settled=false;
      const timer=setTimeout(()=>{if(!settled){settled=true;cache.delete(src);reject(new Error('Image load timed out'));}},12000);
      img.onload=()=>{if(!settled){settled=true;clearTimeout(timer);resolve(img);}};
      img.onerror=()=>{if(!settled){settled=true;clearTimeout(timer);cache.delete(src);reject(new Error('Image unavailable'));}};
      img.src=src;
    }));return cache.get(src);
  }
  function assets(ids){return Promise.all([image(config.background),image(config.base),...config.frames.map(f=>image(f.src)),...window.PackingItems.filter(i=>ids.includes(i.id)).map(i=>image(i.in.src)),image(config.journey)]);}
  function complete(staged=false){
    if(!active||ready)return;ready=true;++token;cancelAnimationFrame(raf);
    review.classList.toggle('is-departing',false);review.inert=false;
    area.dispatchEvent(new CustomEvent('packing:hide'));
    area.dataset.packingView='ending';loading.hidden=skip.hidden=canvas.hidden=true;finish.classList.toggle('is-staged',staged);finish.hidden=false;
    finish.querySelector('h3').focus({preventScroll:true});
    area.querySelector('[data-game-status]').textContent='Practice complete. Play again or return to the homepage.';
  }
  async function start(ids){
    if(active)return;active=true;ready=false;const current=++token;
    review.inert=true;
    finish.classList.toggle('is-staged',false);
    finish.style.setProperty('--ending-copy-delay',config.copyDelayMs+'ms');
    finish.style.setProperty('--ending-actions-delay',config.buttonsDelayMs+'ms');
    chosen=window.PackingItems.filter(i=>ids.includes(i.id));screen.hidden=false;finish.hidden=true;canvas.hidden=true;skip.hidden=false;loading.hidden=false;
    skip.focus({preventScroll:true});
    if(reduced.matches){complete();return;}
    try{
      const loaded=await assets(ids);if(current!==token||!active)return;
      const ctx=canvas.getContext('2d');if(!ctx){complete();return;}
      const bg=loaded[0],base=loaded[1],lids=loaded.slice(2,2+config.frames.length),pictures=loaded.slice(2+config.frames.length,-1),journey=loaded[loaded.length-1];
      const closeEnd=config.reframeMs+config.frames.length/config.fps*1000;
      const transitionStart=closeEnd+config.holdMs;
      const closed=document.createElement('canvas');closed.width=1920;closed.height=1080;let captured=false;
      const closedContext=closed.getContext('2d');if(!closedContext){complete();return;}
      const ease=t=>t*t*(3-2*t);
      function draw(ms){
        const p=ease(Math.min(1,ms/config.reframeMs));
        ctx.clearRect(0,0,1920,1080);
        const bs=1.2-.2*p;ctx.drawImage(bg,-192*(1-p),0,1920*bs,1080*bs);
        ctx.save();ctx.translate(-477*(1-p),50*(1-p));ctx.scale(1.08-.08*p,1.08-.08*p);
        ctx.drawImage(base,0,0,1920,1080);
        for(let i=0;i<chosen.length;i++){const b=chosen[i].in.box;ctx.drawImage(pictures[i],b[0]*19.2,b[1]*10.8,b[2]*19.2,b[3]*10.8);}
        const n=Math.min(config.frames.length-1,Math.max(0,Math.floor((ms-config.reframeMs)/1000*config.fps)));
        const f=config.frames[n];ctx.drawImage(lids[n],f.box[0],f.box[1],f.box[2],f.box[3]);ctx.restore();
      }
      draw(0);canvas.style.opacity='0';canvas.hidden=false;loading.hidden=true;
      review.classList.toggle('is-departing',true);
      let first=null,reviewHidden=false;const fadeMs=220;
      function step(now){
        if(current!==token||!active)return;if(first===null)first=now;
        const elapsed=now-first;canvas.style.opacity=String(Math.min(1,elapsed/fadeMs));
        if(elapsed>=fadeMs&&!reviewHidden){reviewHidden=true;area.dispatchEvent(new CustomEvent('packing:hide'));area.dataset.packingView='ending';}
        const ms=Math.max(0,elapsed-fadeMs);
        if(ms<transitionStart){
          draw(Math.min(ms,closeEnd));
          window.PackingEndingEffects.feedback(ctx,ms-closeEnd,config.feedback);
        }else{
          if(!captured){draw(closeEnd);closedContext.drawImage(canvas,0,0);captured=true;}
          window.PackingEndingEffects.wipe(ctx,closed,journey,(ms-transitionStart)/config.transition.durationMs,config.transition);
        }
        if(ms>=transitionStart+config.transition.durationMs)complete(true);
        else raf=requestAnimationFrame(step);
      }
      raf=requestAnimationFrame(step);
    }catch(error){if(current===token&&active)complete();}
  }
  function reset(home){
    if(!active)return;active=false;ready=false;++token;cancelAnimationFrame(raf);screen.hidden=true;
    review.classList.toggle('is-departing',false);review.inert=false;
    area.dispatchEvent(new CustomEvent('ending:reset',{bubbles:true}));area.dataset.packingView='pack';
    const target=home?document.querySelector('.hero-actions [data-game-link]'):area.querySelector('[data-game-start]');
    if(home){window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});try{history.replaceState(null,'',location.pathname+location.search);}catch(error){/* Some local-file browsers restrict history changes. Navigation still works. */}}
    else area.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
    target.focus({preventScroll:true});
  }
  area.addEventListener('ending:prepare',e=>{if(!reduced.matches)assets(e.detail.items).catch(()=>{});});
  area.addEventListener('ending:start',e=>start(e.detail.items));
  skip.addEventListener('click',()=>complete());
  screen.querySelector('[data-ending-replay]').addEventListener('click',()=>reset(false));
  screen.querySelector('[data-ending-home]').addEventListener('click',()=>reset(true));
})();
