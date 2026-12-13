(() => {
  'use strict';
  const area=document.querySelector('#packing-game .game-area');if(!area)return;
  const screen=area.querySelector('[data-learn-screen]');
  const inside=screen.querySelector('[data-learn-items]'),selector=screen.querySelector('[data-learn-selector]');
  const controls=new Map();let items=[],declared=new Set(),viewed=new Set(),hasStop=false,complete=false;
  function resolved(item){return window.PackingLearning[item.id].resolvedByDeclaration&&declared.has(item.id);}
  function severity(item){return resolved(item)?'ok':window.PackingLearning[item.id].severity;}
  function riskLabel(item){return resolved(item)?'DECLARATION COMPLETE':window.PackingLearning[item.id].riskLabel;}
  function hide(){screen.hidden=true;}
  function select(item){
    viewed.add(item.id);
    for(const [id,pair] of controls){
      const chosen=id===item.id;
      for(const node of pair){node.classList.toggle('is-selected',chosen);node.setAttribute('aria-pressed',String(chosen));}
    }
    const content=window.PackingLearning[item.id],didDeclare=declared.has(item.id);
    screen.querySelector('[data-learn-detail]').dataset.risk=severity(item);
    screen.querySelector('[data-learn-risk]').textContent=riskLabel(item);
    screen.querySelector('[data-learn-name]').textContent=item.name;
    screen.querySelector('[data-learn-choice]').textContent=content.severity==='info'?'Flight tip only':`Biosecurity: ${didDeclare?'Declared':'Not declared'}`;
    screen.querySelector('[data-learn-action]').textContent=didDeclare&&content.declaredAction?content.declaredAction:content.action;
    screen.querySelector('[data-learn-message]').textContent=resolved(item)?content.declaredMessage:content.message;
    screen.querySelector('[data-learn-explanation]').textContent=content.explanation;
    screen.querySelector('[data-learn-source]').href=content.source;
    screen.querySelector('[data-learn-count]').setAttribute('aria-label',`${viewed.size} of ${items.length} items reviewed`);
  }
  function open(detail){
    items=window.PackingItems.filter(i=>detail.items.includes(i.id));
    if(!items.length)return;
    declared=new Set(detail.declared);viewed=new Set();controls.clear();inside.replaceChildren();selector.replaceChildren();
    const totals={ok:0,check:0,stop:0,info:0};
    for(const item of items)totals[severity(item)]++;
    hasStop=totals.stop>0;complete=!hasStop&&!totals.check;
    const level=hasStop?'stop':totals.check?'check':'ok';
    const verdict=hasStop?'Needs changes':totals.check?'Review declaration':'Round complete';
    const result=screen.querySelector('[data-learn-result]');result.dataset.risk=level;
    screen.querySelector('[data-result-title]').textContent=(hasStop?'! ':'')+verdict;
    screen.querySelector('[data-result-summary]').textContent=hasStop?`${totals.stop} item${totals.stop===1?' must':'s must'} be removed, even if declared.`:totals.check?'Declare the food items to complete this round.':'Your choices pass this practice round. No repacking needed.';
    screen.querySelector('[data-result-ok]').textContent=`${totals.ok} OK`;
    screen.querySelector('[data-result-check]').textContent=`${totals.check} to check`;
    screen.querySelector('[data-result-stop]').textContent=`${totals.stop} to remove`;
    screen.querySelector('[data-result-check]').hidden=!totals.check;
    screen.querySelector('[data-result-stop]').hidden=!totals.stop;
    const tipCount=screen.querySelector('[data-result-info]');tipCount.hidden=!totals.info;tipCount.textContent=`${totals.info} flight tip${totals.info===1?'':'s'}`;
    const counter=screen.querySelector('[data-learn-count]');counter.textContent=verdict;counter.dataset.risk=level;
    const finish=screen.querySelector('[data-learn-restart]');
    finish.firstChild.textContent=complete?'Ready to go ':hasStop?'Fix my packing ':'Review declaration ';
    finish.disabled=false;finish.classList.toggle('is-complete',false);
    finish.querySelector('svg').style.display='';
    for(const item of items){
      const hit=document.createElement('button');hit.type='button';hit.className='learn-hit';
      hit.dataset.risk=severity(item);
      hit.setAttribute('aria-label',`Review ${item.name}: ${riskLabel(item)}`);
      const b=item.in.box;
      Object.assign(hit.style,{left:(b[0]*1.08-477/19.2)+'%',top:(b[1]*1.08+50/10.8)+'%',width:b[2]*1.08+'%',height:b[3]*1.08+'%'});
      const pic=document.createElement('img');pic.src=item.in.src;pic.alt='';pic.draggable=false;
      const tag=document.createElement('span');tag.textContent=(window.PackingLearning[item.id].severity==='stop'?'! ':'')+item.name;tag.className='learn-hit-label';tag.setAttribute('aria-hidden','true');
      hit.append(pic,tag);hit.addEventListener('click',()=>select(item));inside.append(hit);
      const button=document.createElement('button');button.type='button';button.className='learn-item-button';
      button.dataset.risk=severity(item);
      button.setAttribute('aria-label',`Review ${item.name}: ${riskLabel(item)}`);
      const icon=document.createElement('img');icon.src=item.out.src;icon.alt='';icon.draggable=false;
      const name=document.createElement('span');name.textContent=item.name;
      const risk=document.createElement('small');risk.textContent=resolved(item)?'Declared':severity(item)==='stop'?'! Not permitted':window.PackingLearning[item.id].severity==='check'?'Check conditions':window.PackingLearning[item.id].severity==='info'?'Flight tip only':'OK here';name.append(risk);
      button.append(icon,name);button.addEventListener('click',()=>select(item));selector.append(button);controls.set(item.id,[hit,button]);
    }
    area.dataset.packingView='learn';screen.hidden=false;
    if(complete)area.dispatchEvent(new CustomEvent('ending:prepare',{detail:{items:items.map(i=>i.id)}}));
    // Prohibited items take priority even when they were declared.
    select(items.find(i=>window.PackingLearning[i.id].severity==='stop')||items.find(i=>severity(i)==='check')||items[0]);
    screen.querySelector('h3').focus({preventScroll:true});
    area.querySelector('[data-game-status]').textContent=verdict+'. '+screen.querySelector('[data-result-summary]').textContent;
  }
  area.addEventListener('declaration:submit',e=>open(e.detail));
  area.addEventListener('packing:hide',hide);area.addEventListener('packing:ready',hide);
  screen.querySelector('[data-learn-back]').addEventListener('click',()=>{hide();window.PackingDeclaration.resume();});
  screen.querySelector('[data-learn-restart]').addEventListener('click',()=>{
    if(complete){area.dispatchEvent(new CustomEvent('ending:start',{detail:{items:items.map(i=>i.id)},bubbles:true}));return;}
    hide();viewed.clear();
    if(hasStop)area.dispatchEvent(new CustomEvent('learn:fix',{bubbles:true}));
    else window.PackingDeclaration.resume();
  });
})();
