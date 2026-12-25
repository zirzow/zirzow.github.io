// Texture-domain utilities. Never resample existing atlas pixels during merges.
export function packRects(sizes,max=8192,pad=2){
 const sorted=sizes.map((s,i)=>({i,w:s.width+2*pad,h:s.height+2*pad})).sort((a,b)=>b.h-a.h||b.w-a.w);
 if(sorted.some(r=>r.w>max||r.h>max))throw Error('Texture exceeds the GPU atlas size limit.');
 const initial=Math.min(max,Math.max(...sorted.map(r=>r.w),Math.ceil(Math.sqrt(sorted.reduce((n,r)=>n+r.w*r.h,0)))));let best=null;
 for(const width of [...new Set([initial,Math.min(max,Math.ceil(initial*1.25)),max])]){const rows=[],rects=Array(sizes.length);let height=0,used=0;for(const r of sorted){let row=rows.find(z=>z.h>=r.h&&z.x+r.w<=width);if(!row){row={x:0,y:height,h:r.h};rows.push(row);height+=r.h;}rects[r.i]={x:row.x+pad,y:row.y+pad,width:r.w-2*pad,height:r.h-2*pad};row.x+=r.w;used=Math.max(used,row.x);}if(height<=max&&(!best||used*height<best.width*best.height))best={width:used,height,rects};}if(!best)throw Error('Combined texture atlas is too large. Split the operation into smaller models.');return best;
}
export function remapUV(u,v,rect,width,height){return [(rect.x+u*rect.width)/width,(rect.y+v*rect.height)/height];}
export function mergeAtlases(images,max=8192){
 const sizes=images.map(i=>({width:i.width,height:i.height}));sizes.push({width:8,height:8});const layout=packRects(sizes,max),canvas=document.createElement('canvas');canvas.width=layout.width;canvas.height=layout.height;const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=false;
 images.forEach((image,i)=>{const r=layout.rects[i];ctx.drawImage(image,r.x,r.y);ctx.drawImage(canvas,r.x,r.y,1,r.height,r.x-2,r.y,2,r.height);ctx.drawImage(canvas,r.x+r.width-1,r.y,1,r.height,r.x+r.width,r.y,2,r.height);ctx.drawImage(canvas,r.x-2,r.y,r.width+4,1,r.x-2,r.y-2,r.width+4,2);ctx.drawImage(canvas,r.x-2,r.y+r.height-1,r.width+4,1,r.x-2,r.y+r.height,r.width+4,2);});
 const white=remapUV(.5,.5,layout.rects.at(-1),layout.width,layout.height);return {...layout,canvas,white};
}
// Rasterize a brush on a UV triangle using actual 3D distance in local space.
// The dirty rectangle is clipped to the triangle and brush footprint.
export function paintTriangle(pixels,width,height,uv,xyz,center,radius,strength,rgb,mode='colorize',coverage=null){
 const q=uv.map(([u,v])=>[u*width,v*height]),a=q[0],b=q[1],c=q[2],det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(det)<1e-8)return 0;
 let x0=Math.max(0,Math.floor(Math.min(...q.map(p=>p[0])))),x1=Math.min(width-1,Math.ceil(Math.max(...q.map(p=>p[0])))),y0=Math.max(0,Math.floor(Math.min(...q.map(p=>p[1])))),y1=Math.min(height-1,Math.ceil(Math.max(...q.map(p=>p[1]))));
 // World-to-UV affine gradient bounds the projected brush footprint.
 const u3=xyz[1].map((v,i)=>v-xyz[0][i]),v3=xyz[2].map((v,i)=>v-xyz[0][i]),d=xyz[0].map((v,i)=>center[i]-v),dot=(x,y)=>x.reduce((s,v,i)=>s+v*y[i],0),aa=dot(u3,u3),bb=dot(u3,v3),cc=dot(v3,v3),dd=aa*cc-bb*bb;
 if(dd>1e-24){const g1=u3.map((v,i)=>(cc*v-bb*v3[i])/dd),g2=v3.map((v,i)=>(aa*v-bb*u3[i])/dd),s=dot(d,g1),t=dot(d,g2),px=a[0]+s*(b[0]-a[0])+t*(c[0]-a[0]),py=a[1]+s*(b[1]-a[1])+t*(c[1]-a[1]),rx=radius*Math.hypot(...g1.map((v,i)=>v*(b[0]-a[0])+g2[i]*(c[0]-a[0]))),ry=radius*Math.hypot(...g1.map((v,i)=>v*(b[1]-a[1])+g2[i]*(c[1]-a[1])));x0=Math.max(x0,Math.floor(px-rx));x1=Math.min(x1,Math.ceil(px+rx));y0=Math.max(y0,Math.floor(py-ry));y1=Math.min(y1,Math.ceil(py+ry));}
 let changed=0;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/det,v=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/det,w=1-u-v;if(Math.min(u,v,w)<-1e-6)continue;
 const p=xyz[0].map((z,i)=>u*z+v*xyz[1][i]+w*xyz[2][i]),distance=Math.hypot(...p.map((z,i)=>z-center[i]));if(distance>=radius)continue;let alpha=(1-distance/radius)**2*strength;if(coverage){const idx=y*width+x,previous=coverage.get(idx)||0;if(alpha<=previous)continue;coverage.set(idx,alpha);alpha=(alpha-previous)/(1-previous||1);}
 const i=(y*width+x)*4,luma=.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2],targetLum=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];for(let k=0;k<3;k++){const target=mode==='colorize'?Math.max(0,Math.min(255,rgb[k]+luma-targetLum)):rgb[k];pixels[i+k]=Math.round(pixels[i+k]+(target-pixels[i+k])*alpha);}changed++;}
 return changed;
}

/* UV coordinates are stored in image space (V=0 at the top). Angular
   projections unwrap each triangle locally to avoid stretching across seams. */
export function projectTextureTriangle(points,existing,mode,bounds){
 if(mode==='existing'){if(!existing)throw Error('This model has no UV layout. Choose a projection.');return existing.map(v=>v.slice());}
 const size=bounds.max.map((v,i)=>Math.max(1e-12,v-bounds.min[i])),center=bounds.max.map((v,i)=>(v+bounds.min[i])/2),norm=p=>p.map((v,i)=>(v-bounds.min[i])/size[i]);
 let axis=mode;
 if(mode==='box'){const [a,b,c]=points,d=b.map((v,i)=>v-a[i]),e=c.map((v,i)=>v-a[i]),n=[Math.abs(d[1]*e[2]-d[2]*e[1]),Math.abs(d[2]*e[0]-d[0]*e[2]),Math.abs(d[0]*e[1]-d[1]*e[0])];axis=n[0]>=n[1]&&n[0]>=n[2]?'yz':n[1]>=n[2]?'xz':'xy';}
 if(['xy','xz','yz'].includes(axis))return points.map(p=>{const q=norm(p);return axis==='xy'?[q[0],1-q[1]]:axis==='xz'?[q[0],1-q[2]]:[q[2],1-q[1]];});
 if(!['cylinder','sphere'].includes(axis))throw Error('Unknown texture projection.');
 const uv=points.map(p=>{const q=p.map((v,i)=>v-center[i]),r=Math.hypot(...q),u=Math.atan2(q[2],q[0])/(2*Math.PI)+.5,v=axis==='sphere'?(r>1e-12?Math.acos(Math.max(-1,Math.min(1,q[1]/r)))/Math.PI:.5):1-norm(p)[1];return [u,v];});
 const nonPole=points.map((p,i)=>({i,r:Math.hypot(p[0]-center[0],p[2]-center[2])})).filter(p=>p.r>1e-10);
 if(nonPole.length){const us=nonPole.map(p=>uv[p.i][0]);if(Math.max(...us)-Math.min(...us)>.5)for(const {i} of nonPole)if(uv[i][0]<.5)uv[i][0]+=1;const mid=nonPole.reduce((s,{i})=>s+uv[i][0],0)/nonPole.length;for(let i=0;i<3;i++)if(!nonPole.some(p=>p.i===i))uv[i][0]=mid;}
 return uv;
}
export function transformTextureUV(uv,{repeatU=1,repeatV=1,offsetU=0,offsetV=0,rotation=0}={}){
 const a=rotation*Math.PI/180,c=Math.cos(a),s=Math.sin(a),x=(uv[0]-.5)*repeatU,y=(uv[1]-.5)*repeatV;
 return [x*c-y*s+.5+offsetU,x*s+y*c+.5+offsetV].map(v=>Math.abs(v-Math.round(v))<1e-10?Math.round(v):v);
}
