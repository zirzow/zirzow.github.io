/* Zippy v9: original illustrated cels, discrete stop-motion playback, no mesh or image warping. */
(() => {
'use strict';
const W=640,H=480,TAU=Math.PI*2;
const sequences=['idle','wave','swim','curious','celebrate','rest'];
const assets='/zippy/animation/';
const images={},jobs={},palettes={};
let manifest=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const facts=[
 ['Eight arms, not tentacles','Octopuses use eight flexible muscular arms to explore, manipulate objects and capture prey.'],
 ['A living color palette','Pigment-bearing chromatophores change size under nervous control; other skin structures also affect appearance.'],
 ['Suckers are sensory organs','An octopus uses its suckers to grip and sense chemicals and touch.'],
 ['A remarkable mollusk','Octopuses are cephalopods, relatives of squid, cuttlefish, nautiluses, and other mollusks.'],
 ['The siphon (funnel)','The funnel is on the underside of the head at the anterior mantle opening. Most of it is embedded in head tissue; the free tip directs water during ventilation and jet propulsion. It may be hidden in a front or dorsal view.']
];
function load(name){
 if(jobs[name])return jobs[name];
 jobs[name]=new Promise(resolve=>{
  const def=manifest[name],img=new Image();
  if(!def){resolve(false);return;}
  img.decoding='async';img.onload=()=>{images[name]=img;resolve(true)};
  img.onerror=()=>resolve(false);
  img.src=assets+def.file;
 });return jobs[name];
}
function recolor(name,mode){
 const image=images[name];if(!image||mode==='coral')return image;
 const key=name+':'+mode;if(palettes[key])return palettes[key];
 const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
 const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);
 const p=c.getImageData(0,0,canvas.width,canvas.height),d=p.data;
 for(let i=0;i<d.length;i+=4){if(d[i+3]<5)continue;
  let r=d[i],g=d[i+1],b=d[i+2],l=.299*r+.587*g+.114*b;
  // Preserve dark eyes and siphon opening, pale suckers and the water jet.
  if(b>r*1.12&&g>r*1.10)continue;
  let a=.64*Math.min(1,(Math.max(r,g,b)-Math.min(r,g,b))/35)*Math.min(1,l/70);
  const target=mode==='reef'?[l*.64+10,l*.97+9,l*.84+16]:[l*1.05+11,l*.94+10,l*.72+15];
  d[i]=r+(target[0]-r)*a;d[i+1]=g+(target[1]-g)*a;d[i+2]=b+(target[2]-b)*a;
 }c.putImageData(p,0,0);palettes[key]=canvas;return canvas;
}
const rng=n=>{let v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
function ocean(c){
 const bg=c.createRadialGradient(270,70,5,330,275,460);bg.addColorStop(0,'#45617d');bg.addColorStop(.44,'#263d60');bg.addColorStop(1,'#151f3a');c.fillStyle=bg;c.fillRect(0,0,W,H);
 for(let i=0;i<36;i++){let x=rng(i+40)*W,y=rng(i+90)*H;c.beginPath();c.arc(x,y,.45+rng(i+80)*1.2,0,TAU);c.fillStyle='rgba(221,221,255,'+(.06+rng(i+41)*.27)+')';c.fill();}
}
function drawCel(c,name,n,mode){
 const def=manifest[name],img=recolor(name,mode);if(!img)return false;
 const x=(n%def.cols)*def.w,y=Math.floor(n/def.cols)*def.h;
 c.drawImage(img,x,y,def.w,def.h,0,0,W,H);
 return true;
}
function anatomy(c,kind){
 if(kind==='arms') {
  c.font='bold 17px system-ui';c.textAlign='center';c.textBaseline='middle';
  manifest.tips.forEach(([x,y],i)=>{c.beginPath();c.arc(x,y,13,0,TAU);c.fillStyle='#fff0fc';c.fill();c.strokeStyle='#694f98';c.lineWidth=1.5;c.stroke();c.fillStyle='#462b70';c.fillText(String(i+1),x,y+.5);});
 }else if(kind==='siphon'){
  const [x,y]=manifest.siphon;
  c.lineWidth=2.5;c.strokeStyle='#fff0fc';c.fillStyle='#fff0fc';
  c.beginPath();c.arc(x,y,12,0,TAU);c.stroke();
  const left=x<320, bx=left?16:W-167, by=Math.min(H-48,y+45);
  c.beginPath();c.moveTo(x+(left?-12:12),y);c.lineTo(left?bx+147:bx,by+20);c.stroke();
  c.fillStyle='#241c3e';c.fillRect(bx,by,151,39);c.strokeRect(bx,by,151,39);
  c.font='bold 19px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff0fc';c.fillText('Siphon (funnel)',bx+75.5,by+20);
 }
}
function init(){document.querySelectorAll('[data-zippy]').forEach(root=>{
 const canvas=root.querySelector('canvas'),ctx=canvas?.getContext('2d');if(!ctx)return;
 let mode='coral',localPause=false,visible=true,frame=0,last=0,time=0,label=null,fact=0,choice='auto',overrideUntil=-1,start=0,previousKey='';
 const pause=root.querySelector('[data-zippy-pause]'),select=root.querySelector('[data-zippy-pose]'),armButton=root.querySelector('[data-zippy-count]'),siphonButton=root.querySelector('[data-zippy-siphon]');
 const isPaused=()=>localPause||reduced.matches||document.documentElement.hasAttribute('data-az-motion-paused');
 const available=sequences.filter(p=>manifest[p]);
 // Each auto scene runs for an integer number of complete hand-drawn loops.
 const duration=p=>manifest[p].count*manifest[p].ms/1000;
 const span=p=>duration(p)*Math.max(2,Math.round(5/duration(p)));
 const cycle=available.reduce((total,p)=>total+span(p),0);
 function desired(){
  if(label==='siphon')return ['profile',0];
  if(label||reduced.matches||!available.length)return ['hero',0];
  if(time<overrideUntil)return ['wave',time-start];
  if(choice==='hero')return ['hero',0];
  const elapsed=Math.max(0,time-start);
  if(choice!=='auto')return [manifest[choice]?choice:'hero',elapsed];
  let phase=cycle?elapsed%cycle:0;
  for(const p of available){if(phase<span(p))return [p,phase];phase-=span(p);}
  return ['hero',0];
 }
 function draw(force=false){
  const [target,seconds]=desired();if(!images[target]&&!jobs[target]){load(target).then(ok=>{if(ok)draw(true)});}
  const p=images[target]?target:'hero',def=manifest[p];
  let n=label||p==='hero'||reduced.matches?0:Math.floor(Math.max(0,seconds)*1000/def.ms)%def.count;
  let key=p+':'+n+':'+mode+':'+label;if(!force&&key===previousKey)return;previousKey=key;
  ocean(ctx);drawCel(ctx,p,n,mode);if(label==='arms'||(label==='siphon'&&p==='profile'))anatomy(ctx,label);
  canvas.dataset.zippyFrame=String(n);canvas.dataset.zippyScene=p;
 }
 function describe(){const color={coral:'pink-and-lavender',reef:'algal-green',sand:'sand-colored'}[mode];canvas.setAttribute('aria-label','Zippy, '+color+' octopus with eight arms and a funnel on the ventral surface of the head.'+(label==='arms'?' All eight arms are numbered.':label==='siphon'?' Lateral anatomy view: the ventral funnel tip is circled and labeled.':''));}
 function setLabel(value){label=value;armButton?.setAttribute('aria-pressed',String(label==='arms'));siphonButton?.setAttribute('aria-pressed',String(label==='siphon'));describe();draw(true);}
 function tick(now){frame=0;if(!visible||document.hidden||isPaused())return;if(last&&!label)time+=Math.min(.15,(now-last)/1000);last=now;if(overrideUntil>=0&&time>=overrideUntil){start=overrideUntil;overrideUntil=-1;}draw();frame=requestAnimationFrame(tick);}
 function sync(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;draw(true);if(pause){pause.textContent=isPaused()?'Play animation':'Pause animation';pause.setAttribute('aria-pressed',String(isPaused()));pause.disabled=reduced.matches||document.documentElement.hasAttribute('data-az-motion-paused');}if(visible&&!document.hidden&&!isPaused())frame=requestAnimationFrame(tick);}
 pause?.addEventListener('click',()=>{localPause=!localPause;sync()});
 root.querySelectorAll('[data-zippy-color]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.zippyColor;root.querySelectorAll('[data-zippy-color]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));describe();draw(true)}));
 select?.addEventListener('change',()=>{choice=select.value;overrideUntil=-1;start=time;setLabel(null);});
 root.querySelector('[data-zippy-wave]')?.addEventListener('click',()=>{start=time;overrideUntil=time+duration('wave')*2;setLabel(null);});
 armButton?.addEventListener('click',()=>setLabel(label==='arms'?null:'arms'));
 siphonButton?.addEventListener('click',()=>{setLabel(label==='siphon'?null:'siphon');if(label==='siphon'){fact=4;root.querySelector('[data-zippy-fact-title]').textContent=facts[4][0];root.querySelector('[data-zippy-fact-text]').textContent=facts[4][1];}});
 root.querySelector('[data-zippy-fact]')?.addEventListener('click',()=>{fact=(fact+1)%facts.length;root.querySelector('[data-zippy-fact-title]').textContent=facts[fact][0];root.querySelector('[data-zippy-fact-text]').textContent=facts[fact][1]});
 if(select)for(const option of select.options)if(!['auto','hero'].includes(option.value)&&!manifest[option.value])option.remove();
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{rootMargin:'0px'}).observe(root);
 reduced.addEventListener('change',sync);new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-az-motion-paused']});document.addEventListener('visibilitychange',sync);describe();sync();
 });}
fetch(assets+'manifest.json?v=9').then(r=>{if(!r.ok)throw Error('Zippy art unavailable');return r.json()}).then(m=>{manifest=m;return Promise.all([load('hero'),load('profile')])}).then(([ok])=>{if(ok){init();sequences.filter(n=>manifest[n]).forEach(load);}}).catch(e=>console.warn(e));
})();
