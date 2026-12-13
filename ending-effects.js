/* Canvas UI only. Source models, selected item layers and completion rules are independent. */
window.PackingEndingEffects=(()=>{
  'use strict';
  const W=1920,H=1080;
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  let incoming;
  function feedback(ctx,elapsed,options){
    const phase=elapsed/options.durationMs;if(phase<=0||phase>=1)return;
    const alpha=1-ease((phase-.8)/.2);
    const color=(r,g,b,a)=>`rgba(${r},${g},${b},${a})`;
    const circle=(x,y,r,fill,stroke,width)=>{
      ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,Math.PI*2);
      if(fill){ctx.fillStyle=fill;ctx.fill();}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
    };
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    const pulse=ease(phase/.75);
    for(const [x,y] of [[780,805],[1180,805]]){
      const a=1-pulse,r=23+65*pulse;
      circle(x,y,r,null,color(255,219,83,a),7);
      circle(x,y,r+8,null,color(255,250,231,a*.85),3);
    }
    const stars=[[600,470,-65,-65,37],[685,385,-30,-80,25],[1330,470,65,-60,40],[1255,385,40,-80,27],[800,320,-35,-50,26],[1130,320,35,-55,28]];
    stars.forEach(([cx,cy,dx,dy,size],i)=>{
      const q=Math.max(0,Math.min(1,(phase-i*.012)/.94));
      const r=size*options.sparkleScale*ease(q/.18)*(1-ease((q-.62)/.38));
      const x=cx+dx*ease(q),y=cy+dy*ease(q);
      const pts=[[0,-1],[.27,-.27],[1,0],[.27,.27],[0,1],[-.27,.27],[-1,0],[-.27,-.27]];
      ctx.beginPath();pts.forEach(([a,b],j)=>j?ctx.lineTo(x+a*r,y+b*r):ctx.moveTo(x+a*r,y+b*r));ctx.closePath();
      ctx.fillStyle=color(255,210,65,alpha);ctx.fill();ctx.strokeStyle=color(255,250,232,alpha);ctx.lineWidth=3.5;ctx.stroke();
    });
    const q=Math.min(1,phase/.43),scale=1+3.6*(q-1)**3+2.6*(q-1)**2;
    const x=966,y=305-22*ease(phase),r=options.badgeRadius*scale;
    circle(x,y+10,r,color(40,20,80,alpha*.3));
    circle(x,y,r,color(94,61,155,alpha),color(255,247,223,alpha),5.5);
    ctx.beginPath();ctx.moveTo(x-42*scale,y);ctx.lineTo(x-10*scale,y+32*scale);ctx.lineTo(x+48*scale,y-36*scale);
    ctx.strokeStyle=color(255,228,132,alpha);ctx.lineWidth=13*scale;ctx.stroke();ctx.restore();
  }
  function wipe(ctx,closed,journey,progress,options){
    const p=ease(progress),feather=options.feather,edge=W+feather/2-(W+feather)*p;
    if(!incoming){incoming=document.createElement('canvas');incoming.width=W;incoming.height=H;}
    const temp=incoming.getContext('2d');
    if(!temp){ctx.drawImage(journey,0,0,W,H);return;}
    ctx.clearRect(0,0,W,H);ctx.drawImage(closed,0,0);ctx.drawImage(closed,-Math.round(options.drift*p),0);
    temp.clearRect(0,0,W,H);temp.drawImage(journey,0,0,W,H);temp.drawImage(journey,Math.round(options.drift*(1-p)),0,W,H);
    temp.save();temp.globalCompositeOperation='destination-in';
    const mask=temp.createLinearGradient(edge-feather/2,0,edge+feather/2,0);
    for(let i=0;i<=16;i++)mask.addColorStop(i/16,`rgba(0,0,0,${ease(i/16)})`);
    temp.fillStyle=mask;temp.fillRect(0,0,W,H);temp.restore();ctx.drawImage(incoming,0,0);
  }
  return {feedback,wipe};
})();
