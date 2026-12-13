/* Item state is independent from the introductory videos and CSS skin. */
(() => {
  'use strict';
  const area = document.querySelector('#packing-game .game-area');
  if (!area) return;
  const screen = area.querySelector('[data-packing-screen]');
  const shelf = screen.querySelector('[data-pack-items]');
  const inside = screen.querySelector('[data-pack-inside]');
  const count = screen.querySelector('[data-pack-count]');
  const next = screen.querySelector('[data-pack-continue]');
  const toast = screen.querySelector('[data-pack-toast]');
  const status = area.querySelector('[data-game-status]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const selected = new Set();
  const declarations = new Map();
  const controls = new Map();
  let toastTimer;
  const place = (node, box) => {
    Object.assign(node.style, {left:box[0]+'%',top:box[1]+'%',width:box[2]+'%',height:box[3]+'%'});
  };
  function notify(message) {
    clearTimeout(toastTimer); toast.textContent = status.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 1900);
  }
  function paint() {
    const n = selected.size;
    count.textContent = `${n} item${n === 1 ? '' : 's'} packed`;
    next.disabled = !n;
    for (const item of window.PackingItems) {
      const c = controls.get(item.id), packed = selected.has(item.id);
      c.out.classList.toggle('is-packed', packed);
      c.out.setAttribute('aria-pressed', String(packed));
      c.out.setAttribute('aria-label', `${packed ? 'Remove' : 'Pack'} ${item.name}`);
      c.icon.textContent = packed ? '✓' : '+';
      c.in.hidden = !packed;
    }
  }
  function toggle(item, fromInside = false) {
    const adding = !selected.has(item.id), c = controls.get(item.id);
    if (adding) selected.add(item.id);
    else { selected.delete(item.id); declarations.delete(item.id); }
    if (c.animation) c.animation.cancel();
    const origin = (adding ? c.out : c.in).getBoundingClientRect();
    paint();
    const target = adding ? c.in : c.out;
    const pic = target.querySelector('img');
    if (!reduced.matches && pic.animate) {
      const dest=target.getBoundingClientRect();
      const dx=origin.x+origin.width/2-dest.x-dest.width/2,dy=origin.y+origin.height/2-dest.y-dest.height/2;
      const scale=origin.width/dest.width;
      c.animation=pic.animate([
        {transform:`translate(${dx}px,${dy}px) scale(${scale})`,offset:0},
        {transform:`translate(${dx}px,${dy-10}px) scale(${scale*1.02})`,offset:.20},
        {transform:'translate(0,-4px) scale(1.025)',offset:.84},
        {transform:'translate(0,0) scale(1)',offset:1}
      ],{duration:420,easing:'cubic-bezier(.2,.7,.25,1)'});
    }
    if (fromInside) c.out.focus({preventScroll:true});
    notify(`${item.name} ${adding ? 'packed' : 'removed'}`);
    area.dispatchEvent(new CustomEvent('packing:change',{detail:{items:[...selected]},bubbles:true}));
  }
  for (const item of window.PackingItems) {
    const out = document.createElement('button');
    out.type = 'button'; out.className = 'pack-item'; out.dataset.item = item.id;
    place(out,item.out.box);
    const image = document.createElement('img');
    image.src = item.out.src; image.alt = ''; image.draggable = false;
    out.append(image);
    const label = document.createElement('span');label.className='pack-item-label';
    const icon = document.createElement('span');icon.className='pack-item-icon';icon.setAttribute('aria-hidden','true');icon.textContent='+';
    const name = document.createElement('span');name.textContent=item.name;
    label.append(icon,name);out.append(label);
    // Labels use independent scene coordinates so artwork crops can be changed later.
    label.style.left=((item.label[0]-item.out.box[0])/item.out.box[2]*100)+'%';
    label.style.top=((item.label[1]-item.out.box[1])/item.out.box[3]*100)+'%';
    label.style.width=(item.label[2]/item.out.box[2]*100)+'%';
    const packed = document.createElement('button');
    packed.type='button';packed.className='pack-in';packed.dataset.packedItem=item.id;
    packed.setAttribute('aria-label',`Remove ${item.name} from the suitcase`);
    place(packed,item.in.box);
    const pic=document.createElement('img');pic.src=item.in.src;pic.alt='';pic.draggable=false;
    packed.append(pic);
    out.addEventListener('click',()=>toggle(item));packed.addEventListener('click',()=>toggle(item,true));
    controls.set(item.id,{out,in:packed,icon});shelf.append(out);inside.append(packed);
  }
  area.addEventListener('packing:ready',()=>{
    window.PackingDeclaration.hide();screen.hidden=false;paint();
    screen.querySelector('h3').focus({preventScroll:true});
    status.textContent='Choose your items. Select an item to pack or remove it.';
  });
  area.addEventListener('packing:hide',()=>{window.PackingDeclaration.hide();screen.hidden=true;toast.hidden=true;clearTimeout(toastTimer);for(const c of controls.values())if(c.animation)c.animation.cancel();});
  screen.querySelector('[data-pack-back]').addEventListener('click',()=>{
    area.dispatchEvent(new CustomEvent('packing:back',{bubbles:true}));
  });
  next.addEventListener('click',()=>{
    if (!selected.size) return;
    for(const c of controls.values()) if(c.animation) c.animation.cancel();
    clearTimeout(toastTimer);toast.hidden=true;screen.hidden=true;
    window.PackingDeclaration.open([...selected], declarations);
  });
  area.addEventListener('declaration:back',()=>{
    screen.hidden=false;paint();next.focus({preventScroll:true});
    status.textContent='Back to packing. Your item choices are preserved.';
  });
  area.addEventListener('learn:fix',()=>{
    window.PackingDeclaration.hide();screen.hidden=false;paint();
    screen.querySelector('h3').focus({preventScroll:true});
    notify('Remove the items marked not permitted, then check again.');
  });
  area.addEventListener('learn:restart',()=>{
    selected.clear();declarations.clear();window.PackingDeclaration.hide();
    clearTimeout(toastTimer);toast.hidden=true;
    for(const c of controls.values())if(c.animation)c.animation.cancel();
    screen.hidden=false;paint();screen.querySelector('h3').focus({preventScroll:true});
    status.textContent='New round. Choose items for your suitcase.';
  });
  area.addEventListener('ending:reset',()=>{
    selected.clear();declarations.clear();paint();
    area.dispatchEvent(new CustomEvent('packing:back',{bubbles:true}));
  });
  paint();
})();
