import {packRects} from './mesh-texture.js?v=1';
export const physicalUnits={ 'µm':1e-6,mm:.001,cm:.01,m:1,km:1000,in:.0254,ft:.3048 };
export function physicalScale(cal,target){const a=physicalUnits[cal?.unit],b=physicalUnits[target],f=Number(cal?.factor);if(!a||!b||!Number.isFinite(f)||f<=0)throw Error('Calibrate a known physical reference first.');const ratio=f*a/b;if(!Number.isFinite(ratio)||ratio<=0)throw Error('Invalid physical scale.');return ratio;}
export function exportScale(unit,format){return format==='glb'&&physicalUnits[unit]?physicalUnits[unit]:1;}
export function validTextureData(value){return typeof value==='string'&&value.length<=65000000&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(value);}
export function atlasAxis(min,max,wrap){
 const start=Math.min(0,Math.floor(min)),end=Math.max(1,Math.ceil(max));if(end-start>16)throw Error('Texture repeats more than 16 times along one axis. Reduce tiling before import.');
 const segments=[];
 if(wrap==='clamp'){if(start<0)segments.push({a:start,b:0,s:0,t:0,flip:false});segments.push({a:0,b:1,s:0,t:1,flip:false});if(end>1)segments.push({a:1,b:end,s:1,t:1,flip:false});}
 else for(let j=start;j<end;j++)segments.push({a:j,b:j+1,s:0,t:1,flip:wrap==='mirror'&&Math.abs(j)%2===1});
 return {start,end,segments};
}
export function atlasUV(u,v,entry,atlasWidth,atlasHeight){return [(entry.x+(u-entry.u.start)/(entry.u.end-entry.u.start)*(entry.width||entry.size))/atlasWidth,(entry.y+(v-entry.v.start)/(entry.v.end-entry.v.start)*(entry.height||entry.size))/atlasHeight];}
export function makeColorAtlas(entries,max=8192){
 if(!entries.length)return null;if(entries.length>64)throw Error('Too many distinct color textures (maximum 64 per combined object). Import parts separately.');
 const plans=entries.map(e=>{const w=e.image.width||e.image.naturalWidth,h=e.image.height||e.image.naturalHeight;if(!(w>0&&h>0))throw Error('A texture image could not be decoded.');const u=atlasAxis(e.min[0],e.max[0],e.wrapU),v=atlasAxis(e.min[1],e.max[1],e.wrapV);return {...e,w,h,u,v,width:w*(u.end-u.start),height:h*(v.end-v.start)};});
 const layout=packRects([...plans.map(e=>({width:e.width,height:e.height})),{width:8,height:8}],max),canvas=document.createElement('canvas');canvas.width=layout.width;canvas.height=layout.height;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Texture atlas unavailable.');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=false;
 const whiteRect=layout.rects.at(-1),white=[(whiteRect.x+4)/canvas.width,(whiteRect.y+4)/canvas.height],map=new Map();
 for(let i=0;i<plans.length;i++){const e=plans[i],{x,y,width,height}=layout.rects[i],{u,v,w,h}=e;map.set(e.texture,{x,y,width,height,u,v});
  for(const a of u.segments)for(const b of v.segments){const dx=x+(a.a-u.start)*w,dy=y+(b.a-v.start)*h,dw=(a.b-a.a)*w,dh=(b.b-b.a)*h;
   const sx=a.s===a.t?(a.s===0?0:w-1):a.s*w,sy=b.s===b.t?(b.s===0?0:h-1):b.s*h,sw=a.s===a.t?1:(a.t-a.s)*w,sh=b.s===b.t?1:(b.t-b.s)*h;
   ctx.save();ctx.translate(dx+(a.flip?dw:0),dy+(b.flip?dh:0));ctx.scale(a.flip?-1:1,b.flip?-1:1);ctx.drawImage(e.image,sx,sy,sw,sh,0,0,dw,dh);ctx.restore();
  }
  ctx.drawImage(canvas,x,y,1,height,x-2,y,2,height);ctx.drawImage(canvas,x+width-1,y,1,height,x+width,y,2,height);ctx.drawImage(canvas,x-2,y,width+4,1,x-2,y-2,width+4,2);ctx.drawImage(canvas,x-2,y+height-1,width+4,1,x-2,y+height,width+4,2);
 }
 const data=canvas.toDataURL('image/png');if(!validTextureData(data))throw Error('Texture atlas exceeds the image budget. Import fewer parts or optimize the source textures.');
 return {data,map,white,width:canvas.width,height:canvas.height,canvas,downsampled:false};
}
