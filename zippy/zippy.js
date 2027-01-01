/* Zippy the Octopus — original Zirzow Lab illustration. Canvas rig, not a species identification plate. */
(() => {
'use strict';
const W=640,H=480,TAU=Math.PI*2;
const arms=[
 {p:[275,241,193,224,129,126,55,187],w:27,under:false},
 {p:[365,241,447,224,511,126,585,187],w:27,under:false},
 {p:[272,263,177,237,76,360,47,285],w:30,under:true},
 {p:[368,263,463,237,564,360,593,285],w:30,under:true},
 {p:[285,276,222,337,152,421,100,365],w:34,under:true},
 {p:[355,276,418,337,488,421,540,365],w:34,under:true},
 {p:[302,283,218,389,292,448,253,409],w:35,under:true},
 {p:[338,283,422,389,348,448,387,409],w:35,under:true}
];
const colors={
 coral:['#4c233e','#983e58','#dc785f','#f5b28b','#ffd3b3','#b95755'],
 reef:['#123b45','#276e6a','#6ca78d','#c3c694','#efe0aa','#54745d'],
 sand:['#513b38','#92725c','#c8a17b','#f3cfa1','#ffe5bd','#9f765f']
};
const rng=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const ease=(a,b,t)=>a+(b-a)*t;
function ellipse(c,x,y,rx,ry,fill,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);c.fillStyle=fill;c.fill();}
function shape(c,draw,fill,stroke){c.beginPath();draw(c);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.3;c.stroke();}}
function radial(c,x,y,r,x2,y2,r2,stops){const g=c.createRadialGradient(x,y,r,x2,y2,r2);stops.forEach(([p,v])=>g.addColorStop(p,v));return g;}
function linear(c,x,y,x2,y2,stops){const g=c.createLinearGradient(x,y,x2,y2);stops.forEach(([p,v])=>g.addColorStop(p,v));return g;}
function render(c,time,mode,waving,counting){
 const pal=colors[mode]||colors.coral, [shadow,mid,skin,light,cream,dot]=pal;
 c.clearRect(0,0,W,H);
 const bg=radial(c,320,170,10,320,265,360,[[0,'#24666c'],[.55,'#143e49'],[1,'#071d2d']]);c.fillStyle=bg;c.fillRect(0,0,W,H);
 // Water caustics and distant plankton, not air bubbles.
 c.save();c.globalAlpha=.085;for(let i=0;i<5;i++){c.beginPath();c.moveTo(80+i*116,-30);c.lineTo(135+i*100,10);c.lineTo(300+i*80,460);c.lineTo(215+i*90,460);c.closePath();c.fillStyle=linear(c,0,0,0,460,[[0,'#82d9d1'],[.65,'#82d9d177'],[1,'#82d9d100']]);c.fill();}c.restore();
 for(let i=0;i<45;i++){let x=rng(i+30)*W,y=(rng(i+90)*H-time*(2+rng(i)*3)+H*100)%H;ellipse(c,x,y,.7+rng(i+80)*1.7,.7+rng(i+80)*1.7,'rgba(185,236,220,'+(.1+rng(i+41)*.23)+')');}
 ellipse(c,320,421,219,28,radial(c,320,421,8,320,421,220,[[0,'rgba(0,13,20,.55)'],[1,'rgba(0,13,20,0)']]));
 const bob=Math.sin(time*1.8)*5;c.save();c.translate(0,bob);
 const tips=[];
 function drawArm(a,i){
  const p=a.p.slice(),osc=Math.sin(time*2+i*.76),sw=Math.sin(time*1.7+i*1.21);
  p[2]+=osc*5;p[3]+=sw*6;p[4]+=osc*12;p[5]+=sw*11;p[6]+=osc*10;p[7]+=sw*13;
  if(i===1&&waving){const q=Math.sin(time*5);p[4]+=10;p[5]-=40;p[6]+=q*19;p[7]-=55+q*11;}
  const points=[];
  for(let j=0;j<=74;j++){const t=j/74,u=1-t;
   const x=u*u*u*p[0]+3*u*u*t*p[2]+3*u*t*t*p[4]+t*t*t*p[6],y=u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7];
   const dx=3*u*u*(p[2]-p[0])+6*u*t*(p[4]-p[2])+3*t*t*(p[6]-p[4]),dy=3*u*u*(p[3]-p[1])+6*u*t*(p[5]-p[3])+3*t*t*(p[7]-p[5]),len=Math.hypot(dx,dy)||1;
   const width=a.w*Math.pow(1-t,.72)+1.8;points.push({x,y,nx:-dy/len,ny:dx/len,width,angle:Math.atan2(dy,dx)});
  }
  tips.push(points.at(-1));
  const contour=(scale,offset=0)=>{c.beginPath();for(let j=0;j<points.length;j++){const q=points[j];c.lineTo(q.x+q.nx*q.width*(scale+offset),q.y+q.ny*q.width*(scale+offset));}for(let j=points.length-1;j>=0;j--){const q=points[j];c.lineTo(q.x+q.nx*q.width*(-scale+offset),q.y+q.ny*q.width*(-scale+offset));}c.closePath();};
  c.save();c.shadowColor='rgba(0,13,20,.5)';c.shadowBlur=8;c.shadowOffsetY=5;contour(1);c.fillStyle=shadow;c.fill();c.restore();
  contour(.98);c.fillStyle=linear(c,p[0],p[1]-38,p[6],p[7]+42,[[0,mid],[.33,skin],[.69,skin],[1,mid]]);c.fill();
  contour(.8,-.08);c.fillStyle=linear(c,0,p[1]-19,0,p[7]+20,[[0,light],[.42,skin],[1,mid]]);c.fill();
  if(a.under){contour(.63,.04);c.fillStyle=linear(c,0,p[1],0,p[7],[[0,dot],[.65,light],[1,skin]]);c.fill();
   // Paired sucker rows on the oral surface, following the arm's moving geometry.
   for(let j=10;j<71;){const q=points[j];for(const s of [-1,1]){const r=Math.max(1.1,q.width*.25),x=q.x+q.nx*q.width*s*.32,y=q.y+q.ny*q.width*s*.32;
    ellipse(c,x,y,r*1.08,r*.78,shadow,q.angle);ellipse(c,x-q.ny*.35,y+q.nx*.35,r*.92,r*.64,cream,q.angle);ellipse(c,x,y,r*.47,r*.32,dot,q.angle);ellipse(c,x-.5,y-.6,r*.22,r*.16,shadow,q.angle);}
    j+=Math.max(2,Math.round(q.width/5));
   }
  } else {for(let j=5;j<65;j+=3){const q=points[j],n=(rng(i*100+j)-.5)*q.width;ellipse(c,q.x+q.nx*n,q.y+q.ny*n,1.2+q.width*.035,.85,dot,q.angle);}}
 }
 // Posterior arms behind the head and four anterior arms in front.
 arms.slice(0,4).forEach(drawArm);
 // Interbrachial web and head, with lateral eyes.
 shape(c,k=>{k.moveTo(241,226);k.bezierCurveTo(223,259,255,296,294,305);k.bezierCurveTo(325,316,393,289,402,251);k.bezierCurveTo(407,220,359,207,320,210);k.bezierCurveTo(282,205,256,210,241,226);},radial(c,280,233,7,320,260,86,[[0,light],[.48,skin],[1,mid]]),shadow);
 const pulse=1+Math.sin(time*2.15)*.018;
 c.save();c.translate(320,224);c.scale(1,pulse);c.translate(-320,-224);
 const mantlePath=k=>{k.moveTo(264,213);k.bezierCurveTo(221,187,217,125,248,81);k.bezierCurveTo(273,42,341,35,378,71);k.bezierCurveTo(422,111,411,191,376,213);k.bezierCurveTo(348,234,294,229,264,213);};
 shape(c,mantlePath,radial(c,285,96,12,330,158,128,[[0,light],[.34,skin],[.74,mid],[1,shadow]]),shadow);
 c.save();c.beginPath();mantlePath(c);c.clip();for(let i=0;i<270;i++){const x=226+rng(i+700)*188,y=42+rng(i+1200)*184,r=.6+rng(i+1500)*3.5;ellipse(c,x,y,r,r*.72,i%4===0?'rgba(255,226,183,.26)':'rgba(72,33,55,.20)',rng(i)*3);}
 c.restore();c.restore();
 // Funnel/siphon adjacent to mantle opening.
 c.save();c.translate(401,238);c.rotate(-.67);shape(c,k=>{k.moveTo(-14,-19);k.quadraticCurveTo(1,-25,12,-13);k.lineTo(9,17);k.quadraticCurveTo(0,25,-11,17);},linear(c,-13,0,14,0,[[0,mid],[.5,light],[1,shadow]]),mid);ellipse(c,-1,17,10,5,shadow);ellipse(c,-1,17,6,2.6,'#281e32');c.restore();
 arms.slice(4).forEach((a,i)=>drawArm(a,i+4));
 // Two lateral eyes above the arm crown (horizontal slit pupils, no human mouth).
 for(const side of [-1,1]){
  const x=320+side*54,y=218;const rot=side*.1;
  ellipse(c,x,y,33,25,shadow,rot);
  ellipse(c,x,y-1,30,23,radial(c,x-8,y-10,1,x,y,34,[[0,light],[.65,skin],[1,mid]]),rot);
  ellipse(c,x,y+1,23,17,'#342633',rot);
  ellipse(c,x,y+1,20,15,radial(c,x-6,y-5,1,x,y,23,[[0,'#ffe8a0'],[.55,'#b47a37'],[1,'#795032']]),rot);
  ellipse(c,x,y+1,17,4.9,'#171d22',rot);
  ellipse(c,x-7,y-5,4,2.8,'#fff4d1',-.22);ellipse(c,x+9,y+4,1.8,1.4,'#fff1bd');
  c.beginPath();c.moveTo(x-26,y-4);c.quadraticCurveTo(x,y-24,x+26,y-4);c.strokeStyle=light;c.lineWidth=3;c.lineCap='round';c.stroke();
 }
 c.restore();
 if(counting){c.font='bold 17px system-ui';c.textAlign='center';c.textBaseline='middle';tips.forEach((q,i)=>{ellipse(c,q.x,q.y+bob,15,15,'#fff3d0');c.fillStyle='#173e45';c.fillText(String(i+1),q.x,q.y+bob+.5);});}
}
const facts=[
 ['Eight arms, not tentacles','Octopuses use eight flexible muscular arms to explore, manipulate objects and capture prey.'],
 ['A living color palette','Pigment-bearing chromatophores change size under nervous control; other skin structures also affect appearance.'],
 ['Suckers are sensory organs','An octopus uses its suckers to grip and to sense chemicals and touch.'],
 ['A remarkable mollusk','Octopuses are cephalopods, relatives of squid, cuttlefish, nautiluses, and other mollusks.'],
 ['A jet-powered escape','An octopus can force water out of its siphon to propel itself away.']
];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-zippy]').forEach(root=>{
 const canvas=root.querySelector('canvas'),ctx=canvas?.getContext('2d');if(!ctx)return;
 let mode='coral',localPause=false,visible=true,frame=0,last=0,time=0,waveUntil=0,counting=false,fact=0;
 const pause=root.querySelector('[data-zippy-pause]');
 const isPaused=()=>localPause||reduced.matches||document.documentElement.hasAttribute('data-az-motion-paused');
 function draw(){render(ctx,time,mode,time<waveUntil,counting)}
 function describe(){const name={coral:'coral-red',reef:'algal-green',sand:'sand-colored'}[mode];canvas.setAttribute('aria-label','Zippy, a '+name+' octopus with eight tapering arms, paired sucker rows, two golden eyes with horizontal pupils and a rounded mantle.'+(counting?' All eight arms are numbered.':''));}
 function tick(now){frame=0;if(!visible||document.hidden||isPaused())return;if(last)time+=Math.min(.05,(now-last)/1000);last=now;draw();frame=requestAnimationFrame(tick)}
 function sync(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;draw();if(pause){pause.textContent=isPaused()?'Play animation':'Pause animation';pause.setAttribute('aria-pressed',String(isPaused()));pause.disabled=reduced.matches||document.documentElement.hasAttribute('data-az-motion-paused');}if(visible&&!document.hidden&&!isPaused())frame=requestAnimationFrame(tick);}
 pause?.addEventListener('click',()=>{localPause=!localPause;sync()});
 root.querySelectorAll('[data-zippy-color]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.zippyColor;root.querySelectorAll('[data-zippy-color]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));describe();draw()}));
 root.querySelector('[data-zippy-wave]')?.addEventListener('click',()=>{waveUntil=time+3;if(isPaused()){render(ctx,time,mode,true,counting)}else{draw()}});
 root.querySelector('[data-zippy-count]')?.addEventListener('click',e=>{counting=!counting;e.currentTarget.setAttribute('aria-pressed',String(counting));describe();draw()});
 root.querySelector('[data-zippy-fact]')?.addEventListener('click',()=>{fact=(fact+1)%facts.length;root.querySelector('[data-zippy-fact-title]').textContent=facts[fact][0];root.querySelector('[data-zippy-fact-text]').textContent=facts[fact][1]});
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{rootMargin:'0px'}).observe(root);
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-az-motion-paused']});
 reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);sync();
});
})();