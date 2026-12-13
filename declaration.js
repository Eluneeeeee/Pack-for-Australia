/* Declaration choices and visual styling remain separate from scoring. */
(() => {
  'use strict';
  const area=document.querySelector('#packing-game .game-area');
  if(!area)return;
  const screen=area.querySelector('[data-declaration-screen]');
  const list=screen.querySelector('[data-declaration-list]');
  const inside=screen.querySelector('[data-declare-items]');
  const feedback=screen.querySelector('[data-declare-feedback]');
  let choices=new Map(),items=[],timer;
  function updateCount(){
    screen.querySelector('[data-declare-selected]').textContent=`${items.filter(i=>choices.get(i.id)).length} selected`;
    feedback.hidden=true;
  }
  function hide(){
    screen.hidden=true;feedback.hidden=true;clearTimeout(timer);area.dataset.packingView='pack';
  }
  function open(ids,storedChoices){
    choices=storedChoices;items=window.PackingItems.filter(i=>ids.includes(i.id));
    list.replaceChildren();inside.replaceChildren();
    for(const item of items){
      const pic=document.createElement('img');pic.src=item.in.src;pic.alt='';pic.draggable=false;
      const b=item.in.box;
      Object.assign(pic.style,{left:(b[0]*1.08-477/19.2)+'%',top:(b[1]*1.08+50/10.8)+'%',width:b[2]*1.08+'%',height:b[3]*1.08+'%'});
      inside.append(pic);
      const row=document.createElement('label');row.className='declare-row';
      const icon=document.createElement('img');icon.src=item.out.src;icon.alt='';icon.draggable=false;
      const name=document.createElement('span');name.textContent=item.name;
      const check=document.createElement('input');check.type='checkbox';check.checked=choices.get(item.id)||false;
      check.setAttribute('aria-label',`Declare ${item.name}`);
      row.classList.toggle('is-selected',check.checked);
      check.addEventListener('change',()=>{
        choices.set(item.id,check.checked);row.classList.toggle('is-selected',check.checked);updateCount();
      });
      row.append(icon,name,check);list.append(row);
    }
    screen.querySelector('[data-declare-count]').textContent=`${items.length} item${items.length===1?'':'s'} packed`;
    screen.querySelector('.declare-note').textContent='You can leave all items unticked.';
    area.dataset.packingView='declare';screen.hidden=false;updateCount();
    screen.querySelector('h3').focus({preventScroll:true});
    area.querySelector('[data-game-status]').textContent='Choose the packed items you would declare.';
  }
  screen.querySelector('[data-declare-back]').addEventListener('click',()=>{
    hide();area.dispatchEvent(new CustomEvent('declaration:back',{bubbles:true}));
  });
  screen.querySelector('[data-declare-save]').addEventListener('click',()=>{
    const declared=items.filter(i=>choices.get(i.id)).map(i=>i.id);
    hide();
    area.dispatchEvent(new CustomEvent('declaration:submit',{detail:{items:items.map(i=>i.id),declared},bubbles:true}));

  });
  window.PackingDeclaration={open,hide,resume:()=>open(items.map(i=>i.id),choices)};
})();
