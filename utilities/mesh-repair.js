/* Zirzow Lab — local triangle-mesh repair algorithms; coordinates are local model units. */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>Math.hypot(...a);
const d2=(a,b)=>dot(sub(a,b),sub(a,b));
const faceNormal=(p,f)=>cross(sub(p[f[1]],p[f[0]]),sub(p[f[2]],p[f[0]]));
const faceKey=f=>[...f].sort((a,b)=>a-b).join(',');
function bounds(p){const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const v of p)for(let k=0;k<3;k++){min[k]=Math.min(min[k],v[k]);max[k]=Math.max(max[k],v[k]);}return {min,max,span:Math.max(...max.map((v,k)=>v-min[k]))};}
export function compact(mesh){
 const map=new Map(),p=[],c=mesh.c?[]:null,f=[];
 for(const face of mesh.f){const t=[];for(const id of face){if(!map.has(id)){map.set(id,p.length);p.push([...mesh.p[id]]);if(c)c.push([...mesh.c[id]]);}t.push(map.get(id));}f.push(t);}
 return {p,c,f};
}
export function cleanMesh(mesh,percent=0.001){
 const {min,span}=bounds(mesh.p);if(!(span>0)||!Number.isFinite(span))throw Error('Mesh has no usable dimensions.');
 const tol=Math.max(span*percent/100,span*1e-10,1e-12),tol2=tol*tol,grid=new Map(),mapping=new Uint32Array(mesh.p.length),p=[],c=mesh.c?[]:null,counts=[];
 // Exact nearby-cell search, rather than just comparing rounded hash keys.
 for(const [old,v] of mesh.p.entries()){
  const cell=v.map((x,k)=>Math.floor((x-min[k])/tol));let found=-1,best=tol2;
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
   const bucket=grid.get((cell[0]+x)+','+(cell[1]+y)+','+(cell[2]+z));if(bucket)for(const id of bucket){const dd=d2(p[id],v);if(dd<=best){best=dd;found=id;}}
  }
  if(found<0){found=p.length;p.push([...v]);if(c)c.push([...mesh.c[old]]);counts.push(1);const key=cell.join(',');if(!grid.has(key))grid.set(key,[]);grid.get(key).push(found);}
  else if(c){const n=++counts[found];for(let k=0;k<3;k++)c[found][k]+=(mesh.c[old][k]-c[found][k])/n;}
  mapping[old]=found;
 }
 const f=[],seen=new Set(),areaMin=Math.max(span*span*1e-14,1e-24);let degenerate=0,duplicate=0;
 for(const old of mesh.f){const t=old.map(i=>mapping[i]);if(new Set(t).size!==3||norm(faceNormal(p,t))<=areaMin){degenerate++;continue;}const key=faceKey(t);if(seen.has(key)){duplicate++;continue;}seen.add(key);f.push(t);}
 if(!f.length)throw Error('Cleanup would remove the entire mesh. Try a smaller weld tolerance.');
 const result=compact({p,c,f});return {mesh:result,verticesWelded:mesh.p.length-p.length,degenerate,duplicate};
}
function edgeMap(mesh){
 const edges=new Map(),n=mesh.p.length;
 for(let i=0;i<mesh.f.length;i++){const f=mesh.f[i];for(let j=0;j<3;j++){const a=f[j],b=f[(j+1)%3],lo=Math.min(a,b),hi=Math.max(a,b),key=lo*n+hi;let e=edges.get(key);if(!e){e={a:lo,b:hi,uses:[]};edges.set(key,e);}e.uses.push({face:i,dir:a===lo?1:-1,from:a,to:b});}}
 return edges;
}
export function orientMesh(mesh){
 const edges=edgeMap(mesh),adj=Array.from({length:mesh.f.length},()=>[]);
 for(const e of edges.values())if(e.uses.length===2){const [a,b]=e.uses,flip=a.dir===b.dir?1:0;adj[a.face].push([b.face,flip]);adj[b.face].push([a.face,flip]);}
 const flags=new Int8Array(mesh.f.length).fill(-1);let conflicts=0,flips=0,components=0;
 for(let seed=0;seed<flags.length;seed++){if(flags[seed]>=0)continue;components++;const queue=[seed];flags[seed]=0;for(let i=0;i<queue.length;i++){const v=queue[i];for(const [other,parity] of adj[v]){const want=flags[v]^parity;if(flags[other]<0){flags[other]=want;queue.push(other);}else if(flags[other]!==want)conflicts++;}}}
 const f=mesh.f.map((t,i)=>{if(flags[i]===1){flips++;return [t[0],t[2],t[1]];}return [...t];});
 let volume=0;const origin=mesh.p[0];for(const t of f)volume+=dot(sub(mesh.p[t[0]],origin),cross(sub(mesh.p[t[1]],origin),sub(mesh.p[t[2]],origin)));
 // Global inversion only: don't flip independent interior cavity shells.
 if(volume<0){for(const t of f)[t[1],t[2]]=[t[2],t[1]];flips=f.length-flips;}
 return {mesh:{p:mesh.p,c:mesh.c,f},flips,conflicts,components};
}
export function inspectMesh(mesh){
 const edges=edgeMap(mesh),boundary=[],nonManifold=[],winding=[];
 for(const e of edges.values()){if(e.uses.length===1)boundary.push(e.uses[0]);else if(e.uses.length!==2)nonManifold.push(e);else if(e.uses[0].dir===e.uses[1].dir)winding.push(e);}
 const outgoing=new Map(),incoming=new Map();for(const e of boundary){if(!outgoing.has(e.from))outgoing.set(e.from,[]);if(!incoming.has(e.to))incoming.set(e.to,[]);outgoing.get(e.from).push(e);incoming.get(e.to).push(e);}
 const seen=new Set(),loops=[];let unresolved=0;
 // Traverse only one-in/one-out directed edge cycles. Branched boundaries
 // need manual repair, so no arbitrary triangles are generated for them.
 for(const edge of boundary){
  if(seen.has(edge))continue;
  let cur=edge,path=[],visited=[],closed=false;
  while(cur&&!seen.has(cur)){
   seen.add(cur);visited.push(cur);path.push(cur.from);
   const next=outgoing.get(cur.to)||[],ins=incoming.get(cur.to)||[];
   if(next.length!==1||ins.length!==1)break;
   cur=next[0];if(cur===edge){closed=true;break;}
  }
  if(closed&&path.length>=3&&new Set(path).size===path.length)loops.push(path);else unresolved+=visited.length;
 }
 loops.sort((a,b)=>a.length-b.length||a.reduce((m,v)=>Math.min(m,v),Infinity)-b.reduce((m,v)=>Math.min(m,v),Infinity));
 return {boundary,nonManifold,winding,loops,unresolved,closed:mesh.f.length>=4&&boundary.length===0&&nonManifold.length===0&&winding.length===0};
}
function capLoop(p,loop){
 // Reverse the rim so cap edges oppose the adjacent face winding.
 const ids=[...loop].reverse(),origin=p[ids[0]],relative=ids.map(i=>sub(p[i],origin));
 let normal=[0,0,0];for(let j=0;j<relative.length;j++){const c=cross(relative[j],relative[(j+1)%relative.length]);for(let k=0;k<3;k++)normal[k]+=c[k];}
 const length=norm(normal);if(!(length>1e-20))return null;normal=normal.map(x=>x/length);
 const span=bounds(relative).span;if(!(span>0))return null;
 // Greatly nonplanar openings cannot be reliably capped by a flat projection.
 if(relative.some(v=>Math.abs(dot(v,normal))>span*.18))return null;
 const axis=Math.abs(normal[0])>.8?[0,1,0]:[1,0,0],u=cross(axis,normal),ulen=norm(u),ux=u.map(x=>x/ulen),vy=cross(normal,ux);
 const points=relative.map(v=>[dot(v,ux)/span,dot(v,vy)/span]);
 const cross2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),epsilon=1e-12;
 let area=0;for(let j=0;j<points.length;j++){const a=points[j],b=points[(j+1)%points.length];area+=a[0]*b[1]-a[1]*b[0];}if(Math.abs(area)<epsilon)return null;
 const sign=Math.sign(area),n=points.length;
 // Reject crossing or touching nonadjacent projected edges.
 const on=(a,b,c)=>Math.abs(cross2(a,b,c))<=epsilon&&c[0]>=Math.min(a[0],b[0])-epsilon&&c[0]<=Math.max(a[0],b[0])+epsilon&&c[1]>=Math.min(a[1],b[1])-epsilon&&c[1]<=Math.max(a[1],b[1])+epsilon;
 for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;const a=points[i],b=points[(i+1)%n],c=points[j],d=points[(j+1)%n],s1=cross2(a,b,c),s2=cross2(a,b,d),s3=cross2(c,d,a),s4=cross2(c,d,b);if((s1*s2<0&&s3*s4<0)||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b))return null;}
 const remaining=ids.map((_,i)=>i),faces=[];
 while(remaining.length>3){let ear=-1;
  for(let j=0;j<remaining.length;j++){
   const a=remaining[(j+remaining.length-1)%remaining.length],b=remaining[j],c=remaining[(j+1)%remaining.length];
   if(sign*cross2(points[a],points[b],points[c])<=epsilon)continue;
   let inside=false;for(const k of remaining)if(k!==a&&k!==b&&k!==c&&sign*cross2(points[a],points[b],points[k])>=-epsilon&&sign*cross2(points[b],points[c],points[k])>=-epsilon&&sign*cross2(points[c],points[a],points[k])>=-epsilon){inside=true;break;}
   if(!inside){ear=j;faces.push([ids[a],ids[b],ids[c]]);break;}
  }
  if(ear<0)return null;remaining.splice(ear,1);
 }
 if(sign*cross2(...remaining.map(i=>points[i]))<=epsilon)return null;faces.push(remaining.map(i=>ids[i]));return faces;
}
export function fillMeshHoles(mesh,{index=-1,maxEdges=64,maxFaces=180000}={}){
 const analysis=inspectMesh(mesh),f=mesh.f.map(t=>[...t]),keys=new Set(f.map(faceKey));let filled=0,skipped=0,added=0;
 const selected=index>=0?analysis.loops.map((v,i)=>[v,i]).filter(([,i])=>i===index):analysis.loops.map((v,i)=>[v,i]);
 for(const [loop] of selected){
  if((index<0&&loop.length>maxEdges)||loop.length>1000){skipped++;continue;}
  const cap=capLoop(mesh.p,loop);if(!cap||f.length+cap.length>maxFaces){skipped++;continue;}
  if(cap.some(t=>keys.has(faceKey(t)))){skipped++;continue;}
  for(const t of cap)keys.add(faceKey(t));f.push(...cap);filled++;added+=cap.length;
 }
 return {mesh:{p:mesh.p,c:mesh.c,f},filled,skipped,added};
}
function adjacency(mesh){
 const neighbors=Array.from({length:mesh.p.length},()=>new Set()),incident=Array.from({length:mesh.p.length},()=>[]),edges=edgeMap(mesh),locked=new Set(),normals=mesh.f.map(f=>faceNormal(mesh.p,f));
 for(let i=0;i<mesh.f.length;i++){const f=mesh.f[i];for(let j=0;j<3;j++){incident[f[j]].push(i);neighbors[f[j]].add(f[(j+1)%3]);neighbors[f[j]].add(f[(j+2)%3]);}}
 // Boundary and nonmanifold vertices stay fixed. Preserve strong creases.
 for(const e of edges.values()){let lock=e.uses.length!==2;if(!lock){const a=normals[e.uses[0].face],b=normals[e.uses[1].face],v=norm(a)*norm(b);lock=!(v>0)||dot(a,b)/v<.5;}if(lock){locked.add(e.a);locked.add(e.b);}}
 return {neighbors,incident,edges,locked,normals};
}
export function smoothMesh(mesh,iterations=5){
 const {neighbors,locked}=adjacency(mesh);let p=mesh.p.map(v=>[...v]);iterations=Math.max(1,Math.min(30,Math.round(iterations)));
 const step=lambda=>p.map((v,i)=>{const list=neighbors[i];if(locked.has(i)||!list.size)return [...v];const avg=[0,0,0];for(const j of list)for(let k=0;k<3;k++)avg[k]+=p[j][k]/list.size;return v.map((x,k)=>x+lambda*(avg[k]-x));});
 // Taubin forward/backward passes reduce the shrinkage of plain Laplacian smoothing.
 for(let i=0;i<iterations;i++){p=step(.5);p=step(-.53);}
 for(const f of mesh.f){const a=faceNormal(mesh.p,f),b=faceNormal(p,f);if(!(norm(b)>0)||dot(a,b)<=0)throw Error('Smoothing would invert a face. Try fewer iterations.');}
 return {mesh:{p,c:mesh.c,f:mesh.f},locked:locked.size};
}
export function simplifyMesh(input,keepPercent=50){
 let mesh=compact(input),target=Math.max(4,Math.ceil(mesh.f.length*keepPercent/100)),collapses=0;
 for(let pass=0;pass<18&&mesh.f.length>target+1;pass++){
  const {neighbors,incident,edges,locked,normals}=adjacency(mesh);
  const candidates=[...edges.values()].filter(e=>e.uses.length===2&&!locked.has(e.a)&&!locked.has(e.b)).map(e=>({e,length:d2(mesh.p[e.a],mesh.p[e.b])})).sort((a,b)=>a.length-b.length);
  const used=new Set(),removed=new Set(),replace=new Map();let passCount=0;
  for(const {e} of candidates){
   const a=e.a,b=e.b;if(used.has(a)||used.has(b)||mesh.f.length-removed.size<=target+1)continue;
   const ring=new Set([...neighbors[a],...neighbors[b],a,b]);if([...ring].some(v=>used.has(v)))continue;
   const shared=[...neighbors[a]].filter(v=>neighbors[b].has(v)),opposites=e.uses.map(u=>mesh.f[u.face].find(v=>v!==a&&v!==b));
   if(shared.length!==2||!opposites.every(v=>shared.includes(v)))continue; // manifold link condition
   const mid=mesh.p[a].map((v,k)=>(v+mesh.p[b][k])/2),affected=new Set([...incident[a],...incident[b]]),faceKeys=new Set(),gone=new Set(e.uses.map(u=>u.face));let valid=true;
   for(const fi of affected){if(gone.has(fi))continue;const t=mesh.f[fi].map(v=>v===b?a:v),key=faceKey(t);if(new Set(t).size!==3||faceKeys.has(key)){valid=false;break;}faceKeys.add(key);const q=t.map(v=>v===a?mid:mesh.p[v]),newN=cross(sub(q[1],q[0]),sub(q[2],q[0])),oldN=normals[fi],scale=norm(newN)*norm(oldN);if(!(scale>0)||dot(newN,oldN)/scale<.25){valid=false;break;}}
   if(!valid)continue;
   for(const v of ring)used.add(v);replace.set(b,a);for(const fi of gone)removed.add(fi);
   mesh.p[a]=mid;if(mesh.c)mesh.c[a]=mesh.c[a].map((v,k)=>(v+mesh.c[b][k])/2);
   passCount++;collapses++;
  }
  if(!passCount)break;
  mesh=compact({p:mesh.p,c:mesh.c,f:mesh.f.filter((_,i)=>!removed.has(i)).map(t=>t.map(v=>replace.get(v)??v))});
 }
 return {mesh,collapses,target};
}

function readJobMesh(job){
 const {positions,indices,colors}=job;
 if(!(positions instanceof Float32Array)||positions.length%3||positions.length<9||!(indices instanceof Uint32Array)||indices.length%3||!indices.length||indices.length/3>180000)throw Error('Invalid or oversized mesh.');
 if(colors&&(!(colors instanceof Float32Array)||colors.length!==positions.length))throw Error('Invalid mesh colors.');
 const p=[],c=colors?[]:null,f=[];
 for(let i=0;i<positions.length;i+=3){const v=[positions[i],positions[i+1],positions[i+2]];if(v.some(x=>!Number.isFinite(x)))throw Error('Non-finite mesh coordinates.');p.push(v);if(c)c.push([colors[i],colors[i+1],colors[i+2]]);}
 for(let i=0;i<indices.length;i+=3){const t=[indices[i],indices[i+1],indices[i+2]];if(t.some(x=>x>=p.length))throw Error('Invalid mesh index.');f.push(t);}
 return {p,c,f};
}
function reportFor(mesh,analysis){
 const lines=[],loopOptions=[];
 const addLine=(target,a,b)=>{target.push(...mesh.p[a],...mesh.p[b]);};
 for(const e of analysis.boundary.slice(0,20000))addLine(lines,e.from,e.to);
 for(const [index,loop] of analysis.loops.entries()){
  if(index>=250)break;
  const rim=[];for(let j=0;j<Math.min(loop.length,1000);j++)addLine(rim,loop[j],loop[(j+1)%loop.length]);
  loopOptions.push({index,size:loop.length,lines:new Float32Array(rim)});
 }
 return {vertices:mesh.p.length,triangles:mesh.f.length,boundaryCount:analysis.boundary.length,nonManifold:analysis.nonManifold.length,winding:analysis.winding.length,loopCount:analysis.loops.length,unresolved:analysis.unresolved,closed:analysis.closed,previewLimited:analysis.boundary.length>20000||analysis.loops.length>250,boundaryLines:new Float32Array(lines),loops:loopOptions};
}
export function runRepairJob(job){
 const mesh=readJobMesh(job),tol=Math.min(.5,Math.max(.000001,Number(job.tolerance)||.001)),clean=cleanMesh(mesh,tol),raw=inspectMesh(clean.mesh),orient=orientMesh(clean.mesh),start=orient.mesh,initial=inspectMesh(start);
 const cleanup={welded:clean.verticesWelded,degenerate:clean.degenerate,duplicate:clean.duplicate,flips:orient.flips,rawWinding:raw.winding.length,conflicts:orient.conflicts};
 if(job.op==='inspect')return {report:reportFor(start,initial),cleanup,summary:'Inspection only — geometry unchanged.'};
 let result=start,summary='Cleaned mesh: '+cleanup.welded+' vertices welded, '+(cleanup.degenerate+cleanup.duplicate)+' degenerate or duplicate triangles removed, '+cleanup.flips+' face orientations corrected.';
 if(job.op==='fill'){
  const index=Number.isInteger(job.holeIndex)?job.holeIndex:-1;
  if(index>=0&&index>=initial.loops.length)throw Error('That opening is no longer present. Inspect again.');
  const filled=fillMeshHoles(start,{index,maxEdges:Math.min(1000,Math.max(3,Number(job.maxEdges)||64))});
  if(!filled.filled)throw Error('No eligible simple opening could be capped. Inspect the rim, increase the edge limit, or choose a different opening.');
  result=filled.mesh;summary='Closed '+filled.filled+' opening'+(filled.filled===1?'':'s')+' using '+filled.added+' new triangles. '+filled.skipped+' opening(s) skipped.';
 }else if(job.op==='smooth'){
  if(initial.nonManifold.length||initial.winding.length)throw Error('Clean or repair non-manifold edges before smoothing.');
  const smoothed=smoothMesh(start,job.iterations);if(smoothed.locked===start.p.length)throw Error('All vertices are on boundaries or sharp creases; no safe smoothing movement found.');
  result=smoothed.mesh;summary='Smoothed curved surfaces with '+smoothed.locked+' boundary or crease vertices protected.';
 }else if(job.op==='simplify'){
  if(initial.nonManifold.length||initial.winding.length)throw Error('Repair non-manifold edges before simplifying.');
  const reduced=simplifyMesh(start,Math.min(95,Math.max(10,Number(job.keepPercent)||50)));
  if(!reduced.collapses)throw Error('No safe edge collapses found. The mesh may already be simple or mostly boundary/crease geometry.');
  result=reduced.mesh;summary='Reduced '+start.f.length.toLocaleString()+' triangles to '+result.f.length.toLocaleString()+(result.f.length>reduced.target+1?' (safety constraints prevented reaching the requested target).':'.');
 }else if(job.op!=='clean')throw Error('Unknown repair action.');
 if(!result.f.length)throw Error('No usable mesh remains.');
 const afterOrientation=orientMesh(result);result=compact(afterOrientation.mesh);const after=inspectMesh(result);
 if(initial.closed&&!after.closed)throw Error('Repair would open a previously closed mesh. Original retained.');
 if((job.op==='simplify'||job.op==='smooth')&&(after.nonManifold.length>initial.nonManifold.length||after.boundary.length>initial.boundary.length))throw Error('Operation would damage mesh connectivity. Original retained.');
 const positions=new Float32Array(result.p.flat()),indices=new Uint32Array(result.f.flat()),colors=result.c?new Float32Array(result.c.flat()):null;
 return {report:reportFor(result,after),cleanup,summary,positions,indices,colors};
}
