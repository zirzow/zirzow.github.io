// Local vertex editing for indexed or triangle-soup models. Coincident
// seam vertices move together without merging colors or changing connectivity.
export function buildEditTopology(positions,indices){
 if(positions.length<9||positions.length%3||indices.length%3)throw Error('Invalid mesh.');
 const n=positions.length/3,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<n;i++)for(let a=0;a<3;a++){let v=positions[i*3+a];if(!Number.isFinite(v))throw Error('Invalid vertex.');lo[a]=Math.min(lo[a],v);hi[a]=Math.max(hi[a],v);}
 const span=Math.max(...hi.map((v,a)=>v-lo[a])),eps=Math.max(span*1e-7,1e-10),ids=new Uint32Array(n),groups=[],neighbors=[],faces=[],edges=new Map(),map=new Map();
 for(let i=0;i<n;i++){const key=[0,1,2].map(a=>Math.round((positions[i*3+a]-lo[a])/eps)).join(',');let id=map.get(key);if(id===undefined){id=groups.length;map.set(key,id);groups.push([]);neighbors.push(new Set());}ids[i]=id;groups[id].push(i);}
 for(let i=0;i<indices.length;i+=3){if(indices[i]>=n||indices[i+1]>=n||indices[i+2]>=n)throw Error('Invalid triangle index.');const f=[ids[indices[i]],ids[indices[i+1]],ids[indices[i+2]]];faces.push(f);if(new Set(f).size<3)continue;for(let j=0;j<3;j++){const a=f[j],b=f[(j+1)%3];neighbors[a].add(b);neighbors[b].add(a);const key=a<b?a+','+b:b+','+a;edges.set(key,(edges.get(key)||0)+1);}}
 const boundary=new Set();for(const [key,count] of edges)if(count!==2)for(const id of key.split(','))boundary.add(Number(id));
 return {span,groups,ids,neighbors,faces,boundary};
}
export function groupPoint(positions,top,id){const i=top.groups[id][0]*3;return [positions[i],positions[i+1],positions[i+2]];}
export function moveGroups(positions,top,groups,delta){
 let moved=0;for(const id of new Set(groups)){if(!top.groups[id])continue;for(const index of top.groups[id])for(let a=0;a<3;a++)positions[index*3+a]+=delta[a];moved++;}return moved;
}
// Brush follows the connected surface from the picked triangle rather than
// affecting a separate nearby shell. Radius and displacement are local units.
export function collectBrushChanges(positions,top,{face,center,radius,strength,tool,normal,protect=true}){
 if(!Number.isFinite(radius)||radius<=0||!top.faces[face])return [];
 const seen=new Set(),queue=[],active=[],r2=radius*radius;
 const dist=id=>{const p=groupPoint(positions,top,id);return p.reduce((s,v,a)=>s+(v-center[a])**2,0);};
 for(const id of top.faces[face])if(!seen.has(id)){seen.add(id);queue.push(id);}
 for(let q=0;q<queue.length;q++){const id=queue[q],d2=dist(id);if(d2>r2)continue;const w=(1-Math.sqrt(d2)/radius)**2;active.push([id,w]);for(const next of top.neighbors[id])if(!seen.has(next)){seen.add(next);queue.push(next);}}
 const changes=[];for(const [id,w] of active){
  if(w<=0||(protect&&top.boundary.has(id)))continue;
  let delta;
  if(tool==='smooth'){
   const neighbors=top.neighbors[id];if(!neighbors.size)continue;const p=groupPoint(positions,top,id),avg=[0,0,0];for(const next of neighbors){const v=groupPoint(positions,top,next);for(let a=0;a<3;a++)avg[a]+=v[a]/neighbors.size;}
   delta=avg.map((v,a)=>(v-p[a])*Math.min(.7,strength)*w);
  }else{const direction=tool==='push'?-1:1;delta=normal.map(v=>v*direction*radius*strength*.25*w);}
  if(delta.every(v=>Number.isFinite(v))&&delta.some(v=>Math.abs(v)>1e-12))changes.push([id,delta]);
 }
 return changes;
}
export function brushEdit(positions,top,options){const changes=collectBrushChanges(positions,top,options);for(const [id,delta] of changes)moveGroups(positions,top,[id],delta);return changes.length;}
// Compute all reflected dabs against the same pre-dab geometry, then average
// overlaps. Vertices on symmetry planes are not deformed twice.
export function symmetricBrushEdit(positions,top,brushes){const merged=new Map();for(const brush of brushes)for(const [id,delta] of collectBrushChanges(positions,top,brush)){const item=merged.get(id)||{delta:[0,0,0],count:0};for(let i=0;i<3;i++)item.delta[i]+=delta[i];item.count++;merged.set(id,item);}let moved=0;for(const [id,item] of merged){const delta=item.delta.map(v=>v/item.count);if(delta.some(v=>Math.abs(v)>1e-12)){moveGroups(positions,top,[id],delta);moved++;}}return moved;}

