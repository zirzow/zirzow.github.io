export const physicalUnits={ 'µm':1e-6,mm:.001,cm:.01,m:1,km:1000,in:.0254,ft:.3048 };
export function physicalScale(cal,target){const a=physicalUnits[cal?.unit],b=physicalUnits[target],f=Number(cal?.factor);if(!a||!b||!Number.isFinite(f)||f<=0)throw Error('Calibrate a known physical reference first.');const ratio=f*a/b;if(!Number.isFinite(ratio)||ratio<=0)throw Error('Invalid physical scale.');return ratio;}
export function exportScale(unit,format){return format==='glb'&&physicalUnits[unit]?physicalUnits[unit]:1;}
export function validTextureData(value){return typeof value==='string'&&value.length<=25000000&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(value);}
export function atlasAxis(min,max,wrap){
 const start=Math.min(0,Math.floor(min)),end=Math.max(1,Math.ceil(max));if(end-start>16)throw Error('Texture repeats more than 16 times along one axis. Reduce tiling before import.');
 const segments=[];
 if(wrap==='clamp'){if(start<0)segments.push({a:start,b:0,s:0,t:0,flip:false});segments.push({a:0,b:1,s:0,t:1,flip:false});if(end>1)segments.push({a:1,b:end,s:1,t:1,flip:false});}
 else for(let j=start;j<end;j++)segments.push({a:j,b:j+1,s:0,t:1,flip:wrap==='mirror'&&Math.abs(j)%2===1});
 return {start,end,segments};
}
export function atlasUV(u,v,entry,atlasWidth,atlasHeight){return [(entry.x+(u-entry.u.start)/(entry.u.end-entry.u.start)*entry.size)/atlasWidth,(entry.y+(v-entry.v.start)/(entry.v.end-entry.v.start)*entry.size)/atlasHeight];}
export function makeColorAtlas(entries){
 if(!entries.length)return null;if(entries.length>64)throw Error('Too many distinct color textures (maximum 64 per combined object). Import parts separately.');
 const count=entries.length+1,cols=Math.ceil(Math.sqrt(count)),rows=Math.ceil(count/cols),maxImage=Math.max(...entries.map(e=>Math.max(e.image.width||e.image.naturalWidth,e.image.height||e.image.naturalHeight))),tile=Math.min(2048,Math.floor(4096/Math.max(cols,rows)),Math.max(16,maxImage)),canvas=document.createElement('canvas');canvas.width=cols*tile;canvas.height=rows*tile;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Texture atlas unavailable.');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
 const size=tile-4,white=[tile*.5/canvas.width,tile*.5/canvas.height],map=new Map();
 for(let i=0;i<entries.length;i++){const e=entries[i],x=((i+1)%cols)*tile+2,y=Math.floor((i+1)/cols)*tile+2,u=atlasAxis(e.min[0],e.max[0],e.wrapU),v=atlasAxis(e.min[1],e.max[1],e.wrapV),w=e.image.width||e.image.naturalWidth,h=e.image.height||e.image.naturalHeight;if(!(w>0&&h>0))throw Error('A texture image could not be decoded.');
  const area={x,y,size,u,v};map.set(e.texture,area);
  for(const a of u.segments)for(const b of v.segments){const dx=x+(a.a-u.start)/(u.end-u.start)*size,dy=y+(b.a-v.start)/(v.end-v.start)*size,dw=(a.b-a.a)/(u.end-u.start)*size,dh=(b.b-b.a)/(v.end-v.start)*size;
   const sx=a.s===a.t?(a.s===0?0:w-1):a.s*w,sy=b.s===b.t?(b.s===0?0:h-1):b.s*h,sw=a.s===a.t?1:(a.t-a.s)*w,sh=b.s===b.t?1:(b.t-b.s)*h;
   ctx.save();ctx.translate(dx+(a.flip?dw:0),dy+(b.flip?dh:0));ctx.scale(a.flip?-1:1,b.flip?-1:1);ctx.drawImage(e.image,sx,sy,sw,sh,0,0,dw,dh);ctx.restore();
  }
  // Add edge padding so bilinear sampling does not pull colors from adjacent tiles.
  ctx.drawImage(canvas,x,y,1,size,x-2,y,2,size);ctx.drawImage(canvas,x+size-1,y,1,size,x+size,y,2,size);ctx.drawImage(canvas,x-2,y,tile,1,x-2,y-2,tile,2);ctx.drawImage(canvas,x-2,y+size-1,tile,1,x-2,y+size,tile,2);
 }
 const data=canvas.toDataURL('image/png');if(!validTextureData(data))throw Error('Texture atlas is too large. Import fewer parts or smaller textures.');
 return {data,map,white,width:canvas.width,height:canvas.height,downsampled:maxImage>size};
}
