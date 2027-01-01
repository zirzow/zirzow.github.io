/* Zippy: seven original pink/lavender character illustrations, continuous pose animation. */
(() => {
'use strict';
const W=640,H=480,TAU=Math.PI*2,meshX=10,meshY=8,dx=W/meshX,dy=H/meshY;
const tips=[[139,175],[88,286],[139,368],[199,428],[363,400],[500,388],[530,239],[455,84]];
const names=['hero','idle','wave','celebrate','rest','swim','curious'];
const auto=['hero','wave','swim','curious','celebrate','rest','idle'];
const sources=Object.fromEntries(names.map(n=>[n,'/zippy/poses/'+n+'.webp?v=4']));
const images={},textures={};
const rng=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const createSurface=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;};
function loadPose(pose){return new Promise(resolve=>{if(images[pose]){resolve();return;}const i=new Image();i.decoding='async';i.onload=()=>{images[pose]=i;resolve()};i.onerror=()=>resolve();i.src=sources[pose]});}
function getTexture(pose,mode){
 const key=pose+'-'+mode;if(textures[key])return textures[key];
 const img=images[pose]||images.hero;if(!img)return null;
 const c=createSurface(),ctx=c.getContext('2d',{willReadFrequently:true});
 const s=Math.min((W-64)/img.width,(H-40)/img.height);
 ctx.drawImage(img,(W-img.width*s)/2,(H-img.height*s)/2,img.width*s,img.height*s);
 if(mode!=='coral'){
  const pix=ctx.getImageData(0,0,W,H),d=pix.data;
  for(let i=0;i<d.length;i+=4){if(d[i+3]<3)continue;
   const r=d[i],g=d[i+1],b=d[i+2],lum=.299*r+.587*g+.114*b;
   const x=(i/4)%W,y=Math.floor(i/4/W);
   // Retain low-luminance details (including pupils) while shifting the skin palette.
   const chroma=Math.max(r,g,b)-Math.min(r,g,b),a=.68*Math.min(1,chroma/34)*Math.min(1,lum/70);
   const target=mode==='reef'?[lum*.66+9,lum*.97+9,lum*.85+15]:[lum*1.05+11,lum*.94+10,lum*.72+15];
   d[i]=r+(target[0]-r)*a;d[i+1]=g+(target[1]-g)*a;d[i+2]=b+(target[2]-b)*a;
  }
  ctx.putImageData(pix,0,0);
 }
 textures[key]=c;return c;
}
function deform(x,y,t,pose){
 const X=x-320,Y=y-240,edge=Math.min(1,Math.hypot(X,Y)/210);
 const pulse=Math.sin(t*2.15),wave=Math.sin(t*4.5);
 let u=Math.sin(t*1.2)*3+X*.014*pulse,v=Math.sin(t*1.7)*5-Y*.012*pulse;
 // Regional waves travel along the soft arms; the head remains relatively stable.
 const arm=Math.max(0,Math.min(1,(y-180)/150+Math.abs(X)/330));
 u+=Math.sin(t*2.2+y*.031+x*.015)*6*arm*edge;
 v+=Math.cos(t*2.05+x*.032)*5*arm*edge;
 if(pose==='wave'){const k=Math.exp(-((x-465)**2+(y-90)**2)/13000);u+=k*wave*13;v+=k*(Math.cos(t*4.5)*9-6);}
 if(pose==='swim'){u+=Math.sin(t*1.4)*22;v-=Math.sin(t*1.4+.7)*12;u+=Math.sin(t*3+y*.04)*9*arm}
 if(pose==='celebrate')v-=Math.abs(Math.sin(t*3.1))*11;
 if(pose==='rest'){u*=.32;v*=.3;v+=Y*.012*Math.sin(t*1.4);}
 if(pose==='curious'){const theta=Math.sin(t*1.35)*.035;u-=Y*theta;v+=X*theta;}
 return {x:x+u,y:y+v};
}
let glState=null;
function enableGPU(){
 try{
  const canvas=createSurface(),gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:true});
  if(!gl)return;
  const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('Zippy shader');return s;};
  const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,'attribute vec2 p;attribute vec2 uv;varying vec2 v;void main(){gl_Position=vec4(p.x/320.0-1.0,1.0-p.y/240.0,0.0,1.0);v=uv;}'));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;uniform sampler2D tex;void main(){gl_FragColor=texture2D(tex,v);}'));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return;
  gl.useProgram(prog);const pos=gl.getAttribLocation(prog,'p'),uv=gl.getAttribLocation(prog,'uv'),buf=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,16,0);gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,16,8);
  gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const gpuTex={};
  glState={canvas,gl,buf,gpuTex};canvas.addEventListener('webglcontextlost',()=>{glState=null});
 }catch(e){glState=null;}
}
function gpuMesh(c,key,img,t,pose){
 const {canvas,gl,buf,gpuTex}=glState,verts=[];
 const points=Array.from({length:meshY+1},(_,j)=>Array.from({length:meshX+1},(_,i)=>deform(i*dx,j*dy,t,pose)));
 const push=(i,j)=>{const p=points[j][i];verts.push(p.x,p.y,i/meshX,j/meshY);};
 for(let j=0;j<meshY;j++)for(let i=0;i<meshX;i++){push(i,j);push(i+1,j);push(i+1,j+1);push(i,j);push(i+1,j+1);push(i,j+1);}
 if(!gpuTex[key]){const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gpuTex[key]=tex;}gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.DYNAMIC_DRAW);gl.bindTexture(gl.TEXTURE_2D,gpuTex[key]);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,verts.length/4);c.drawImage(canvas,0,0,W,H);
}
function ocean(c,t){
 const bg=c.createRadialGradient(270,70,5,330,275,460);bg.addColorStop(0,'#45617d');bg.addColorStop(.44,'#263d60');bg.addColorStop(1,'#151f3a');c.fillStyle=bg;c.fillRect(0,0,W,H);
 const glow=c.createRadialGradient(120,0,2,210,140,285);glow.addColorStop(0,'rgba(208,173,248,.28)');glow.addColorStop(1,'rgba(145,181,231,0)');c.fillStyle=glow;c.fillRect(0,0,W,H);
 for(let i=0;i<36;i++){const x=rng(i+40)*W+Math.sin(t*.3+i)*3,y=(rng(i+90)*H-t*(2+rng(i)*3)+H*100)%H;c.beginPath();c.arc(x,y,.45+rng(i+80)*1.2,0,TAU);c.fillStyle='rgba(221,221,255,'+(.06+rng(i+41)*.27)+')';c.fill();}
}
function drawPose(c,pose,mode,t,alpha){
 if(!images[pose])pose='hero';
 const img=getTexture(pose,mode);if(!img)return;c.save();c.globalAlpha=alpha;
 if(glState){try{gpuMesh(c,pose+'-'+mode,img,t,pose)}catch(e){glState=null;}}
 if(!glState){const p=deform(320,240,t,pose);c.translate(p.x,p.y);c.rotate(Math.sin(t*1.6)*.025);c.scale(1+.012*Math.sin(t*2.1),1-.01*Math.sin(t*2.1));c.drawImage(img,-320,-240);}
 c.restore();
}
function render(c,t,mode,pose,old,blend,counting){
 c.clearRect(0,0,W,H);ocean(c,t);
 if(old!==pose&&blend<1&&images[old])drawPose(c,old,mode,t,1-blend);
 drawPose(c,pose,mode,t,blend);
 if(counting){c.font='bold 16px system-ui';c.textAlign='center';c.textBaseline='middle';tips.forEach(([x,y],i)=>{const q=deform(x,y,t,'hero'),px=Math.max(13,Math.min(W-13,q.x)),py=Math.max(13,Math.min(H-13,q.y));c.beginPath();c.arc(px,py,13,0,TAU);c.fillStyle='#fff0fc';c.fill();c.strokeStyle='#694f98';c.lineWidth=1.5;c.stroke();c.fillStyle='#462b70';c.fillText(String(i+1),px,py+.5);});}
}
const facts=[
 ['Eight arms, not tentacles','Octopuses use eight flexible muscular arms to explore, manipulate objects and capture prey.'],
 ['A living color palette','Pigment-bearing chromatophores change size under nervous control; other skin structures also affect appearance.'],
 ['Suckers are sensory organs','An octopus uses its suckers to grip and to sense chemicals and touch.'],
 ['A remarkable mollusk','Octopuses are cephalopods, relatives of squid, cuttlefish, nautiluses, and other mollusks.'],
 ['A jet-powered escape','An octopus can force water out of its siphon to propel itself away.']
];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let preload=false;
function loadExtras(){if(!preload){preload=true;names.filter(n=>n!=='hero').forEach(loadPose);}}
function init(){document.querySelectorAll('[data-zippy]').forEach(root=>{
 const canvas=root.querySelector('canvas'),ctx=canvas?.getContext('2d');if(!ctx)return;
 let mode='coral',localPause=false,visible=true,frame=0,last=0,time=0,counting=false,fact=0,choice='auto',active='hero',old='hero',changed=0,overrideUntil=-1;
 const pause=root.querySelector('[data-zippy-pause]'),select=root.querySelector('[data-zippy-pose]');
 const isPaused=()=>localPause||reduced.matches||document.documentElement.hasAttribute('data-az-motion-paused');
 function desired(){if(counting)return 'hero';if(time<overrideUntil)return 'wave';return choice==='auto'?auto[Math.floor(time/6)%auto.length]:choice;}
 function draw(force=false){let next=desired();if(!images[next])next='hero';if(next!==active){old=active;active=next;changed=time;}if(force||isPaused()||counting)old=active;const n=(time-changed)/.45;const blend=force||isPaused()||counting||old===active?1:Math.min(1,n*n*(3-2*Math.min(1,n)));render(ctx,time,mode,active,old,blend,counting);}
 function describe(){const name={coral:'pink-and-lavender',reef:'algal-green',sand:'sand-colored'}[mode];canvas.setAttribute('aria-label','Zippy, '+(mode==='reef'?'an ':'a ')+name+' octopus mascot with a rounded mantle and curled arms.'+(counting?' All eight arms are numbered.':''));}
 function tick(now){frame=0;if(!visible||document.hidden||isPaused())return;if(!last||now-last>=32){if(last)time+=Math.min(.09,(now-last)/1000);last=now;draw();}frame=requestAnimationFrame(tick);}
 function sync(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;draw(true);if(pause){pause.textContent=isPaused()?'Play animation':'Pause animation';pause.setAttribute('aria-pressed',String(isPaused()));pause.disabled=reduced.matches||document.documentElement.hasAttribute('data-az-motion-paused');}if(visible&&!document.hidden&&!isPaused()){loadExtras();frame=requestAnimationFrame(tick);}}
 pause?.addEventListener('click',()=>{localPause=!localPause;sync()});
 root.querySelectorAll('[data-zippy-color]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.zippyColor;root.querySelectorAll('[data-zippy-color]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));describe();draw(true)}));
 select?.addEventListener('change',()=>{choice=select.value;overrideUntil=-1;if(counting){counting=false;root.querySelector('[data-zippy-count]')?.setAttribute('aria-pressed','false');}describe();loadPose(choice==='auto'?'hero':choice).then(()=>draw(true));});
 root.querySelector('[data-zippy-wave]')?.addEventListener('click',()=>{if(counting){counting=false;root.querySelector('[data-zippy-count]')?.setAttribute('aria-pressed','false');}overrideUntil=time+4;describe();loadPose('wave').then(()=>draw(true));});
 root.querySelector('[data-zippy-count]')?.addEventListener('click',e=>{counting=!counting;e.currentTarget.setAttribute('aria-pressed',String(counting));describe();draw(true);});
 root.querySelector('[data-zippy-fact]')?.addEventListener('click',()=>{fact=(fact+1)%facts.length;root.querySelector('[data-zippy-fact-title]').textContent=facts[fact][0];root.querySelector('[data-zippy-fact-text]').textContent=facts[fact][1]});
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{rootMargin:'0px'}).observe(root);
 reduced.addEventListener('change',sync);new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-az-motion-paused']});document.addEventListener('visibilitychange',sync);sync();
});}
loadPose('hero').then(()=>{if(images.hero){enableGPU();init();}});
})();