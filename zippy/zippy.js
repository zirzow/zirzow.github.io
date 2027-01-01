/* Zippy — original naturalistic character art with a lightweight articulated canvas mesh. */
(() => {
'use strict';
const W=640,H=480,TAU=Math.PI*2;
const tips=[[38,224],[50,339],[35,410],[203,402],[454,449],[557,384],[607,242],[543,43]];
const rng=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const meshX=8,meshY=6,dx=W/meshX,dy=H/meshY;
function createSurface(){const c=document.createElement('canvas');c.width=W;c.height=H;return c;}
const textures={};
function prepareTextures(img){
 const surface=createSurface(),g=surface.getContext('2d',{willReadFrequently:true});
 const s=Math.min((W-26)/img.width,(H-26)/img.height);
 g.drawImage(img,(W-img.width*s)/2,(H-img.height*s)/2,img.width*s,img.height*s);
 textures.coral=surface;
 function remap(mode){
  const c=createSurface(),ctx=c.getContext('2d');ctx.drawImage(surface,0,0);
  const pixels=ctx.getImageData(0,0,W,H),d=pixels.data;
  for(let i=0;i<d.length;i+=4){
   if(d[i+3]<3)continue;
   const r=d[i],gg=d[i+1],b=d[i+2],lum=.299*r+.587*gg+.114*b;
   const warmth=Math.max(0,Math.min(1,(r-b)/95));
   const x=(i/4)%W,y=Math.floor(i/4/W);
   // Preserve the eyes' golden irises; blend only the copper pigmented skin.
   const eye=Math.min(1,Math.exp(-((x-293)**2+(y-115)**2)/125)+Math.exp(-((x-379)**2+(y-93)**2)/65));
   const strength=(.32+.62*warmth)*(1-eye);
   const target=mode==='reef'?[lum*.68+8,lum*1.02+5,lum*.90+8]:[lum*1.08+13,lum*.99+8,lum*.83+8];
   d[i]=r+(target[0]-r)*strength;d[i+1]=gg+(target[1]-gg)*strength;d[i+2]=b+(target[2]-b)*strength;
  }
  ctx.putImageData(pixels,0,0);return c;
 }
 textures.reef=remap('reef');textures.sand=remap('sand');
}
function deform(x,y,t,waving){
 let u=0,v=Math.sin(t*1.5)*3;
 // Breathe gently while each arm follows its own, spatially weighted current.
 const mantle=Math.exp(-((x-260)**2+(y-125)**2)/14300);
 v+=(y-125)*.015*Math.sin(t*1.8)*mantle;
 u+=(x-260)*.012*Math.sin(t*1.8)*mantle;
 for(let i=0;i<tips.length;i++){
  const [tx,ty]=tips[i],r=i===7?100:67;
  const weight=Math.exp(-((x-tx)**2+(y-ty)**2)/(r*r));
  u+=weight*Math.sin(t*1.75+i*.93)*(2.5+i%3);
  v+=weight*Math.cos(t*1.9+i*.74)*(3.7+i%3);
  if(i===7&&waving){u+=weight*(6+Math.sin(t*6)*9);v+=weight*(-10-Math.cos(t*6)*7);}
 }
 return {x:x+u,y:y+v};
}
function triangle(c,img,p0,p1,p2,ax,ay,bx,by,originX,originY,sx,sy){
 const ci={x:(p0.x+p1.x+p2.x)/3,y:(p0.y+p1.y+p2.y)/3};
 // Tiny clip expansion avoids anti-alias cracks between animated cells.
 function expand(p){const vx=p.x-ci.x,vy=p.y-ci.y,l=Math.hypot(vx,vy)||1;return {x:p.x+vx/l*.55,y:p.y+vy/l*.55};}
 const a=expand(p0),b=expand(p1),d=expand(p2);
 c.save();c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(d.x,d.y);c.closePath();c.clip();
 c.transform(ax,ay,bx,by,originX,originY);
 const left=Math.max(0,sx-2),top=Math.max(0,sy-2),sw=Math.min(W-left,dx+4),sh=Math.min(H-top,dy+4);
 c.drawImage(img,left,top,sw,sh,left,top,sw,sh);c.restore();
}
function mesh(c,img,t,wave){
 const grid=Array.from({length:meshY+1},(_,j)=>Array.from({length:meshX+1},(_,i)=>deform(i*dx,j*dy,t,wave)));
 for(let j=0;j<meshY;j++)for(let i=0;i<meshX;i++){
  const p=grid[j][i],q=grid[j][i+1],r=grid[j+1][i+1],s=grid[j+1][i],x=i*dx,y=j*dy;
  let a=(q.x-p.x)/dx,b=(q.y-p.y)/dx,cc=(r.x-q.x)/dy,d=(r.y-q.y)/dy;
  triangle(c,img,p,q,r,a,b,cc,d,p.x-a*x-cc*y,p.y-b*x-d*y,x,y);
  a=(r.x-s.x)/dx;b=(r.y-s.y)/dx;cc=(s.x-p.x)/dy;d=(s.y-p.y)/dy;
  triangle(c,img,p,r,s,a,b,cc,d,p.x-a*x-cc*y,p.y-b*x-d*y,x,y);
 }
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
  const gpuTex={};for(const [name,img] of Object.entries(textures)){const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gpuTex[name]=tex;}
  glState={canvas,gl,buf,gpuTex};canvas.addEventListener('webglcontextlost',()=>{glState=null});
 }catch(e){glState=null;}
}
function gpuMesh(c,mode,t,wave){
 const {canvas,gl,buf,gpuTex}=glState,verts=[];
 const points=Array.from({length:meshY+1},(_,j)=>Array.from({length:meshX+1},(_,i)=>deform(i*dx,j*dy,t,wave)));
 const push=(i,j)=>{const p=points[j][i];verts.push(p.x,p.y,i/meshX,j/meshY);};
 for(let j=0;j<meshY;j++)for(let i=0;i<meshX;i++){push(i,j);push(i+1,j);push(i+1,j+1);push(i,j);push(i+1,j+1);push(i,j+1);}
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.DYNAMIC_DRAW);gl.bindTexture(gl.TEXTURE_2D,gpuTex[mode]);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,verts.length/4);c.drawImage(canvas,0,0,W,H);
}
function ocean(c,t){
 const bg=c.createRadialGradient(270,40,10,330,265,455);bg.addColorStop(0,'#235b64');bg.addColorStop(.42,'#103a48');bg.addColorStop(1,'#071d2d');c.fillStyle=bg;c.fillRect(0,0,W,H);
 c.save();c.globalCompositeOperation='screen';const glow=c.createRadialGradient(125,0,5,220,155,260);glow.addColorStop(0,'rgba(122,211,209,.32)');glow.addColorStop(1,'rgba(81,161,174,0)');c.fillStyle=glow;c.fillRect(0,0,W,H);c.restore();
 for(let i=0;i<44;i++){const x=(rng(i+40)*W+Math.sin(t*.3+i)*3),y=(rng(i+90)*H-t*(2+rng(i)*3)+H*100)%H;c.beginPath();c.arc(x,y,.4+rng(i+80)*1.15,0,TAU);c.fillStyle='rgba(184,226,222,'+(.08+rng(i+41)*.21)+')';c.fill();}
}
function render(c,time,mode,waving,counting){
 const img=textures[mode];if(!img)return;
 c.clearRect(0,0,W,H);ocean(c,time);if(glState){try{gpuMesh(c,mode,time,waving)}catch(e){glState=null;mesh(c,img,time,waving)}}else{mesh(c,img,time,waving)}
 if(counting){c.font='bold 15px system-ui';c.textAlign='center';c.textBaseline='middle';tips.forEach(([x,y],i)=>{const q=deform(x,y,time,waving),px=Math.max(12,Math.min(W-12,q.x)),py=Math.max(12,Math.min(H-12,q.y));c.beginPath();c.arc(px,py,12,0,TAU);c.fillStyle='#fff7dc';c.fill();c.strokeStyle='#194f58';c.lineWidth=1.3;c.stroke();c.fillStyle='#153f4a';c.fillText(String(i+1),px,py+.5);});}
}
const facts=[
 ['Eight arms, not tentacles','Octopuses use eight flexible muscular arms to explore, manipulate objects and capture prey.'],
 ['A living color palette','Pigment-bearing chromatophores change size under nervous control; other skin structures also affect appearance.'],
 ['Suckers are sensory organs','An octopus uses its suckers to grip and to sense chemicals and touch.'],
 ['A remarkable mollusk','Octopuses are cephalopods, relatives of squid, cuttlefish, nautiluses, and other mollusks.'],
 ['A jet-powered escape','An octopus can force water out of its siphon to propel itself away.']
];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function init(){document.querySelectorAll('[data-zippy]').forEach(root=>{
 const canvas=root.querySelector('canvas'),ctx=canvas?.getContext('2d');if(!ctx)return;
 let mode='coral',localPause=false,visible=true,frame=0,last=0,time=0,waveUntil=0,counting=false,fact=0;
 const pause=root.querySelector('[data-zippy-pause]');
 const isPaused=()=>localPause||reduced.matches||document.documentElement.hasAttribute('data-az-motion-paused');
 function draw(){render(ctx,time,mode,time<waveUntil,counting)}
 function describe(){const name={coral:'coral-red',reef:'algal-green',sand:'sand-colored'}[mode];canvas.setAttribute('aria-label','Zippy, '+(mode==='reef'?'an ':'a ')+name+' octopus with eight tapering arms, paired sucker rows, two golden eyes with horizontal pupils and a rounded mantle.'+(counting?' All eight arms are numbered.':''));}
 function tick(now){frame=0;if(!visible||document.hidden||isPaused())return;if(!last||now-last>=41){if(last)time+=Math.min(.08,(now-last)/1000);last=now;draw();}frame=requestAnimationFrame(tick)}
 function sync(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;draw();if(pause){pause.textContent=isPaused()?'Play animation':'Pause animation';pause.setAttribute('aria-pressed',String(isPaused()));pause.disabled=reduced.matches||document.documentElement.hasAttribute('data-az-motion-paused');}if(visible&&!document.hidden&&!isPaused())frame=requestAnimationFrame(tick);}
 pause?.addEventListener('click',()=>{localPause=!localPause;sync()});
 root.querySelectorAll('[data-zippy-color]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.zippyColor;root.querySelectorAll('[data-zippy-color]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));describe();draw()}));
 root.querySelector('[data-zippy-wave]')?.addEventListener('click',()=>{waveUntil=time+3;if(isPaused()){render(ctx,time,mode,true,counting)}else{draw()}});
 root.querySelector('[data-zippy-count]')?.addEventListener('click',e=>{counting=!counting;e.currentTarget.setAttribute('aria-pressed',String(counting));describe();draw()});
 root.querySelector('[data-zippy-fact]')?.addEventListener('click',()=>{fact=(fact+1)%facts.length;root.querySelector('[data-zippy-fact-title]').textContent=facts[fact][0];root.querySelector('[data-zippy-fact-text]').textContent=facts[fact][1]});
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{rootMargin:'0px'}).observe(root);
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-az-motion-paused']});
 reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);sync();
});}
const image=new Image();image.decoding='async';image.onload=()=>{prepareTextures(image);enableGPU();init();};image.src='/zippy/zippy-character.webp?v=3';
})();