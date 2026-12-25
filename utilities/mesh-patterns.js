// Geometry-safe object reflections and deterministic array placements, in world units.
const axisIndex=axis=>{const i=['x','y','z'].indexOf(axis);if(i<0)throw Error('Choose a valid axis.');return i;};
const unitAxis=axis=>[0,1,2].map(i=>i===axisIndex(axis)?1:0);
const scale=(v,s)=>v.map(x=>x*s),add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]);
const finite=(v,label,min=-10000,max=10000)=>{v=Number(v);if(!Number.isFinite(v)||v<min||v>max)throw Error(label+' is outside the supported range.');return v;};
const count=(v,label,min=1,max=150)=>{v=finite(v,label,min,max);if(!Number.isInteger(v))throw Error(label+' must be a whole number.');return v;};
export function mirrorPoint(point,axis,plane=0){const p=[...point],i=axisIndex(axis);p[i]=2*plane-p[i];return p;}
export function reflectedMesh(positions,indices,normals,axis){
 const i=axisIndex(axis),p=new Float32Array(positions),n=normals?new Float32Array(normals):null,f=new Uint32Array(indices);
 if(p.length%3||f.length%3||n&&n.length!==p.length)throw Error('Invalid mesh arrays.');
 for(let j=i;j<p.length;j+=3){p[j]=-p[j];if(n)n[j]=-n[j];}
 // A reflection reverses orientation; reverse each triangle to preserve outward normals.
 for(let j=0;j<f.length;j+=3)[f[j+1],f[j+2]]=[f[j+2],f[j+1]];
 return {positions:p,indices:f,normals:n};
}
export function reflectedRotation(matrix,axis){
 // Column-major 4x4 proper rotation: R' = F R F, det(R') = +1.
 const i=axisIndex(axis),out=Array.from(matrix);for(let c=0;c<3;c++)for(let r=0;r<3;r++)out[c*4+r]*=(r===i?-1:1)*(c===i?-1:1);return out;
}
export function rotatePoint(point,axis,angle){
 const i=axisIndex(axis),j=(i+1)%3,k=(i+2)%3,p=[...point],c=Math.cos(angle),s=Math.sin(angle);
 p[j]=point[j]*c-point[k]*s;p[k]=point[j]*s+point[k]*c;return p;
}
export function arrayPlacements(options,center=[0,0,0]){
 const type=options.type,out=[];
 if(type==='linear'){
  const n=count(options.count,'Count',2,150),spacing=finite(options.spacing,'Spacing');if(!spacing)throw Error('Spacing must not be zero.');
  for(let i=1;i<n;i++)out.push({offset:scale(unitAxis(options.axis),spacing*i),angle:0,axis:options.axis});
 }else if(type==='grid'){
  const plane=options.plane;if(!['xy','xz','yz'].includes(plane))throw Error('Choose a grid plane.');
  const rows=count(options.rows,'Rows',1,150),cols=count(options.cols,'Columns',1,150),u=finite(options.spacingU,'Column spacing'),v=finite(options.spacingV,'Row spacing');
  if(rows*cols<2||rows*cols>150)throw Error('Grid must contain 2–150 positions.');if(cols>1&&!u||rows>1&&!v)throw Error('Spacing cannot be zero on a repeated axis.');
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)if(r||c)out.push({offset:add(scale(unitAxis(plane[0]),c*u),scale(unitAxis(plane[1]),r*v)),angle:0,axis:'y'});
 }else if(type==='circular'){
  const n=count(options.count,'Count',2,150),radius=finite(options.radius,'Radius',.000001,10000),step=finite(options.step,'Angle spacing',-359.999,359.999);
  if(!step||Math.abs(step)*(n-1)>=360-1e-7)throw Error('Circular positions must fit within one revolution without repeating the original.');
  const i=axisIndex(options.axis),radial=unitAxis(['x','y','z'][(i+1)%3]),pivot=sub(center,scale(radial,radius));
  for(let j=1;j<n;j++){const angle=step*j*Math.PI/180,rotated=add(pivot,rotatePoint(sub(center,pivot),options.axis,angle));out.push({offset:sub(rotated,center),axis:options.axis,angle:options.rotate?angle:0,pivot:options.rotate?pivot:null});}
 }else throw Error('Choose a duplication pattern.');
 return out;
}
export function placeObject(position,placement){return placement.pivot?add(placement.pivot,rotatePoint(sub(position,placement.pivot),placement.axis,placement.angle)):add(position,placement.offset);}
export function reflectedBrushTargets(point,normal,axes,origin){
 const indexes=[...new Set(axes.map(axisIndex))],result=[];
 for(let mask=1;mask<(1<<indexes.length);mask++){const p=[...point],n=[...normal];for(let j=0;j<indexes.length;j++)if(mask&(1<<j)){const i=indexes[j];p[i]=2*origin[i]-p[i];n[i]=-n[i];}result.push({point:p,normal:n});}
 return result;
}
