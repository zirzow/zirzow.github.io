// Precision calculations in world geometry and calibrated display units.
export const measurementUnits=['µm','mm','cm','m','km','in','ft','model units'];
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>Math.hypot(...a);
export function distance3(a,b){return norm(sub(a,b));}
export function angle3(a,b,c){const u=sub(a,b),v=sub(c,b),x=norm(u)*norm(v);if(!(x>0))throw Error('Angle needs three points with different endpoints.');return Math.acos(Math.max(-1,Math.min(1,dot(u,v)/x)))*180/Math.PI;}
export function validCalibration(c){if(!c||!measurementUnits.includes(c.unit)||c.unit==='model units'||!Number.isFinite(c.factor)||c.factor<=0||c.factor>1e15||c.factor<1e-15)return {unit:'model units',factor:1};return {unit:c.unit,factor:c.factor};}
export function createCalibration(a,b,length,unit){const measured=distance3(a,b),known=Number(length);if(!(measured>0)||!(known>0)||!Number.isFinite(known)||!measurementUnits.includes(unit)||unit==='model units')throw Error('Choose two distinct endpoints, a positive reference length and a physical unit.');const factor=known/measured;if(!Number.isFinite(factor)||factor<1e-15||factor>1e15)throw Error('Calibration factor is outside the supported range.');return {unit,factor};}
export function calibrated(value,cal,power=1){return value*validCalibration(cal).factor**power;}
export function snapCoordinate(v,step){if(!(step>0)||!Number.isFinite(step))throw Error('Snap increment must be positive.');return Math.round(v/step)*step;}
export function alignmentCoordinates(bounds,axis,feature){
 const i=['x','y','z'].indexOf(axis);if(i<0||!['min','center','max'].includes(feature)||!bounds.length)throw Error('Choose a valid alignment axis and feature.');
 return bounds.map(b=>{const lo=b.min[i],hi=b.max[i];if(!Number.isFinite(lo)||!Number.isFinite(hi)||lo>hi)throw Error('Invalid object bounds.');return feature==='center'?lo+(hi-lo)/2:feature==='min'?lo:hi;});
}
export function alignmentTarget(bounds,axis,feature,reference='first'){
 const coordinates=alignmentCoordinates(bounds,axis,feature);
 switch(reference){case 'first':return coordinates[0];case 'highest':return Math.max(...coordinates);case 'lowest':return Math.min(...coordinates);case 'average':return coordinates.reduce((sum,v)=>sum+v/coordinates.length,0);default:throw Error('Choose a valid alignment reference.');}
}
export function alignmentOffsets(bounds,axis,feature,reference='first'){
 const target=alignmentTarget(bounds,axis,feature,reference);
 return alignmentCoordinates(bounds,axis,feature).map(v=>target-v);
}
export function distributionOffsets(bounds,axis){const i=['x','y','z'].indexOf(axis);if(i<0||bounds.length<3)throw Error('Select at least three objects to distribute.');const center=b=>(b.min[i]+b.max[i])/2,sorted=bounds.map((b,j)=>({j,c:center(b)})).sort((a,b)=>a.c-b.c),step=(sorted.at(-1).c-sorted[0].c)/(sorted.length-1),out=Array(bounds.length).fill(0);sorted.forEach((x,j)=>out[x.j]=sorted[0].c+j*step-x.c);return out;}
export function meshMetrics(positions,indices,matrix){
 if(positions.length<9||positions.length%3||indices.length%3)throw Error('Invalid triangle geometry.');
 const n=positions.length/3,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<n;i++)for(let a=0;a<3;a++){const v=positions[i*3+a];if(!Number.isFinite(v))throw Error('Invalid mesh coordinate.');lo[a]=Math.min(lo[a],v);hi[a]=Math.max(hi[a],v);}
 const span=Math.max(...hi.map((v,a)=>v-lo[a])),eps=Math.max(span*1e-7,1e-12),ids=new Uint32Array(n),map=new Map(),world=new Float64Array(positions.length),edges=new Map();
 // Ignore translation for stable volume, use first local point as reference.
 const base=positions.slice(0,3);
 for(let i=0;i<n;i++){const p=[positions[i*3],positions[i*3+1],positions[i*3+2]],key=p.map((v,a)=>Math.round((v-lo[a])/eps)).join(',');if(!map.has(key))map.set(key,map.size);ids[i]=map.get(key);const v=sub(p,[...base]);for(let a=0;a<3;a++)world[i*3+a]=matrix[a]*v[0]+matrix[4+a]*v[1]+matrix[8+a]*v[2];}
 const point=i=>[world[3*i],world[3*i+1],world[3*i+2]];
 let area=0,signed=0,degenerate=0;for(let t=0;t<indices.length;t+=3){const a=indices[t],b=indices[t+1],c=indices[t+2];if(a>=n||b>=n||c>=n)throw Error('Invalid triangle index.');const x=point(a),y=point(b),z=point(c),normal=cross(sub(y,x),sub(z,x)),size=norm(normal);area+=size/2;signed+=dot(x,cross(y,z))/6;const f=[ids[a],ids[b],ids[c]];if(new Set(f).size!==3||size===0){degenerate++;continue;}for(let j=0;j<3;j++){const u=f[j],v=f[(j+1)%3],key=u<v?u+','+v:v+','+u,pair=edges.get(key)||[0,0];pair[0]++;pair[1]+=u<v?1:-1;edges.set(key,pair);}}
 const closed=edges.size>0&&[...edges.values()].every(([count,balance])=>count===2&&balance===0);
 if(!Number.isFinite(area)||!Number.isFinite(signed))throw Error('Measurement overflow.');
 return {area,volume:closed?Math.abs(signed):null,signedVolume:closed?signed:null,closed,degenerate,triangles:indices.length/3};
}
