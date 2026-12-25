// Local finishing and bridge operations. Shared geometric edges are stitched
// across duplicated render vertices; input arrays are never modified.
const k=(a,b)=>a<b?a+','+b:b+','+a, add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>mul(a,1/len(a)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t));
const point=(p,i)=>[p[3*i],p[3*i+1],p[3*i+2]],raw=(d,i)=>Array.from(d.indices.subarray(i*3,i*3+3)),gp=(d,i)=>point(d.positions,d.top.groups[i][0]);
function output(d,max=180000){
 const p=Array.from(d.positions),c=d.colors?Array.from(d.colors):null,u=d.uvs?Array.from(d.uvs):null,f=[],selectedFaces=[],newVertices=[],newSurfaceFaces=[],eps=Math.max(d.top.span*d.top.span*1e-13,1e-24);
 const vertex=(v,col,uv)=>{if(p.length/3>=max*3)throw Error('Vertex limit reached. Simplify the mesh or select a smaller area.');if(v.some(x=>!Number.isFinite(x)||Math.abs(x)>1e8))throw Error('Invalid new vertex.');const i=p.length/3;p.push(...v);if(c)c.push(...col.map(x=>Math.max(0,Math.min(1,x))));if(u)u.push(...(uv||[0,0]));return i;};
 const face=(a,b,z,selected=false,check=true)=>{if(f.length/3>=max)throw Error('Triangle limit reached. Select a smaller area.');if(check&&len(cross(sub(point(p,b),point(p,a)),sub(point(p,z),point(p,a))))<=eps)throw Error('This edit would create a degenerate triangle. Reduce the amount or change the selection.');if(selected)selectedFaces.push(f.length/3);f.push(a,b,z);};
 return {p,c,u,f,face,vertex,selectedFaces,newVertices,newSurfaceFaces,result(extra={}){return {positions:new Float32Array(p),indices:new Uint32Array(f),colors:c?new Float32Array(c):null,uvs:u?new Float32Array(u):null,selectedFaces,newVertices,newSurfaceFaces,...extra};}};
}
function edgeMap(d){const map=new Map();for(let i=0;i<d.top.faces.length;i++){const g=d.top.faces[i],r=raw(d,i);if(new Set(g).size<3)continue;for(let j=0;j<3;j++){const a=g[j],b=g[(j+1)%3],key=k(a,b);if(!map.has(key))map.set(key,[]);map.get(key).push({face:i,from:a,to:b,a:r[j],b:r[(j+1)%3],other:g[(j+2)%3],otherRaw:r[(j+2)%3]});}}return map;}
function validUses(uses,closed=false){if(!uses?.length||uses.length>2||closed&&uses.length!==2||uses.length===2&&uses[0].from===uses[1].from)throw Error('Choose consistently oriented manifold edges. Repair open or irregular topology first.');}
function facesSet(d,faces){const set=new Set(faces);if(!set.size||[...set].some(i=>!Number.isInteger(i)||i<0||i>=d.top.faces.length||new Set(d.top.faces[i]).size<3))throw Error('Select valid triangular faces.');return set;}
function loopsOf(edges){
 const from=new Map(),to=new Set();for(const e of edges){if(from.has(e.from)||to.has(e.to))throw Error('Boundary branches or has inconsistent orientation. Select a simple patch.');from.set(e.from,e);to.add(e.to);}
 const loops=[];while(from.size){const first=from.values().next().value,loop=[];let e=first;while(e){loop.push(e);from.delete(e.from);if(e.to===first.from)break;e=from.get(e.to);}if(loop.at(-1).to!==first.from||loop.length<3)throw Error('Select complete simple boundary loops.');loops.push(loop);}return loops;
}
function patchRegions(d,faces,edges){
 const set=facesSet(d,faces),neighbors=new Map([...set].map(i=>[i,[]])),boundary=new Map([...set].map(i=>[i,[]]));
 for(const uses of edges.values()){const active=uses.filter(e=>set.has(e.face));if(!active.length)continue;validUses(uses);if(active.length===2){neighbors.get(active[0].face).push(active[1].face);neighbors.get(active[1].face).push(active[0].face);}else boundary.get(active[0].face).push(active[0]);}
 const seen=new Set(),owned=new Set(),patches=[];for(const seed of set){if(seen.has(seed))continue;const group=[seed],rim=[],verts=new Set();seen.add(seed);
  for(let i=0;i<group.length;i++){const id=group[i];rim.push(...boundary.get(id));for(const v of d.top.faces[id])verts.add(v);for(const v of neighbors.get(id))if(!seen.has(v)){seen.add(v);group.push(v);}}
  if([...verts].some(v=>owned.has(v)))throw Error('Selected patches touch at a vertex. Edit them separately.');for(const v of verts)owned.add(v);
  if(!rim.length)throw Error('Select partial surface patches with a boundary.');patches.push({faces:group,verts,rim,loops:loopsOf(rim)});
 }return {set,patches};
}
function color(d,i){return d.colors?point(d.colors,i):null;}function uvAt(d,i){return d.uvs?Array.from(d.uvs.subarray(i*2,i*2+2)):null;}
function makeCuts(d,out,amount){
 const cuts=new Map(),vertices=new Map();function addCut(a,b){const id=k(a,b);if(cuts.has(id)&&cuts.get(id)!==a)throw Error('Adjacent operations overlap. Edit non-touching edges or corners separately.');cuts.set(id,a);}
 function cut(a,b){const ga=d.top.ids[a],gb=d.top.ids[b],start=cuts.get(k(ga,gb));if(start===undefined)return null;const id=k(a,b);if(vertices.has(id))return vertices.get(id);const t=ga===start?amount:1-amount,pos=mix(gp(d,ga),gp(d,gb),t),v=out.vertex(pos,d.colors?mix(color(d,a),color(d,b),t):null,d.uvs?mix(uvAt(d,a),uvAt(d,b),t):null);vertices.set(id,v);return v;}
 function emitNeighbor(r){const m=r.map((a,j)=>cut(a,r[(j+1)%3])),n=m.filter(x=>x!==null).length;if(!n){out.face(...r,false,false);return;}if(n===1){const j=m.findIndex(x=>x!==null),a=r[j],b=r[(j+1)%3],c=r[(j+2)%3],v=m[j];out.face(a,v,c);out.face(v,b,c);return;}const polygon=[];for(let j=0;j<3;j++){polygon.push(r[j]);if(m[j]!==null)polygon.push(m[j]);}const center=out.vertex(mul(r.reduce((s,i)=>add(s,point(d.positions,i)),[0,0,0]),1/3),d.colors?mul(r.reduce((s,i)=>add(s,color(d,i)),[0,0,0]),1/3):null,d.uvs?mul(r.reduce((s,i)=>add(s,uvAt(d,i)),[0,0]),1/3):null);for(let j=0;j<polygon.length;j++)out.face(polygon[j],polygon[(j+1)%polygon.length],center);}
 return {addCut,cut,cuts,emitNeighbor};
}
export function bevelMeshEdges(d,selected,width,max){
 if(!(width>=.01&&width<=.45))throw Error('Bevel width must be 1–45% of the neighboring edges.');
 const map=edgeMap(d),out=output(d,max),cuts=makeCuts(d,out,width),jobs=[],claimed=new Set(),affected=new Map();
 for(const [a,b] of selected){if(claimed.has(a)||claimed.has(b))throw Error('Bevel one edge at a time, or choose edges that do not share a vertex.');claimed.add(a);claimed.add(b);const uses=map.get(k(a,b));validUses(uses,true);const [x,y]=uses;if(x.other===y.other)throw Error('Degenerate edge. Repair the mesh first.');
  const pa=gp(d,x.from),pb=gp(d,x.to),pc=gp(d,x.other),pd=gp(d,y.other),n1=unit(cross(sub(pb,pa),sub(pc,pa))),n2=unit(cross(sub(pa,pb),sub(pd,pb)));if(!Number.isFinite(dot(n1,n2))||dot(n1,n2)>.99999)throw Error('Choose a crease between non-coplanar faces, not a flat triangulation diagonal.');
  if(affected.has(x.face)||affected.has(y.face))throw Error('Adjacent bevels overlap. Apply them separately.');
  const j={x,y};jobs.push(j);affected.set(x.face,j);affected.set(y.face,j);
  for(const e of [x,y]){for(const v of [e.from,e.to]){const uses2=map.get(k(v,e.other));validUses(uses2);cuts.addCut(v,e.other);}}
 }
 if(!jobs.length)throw Error('Select a crease edge.');
 for(const job of jobs)for(const e of [job.x,job.y])if(cuts.cuts.has(k(e.from,e.to)))throw Error('Selected bevels overlap. Apply them separately.');
 for(let i=0;i<d.top.faces.length;i++){const job=affected.get(i),r=raw(d,i);if(!job){cuts.emitNeighbor(r);continue;}const e=job.x.face===i?job.x:job.y;const P=cuts.cut(e.a,e.otherRaw),Q=cuts.cut(e.b,e.otherRaw);out.face(P,Q,e.otherRaw);}
 for(const {x,y} of jobs){const P=cuts.cut(x.a,x.otherRaw),Q=cuts.cut(x.b,x.otherRaw),R=cuts.cut(y.a,y.otherRaw),S=cuts.cut(y.b,y.otherRaw);
  out.face(Q,P,S,true);out.face(Q,S,R,true);out.face(x.a,S,P,true);out.face(x.b,Q,R,true);
 }out.newSurfaceFaces.push(...out.selectedFaces);return out.result({count:jobs.length});
}
export function roundMeshCorners(d,selected,width,segments,max){
 if(!(width>=.01&&width<=.45))throw Error('Corner size must be 1–45% of adjacent edges.');
 segments=Math.max(1,Math.min(6,Math.round(segments)||3));const vertices=new Set(selected),map=edgeMap(d),out=output(d,max),cuts=makeCuts(d,out,width),stars=new Map([...vertices].map(v=>[v,[]])),affected=new Map();
 if(!vertices.size)throw Error('Select at least one corner.');
 for(let i=0;i<d.top.faces.length;i++){const g=d.top.faces[i],r=raw(d,i),hit=g.filter(v=>vertices.has(v));if(!hit.length)continue;if(hit.length!==1||new Set(g).size<3)throw Error('Select separated corners on valid triangles; neighboring corners must be rounded separately.');const v=hit[0],j=g.indexOf(v),a=g[(j+1)%3],b=g[(j+2)%3];validUses(map.get(k(v,a)),true);validUses(map.get(k(v,b)),true);cuts.addCut(v,a);cuts.addCut(v,b);const item={from:a,to:b,a:r[(j+1)%3],b:r[(j+2)%3],v:r[j],face:i};stars.get(v).push(item);affected.set(i,item);}
 for(let i=0;i<d.top.faces.length;i++){const e=affected.get(i);if(!e){out.face(...raw(d,i),false,false);continue;}const P=cuts.cut(e.v,e.a),Q=cuts.cut(e.v,e.b);out.face(P,e.a,e.b);out.face(P,e.b,Q);}
 for(const [v,items] of stars){const loops=loopsOf(items);if(loops.length!==1)throw Error('Corner must have one closed manifold fan.');const loop=loops[0],ring=loop.map(e=>cuts.cut(e.v,e.a)),points=ring.map(i=>point(out.p,i)),mean=mul(points.reduce(add,[0,0,0]),1/points.length),center=add(mean,mul(sub(gp(d,v),mean),.58)),col=d.colors?color(d,d.top.groups[v][0]):null;let prev=ring;
  for(let j=1;j<segments;j++){const r=1-j/segments,next=points.map((p,i)=>out.vertex(add(add(mean,mul(sub(p,mean),r)),mul(sub(center,mean),1-r*r)),d.colors?mix(point(out.c,ring[i]),col,1-r):null));for(let i=0;i<prev.length;i++){const q=(i+1)%prev.length;out.face(prev[i],prev[q],next[q],true);out.face(prev[i],next[q],next[i],true);}prev=next;}
  const apex=out.vertex(center,col);for(let i=0;i<prev.length;i++)out.face(prev[i],prev[(i+1)%prev.length],apex,true);
 }out.newSurfaceFaces.push(...out.selectedFaces);return out.result({count:vertices.size});
}
function project2(p,axis){return p.filter((_,i)=>i!==axis);}
function crossing(a,b,c,d){const orient=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0;}
function innerPoint(p,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
export function insetMeshFaces(d,faces,distance,max){
 if(!Number.isFinite(distance)||distance<=Math.max(d.top.span*1e-8,1e-10))throw Error('Enter a positive inset distance in local model units.');
 const edges=edgeMap(d),{patches}=patchRegions(d,faces,edges),out=output(d,max),owner=new Map();
 for(const patch of patches){
  if(patch.loops.length!==1||patch.rim.length>1000)throw Error('Inset supports a simple planar patch with one boundary loop (up to 1,000 edges).');
  const loop=patch.loops[0],first=raw(d,patch.faces[0]).map(i=>point(d.positions,i)),n=unit(cross(sub(first[1],first[0]),sub(first[2],first[0]))),origin=first[0],tol=Math.max(d.top.span*1e-5,1e-9);if(!Number.isFinite(n[0])||[...patch.verts].some(v=>Math.abs(dot(sub(gp(d,v),origin),n))>tol))throw Error('Inset requires a nearly planar selected face patch.');
  const offset=new Map(),poly=loop.map(e=>gp(d,e.from));
  for(let i=0;i<loop.length;i++){const a=poly[(i+poly.length-1)%poly.length],b=poly[i],c=poly[(i+1)%poly.length],u=unit(cross(n,unit(sub(b,a)))),v=unit(cross(n,unit(sub(c,b)))),den=1+dot(u,v);if(den<.04)throw Error('An acute boundary corner cannot be inset safely.');offset.set(loop[i].from,mul(add(u,v),distance/den));}
  const inner=poly.map((p,i)=>add(p,offset.get(loop[i].from))),axis=n.map(Math.abs).indexOf(Math.max(...n.map(Math.abs))),p2=poly.map(p=>project2(p,axis)),q2=inner.map(p=>project2(p,axis));
  for(let i=0;i<inner.length;i++){const j=(i+1)%inner.length;if(dot(sub(inner[j],inner[i]),sub(poly[j],poly[i]))<=0||!innerPoint(q2[i],p2))throw Error('Inset is too large for this patch. Reduce the distance.');for(let z=i+2;z<inner.length;z++){if(i===0&&z===inner.length-1)continue;if(crossing(q2[i],q2[j],q2[z],q2[(z+1)%inner.length]))throw Error('Inset boundary intersects itself. Reduce the distance.');}}
  const cap=new Map(),insetVertex=i=>{if(cap.has(i))return cap.get(i);const v=out.vertex(add(point(d.positions,i),offset.get(d.top.ids[i])||[0,0,0]),color(d,i),uvAt(d,i));cap.set(i,v);return v;};
  patch.cap=insetVertex;for(const i of patch.faces){owner.set(i,patch);const r=raw(d,i),t=r.map(v=>add(point(d.positions,v),offset.get(d.top.ids[v])||[0,0,0])),normal=cross(sub(t[1],t[0]),sub(t[2],t[0]));if(dot(normal,n)<=Math.max(d.top.span*d.top.span*1e-13,1e-24))throw Error('Inset would reverse a face. Reduce the inset or select a simpler patch.');}
 }
 for(let i=0;i<d.top.faces.length;i++){const r=raw(d,i),patch=owner.get(i);if(patch)out.face(...r.map(patch.cap),true);else out.face(...r,false,false);}
 for(const patch of patches)for(const e of patch.rim){const A=patch.cap(e.a),B=patch.cap(e.b);out.newSurfaceFaces.push(out.f.length/3,out.f.length/3+1);out.face(e.a,e.b,B);out.face(e.a,B,A);}
 return out.result({count:patches.length});
}
function bridgeQuad(out,a,b,c,d){
 // The two existing boundary edges are a→b and c→d in the NEW patch.
 // Pick the better diagonal while maintaining both boundary directions.
 const options=[[[a,b,c],[a,c,d]],[[a,b,d],[b,c,d]]];let best=null,score=-Infinity;
 for(const faces of options){const ns=faces.map(f=>cross(sub(point(out.p,f[1]),point(out.p,f[0])),sub(point(out.p,f[2]),point(out.p,f[0]))));if(ns.some(n=>len(n)<1e-24))continue;const alignment=dot(unit(ns[0]),unit(ns[1]));if(alignment>score){score=alignment;best=faces;}}
 if(!best||score<-.25)throw Error('Bridge would fold or collapse. Choose better-aligned boundaries.');for(const f of best)out.face(...f,true);
}
function bridgeLoops(out,one,two,reverseExisting){
 if(one.length!==two.length||one.length>500)throw Error('Bridge two loops with the same vertex count (up to 500 edges). Split edges first if needed.');
 // New bridge uses existing rim orientation for removed faces, opposite for open edges.
 const A=reverseExisting?[...one].reverse().map(e=>e.b):one.map(e=>e.a),B0=reverseExisting?[...two].reverse().map(e=>e.b):two.map(e=>e.a),B=[...B0].reverse(),n=A.length;let best=0,cost=Infinity;
 for(let shift=0;shift<n;shift++){let c=0;for(let i=0;i<n;i++){const delta=sub(point(out.p,A[i]),point(out.p,B[(i+shift)%n]));c+=dot(delta,delta);}if(c<cost){cost=c;best=shift;}}
 for(let i=0;i<n;i++){const j=(i+1)%n;bridgeQuad(out,A[i],A[j],B[(j+best)%n],B[(i+best)%n]);}
}
export function bridgeMeshEdges(d,selected,max){
 const map=edgeMap(d),out=output(d,max),rim=selected.map(([a,b])=>{const uses=map.get(k(a,b));validUses(uses);if(uses.length!==1)throw Error('Bridge edges must be open boundary edges. Delete a face first to create an opening.');return uses[0];});
 if(rim.length<2)throw Error('Select two open edges or two complete boundary loops.');const distinct=new Set(rim.map(e=>k(e.from,e.to)));if(distinct.size!==rim.length)throw Error('Select different edges.');
 for(let i=0;i<d.top.faces.length;i++)out.face(...raw(d,i),false,false);
 if(rim.length===2){const [x,y]=rim;if(new Set([x.from,x.to,y.from,y.to]).size!==4)throw Error('Bridge requires two separate edges.');bridgeQuad(out,x.b,x.a,y.b,y.a);}
 else{const loops=loopsOf(rim);if(loops.length!==2)throw Error('Select exactly two complete open boundary loops.');bridgeLoops(out,loops[0],loops[1],true);}
 out.newSurfaceFaces.push(...out.selectedFaces);return out.result();
}
export function bridgeMeshFaces(d,faces,max){
 const edges=edgeMap(d),{set,patches}=patchRegions(d,faces,edges),out=output(d,max);
 if(patches.length!==2||patches.some(p=>p.loops.length!==1))throw Error('Select exactly two separate face patches, each with one boundary loop.');
 for(const patch of patches)for(const e of patch.rim)validUses(edges.get(k(e.from,e.to)),true);
 for(let i=0;i<d.top.faces.length;i++)if(!set.has(i))out.face(...raw(d,i),false,false);
 bridgeLoops(out,patches[0].loops[0],patches[1].loops[0],false);out.newSurfaceFaces.push(...out.selectedFaces);return out.result();
}
