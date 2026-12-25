// Conforming topology edits for triangle meshes; render seams retain color.
// Geometry coordinates are object-local. No operation mutates the input.
const key=(a,b)=>a<b?a+','+b:b+','+a;
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],length=v=>Math.hypot(...v),unit=v=>v.map(x=>x/length(v));
const rawPoint=(p,i)=>[p[3*i],p[3*i+1],p[3*i+2]];
function prepare(data,maxTriangles=180000){
 const {positions,indices,colors,top}=data;
 if(!top||indices.length/3!==top.faces.length)throw Error('Mesh topology unavailable.');
 const p=Array.from(positions),c=colors?Array.from(colors):null,u=data.uvs?Array.from(data.uvs):null,f=[],newVertices=[],selectedFaces=[],newSurfaceFaces=[];
 function vertex(point,color,uv){if(p.length/3>=maxTriangles*3)throw Error('Vertex limit reached. Simplify the mesh first.');if(point.some(x=>!Number.isFinite(x)||Math.abs(x)>1e8))throw Error('New vertex is outside the supported model range.');const id=p.length/3;p.push(...point);if(c)c.push(...color.map(v=>Math.min(1,Math.max(0,v))));if(u)u.push(...(uv||[0,0]));return id;}
 function face(a,b,d,select=false){if(f.length/3>=maxTriangles)throw Error('This edit exceeds the '+maxTriangles.toLocaleString()+' triangle limit. Select a smaller area or simplify first.');if(select)selectedFaces.push(f.length/3);f.push(a,b,d);}
 return {p,c,u,f,newVertices,selectedFaces,newSurfaceFaces,vertex,face,result(extra={}){return {positions:new Float32Array(p),indices:new Uint32Array(f),colors:c?new Float32Array(c):null,uvs:u?new Float32Array(u):null,newSurfaceFaces,newVertices,selectedFaces,...extra};}};
}
function rawFace(data,i){return Array.from(data.indices.subarray(i*3,i*3+3));}
function edgeMap(data){
 const map=new Map();for(let i=0;i<data.top.faces.length;i++){const g=data.top.faces[i],r=rawFace(data,i);if(new Set(g).size!==3)continue;for(let j=0;j<3;j++){const k=key(g[j],g[(j+1)%3]);let it=map.get(k);if(!it){it=[];map.set(k,it);}it.push({face:i,from:g[j],to:g[(j+1)%3],a:r[j],b:r[(j+1)%3],other:g[(j+2)%3],otherRaw:r[(j+2)%3]});}}
 return map;
}
function selectedSet(data,selection){const ids=new Set(selection);if(!ids.size||[...ids].some(i=>!Number.isInteger(i)||i<0||i>=data.top.faces.length||new Set(data.top.faces[i]).size!==3))throw Error('Select valid nondegenerate triangular faces.');return ids;}
function assertEdgeUses(uses){if(!uses?.length)throw Error('The selected edge is no longer present.');if(uses.length>2||uses.length===2&&uses[0].from===uses[1].from)throw Error('Non-manifold or inconsistently oriented edge: repair the mesh before editing this area.');}
function conformingSplit(data,marked,selected,maxTriangles){
 const out=prepare(data,maxTriangles),{top,positions,colors}=data,edges=edgeMap(data),mid=new Map(),geometric=new Map();
 for(const k of marked)assertEdgeUses(edges.get(k));
 function midpoint(a,b,ga,gb){
  const rk=key(a,b);if(mid.has(rk))return mid.get(rk);
  const k=key(ga,gb);let point=geometric.get(k);if(!point){const u=rawPoint(positions,top.groups[ga][0]),v=rawPoint(positions,top.groups[gb][0]);point=u.map((x,i)=>(x+v[i])*.5);geometric.set(k,point);out.newVertices.push(point);}
  const color=colors?rawPoint(colors,a).map((x,i)=>(x+colors[b*3+i])*.5):null,id=out.vertex(point,color,data.uvs?[0,1].map(i=>(data.uvs[a*2+i]+data.uvs[b*2+i])*.5):null);mid.set(rk,id);return id;
 }
 for(let i=0;i<top.faces.length;i++){
  const g=top.faces[i],r=rawFace(data,i),m=[null,null,null],select=selected.has(i);
  if(new Set(g).size===3){for(let j=0;j<3;j++)if(marked.has(key(g[j],g[(j+1)%3])))m[j]=midpoint(r[j],r[(j+1)%3],g[j],g[(j+1)%3]);}
  else if(g.some((a,j)=>marked.has(key(a,g[(j+1)%3]))))throw Error('A degenerate triangle touches this edit. Clean the mesh first.');
  const n=m.filter(x=>x!==null).length,F=(a,b,c)=>out.face(a,b,c,select);
  if(n===0)F(...r);
  else if(n===1){const j=m.findIndex(x=>x!==null),a=r[j],b=r[(j+1)%3],c=r[(j+2)%3],u=m[j];F(a,u,c);F(u,b,c);}
  else if(n===2){const j=m.findIndex((x,j)=>x!==null&&m[(j+1)%3]!==null),a=r[j],b=r[(j+1)%3],c=r[(j+2)%3],u=m[j],v=m[(j+1)%3];F(b,v,u);F(a,u,c);F(u,v,c);}
  else{const [a,b,c]=r,[u,v,w]=m;F(a,u,w);F(u,b,v);F(w,v,c);F(u,v,w);}
 }
 return out.result({splitEdges:marked.size});
}
export function splitMeshEdges(data,edges,maxTriangles){
 const marked=new Set(edges.map(([a,b])=>key(a,b)));if(!marked.size)throw Error('Select at least one edge.');
 return conformingSplit(data,marked,new Set(),maxTriangles);
}
export function subdivideMeshFaces(data,faces,maxTriangles){
 const selection=selectedSet(data,faces),marked=new Set();for(const i of selection){const g=data.top.faces[i];for(let j=0;j<3;j++)marked.add(key(g[j],g[(j+1)%3]));}
 return conformingSplit(data,marked,selection,maxTriangles);
}
export function insertMeshVertices(data,faceWeights,maxTriangles){
 const selected=selectedSet(data,faceWeights.map(x=>x.face)),weights=new Map(faceWeights.map(x=>[x.face,x.weights])),out=prepare(data,maxTriangles);
 for(let i=0;i<data.top.faces.length;i++){const r=rawFace(data,i);if(!selected.has(i)){out.face(...r);continue;}
  const w=weights.get(i)||[1/3,1/3,1/3];if(w.length!==3||w.some(x=>!Number.isFinite(x)||x<.015)||Math.abs(w.reduce((s,x)=>s+x,0)-1)>1e-5)throw Error('Pick a point inside the face, away from its edges, or choose face center.');
  const blend=array=>[0,1,2].map(a=>r.reduce((s,v,j)=>s+array[v*3+a]*w[j],0)),point=blend(data.positions),v=out.vertex(point,data.colors?blend(data.colors):null,data.uvs?[0,1].map(a=>r.reduce((s,v,j)=>s+data.uvs[v*2+a]*w[j],0)):null);out.newVertices.push(point);
  out.face(r[0],r[1],v);out.face(r[1],r[2],v);out.face(r[2],r[0],v);
 }return out.result();
}
export function extrudeMeshFaces(data,faces,distance,maxTriangles){
 const selected=selectedSet(data,faces),out=prepare(data,maxTriangles),edges=edgeMap(data),{top,positions,colors}=data;
 if(!Number.isFinite(distance)||Math.abs(distance)<Math.max(top.span*1e-8,1e-10))throw Error('Enter a non-zero extrusion distance.');
 const adjacency=new Map([...selected].map(i=>[i,[]]));
 for(const uses of edges.values()){const active=uses.filter(u=>selected.has(u.face));if(!active.length)continue;assertEdgeUses(uses);if(active.length===2){adjacency.get(active[0].face).push(active[1].face);adjacency.get(active[1].face).push(active[0].face);}}
 const components=[],owner=new Map(),faceComponent=new Map();
 for(const seed of selected){if(faceComponent.has(seed))continue;const id=components.length,queue=[seed],sum=[0,0,0],boundary=[];faceComponent.set(seed,id);
  for(let j=0;j<queue.length;j++){const i=queue[j],r=rawFace(data,i),g=top.faces[i],p=r.map(v=>rawPoint(positions,v)),n=cross(sub(p[1],p[0]),sub(p[2],p[0]));if(length(n)<Math.max(top.span**2*1e-14,1e-24))throw Error('Degenerate face: clean the mesh first.');for(let a=0;a<3;a++)sum[a]+=n[a];
   for(const v of g){if(owner.has(v)&&owner.get(v)!==id)throw Error('Selected patches touch only at a vertex. Extrude one connected patch at a time.');owner.set(v,id);}
   for(let k=0;k<3;k++){const uses=edges.get(key(g[k],g[(k+1)%3]));if(uses.filter(u=>selected.has(u.face)).length===1)boundary.push(uses.find(u=>u.face===i));}
   for(const next of adjacency.get(i))if(!faceComponent.has(next)){faceComponent.set(next,id);queue.push(next);}
  }
  if(!boundary.length||length(sum)<Math.max(top.span**2*1e-12,1e-24))throw Error('Extrude a partial surface patch with a clear average normal, not a whole closed object.');
  // Boundary loops must be simple: no bow-tie or branched junctions.
  const degree=new Map();for(const e of boundary){degree.set(e.from,(degree.get(e.from)||0)+1);degree.set(e.to,(degree.get(e.to)||0)+1);}if([...degree.values()].some(d=>d!==2))throw Error('Selected patch has a branched boundary. Select a simpler connected area.');
  components.push({normal:unit(sum),boundary,cap:new Map()});
 }
 const cap=(component,raw)=>{if(component.cap.has(raw))return component.cap.get(raw);const point=rawPoint(positions,raw).map((x,a)=>x+component.normal[a]*distance),id=out.vertex(point,colors?rawPoint(colors,raw):null,data.uvs?Array.from(data.uvs.subarray(raw*2,raw*2+2)):null);component.cap.set(raw,id);return id;};
 for(let i=0;i<top.faces.length;i++){const r=rawFace(data,i);if(!selected.has(i))out.face(...r);else{const comp=components[faceComponent.get(i)];out.face(...r.map(v=>cap(comp,v)),true);}}
 for(const comp of components)for(const e of comp.boundary){const a=e.a,b=e.b,A=cap(comp,a),B=cap(comp,b);if(length(cross(sub(rawPoint(positions,b),rawPoint(positions,a)),comp.normal.map(x=>x*distance)))<Math.max(top.span**2*1e-14,1e-24))throw Error('Extrusion would create a degenerate side wall. Choose a more planar patch.');out.newSurfaceFaces.push(out.f.length/3,out.f.length/3+1);out.face(a,b,B);out.face(a,B,A);}
 return out.result({components:components.length});
}
export function connectMeshVertices(data,vertices,maxTriangles){
 if(vertices.length!==2||vertices[0]===vertices[1])throw Error('Select exactly two different vertices.');
 const [u,v]=vertices,edges=edgeMap(data),out=prepare(data,maxTriangles);if(edges.has(key(u,v)))throw Error('Those vertices already share an edge.');
 let pair=null;
 for(const uses of edges.values())if(uses.length===2&&key(uses[0].other,uses[1].other)===key(u,v)){
  if(pair)throw Error('More than one connecting diagonal is possible; choose a simpler patch.');pair=uses;
 }
 if(!pair)throw Error('The vertices must be opposite corners of two triangles sharing an edge. Subdivide or split edges to add more vertices.');
 assertEdgeUses(pair);const [x,y]=pair,[a,b,c,d]=[x.a,x.b,x.otherRaw,y.otherRaw],p=[a,b,c,d].map(i=>rawPoint(data.positions,i)),[A,B,C,D]=p,n=cross(sub(B,A),sub(C,A)),m=cross(sub(A,B),sub(D,B)),scale=Math.max(length(sub(B,A)),length(sub(C,A)),length(sub(D,A))),eps=scale*scale*1e-8;
 if(length(n)<=eps||length(m)<=eps||dot(unit(n),unit(m))<.9999||Math.abs(dot(sub(D,A),unit(n)))>scale*1e-5)throw Error('Connect vertices only across a nearly planar, convex two-triangle patch.');
 const n1=cross(sub(A,C),sub(D,C)),n2=cross(sub(D,C),sub(B,C));if(dot(n1,unit(n))<=eps||dot(n2,unit(n))<=eps)throw Error('The replacement diagonal would create an inverted or degenerate face.');
 const seam=data.uvs&&[0,1].some(i=>Math.abs(data.uvs[a*2+i]-data.uvs[y.b*2+i])>1e-7||Math.abs(data.uvs[b*2+i]-data.uvs[y.a*2+i])>1e-7);if(seam)throw Error('This diagonal crosses a texture seam. Choose a pair inside one UV island to preserve image detail.');for(let i=0;i<data.top.faces.length;i++){if(i===x.face)out.face(c,a,d);else if(i===y.face)out.face(c,d,b);else out.face(...rawFace(data,i));}
 return out.result({connected:[rawPoint(data.positions,c),rawPoint(data.positions,d)]});
}
