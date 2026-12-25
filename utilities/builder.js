
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {TransformControls} from 'three/addons/controls/TransformControls.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {OBJExporter} from 'three/addons/exporters/OBJExporter.js';
import {STLExporter} from 'three/addons/exporters/STLExporter.js';
const $=id=>document.getElementById(id);
const host=$('viewport'),status=$('builder-status'),scene=new THREE.Scene(),models=new THREE.Group();
scene.background=new THREE.Color(0x17283c);
scene.add(models);
const camera=new THREE.PerspectiveCamera(43,1,.01,10000);
camera.position.set(7,5,8);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setSize(640,480,false);host.prepend(renderer.domElement);renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','3D viewport. Use the toolbar or keyboard shortcuts to manipulate the selected object.');
const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.target.set(0,0,0);orbit.update();
const transform=new TransformControls(camera,renderer.domElement);
const gizmo=transform.getHelper();scene.add(gizmo);
const selectionOutlines=new THREE.Group();scene.add(selectionOutlines);
const grid=new THREE.GridHelper(30,30,0x557c9b,0x324b65);grid.position.y=-.02;scene.add(grid);
const ambient=new THREE.HemisphereLight(0xe4f5ff,0x596479,2.0);scene.add(ambient);
for(const [x,y,z,intensity] of [[5,8,6,2.8],[-6,3,-4,1.5],[0,-5,4,1.0]]){const light=new THREE.DirectionalLight(0xffffff,intensity);light.position.set(x,y,z);scene.add(light);}
const defaults={
 mesh:{name:'Boolean mesh',options:{}},
 box:{name:'Box',options:{}},sphere:{name:'Sphere',options:{}},cylinder:{name:'Cylinder',options:{top:0.5,bottom:0.5,height:1}},cone:{name:'Cone',options:{radius:0.5,height:1}},torus:{name:'Torus',options:{radius:0.42,tube:0.14}},
 lathe:{name:'Lathe',options:{},profile:'0, -0.6\n0.24, -0.6\n0.47, -0.35\n0.38, 0.05\n0.28, 0.4\n0.38, 0.6'},
 extrude:{name:'Extrusion',options:{depth:0.4,bevel:0.03},profile:'-0.5, -0.45\n0.5, -0.45\n0.64, 0\n0.3, 0.5\n-0.3, 0.5\n-0.64, 0'},
 tube:{name:'Tube',options:{radius:0.1},profile:'-0.7, 0, 0\n-0.3, 0.4, 0.1\n0.2, 0.2, 0.3\n0.7, 0, 0'},
 helix:{name:'Helix',options:{radius:0.45,tube:0.08,turns:3,height:1.5}},icosahedron:{name:'Icosahedron',options:{subdivision:0}}
};
const optionLabels={top:'Top radius',bottom:'Bottom radius',height:'Height',radius:'Radius',tube:'Tube radius',depth:'Depth',bevel:'Bevel size',turns:'Turns',subdivision:'Subdivision (0–4)'};
const colors=['#2f9eb3','#e3a34d','#91b86a','#8c84c7','#df7b76','#5298cb'];
const clone=obj=>JSON.parse(JSON.stringify(obj));
const number=(v,min,max,fallback)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):fallback;
const segments=n=>Math.round(number(n,8,128,32));
function parsePoints(raw,dims,min){
 const lines=String(raw).trim().split(/\n+/);
 if(lines.length<min||lines.length>100)throw Error('Use '+min+'–100 points, one per line.');
 const points=lines.map(line=>line.trim().split(/[\s,;]+/).map(Number));
 if(points.some(p=>p.length!==dims||p.some(x=>!Number.isFinite(x)||Math.abs(x)>1000)))throw Error('Each line needs '+dims+' valid coordinates between −1000 and 1000.');
 return points;
}
/* Compact immutable mesh payloads preserve Boolean results through project saves,
   duplication and undo/redo. Typed arrays avoid rounding a cut's vertices. */
const MESH_MAX_VERTICES=360000,MESH_MAX_TRIANGLES=180000;
function packArray(array){const bytes=new Uint8Array(array.buffer,array.byteOffset,array.byteLength);let s='';for(let i=0;i<bytes.length;i+=24576)s+=String.fromCharCode(...bytes.subarray(i,i+24576));return btoa(s);}
function unpackArray(value,Type,max){
 if(typeof value!=='string'||value.length>Math.ceil(max*Type.BYTES_PER_ELEMENT/3)*4+4||!value.length)throw Error('Invalid or oversized Boolean mesh.');
 let raw;try{raw=atob(value);}catch{throw Error('Invalid Boolean mesh encoding.');}
 if(raw.length%Type.BYTES_PER_ELEMENT||raw.length/Type.BYTES_PER_ELEMENT>max)throw Error('Invalid Boolean mesh length.');
 const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return new Type(bytes.buffer);
}
function decodeMesh(payload){
 if(!payload||payload.version!==1)throw Error('Invalid Boolean mesh data.');
 const p=unpackArray(payload.positions,Float32Array,MESH_MAX_VERTICES*3),n=unpackArray(payload.normals,Float32Array,MESH_MAX_VERTICES*3),i=unpackArray(payload.indices,Uint32Array,MESH_MAX_TRIANGLES*3);
 if(p.length<9||p.length%3||n.length!==p.length||i.length<3||i.length%3||p.some(v=>!Number.isFinite(v)||Math.abs(v)>1e8)||n.some(v=>!Number.isFinite(v))||i.some(v=>v>=p.length/3))throw Error('Invalid Boolean mesh attributes.');
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setIndex(new THREE.BufferAttribute(i,1));g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function encodeMesh(geometry){
 const p=geometry.getAttribute('position'),n=geometry.getAttribute('normal'),index=geometry.index,available=index?index.count:p.count;
 const start=geometry.drawRange.start||0,end=Math.min(available,Number.isFinite(geometry.drawRange.count)?start+geometry.drawRange.count:available);
 if(end-start<3)throw Error('The operation would remove the entire base object.');
 if((end-start)/3>MESH_MAX_TRIANGLES)throw Error('Result is too detailed; reduce segment counts before combining.');
 const positions=[],normals=[],indices=[],map=new Map();
 for(let offset=start;offset+2<end;offset+=3){
  const tri=[0,1,2].map(k=>index?index.getX(offset+k):offset+k);
  for(const old of tri){if(!map.has(old)){map.set(old,positions.length/3);positions.push(p.getX(old),p.getY(old),p.getZ(old));normals.push(n.getX(old),n.getY(old),n.getZ(old));}indices.push(map.get(old));}
 }
 if(positions.length/3>MESH_MAX_VERTICES)throw Error('Result has too many vertices; reduce segment counts.');
 if(positions.some(v=>!Number.isFinite(v))||normals.some(v=>!Number.isFinite(v)))throw Error('Boolean operation returned invalid coordinates.');
 return {version:1,positions:packArray(new Float32Array(positions)),normals:packArray(new Float32Array(normals)),indices:packArray(new Uint32Array(indices))};
}
function geometry(data){
 const n=segments(data.detail),o=data.options, t=data.type;
 const val=(k,min=.001,max=100)=>number(o[k],min,max,defaults[t].options[k]);
 switch(t){
 case 'mesh':return decodeMesh(data.mesh);
 case 'box':return new THREE.BoxGeometry(1,1,1);
 case 'sphere':return new THREE.SphereGeometry(.5,n,Math.max(8,Math.round(n/2)));
 case 'cylinder':return new THREE.CylinderGeometry(val('top',0),val('bottom',0),val('height'),n);
 case 'cone':return new THREE.ConeGeometry(val('radius'),val('height'),n);
 case 'torus':return new THREE.TorusGeometry(val('radius'),val('tube'),Math.max(8,Math.round(n/2)),n);
 case 'icosahedron':return new THREE.IcosahedronGeometry(.6,Math.round(val('subdivision',0,4)));
 case 'lathe':{const p=parsePoints(data.profile,2,2);if(p.some(v=>v[0]<0))throw Error('Lathe radius must be zero or positive.');return new THREE.LatheGeometry(p.map(v=>new THREE.Vector2(...v)),n);}
 case 'extrude':{const p=parsePoints(data.profile,2,3),shape=new THREE.Shape();shape.moveTo(...p[0]);for(const v of p.slice(1))shape.lineTo(...v);shape.closePath();const b=val('bevel',0,10);const g=new THREE.ExtrudeGeometry(shape,{depth:val('depth'),bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:Math.min(8,Math.floor(n/8)),steps:1});g.center();return g;}
 case 'tube':{const p=parsePoints(data.profile,3,2);return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(v=>new THREE.Vector3(...v))),n,val('radius'),Math.max(8,Math.round(n/3)),false);}
 case 'helix':{const p=[],r=val('radius'),h=val('height'),turns=val('turns',.25,20);for(let i=0;i<=Math.ceil(turns*24);i++){const u=i/Math.ceil(turns*24),a=u*turns*2*Math.PI;p.push(new THREE.Vector3(r*Math.cos(a),(u-.5)*h,r*Math.sin(a)));}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),Math.min(2048,Math.ceil(n*turns)),val('tube'),Math.max(8,Math.round(n/3)),false);}
 default:throw Error('Unknown shape.');
 }
}
let selected=null,selection=[],multiMode=false,booleanBusy=false,undoStack=[],redoStack=[],busy=false,serial=0;
const axes=['x','y','z'];
const setStatus=(s)=>{status.textContent=s;};
const vec=(v)=>[v.x,v.y,v.z];
const projectName=()=>$('project-name').value.trim()||'Untitled model';
const basename=()=>projectName().replace(/[^\p{L}\p{N}_-]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,60)||'zirzow-model';
function dataOf(m){return {type:m.userData.type,name:m.name,color:'#'+m.material.color.getHexString(),detail:m.userData.detail,options:clone(m.userData.options),profile:m.userData.profile||'',position:vec(m.position),rotation:[m.rotation.x,m.rotation.y,m.rotation.z],scale:vec(m.scale),...(m.userData.mesh?{mesh:m.userData.mesh}:{})};}
function snapshot(){return {format:'zirzow-3d-project',version:2,name:projectName(),objects:models.children.map(dataOf)};}
function validate(data){
 if(!data||data.format!=='zirzow-3d-project'||![1,2].includes(data.version)||!Array.isArray(data.objects)||data.objects.length>150)throw Error('Not a valid Zirzow Lab project (maximum 150 objects).');
 return {format:data.format,version:2,name:String(data.name||'Untitled model').slice(0,80),objects:data.objects.map(d=>{
 if(!d||!Object.hasOwn(defaults,d.type))throw Error('Unsupported shape in project.');
 const def=defaults[d.type],option={};for(const k of Object.keys(def.options))option[k]=number(d.options?.[k],k==='top'||k==='bottom'||k==='bevel'||k==='subdivision'?0:.001,k==='turns'?20:k==='subdivision'?4:100,def.options[k]);
 const v=(arr,def,lo,hi)=>Array.isArray(arr)&&arr.length===3?arr.map((x,i)=>number(x,lo,hi,def[i])):def;
 return {type:d.type,name:String(d.name||def.name).slice(0,80),color:/^#[0-9a-f]{6}$/i.test(d.color)?d.color:'#2f9eb3',detail:segments(d.detail),options:option,profile:String(d.profile??def.profile??'').slice(0,10000),position:v(d.position,[0,0,0],-10000,10000),rotation:v(d.rotation,[0,0,0],-1000,1000),scale:v(d.scale,[1,1,1],.001,10000),...(d.type==='mesh'?{mesh:d.mesh}:{})};
 })};
}
function makeMesh(d){const g=geometry(d),m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:d.color,roughness:.57,metalness:.07,side:THREE.DoubleSide,wireframe:$('wireframe').checked}));m.name=d.name;m.userData={type:d.type,detail:d.detail,options:clone(d.options),profile:d.profile,...(d.mesh?{mesh:d.mesh}:{})};m.position.fromArray(d.position);m.rotation.set(...d.rotation);m.scale.fromArray(d.scale);return m;}
function disposeMesh(m){m.geometry.dispose();m.material.dispose();models.remove(m);}
function clearMeshes(){select(null);for(const m of [...models.children])disposeMesh(m);}
function restore(raw){const data=validate(raw),fresh=[];try{for(const d of data.objects)fresh.push(makeMesh(d));}catch(e){for(const m of fresh){m.geometry.dispose();m.material.dispose();}throw e;}clearMeshes();$('project-name').value=data.name;for(const m of fresh)models.add(m);serial=models.children.length;refreshList();updateStats();select(models.children.at(-1)||null);}
function checkHistory(){ $('undo').disabled=!undoStack.length;$('redo').disabled=!redoStack.length;}
function checkpoint(){undoStack.push(snapshot());if(undoStack.length>40)undoStack.shift();redoStack=[];checkHistory();}
function undo(){if(!undoStack.length)return;redoStack.push(snapshot());restore(undoStack.pop());checkHistory();setStatus('Undid last edit.');}
function redo(){if(!redoStack.length)return;undoStack.push(snapshot());restore(redoStack.pop());checkHistory();setStatus('Redid edit.');}
function refreshSelection(){
 selected=selection.length===1?selection[0]:null;
 transform.detach();if(selected)transform.attach(selected);
 for(const h of [...selectionOutlines.children]){selectionOutlines.remove(h);h.geometry.dispose();h.material.dispose();}
 if(selection.length>1)selection.forEach((m,i)=>{m.updateWorldMatrix(true,false);selectionOutlines.add(new THREE.BoxHelper(m,i===0?0xffcf59:0x5cd9ff));});
 if($('selected-label'))$('selected-label').textContent=selection.length>1?selection.length+' selected · Base: '+selection[0].name:selected?'Selected: '+selected.name:'No object selected';
 $('no-selection').hidden=!!selected;if(!selected)$('no-selection').textContent=selection.length>1?'Multiple objects selected. Select a single object to edit its properties, or use Combine & cut.':'Select or add a shape to edit it.';
 $('object-fields').disabled=!selected;$('duplicate').disabled=!selected;$('delete').disabled=!selected;if($('settle-platform'))$('settle-platform').disabled=!selected;
 updateBooleanControls();refreshList();syncInspector(true);
}
function select(m,additive=false){
 if(additive){if(!m)return;const i=selection.indexOf(m);if(i>=0)selection.splice(i,1);else selection.push(m);}
 else selection=m?[m]:[];
 refreshSelection();
}
function updateBooleanControls(){
 const target=$('boolean-target'),multiple=selection.length>=2;
 if($('boolean-union'))$('boolean-union').disabled=!multiple||booleanBusy;
 if($('boolean-subtract'))$('boolean-subtract').disabled=!multiple||booleanBusy;
 if($('clear-selection'))$('clear-selection').disabled=!selection.length||booleanBusy;
 if($('boolean-target-wrap'))$('boolean-target-wrap').hidden=!multiple;
 if(target){target.replaceChildren();selection.forEach((m,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=m.name;target.append(o);});target.value='0';target.disabled=booleanBusy;}
 if($('selection-hint'))$('selection-hint').textContent=multiple?'Base: '+selection[0].name+' · '+(selection.length-1)+' other selected object'+(selection.length===2?'':'s')+'. Union combines all; Subtract cuts the others from the base.':'Select multiple objects using their checkboxes or Multi-select. Select the object you want to keep first.';
}
function refreshList(){
 const list=$('object-list'),active=document.activeElement,hadFocus=list.contains(active),previous=hadFocus?active.dataset.objectIndex:null,kind=hadFocus?active.tagName:null;list.replaceChildren();
 for(const [i,m] of models.children.entries()){
  const row=document.createElement('div'),check=document.createElement('input'),button=document.createElement('button'),isSelected=selection.includes(m);
  row.className='ut-object-row';row.dataset.selected=String(isSelected);row.dataset.target=String(selection.length>1&&selection[0]===m);
  check.type='checkbox';check.checked=isSelected;check.dataset.objectIndex=String(i);check.setAttribute('aria-label','Select '+m.name+' for combine or cut');check.addEventListener('change',()=>select(m,true));
  button.type='button';button.dataset.objectIndex=String(i);button.textContent=m.name;button.title=m.name;button.setAttribute('aria-pressed',String(isSelected));button.style.borderInlineStart='4px solid #'+m.material.color.getHexString();
  if(selection.length>1&&selection[0]===m){const tag=document.createElement('span');tag.className='ut-target-label';tag.textContent='Base';button.append(tag);}
  button.addEventListener('click',e=>select(m,multiMode||e.shiftKey||e.ctrlKey||e.metaKey));row.append(check,button);list.append(row);
 }
 if(!models.children.length){const p=document.createElement('p');p.className='ut-note';p.textContent='No objects. Add a shape.';list.append(p);}
 if(hadFocus){const controls=[...list.querySelectorAll(kind==='INPUT'?'input':'button')];(controls.find(el=>el.dataset.objectIndex===previous)||controls.at(-1)||$('shape-buttons').querySelector('button'))?.focus({preventScroll:true});}
}
$('multi-select')?.addEventListener('click',()=>{multiMode=!multiMode;$('multi-select').setAttribute('aria-pressed',String(multiMode));setStatus(multiMode?'Multi-select on. Click objects to add or remove them.':'Multi-select off. Click an object to select it alone.');});
$('clear-selection')?.addEventListener('click',()=>select(null));
$('boolean-target')?.addEventListener('change',e=>{const i=Number(e.target.value);if(i>0&&i<selection.length){const [m]=selection.splice(i,1);selection.unshift(m);refreshSelection();$('boolean-target')?.focus({preventScroll:true});}});
function updateStats(){let triangles=0,verts=0;for(const m of models.children){const g=m.geometry;verts+=g.attributes.position.count;triangles+=(g.index?g.index.count:g.attributes.position.count)/3;}$('scene-stats').textContent=models.children.length+' objects · '+Math.round(triangles).toLocaleString()+' triangles · '+verts.toLocaleString()+' vertices';}
function syncInspector(full=false){if(!selected)return;const m=selected;$('object-name').value=m.name;$('object-color').value='#'+m.material.color.getHexString();for(const [key,v] of [['position',m.position],['rotation',m.rotation],['scale',m.scale]])for(const a of axes){const el=$(key+'-'+a);if(document.activeElement!==el)el.value=Number((key==='rotation'?THREE.MathUtils.radToDeg(v[a]):v[a]).toFixed(4));}if(!full)return;$('detail').value=m.userData.detail;const t=m.userData.type,profile=$('profile-control');$('detail').disabled=t==='box'||t==='icosahedron'||t==='mesh';if($('boolean-mesh-info'))$('boolean-mesh-info').hidden=t!=='mesh';profile.hidden=!['lathe','extrude','tube'].includes(t);$('profile').value=m.userData.profile||'';$('profile-label').textContent=t==='lathe'?'Radius, height':t==='tube'?'X, Y, Z curve points':'X, Y polygon points';$('profile-hint').textContent=t==='lathe'?'One radius and height per line; radius cannot be negative.':t==='tube'?'One X, Y, Z point per line.':'At least three X, Y points in boundary order.';const options=$('shape-options');options.replaceChildren();for(const [k,v] of Object.entries(m.userData.options)){const label=document.createElement('label'),input=document.createElement('input');label.textContent=optionLabels[k]||k;input.type='number';input.step=k==='subdivision'?'1':'0.01';input.min=['top','bottom','bevel','subdivision'].includes(k)?'0':'0.001';input.max=k==='turns'?'20':k==='subdivision'?'4':'100';input.value=v;input.addEventListener('change',()=>{if(!selected)return;const d=dataOf(selected);d.options[k]=number(input.value,Number(input.min),Number(input.max),v);if(k==='subdivision')d.options[k]=Math.round(d.options[k]);replaceGeometry(d);});label.append(input);options.append(label);}}
function replaceGeometry(d){try{const g=geometry(d);checkpoint();selected.geometry.dispose();selected.geometry=g;selected.userData.detail=d.detail;selected.userData.options=clone(d.options);selected.userData.profile=d.profile;syncInspector(true);updateStats();setStatus('Geometry updated.');}catch(e){setStatus(e.message);}}
function add(t,offset=[0,.5,0]){if(models.children.length>=150){setStatus('Maximum 150 objects.');return;}const def=defaults[t],i=serial++;const d={type:t,name:def.name+' '+(i+1),color:colors[i%colors.length],detail:32,options:clone(def.options),profile:def.profile||'',position:offset,rotation:[0,0,0],scale:[1,1,1]};try{const mesh=makeMesh(d);checkpoint();models.add(mesh);select(mesh);updateStats();setStatus('Added '+mesh.name+'.');}catch(e){setStatus(e.message);}}
for(const b of document.querySelectorAll('[data-shape]'))b.addEventListener('click',()=>{const off=models.children.length?[(models.children.length%5)*.3,.5,0]:[0,.5,0];add(b.dataset.shape,off);if(models.children.length===1)fit();});
for(const [key,step] of [['position','.05'],['rotation','1'],['scale','.05']])for(const a of axes){const label=document.createElement('label'),input=document.createElement('input');label.textContent=a.toUpperCase();input.type='number';input.id=key+'-'+a;input.step=step;input.min=key==='scale'?'0.001':'-10000';input.max='10000';label.append(input);$(key+'-fields').append(label);input.addEventListener('change',()=>{if(!selected)return;const v=Number(input.value);if(!Number.isFinite(v)||input.value.trim()===''){syncInspector(true);return;}checkpoint();selected[key][a]=key==='rotation'?THREE.MathUtils.degToRad(number(v,-36000,36000,0)):number(v,key==='scale'?.001:-10000,10000,1);syncInspector();});}
$('object-name').addEventListener('change',()=>{if(!selected)return;checkpoint();selected.name=$('object-name').value.trim()||'Object';if($('selected-label'))$('selected-label').textContent='Selected: '+selected.name;refreshList();syncInspector();});
$('object-color').addEventListener('change',()=>{if(!selected)return;checkpoint();selected.material.color.set($('object-color').value);refreshList();});
$('detail').addEventListener('change',()=>{if(!selected||selected.userData.type==='mesh')return;const d=dataOf(selected);d.detail=segments($('detail').value);replaceGeometry(d);});
$('apply-profile').addEventListener('click',()=>{if(!selected)return;const d=dataOf(selected);d.profile=$('profile').value;replaceGeometry(d);});
$('duplicate').addEventListener('click',()=>{if(!selected||models.children.length>=150)return;const d=dataOf(selected);d.name+=' copy';d.position[0]+=.5;const m=makeMesh(d);checkpoint();models.add(m);select(m);updateStats();});
$('delete').addEventListener('click',()=>{if(!selected)return;checkpoint();const m=selected;select(null);disposeMesh(m);refreshList();updateStats();});
/* Vertical mesh sweep: intersect triangle footprints (XZ) and find the highest
   contact height at their overlapping vertices. No physics engine or mesh
   modification is required; rotated and scaled geometry is evaluated in world space. */
function projectedTriangle(a,b,c){
 const cross=(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
 const dx=Math.max(a.x,b.x,c.x)-Math.min(a.x,b.x,c.x),dz=Math.max(a.z,b.z,c.z)-Math.min(a.z,b.z,c.z);
 if(!Number.isFinite(cross)||Math.abs(cross)<=Math.max(Number.MIN_VALUE,dx*dz*1e-12))return null;
 if(cross<0)[b,c]=[c,b];
 const det=Math.abs(cross);
 return {p:[a,b,c],x0:Math.min(a.x,b.x,c.x),x1:Math.max(a.x,b.x,c.x),z0:Math.min(a.z,b.z,c.z),z1:Math.max(a.z,b.z,c.z),height(x,z){
  const u=((x-a.x)*(c.z-a.z)-(z-a.z)*(c.x-a.x))/det;
  const v=((b.x-a.x)*(z-a.z)-(b.z-a.z)*(x-a.x))/det;
  return a.y+u*(b.y-a.y)+v*(c.y-a.y);
 }};
}
function triangleContact(a,b){
 if(a.x1<=b.x0||b.x1<=a.x0||a.z1<=b.z0||b.z1<=a.z0)return null;
 let poly=a.p.map(p=>({x:p.x,z:p.z}));
 for(let k=0;k<3&&poly.length;k++){
  const q=b.p[k],r=b.p[(k+1)%3];
  const side=p=>(r.x-q.x)*(p.z-q.z)-(r.z-q.z)*(p.x-q.x);
  const out=[];
  for(let i=0;i<poly.length;i++){
   const u=poly[i],v=poly[(i+1)%poly.length],su=side(u),sv=side(v);
   if(su>=0)out.push(u);
   if((su<0&&sv>0)||(su>0&&sv<0)){const t=su/(su-sv);out.push({x:u.x+(v.x-u.x)*t,z:u.z+(v.z-u.z)*t});}
  }
  poly=out;
 }
 if(poly.length<3)return null;
 let area=0,lo=Infinity,hi=-Infinity;
 const origin=poly[0];
 for(let i=1;i<poly.length-1;i++)area+=(poly[i].x-origin.x)*(poly[i+1].z-origin.z)-(poly[i].z-origin.z)*(poly[i+1].x-origin.x);
 // Reject mere edge/point footprint contact, otherwise objects sitting side-by-side can stack.
 if(Math.abs(area)<=Math.max(Number.MIN_VALUE,(Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0))*(Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0))*1e-11))return null;
 for(const p of poly){const y=b.height(p.x,p.z)-a.height(p.x,p.z);lo=Math.min(lo,y);hi=Math.max(hi,y);}
 return Number.isFinite(lo)&&Number.isFinite(hi)?{lo,hi}:null;
}
function worldTriangles(mesh,clip){
 const g=mesh.geometry,attr=g.attributes.position,idx=g.index;
 if(!attr)return [];
 const points=new Array(attr.count),v=new THREE.Vector3();
 for(let i=0;i<attr.count;i++){v.fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld);points[i]={x:v.x,z:v.z,y:v.y};}
 const tris=[],count=idx?idx.count:attr.count;
 for(let i=0;i+2<count;i+=3){
  const a=points[idx?idx.getX(i):i],b=points[idx?idx.getX(i+1):i+1],c=points[idx?idx.getX(i+2):i+2],t=projectedTriangle(a,b,c);
  if(t&&(!clip||(t.x1>clip.min.x&&t.x0<clip.max.x&&t.z1>clip.min.z&&t.z0<clip.max.z)))tris.push(t);
 }
 return tris;
}
function indexFootprints(tris,box){
 const n=Math.min(48,Math.max(8,Math.ceil(Math.sqrt(tris.length)/2))),dx=(box.max.x-box.min.x)/n,dz=(box.max.z-box.min.z)/n,grid=Array.from({length:n*n},()=>[]);
 if(!(dx>0&&dz>0))return null;
 const ix=x=>Math.min(n-1,Math.max(0,Math.floor((x-box.min.x)/dx)));
 const iz=z=>Math.min(n-1,Math.max(0,Math.floor((z-box.min.z)/dz)));
 function cells(t,fn){for(let x=ix(t.x0);x<=ix(t.x1);x++)for(let z=iz(t.z0);z<=iz(t.z1);z++)fn(grid[z*n+x]);}
 tris.forEach((t,i)=>cells(t,cell=>cell.push(i)));
 return {candidates(t){const ids=new Set();cells(t,cell=>{for(const id of cell)ids.add(id);});return ids;}};
}
function meshContactIntervals(selectedTriangles,index,otherTriangles,budget){
 let lo=Infinity,hi=-Infinity;
 for(const b of otherTriangles)for(const i of index.candidates(b)){
  if(--budget.remaining<0)return null;
  const hit=triangleContact(selectedTriangles[i],b);
  if(hit){lo=Math.min(lo,hit.lo);hi=Math.max(hi,hit.hi);}
 }
 // The contact envelope also prevents a closed solid from dropping through
 // another solid if it starts completely or partially embedded in it.
 return Number.isFinite(lo)?[{lo,hi}]:[];
}
function mergeSweepIntervals(intervals,eps){
 intervals.sort((a,b)=>a.lo-b.lo);
 const merged=[];
 for(const it of intervals){const last=merged.at(-1);if(last&&it.lo<last.hi-eps){last.hi=Math.max(last.hi,it.hi);if(it.name&&it.hi>=last.hi-eps)last.name=it.name;}else merged.push({...it});}
 return merged;
}
function settleOnPlatform(){
 if(!selected)return;
 models.updateMatrixWorld(true);
 const box=new THREE.Box3().setFromObject(selected,true);
 if(box.isEmpty()||!Number.isFinite(box.min.y)){setStatus('This object has no usable geometry.');return;}
 const ground=-box.min.y,eps=Math.max(1e-8,Math.abs(box.max.y-box.min.y)*1e-7);
 // A floor offset is the lower limit of the vertical sweep.
 const tris=worldTriangles(selected),index=indexFootprints(tris,box),intervals=[],budget={remaining:1800000};
 let approximate=false;
 for(const other of models.children){
  if(other===selected)continue;
  const ob=new THREE.Box3().setFromObject(other,true);
  if(ob.isEmpty()||ob.max.x<=box.min.x||ob.min.x>=box.max.x||ob.max.z<=box.min.z||ob.min.z>=box.max.z)continue;
  // In exceptionally dense scenes use conservative collision bounds, never
  // simply ignore an untested object that might be in the drop path.
  let hits=index&&budget.remaining>0?meshContactIntervals(tris,index,worldTriangles(other,box),budget):null;
  if(hits===null){approximate=true;hits=[{lo:ob.min.y-box.max.y,hi:ob.max.y-box.min.y}];}
  // Treat the vertical contact envelope as solid for overlap recovery.
  // Holes or gaps in a single mesh can therefore be conservative.
  for(const it of hits)intervals.push({...it,name:other.name});
 }
 const obstacles=mergeSweepIntervals(intervals,eps);
 let delta;
 let surface='platform';
 const initial=Math.max(ground,0);
 const crossing=obstacles.find(it=>it.lo<initial-eps&&it.hi>initial+eps);
 if(crossing){
  // Initial overlap: don't force the mesh through the obstruction. Resolve
  // by lifting to the contact height; mergeSweepIntervals also covers any
  // directly connected obstruction above it.
  delta=Math.max(ground,crossing.hi);surface=crossing.name||'another object';
 }else{
  delta=ground;
  for(const it of obstacles){
   if(it.hi<=initial+eps&&it.hi>delta+eps){delta=it.hi;surface=it.name||'another object';}
   else if(it.lo<initial-eps&&it.hi>=initial-eps&&initial>delta){delta=initial;surface=it.name||'another object';}
  }
 }
 if(!Number.isFinite(delta)){setStatus('Unable to find a safe placement.');return;}
 if(Math.abs(delta)<eps){setStatus(selected.name+' is already resting on '+surface+'.');return;}
 checkpoint();
 selected.position.y+=delta;selected.updateWorldMatrix(true,false);syncInspector();
 setStatus(selected.name+' settled on '+surface+'.'+(approximate?' Dense geometry: conservative collision bounds used.':''));
}
$('settle-platform')?.addEventListener('click',settleOnPlatform);
$('undo').addEventListener('click',undo);$('redo').addEventListener('click',redo);
$('new-project').addEventListener('click',()=>{if(models.children.length&&!confirm('Start a new empty project? Save the current project first if needed.'))return;checkpoint();clearMeshes();$('project-name').value='Untitled model';serial=0;refreshList();updateStats();fit();});
$('demo').addEventListener('click',()=>{if(models.children.length&&!confirm('Replace the scene with an example model? You can undo this.'))return;checkpoint();const obj=(type,name,color,position,scale,options,profile,rotation=[0,0,0])=>({type,name,color,position,scale,options,profile,rotation,detail:64});restore({format:'zirzow-3d-project',version:1,name:'Molecular model example',objects:[obj('sphere','Central atom','#399dc0',[0,0,0],[1.8,1.8,1.8],{},''),...[[1.6,0,0],[-.8,1.35,0],[-.8,-1.35,0],[0,0,1.6]].flatMap((p,i)=>{const v=new THREE.Vector3(...p),mid=v.clone().multiplyScalar(.5),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize()),e=new THREE.Euler().setFromQuaternion(q);return [obj('cylinder','Bond '+(i+1),'#9aaec1',vec(mid),[.22,v.length(),.22],{top:.5,bottom:.5,height:1},'', [e.x,e.y,e.z]),obj('sphere','Peripheral atom '+(i+1),'#dfae57',p,[1.05,1.05,1.05],{},'')];})]});select(null);fit();setStatus('Example loaded. Select any object to edit it.');});
/* Solid constructive geometry. The BVH library is loaded only when needed,
   so the standard editor still works if the optional engine is unavailable. */
let csgModule;
function solidDescription(m){
 const t=m.userData.type,o=m.userData.options;
 if(t==='tube'||t==='helix')throw Error(m.name+' is open-ended. Choose a closed solid such as a box, cylinder, sphere, torus or closed extrusion.');
 if(t==='torus'&&o.tube>=o.radius)throw Error(m.name+' has a self-intersecting torus profile. Set tube radius below major radius.');
 if(t==='cylinder'&&o.top===0&&o.bottom===0)throw Error(m.name+' has zero volume.');
 if(t==='lathe'){
  const p=parsePoints(m.userData.profile,2,2),a=p[0],b=p.at(-1);
  if(!(Math.abs(a[0])<1e-8&&Math.abs(b[0])<1e-8)&&!(Math.abs(a[0]-b[0])<1e-8&&Math.abs(a[1]-b[1])<1e-8))throw Error(m.name+' has an open lathe profile. Close both ends at radius 0 or make the first and last profile points identical.');
 }
}
function meshVolume(g){
 const p=g.attributes.position,i=g.index,count=i?i.count:p.count,first=g.drawRange.start||0,end=Math.min(count,Number.isFinite(g.drawRange.count)?first+g.drawRange.count:count);let volume=0;
 for(let j=first;j+2<end;j+=3){
  const a=i?i.getX(j):j,b=i?i.getX(j+1):j+1,c=i?i.getX(j+2):j+2;
  const ax=p.getX(a),ay=p.getY(a),az=p.getZ(a),bx=p.getX(b),by=p.getY(b),bz=p.getZ(b),cx=p.getX(c),cy=p.getY(c),cz=p.getZ(c);
  volume+=ax*(by*cz-bz*cy)+ay*(bz*cx-bx*cz)+az*(bx*cy-by*cx);
 }
 return Math.abs(volume/6);
}
function prepareSolid(m,normalization){
 const g=m.geometry.clone(),matrix=new THREE.Matrix4().multiplyMatrices(normalization,m.matrixWorld);
 try{
  const det=matrix.determinant();if(!Number.isFinite(det)||det===0)throw Error(m.name+' has invalid scale.');
  g.applyMatrix4(matrix);g.clearGroups();
  for(const attr of Object.keys(g.attributes))if(attr!=='position'&&attr!=='normal')g.deleteAttribute(attr);
  if(!g.attributes.normal)g.computeVertexNormals();
  // Always use an explicit compact index and remove degenerate triangles.
  const p=g.attributes.position,i=g.index,available=i?i.count:p.count,start=g.drawRange.start||0,end=Math.min(available,Number.isFinite(g.drawRange.count)?start+g.drawRange.count:available),indices=[];
  for(let offset=start;offset+2<end;offset+=3){
   const a=i?i.getX(offset):offset,b=i?i.getX(offset+1):offset+1,c=i?i.getX(offset+2):offset+2;
   const abx=p.getX(b)-p.getX(a),aby=p.getY(b)-p.getY(a),abz=p.getZ(b)-p.getZ(a),acx=p.getX(c)-p.getX(a),acy=p.getY(c)-p.getY(a),acz=p.getZ(c)-p.getZ(a);
   const x=aby*acz-abz*acy,y=abz*acx-abx*acz,z=abx*acy-aby*acx;
   if(x*x+y*y+z*z>1e-28)indices.push(a,det>0?b:c,det>0?c:b);
  }
  if(indices.length<12)throw Error(m.name+' has too little solid geometry.');
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(indices),1));g.setDrawRange(0,indices.length);
  g.computeBoundingBox();g.computeBoundingSphere();
  const volume=meshVolume(g);if(!Number.isFinite(volume)||volume<1e-16)throw Error(m.name+' has no usable solid volume.');
  return g;
 }catch(e){g.dispose();throw e;}
}
async function runBoolean(kind){
 if(booleanBusy||selection.length<2)return;
 if(selection.length>12){setStatus('Choose up to 12 objects per Boolean operation.');return;}
 const operands=[...selection],base=operands[0],before=JSON.stringify(snapshot());
 booleanBusy=true;updateBooleanControls();
 const allocated=new Set(),brushes=[],material=new THREE.MeshStandardMaterial();
 try{
  for(const m of operands)solidDescription(m);
  let total=0;for(const m of operands){const g=m.geometry;total+=(g.index?g.index.count:g.attributes.position.count)/3;}
  if(total>90000)throw Error('This selection is too detailed for a single browser operation. Reduce segment counts or combine in smaller steps.');
  setStatus(kind==='union'?'Preparing solid union…':'Preparing subtraction…');
  try{csgModule ||= import('three-bvh-csg');await csgModule;}catch(e){csgModule=null;throw Error('The optional Boolean engine could not load. Check your connection and try again.');}
  const {Brush,Evaluator,ADDITION,SUBTRACTION}=await csgModule;
  await new Promise(resolve=>requestAnimationFrame(resolve));
  if(before!==JSON.stringify(snapshot())||selection.length!==operands.length||selection.some((m,i)=>m!==operands[i]))throw Error('Selection or scene changed. Select the objects and try again.');
  models.updateMatrixWorld(true);
  const bounds=new THREE.Box3();for(const m of operands)bounds.union(new THREE.Box3().setFromObject(m,true));
  const center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3()),span=Math.max(size.x,size.y,size.z);
  if(!Number.isFinite(span)||span<=1e-9)throw Error('The selected objects are too small or have invalid dimensions.');
  const normalization=new THREE.Matrix4().makeScale(1/span,1/span,1/span).multiply(new THREE.Matrix4().makeTranslation(-center.x,-center.y,-center.z));
  const toBrush=g=>{allocated.add(g);const b=new Brush(g,material);b.updateMatrixWorld(true);brushes.push(b);return b;};
  const prepared=operands.map(m=>toBrush(prepareSolid(m,normalization)));
  const evaluator=new Evaluator();evaluator.attributes=['position','normal'];evaluator.useGroups=false;
  let result=prepared[0];
  for(let i=1;i<prepared.length;i++){
   if(kind==='subtract'&&!result.geometry.boundingBox.intersectsBox(prepared[i].geometry.boundingBox))throw Error(operands[i].name+' does not overlap the base. Move the cutter into the base and try again.');
   const previousVolume=meshVolume(result.geometry);
   const output=evaluator.evaluate(result,prepared[i],kind==='union'?ADDITION:SUBTRACTION);
   brushes.push(output);allocated.add(output.geometry);
   // The evaluator may reserve extra buffer capacity. Compact its draw range
   // before the next cut, so only genuine output triangles are retained.
   const compact=decodeMesh(encodeMesh(output.geometry));allocated.add(compact);
   const nextVolume=meshVolume(compact);
   if(!Number.isFinite(nextVolume)||nextVolume<Math.max(1e-14,previousVolume*1e-9))throw Error('The operation would leave no usable solid. Originals kept.');
   if(kind==='subtract'&&previousVolume-nextVolume<=Math.max(1e-12,previousVolume*1e-7))throw Error(operands[i].name+' did not remove material. Position it through the base before subtracting.');
   result=toBrush(compact);
  }
  // Restore world dimensions, using the shared center as the new object pivot.
  const finalGeometry=result.geometry.clone();allocated.add(finalGeometry);finalGeometry.scale(span,span,span);
  const payload=encodeMesh(finalGeometry),d={type:'mesh',name:(base.name+(kind==='union'?' union':' cut')).slice(0,80),color:'#'+base.material.color.getHexString(),detail:32,options:{},profile:'',mesh:payload,position:vec(center),rotation:[0,0,0],scale:[1,1,1]};
  const mesh=makeMesh(d);
  checkpoint();select(null);for(const m of operands)disposeMesh(m);models.add(mesh);select(mesh);updateStats();fit();
  setStatus(kind==='union'?'Combined '+operands.length+' objects into one mesh. Undo restores the originals.':'Cut '+(operands.length-1)+' cutter'+(operands.length===2?'':'s')+' from '+base.name+'. Undo restores the originals.');
 }catch(e){setStatus('Boolean operation not completed: '+e.message);}
 finally{for(const brush of brushes)brush.disposeCacheData?.();for(const g of allocated)g.dispose();material.dispose();booleanBusy=false;updateBooleanControls();}
}
$('boolean-union')?.addEventListener('click',()=>runBoolean('union'));
$('boolean-subtract')?.addEventListener('click',()=>runBoolean('subtract'));

function setMode(m){transform.setMode(m);for(const [id,mode] of [['move','translate'],['rotate','rotate'],['scale','scale']])$(id).setAttribute('aria-pressed',String(mode===m));}
for(const [id,m] of [['move','translate'],['rotate','rotate'],['scale','scale']])$(id).addEventListener('click',()=>setMode(m));$('snap').addEventListener('change',()=>{const on=$('snap').checked;transform.setTranslationSnap(on?.1:null);transform.setRotationSnap(on?Math.PI/12:null);transform.setScaleSnap(on?.1:null);});
$('show-grid').addEventListener('change',()=>grid.visible=$('show-grid').checked);$('wireframe').addEventListener('change',()=>{for(const m of models.children)m.material.wireframe=$('wireframe').checked;});
let dragStart=null;transform.addEventListener('dragging-changed',e=>{orbit.enabled=!e.value;if(e.value)dragStart=snapshot();else if(dragStart){if(JSON.stringify(dragStart)!==JSON.stringify(snapshot())){undoStack.push(dragStart);if(undoStack.length>40)undoStack.shift();redoStack=[];checkHistory();}dragStart=null;syncInspector();}});transform.addEventListener('objectChange',()=>syncInspector());
const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null;
renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,axis:transform.axis};});renderer.domElement.addEventListener('pointerup',e=>{if(!down)return;const d=down;down=null;if(transform.dragging||d.axis||Math.hypot(e.clientX-d.x,e.clientY-d.y)>5)return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);select(ray.intersectObjects(models.children,false)[0]?.object||null,multiMode||e.shiftKey||e.ctrlKey||e.metaKey);});
function bounds(){models.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(models);if(b.isEmpty())return {center:new THREE.Vector3(0,.5,0),radius:1};const sphere=b.getBoundingSphere(new THREE.Sphere());return {center:sphere.center,radius:Math.max(.03,sphere.radius)};}
const dirs={front:[0,0,1],back:[0,0,-1],left:[-1,0,0],right:[1,0,0],top:[0,1,0],bottom:[0,-1,0],perspective:[1,.72,1.2]};
function fit(dir=null){const {center,radius}=bounds();const direction=dir?new THREE.Vector3(...dir).normalize():camera.position.clone().sub(orbit.target).normalize();if(direction.lengthSq()<.01)direction.set(1,.7,1).normalize();const vfov=THREE.MathUtils.degToRad(camera.fov/2),hfov=Math.atan(Math.tan(vfov)*camera.aspect),dist=radius/Math.sin(Math.min(vfov,hfov))*1.18;orbit.target.copy(center);camera.position.copy(center).addScaledVector(direction,dist);if(Math.abs(direction.y)>.999){camera.position.z+=.00001;}camera.near=Math.max(.0001,dist/1500);camera.far=Math.max(1000,dist*20);camera.updateProjectionMatrix();orbit.update();}
$('fit').addEventListener('click',()=>fit());
function chooseView(name){if(!Object.hasOwn(dirs,name))return;fit(dirs[name]);if($('camera-view'))$('camera-view').value=name;$('view-label').textContent=name==='perspective'?'Perspective':name.charAt(0).toUpperCase()+name.slice(1)+' view';}
$('camera-view')?.addEventListener('change',e=>chooseView(e.target.value));
$('perspective')?.addEventListener('click',()=>chooseView('perspective'));for(const b of document.querySelectorAll('[data-view]'))b.addEventListener('click',()=>chooseView(b.dataset.view));
orbit.addEventListener('start',()=>{if($('camera-view'))$('camera-view').value='perspective';$('view-label').textContent='Perspective';});
function resize(){if(busy)return;const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(host);resize();
/* Workspace display and accessible mobile panel navigation. */
function setupWorkspaceLayout(){
 const workspace=$('builder-workspace'),toggle=$('fullscreen'),label=$('fullscreen-label');
 if(!workspace||!toggle||!label)return;
 const compact=matchMedia('(max-width: 850px)'),project=$('project-actions');
 if(project)project.open=!compact.matches;
 workspace.dataset.enhanced='true';
 for(const button of workspace.querySelectorAll('[data-panel-target]')){
  button.addEventListener('click',()=>{
   workspace.dataset.panel=button.dataset.panelTarget;
   for(const b of workspace.querySelectorAll('[data-panel-target]'))b.setAttribute('aria-pressed',String(b===button));
  });
 }
 let fallback=false,oldOverflow='',oldRootOverflow='',scrollPosition=0,background=[];
 const nativeElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
 function active(){return fallback||nativeElement()===workspace;}
 function refreshFullscreen(){
  const on=active();
  toggle.setAttribute('aria-pressed',String(on));label.textContent=on?'Exit full screen':'Full screen';
  requestAnimationFrame(()=>{resize();renderer.render(scene,camera);});
 }
 function enterFallback(){
  if(fallback)return;
  fallback=true;scrollPosition=window.scrollY;oldOverflow=document.body.style.overflow;oldRootOverflow=document.documentElement.style.overflow;
  document.body.style.overflow='hidden';document.documentElement.style.overflow='hidden';
  // Keep keyboard focus inside the expanded workspace while its background is hidden.
  background=[];
  for(let node=workspace;node&&node!==document.body;node=node.parentElement){
   for(const sibling of node.parentElement?.children||[]){if(sibling===node||!(sibling instanceof HTMLElement))continue;background.push([sibling,sibling.inert]);sibling.inert=true;}
  }
  workspace.classList.add('ut-fullscreen-fallback');workspace.scrollTop=0;refreshFullscreen();toggle.focus({preventScroll:true});
 }
 function exitFallback(){
  fallback=false;for(const [element,wasInert] of background)element.inert=wasInert;background=[];
  workspace.classList.remove('ut-fullscreen-fallback');document.body.style.overflow=oldOverflow;document.documentElement.style.overflow=oldRootOverflow;window.scrollTo(0,scrollPosition);refreshFullscreen();toggle.focus({preventScroll:true});
 }
 async function changeFullscreen(){
  if(fallback){exitFallback();return;}
  if(nativeElement()===workspace){
   try{if(document.exitFullscreen)await document.exitFullscreen();else if(document.webkitExitFullscreen)await document.webkitExitFullscreen();}catch{setStatus('Use Esc or the browser’s full screen control to exit.');}
   refreshFullscreen();return;
  }
  // Legacy WebKit's asynchronous void return can race with CSS fallback.
  // Use the standard Promise API when available; otherwise expand in-page.
  const request=workspace.requestFullscreen;
  if(!request){enterFallback();return;}
  try{await request.call(workspace);if(!nativeElement())enterFallback();else refreshFullscreen();}
  catch{enterFallback();}
 }
 toggle.addEventListener('click',changeFullscreen);
 for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,refreshFullscreen);
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&fallback){event.preventDefault();exitFallback();}});
}
setupWorkspaceLayout();

function animate(){requestAnimationFrame(animate);if(!busy){orbit.update();renderer.render(scene,camera);}}animate();
function download(data,name,type){const blob=data instanceof Blob?data:new Blob([data],{type});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;($('builder-workspace')||document.body).append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
$('save-project').addEventListener('click',()=>{download(JSON.stringify(snapshot(),null,2),basename()+'.zirzow3d.json','application/json');setStatus('Editable project downloaded.');});
$('open-project').addEventListener('click',()=>$('project-file').click());$('project-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>50_000_000)throw Error('Project file is too large.');const d=JSON.parse(await file.text()),before=snapshot();restore(d);undoStack.push(before);if(undoStack.length>40)undoStack.shift();redoStack=[];checkHistory();fit();setStatus('Project opened.');}catch(e){setStatus('Could not open project: '+e.message);}finally{e.target.value='';}});
$('export-model').addEventListener('click',async()=>{if(!models.children.length){setStatus('Add at least one shape first.');return;}const b=$('export-model'),format=$('export-format').value;b.disabled=true;const wire=models.children.map(m=>m.material.wireframe);try{models.updateMatrixWorld(true);models.children.forEach(m=>m.material.wireframe=false);if(format==='glb'){const buf=await new GLTFExporter().parseAsync(models,{binary:true,onlyVisible:true});download(buf,basename()+'.glb','model/gltf-binary');}else if(format==='obj'){download(new OBJExporter().parse(models),basename()+'.obj','text/plain');}else{const stl=new STLExporter().parse(models,{binary:true});download(stl,basename()+'.stl','model/stl');}setStatus(format.toUpperCase()+' model downloaded.');}catch(e){setStatus('Export failed: '+e.message);}finally{models.children.forEach((m,i)=>m.material.wireframe=wire[i]??false);b.disabled=false;}});
function pngBytes(){const encoded=renderer.domElement.toDataURL('image/png').split(',')[1],str=atob(encoded),bytes=new Uint8Array(str.length);for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i);return bytes;}
function captureCurrent(){const was=gizmo.visible,wasOutlines=selectionOutlines.visible;gizmo.visible=false;selectionOutlines.visible=false;try{renderer.render(scene,camera);return pngBytes();}finally{gizmo.visible=was;selectionOutlines.visible=wasOutlines;renderer.render(scene,camera);}}
$('screenshot').addEventListener('click',()=>{try{download(captureCurrent(),basename()+'-current-view.png','image/png');setStatus('Current view downloaded.');}catch(e){setStatus('Screenshot failed: '+e.message);}});
/* A standards-compliant uncompressed ZIP containing six independent PNG files. */
function zipFiles(files){const enc=new TextEncoder(),parts=[],central=[];let offset=0,centralSize=0;const table=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;table[i]=c>>>0;}const crc=data=>{let c=0xffffffff;for(const b of data)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;};const packet=n=>{const b=new Uint8Array(n);return [b,new DataView(b.buffer)];};for(const f of files){const name=enc.encode(f.name),sum=crc(f.data),size=f.data.length,[h,v]=packet(30);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,sum,true);v.setUint32(18,size,true);v.setUint32(22,size,true);v.setUint16(26,name.length,true);parts.push(h,name,f.data);const [c,d]=packet(46);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint32(16,sum,true);d.setUint32(20,size,true);d.setUint32(24,size,true);d.setUint16(28,name.length,true);d.setUint32(42,offset,true);central.push(c,name);centralSize+=46+name.length;offset+=30+name.length+size;}const [end,e]=packet(22);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);return new Blob([...parts,...central,end],{type:'application/zip'});}
$('six-views').addEventListener('click',async()=>{if(!models.children.length){setStatus('Add at least one shape before exporting views.');return;}if(busy)return;busy=true;const button=$('six-views'),wasGrid=grid.visible,wasGizmo=gizmo.visible,wasOutlines=selectionOutlines.visible,wasRatio=renderer.getPixelRatio(),savedSize=renderer.getSize(new THREE.Vector2());button.disabled=true;setStatus('Rendering six orthographic views…');try{await new Promise(r=>requestAnimationFrame(r));grid.visible=false;gizmo.visible=false;selectionOutlines.visible=false;renderer.setPixelRatio(1);renderer.setSize(1024,1024,false);const {center,radius}=bounds(),half=radius*1.18,distance=radius*4+1,cam=new THREE.OrthographicCamera(-half,half,half,-half,.001,distance+radius*3+10),files=[];for(const direction of ['front','back','left','right','top','bottom']){cam.position.copy(center).addScaledVector(new THREE.Vector3(...dirs[direction]),distance);cam.up.set(0,1,0);if(direction==='top')cam.up.set(0,0,-1);if(direction==='bottom')cam.up.set(0,0,1);cam.lookAt(center);cam.updateMatrixWorld(true);renderer.render(scene,cam);files.push({name:direction+'.png',data:pngBytes()});}download(zipFiles(files),basename()+'-six-views.zip','application/zip');setStatus('Six 1024 × 1024 PNG views downloaded in one ZIP.');}catch(e){setStatus('Snapshot export failed: '+e.message);}finally{grid.visible=wasGrid;gizmo.visible=wasGizmo;selectionOutlines.visible=wasOutlines;renderer.setPixelRatio(wasRatio);renderer.setSize(savedSize.x,savedSize.y,false);busy=false;button.disabled=false;resize();renderer.render(scene,camera);}});
document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select,button,[contenteditable]'))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();}else if(e.key==='Delete')$('delete').click();else if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target===renderer.domElement){const key=e.key.toLowerCase();if(key==='m'||key==='r'||key==='s'){e.preventDefault();setMode({m:'translate',r:'rotate',s:'scale'}[key]);}else if(key==='f'){e.preventDefault();fit();}else if(key==='g'){e.preventDefault();settleOnPlatform();}}});
select(null);checkHistory();updateStats();add('sphere',[0,.5,0]);undoStack=[];checkHistory();fit(dirs.perspective);setStatus('Select the starter sphere or add a new shape. Drag to orbit, scroll or pinch to zoom.');
