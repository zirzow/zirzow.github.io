import {axisMask,scaledByFactor,scaleFromHandle,scaleFromValue} from './builder-scale.js?v=1';

import * as THREE from 'three';
import {mergeAtlases,remapUV,paintTriangle,projectTextureTriangle,transformTextureUV} from './mesh-texture.js?v=2';
import {physicalUnits,physicalScale,exportScale,validTextureData,makeColorAtlas,atlasUV} from './mesh-appearance.js?v=3';
import {distance3,angle3,validCalibration,createCalibration,calibrated,snapCoordinate,alignmentOffsets,alignmentTarget,distributionOffsets,meshMetrics} from './mesh-measure.js?v=2';
import {buildEditTopology,groupPoint,moveGroups,brushEdit,symmetricBrushEdit} from './mesh-edit.js?v=2';
import {mirrorPoint,reflectedMesh,reflectedRotation,arrayPlacements,placeObject,reflectedBrushTargets} from './mesh-patterns.js?v=1';
import {extrudeMeshFaces,subdivideMeshFaces,splitMeshEdges,insertMeshVertices,connectMeshVertices} from './mesh-topology.js?v=2';
import {bevelMeshEdges,roundMeshCorners,insetMeshFaces,bridgeMeshEdges,bridgeMeshFaces} from './mesh-finish.js?v=2';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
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
renderer.setPixelRatio(Math.min(devicePixelRatio||1,matchMedia('(any-pointer: coarse)').matches?1.5:2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setSize(640,480,false);host.prepend(renderer.domElement);renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','3D viewport. Use the toolbar or keyboard shortcuts to manipulate the selected object.');
try{const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.04).texture;room.dispose();pmrem.dispose();scene.environmentIntensity=.65;}catch{}
const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.target.set(0,0,0);orbit.update();
const transform=new TransformControls(camera,renderer.domElement);if(matchMedia('(any-pointer: coarse)').matches)transform.setSize(1.3);
let scaleConstraintMode='free',scaleConstraintAxes=[true,true,false],activeTransformMode='translate',scaleDrag=null;
const gizmo=transform.getHelper();scene.add(gizmo);
const selectionOutlines=new THREE.Group();scene.add(selectionOutlines);
const repairGuide=new THREE.Group();repairGuide.matrixAutoUpdate=false;scene.add(repairGuide);
const measureGuide=new THREE.Group(),alignmentGuide=new THREE.Group();scene.add(measureGuide,alignmentGuide);
const editGuide=new THREE.Group(),brushGuide=new THREE.Group();editGuide.matrixAutoUpdate=false;brushGuide.matrixAutoUpdate=false;scene.add(editGuide,brushGuide);
const brushRing=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({length:64},(_,i)=>new THREE.Vector3(Math.cos(i*Math.PI/32),Math.sin(i*Math.PI/32),0))),new THREE.LineBasicMaterial({color:0xffce62,depthTest:false,depthWrite:false}));brushRing.renderOrder=25;brushRing.visible=false;brushGuide.add(brushRing);
const symmetryRings=Array.from({length:7},()=>{const r=new THREE.LineLoop(brushRing.geometry,new THREE.LineBasicMaterial({color:0x67d8ef,depthTest:false,depthWrite:false}));r.renderOrder=25;r.visible=false;brushGuide.add(r);return r;});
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

/* Reusable, closed mesh templates. Profiles are expressed in model units.
   Open containers have interior walls and a solid bottom; holes are real mesh holes. */
const shapeLibrary = (() => {
 const items={};
 const point=(x,y)=>new THREE.Vector2(x,y);
 const polygon=(points,Path=THREE.Shape)=>{const p=new Path();p.moveTo(...points[0]);for(const v of points.slice(1))p.lineTo(...v);p.closePath();return p;};
 const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
 const hole=(s,pts)=>s.holes.push(polygon(pts,THREE.Path));
 const circle=(r,x=0,y=0,n=48)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+r*Math.sin(i*2*Math.PI/n)]);
 const round=(w,h,r)=>{const x=-w/2,y=-h/2,s=new THREE.Shape();s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);s.closePath();return s;};
 const arch=(w,h)=>{const r=w/2,s=new THREE.Shape();s.moveTo(-r,-h/2);s.lineTo(r,-h/2);s.lineTo(r,h/2-r);s.absarc(0,h/2-r,r,0,Math.PI,false);s.lineTo(-r,-h/2);s.closePath();return s;};
 const extr=(s,d=.16,bevel=0)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d,steps:1,curveSegments:24,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});g.center();return g;};
 const lathe=(p,n=48)=>{const g=new THREE.LatheGeometry(p.map(v=>point(...v)),n);g.center();return g;};
 const rings=(outer,inner,h)=>lathe([[inner,-h/2],[outer,-h/2],[outer,h/2],[inner,h/2],[inner,-h/2]]);
 const star=(n,r,r2)=>Array.from({length:n*2},(_,i)=>{const a=Math.PI/2+i*Math.PI/n,rr=i%2?r2:r;return [rr*Math.cos(a),rr*Math.sin(a)];});
 const flat=(g)=>{g.rotateX(-Math.PI/2);return g;};
 const add=(id,name,fn)=>items[id]={name,fn};
 add('hemisphere','Hemisphere',()=>lathe([[0,-.25],[.5,-.25],...Array.from({length:17},(_,i)=>[.5*Math.cos(i*Math.PI/32),-.25+.5*Math.sin(i*Math.PI/32)]).slice(1,-1),[0,.25]]));
 add('capsule','Capsule',()=>new THREE.CapsuleGeometry(.35,.65,12,32));
 add('wedge','Wedge',()=>extr(polygon([[-.6,-.35],[.6,-.35],[-.6,.35]]),.85));
 add('pyramid','Pyramid',()=>new THREE.ConeGeometry(.72,1,4));
 add('hex-prism','Hexagonal prism',()=>new THREE.CylinderGeometry(.58,.58,.65,6));
 add('rounded-box','Rounded block',()=>extr(round(1.05,.8,.16),.56,.035));
 add('door','Door',()=>{const s=round(.82,1.75,.025);hole(s,circle(.045,.29,-.05,24));return extr(s,.12,.009);});
 add('door-frame','Door frame',()=>extr(polygon([[-.56,-.96],[-.40,-.96],[-.40,.78],[.40,.78],[.40,-.96],[.56,-.96],[.56,.96],[-.56,.96]]),.22));
 add('glass-door','Glazed door',()=>{const s=round(.88,1.78,.025);for(const x of [-.30,.035])for(const y of [.10,.48])hole(s,rect(x+(y>.2?.002:0),y+(x>0?.002:0),.265,.32));hole(s,circle(.035,.33,-.18,24));return extr(s,.13,.007);});
 add('window','Four-pane window',()=>{const s=round(1.2,1.17,.035);for(const x of [-.48,.045])for(const y of [-.46,.045])hole(s,rect(x+(y>0?.002:0),y+(x>0?.002:0),.435,.415));return extr(s,.18,.006);});
 add('arch-window','Arched window',()=>{const s=arch(1.1,1.5),h=arch(.83,1.23);s.holes.push(new THREE.Path(h.getPoints(30)));return extr(s,.20);});
 add('archway','Archway',()=>{const s=new THREE.Shape();s.moveTo(-.75,-.85);s.lineTo(.75*-1+.19,-.85);s.lineTo(-.56,.35);s.absarc(0,.35,.56,Math.PI,0,true);s.lineTo(.56,-.85);s.lineTo(.75,-.85);s.lineTo(.75,.35);s.absarc(0,.35,.75,0,Math.PI,false);s.closePath();return extr(s,.4);});
 add('column','Column',()=>lathe([[0,-.9],[.42,-.9],[.42,-.77],[.32,-.77],[.32,-.67],[.24,-.62],[.24,.62],[.32,.67],[.32,.77],[.42,.77],[.42,.9],[0,.9]]));
 add('roof','Gable roof',()=>extr(polygon([[-.72,-.35],[0,.42],[.72,-.35]]),1.2));
 add('stairs','Stairs',()=>extr(polygon([[-.65,-.55],[.65,-.55],[.65,.55],[.325,.55],[.325,.275],[0,.275],[0,0],[-.325,0],[-.325,-.275],[-.65,-.275]]),.85));
 add('brick','Brick',()=>extr(round(1.25,.48,.025),.55,.02));
 add('washer','Washer',()=>rings(.62,.28,.10));
 add('hex-nut','Hex nut',()=>{const s=polygon(circle(.61,0,0,6));hole(s,circle(.29));return flat(extr(s,.29,.01));});
 add('bolt','Bolt blank',()=>lathe([[0,-.8],[.22,-.8],[.22,.40],[.42,.40],[.42,.70],[0,.70]]));
 add('spacer','Spacer',()=>rings(.40,.21,.82));
 add('pipe','Pipe',()=>rings(.46,.36,1.30));
 add('flange','Pipe flange',()=>{const s=polygon(circle(.7));hole(s,circle(.30));for(let i=0;i<6;i++){const a=i*Math.PI/3;hole(s,circle(.06,.52*Math.cos(a),.52*Math.sin(a),20));}return flat(extr(s,.18));});
 add('gear','Gear blank',()=>{const pts=[];for(let i=0;i<14;i++)for(const [f,r] of [[0,.49],[.18,.63],[.58,.63],[.76,.49]]){const a=(i+f)*Math.PI*2/14;pts.push([r*Math.cos(a),r*Math.sin(a)]);}const s=polygon(pts);hole(s,circle(.17));return flat(extr(s,.20));});
 add('bracket','L bracket',()=>extr(polygon([[-.55,-.5],[.55,-.5],[.55,-.32],[-.35,-.32],[-.35,.5],[-.55,.5]]),.55));
 add('hinge','Hinge plate',()=>{const s=round(1.0,.77,.07);for(const x of [-.32,.32])for(const y of [-.22,.22])hole(s,circle(.07,x,y,24));return extr(s,.12);});
 add('knob','Knob',()=>lathe([[0,-.35],[.29,-.35],[.29,-.22],[.18,-.22],[.18,-.12],[.50,.02],[.52,.19],[.40,.34],[0,.38]]));
 add('ornament-topper','Ornament topper',()=>lathe([[.29,-.25],[.39,-.25],[.39,-.17],[.34,-.13],[.34,.14],[.29,.22],[.085,.22],[.085,.13],[.245,.13],[.26,.09],[.26,-.17],[.29,-.17],[.29,-.25]]));
 add('ornament','Ball ornament',()=>{const p=[[0,-.6]];for(let i=1;i<=27;i++){const a=-Math.PI/2+i*Math.PI/32;p.push([.6*Math.cos(a),.6*Math.sin(a)]);}p.push([.20,.60],[.20,.72],[.25,.72],[.25,.80],[.08,.80],[.08,.65],[0,.65]);return lathe(p);});
 add('star','Star',()=>extr(polygon(star(5,.68,.30)),.19,.014));
 add('heart','Heart',()=>{const s=new THREE.Shape();s.moveTo(0,-.65);s.bezierCurveTo(-.20,-.35,-.70,-.15,-.70,.28);s.bezierCurveTo(-.70,.70,-.22,.77,0,.41);s.bezierCurveTo(.22,.77,.70,.70,.70,.28);s.bezierCurveTo(.70,-.15,.20,-.35,0,-.65);s.closePath();return extr(s,.2,.015);});
 add('teardrop','Teardrop',()=>{const s=new THREE.Shape();s.moveTo(0,.73);s.bezierCurveTo(.15,.43,.53,.06,.53,-.25);s.bezierCurveTo(.53,-.95,-.53,-.95,-.53,-.25);s.bezierCurveTo(-.53,.06,-.15,.43,0,.73);s.closePath();return extr(s,.19,.02);});
 add('tag','Gift tag',()=>{const s=polygon([[-.44,-.69],[.44,-.69],[.44,.34],[.20,.69],[-.20,.69],[-.44,.34]]);hole(s,circle(.085,0,.43));return extr(s,.13,.012);});
 add('pendant','Ring pendant',()=>{const s=polygon(circle(.58));hole(s,circle(.32));return extr(s,.15,.012);});
 add('vase','Vase',()=>lathe([[0,-.8],[.30,-.8],[.44,-.68],[.53,-.39],[.48,-.08],[.27,.28],[.26,.61],[.36,.75],[.30,.75],[.20,.63],[.20,.28],[.42,-.08],[.46,-.39],[.38,-.61],[.26,-.72],[0,-.72]]));
 add('planter','Planter',()=>lathe([[0,-.55],[.38,-.55],[.62,.42],[.65,.42],[.65,.55],[.54,.55],[.54,.44],[.32,-.45],[0,-.45]]));
 add('bowl','Bowl',()=>lathe([[0,-.38],[.32,-.38],[.43,-.30],[.57,-.13],[.68,.14],[.72,.29],[.65,.29],[.61,.13],[.50,-.08],[.37,-.24],[.29,-.29],[0,-.29]]));
 add('tray','Tray',()=>lathe([[0,-.09],[.72,-.09],[.72,.09],[.65,.09],[.63,-.02],[0,-.02]]));
 add('test-tube','Test tube',()=>{const p=[[0,-.80],...Array.from({length:12},(_,i)=>[.26*Math.cos(-Math.PI/2+(i+1)*Math.PI/24),-.54+.26*Math.sin(-Math.PI/2+(i+1)*Math.PI/24)]),[.26,.70],[.30,.70],[.30,.78],[.20,.78],[.20,-.54],...Array.from({length:11},(_,i)=>[.20*Math.cos(-(i+1)*Math.PI/24),-.54+.20*Math.sin(-(i+1)*Math.PI/24)]),[0,-.74]];return lathe(p);});
 add('beaker','Beaker',()=>{const p=[[0,-.65],[.47,-.65],[.49,.53],[.53,.53],[.53,.63],[.42,.63],[.42,.52],[.40,-.55],[0,-.55]];return lathe(p);});
 add('funnel','Funnel',()=>lathe([[.12,-.7],[.19,-.7],[.19,-.15],[.65,.66],[.58,.66],[.12,-.13],[.12,-.7]]));
 add('bottle','Bottle',()=>lathe([[0,-.75],[.40,-.75],[.44,-.65],[.44,.28],[.20,.53],[.20,.76],[.16,.76],[.16,.53],[.39,.25],[.39,-.64],[.34,-.69],[0,-.69]]));
 add('dish','Petri dish',()=>lathe([[0,-.10],[.65,-.10],[.65,.12],[.59,.12],[.59,-.04],[0,-.04]]));
 add('spool','Spool',()=>lathe([[.14,-.55],[.59,-.55],[.59,-.41],[.28,-.41],[.28,.41],[.59,.41],[.59,.55],[.14,.55],[.14,-.55]]));
 add('stand','Display stand',()=>lathe([[0,-.35],[.63,-.35],[.63,-.20],[.24,-.20],[.18,.16],[.43,.16],[.43,.30],[0,.30]]));
 add('tile','Tile',()=>flat(extr(round(1.15,1.15,.055),.12,.012)));
 return items;
})();
function libraryGeometry(type){const g=shapeLibrary[type].fn();g.computeBoundingBox();g.computeBoundingSphere();return g;}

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
const MESH_MAX_VERTICES=540000,MESH_MAX_TRIANGLES=180000;
function packArray(array){const bytes=new Uint8Array(array.buffer,array.byteOffset,array.byteLength);let s='';for(let i=0;i<bytes.length;i+=24576)s+=String.fromCharCode(...bytes.subarray(i,i+24576));return btoa(s);}
function unpackArray(value,Type,max){
 if(typeof value!=='string'||value.length>Math.ceil(max*Type.BYTES_PER_ELEMENT/3)*4+4||!value.length)throw Error('Invalid or oversized mesh.');
 let raw;try{raw=atob(value);}catch{throw Error('Invalid mesh encoding.');}
 if(raw.length%Type.BYTES_PER_ELEMENT||raw.length/Type.BYTES_PER_ELEMENT>max)throw Error('Invalid mesh length.');
 const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return new Type(bytes.buffer);
}
function decodeMesh(payload){
 if(!payload||payload.version!==1)throw Error('Invalid mesh data.');
 const p=unpackArray(payload.positions,Float32Array,MESH_MAX_VERTICES*3),n=unpackArray(payload.normals,Float32Array,MESH_MAX_VERTICES*3),i=unpackArray(payload.indices,Uint32Array,MESH_MAX_TRIANGLES*3);
 if(p.length<9||p.length%3||n.length!==p.length||i.length<3||i.length%3||p.some(v=>!Number.isFinite(v)||Math.abs(v)>1e8)||n.some(v=>!Number.isFinite(v))||i.some(v=>v>=p.length/3))throw Error('Invalid mesh attributes.');
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setIndex(new THREE.BufferAttribute(i,1));
 if(payload.uvs){const uv=unpackArray(payload.uvs,Float32Array,MESH_MAX_VERTICES*2);if(uv.length!==p.length/3*2||uv.some(v=>!Number.isFinite(v))){g.dispose();throw Error('Invalid mesh UVs.');}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));}
 if(payload.colors){const c=unpackArray(payload.colors,Float32Array,MESH_MAX_VERTICES*3);if(c.length!==p.length||c.some(v=>!Number.isFinite(v)||v<0||v>1)){g.dispose();throw Error('Invalid mesh colors.');}g.setAttribute('color',new THREE.BufferAttribute(c,3));}
 g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function encodeMesh(geometry){
 const p=geometry.getAttribute('position'),n=geometry.getAttribute('normal'),color=geometry.getAttribute('color'),uv=geometry.getAttribute('uv'),index=geometry.index,available=index?index.count:p.count;
 const start=geometry.drawRange.start||0,end=Math.min(available,Number.isFinite(geometry.drawRange.count)?start+geometry.drawRange.count:available);
 if(end-start<3)throw Error('The operation would remove the entire base object.');
 if((end-start)/3>MESH_MAX_TRIANGLES)throw Error('Result is too detailed; reduce segment counts before combining.');
 const positions=[],normals=[],colors=[],uvs=[],indices=[],map=new Map();
 for(let offset=start;offset+2<end;offset+=3){
  const tri=[0,1,2].map(k=>index?index.getX(offset+k):offset+k);
  for(const old of tri){if(!map.has(old)){map.set(old,positions.length/3);positions.push(p.getX(old),p.getY(old),p.getZ(old));normals.push(n.getX(old),n.getY(old),n.getZ(old));if(color)colors.push(THREE.MathUtils.clamp(color.getX(old),0,1),THREE.MathUtils.clamp(color.getY(old),0,1),THREE.MathUtils.clamp(color.getZ(old),0,1));if(uv)uvs.push(uv.getX(old),uv.getY(old));}indices.push(map.get(old));}
 }
 if(positions.length/3>MESH_MAX_VERTICES)throw Error('Result has too many vertices; reduce segment counts.');
 if(positions.some(v=>!Number.isFinite(v))||normals.some(v=>!Number.isFinite(v)))throw Error('Boolean operation returned invalid coordinates.');
 return {version:1,positions:packArray(new Float32Array(positions)),normals:packArray(new Float32Array(normals)),indices:packArray(new Uint32Array(indices)),...(color?{colors:packArray(new Float32Array(colors))}:{}),...(uv?{uvs:packArray(new Float32Array(uvs))}:{})};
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
let meshEdit=null;
let modelUnit=null;
let calibration=validCalibration(null),measureMode=null,measureType=null,measurePoints=[],measurePress=null,meshMeasurement=null;
let selected=null,selection=[],multiMode=false,booleanBusy=false,repairBusy=false,repairAnalysis=null,undoStack=[],redoStack=[],busy=false,serial=0;
const axes=['x','y','z'];
const setStatus=(s)=>{status.textContent=s;};
const vec=(v)=>[v.x,v.y,v.z];
const projectName=()=>$('project-name').value.trim()||'Untitled model';
const basename=()=>projectName().replace(/[^\p{L}\p{N}_-]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,60)||'zirzow-model';
function dataOf(m){return {type:m.userData.type,name:m.name,color:'#'+baseMat(m).color.getHexString(),detail:m.userData.detail,options:clone(m.userData.options),profile:m.userData.profile||'',position:vec(m.position),rotation:[m.rotation.x,m.rotation.y,m.rotation.z],scale:vec(m.scale),...(m.userData.mesh?{mesh:m.userData.mesh}:{}) ,...(m.userData.importSource?{importSource:m.userData.importSource}:{}) ,...(m.userData.repaired?{repaired:true}:{}) ,...(m.userData.appearance?{appearance:m.userData.appearance}:{}) ,...(m.userData.materialStyle?{materialStyle:m.userData.materialStyle}:{})};}
function snapshot(){const textures={},lookup=new Map(),objects=models.children.map(m=>{const d=dataOf(m),atlas=d.appearance?.atlas;if(atlas){let id=lookup.get(atlas);if(!id){id='texture'+(lookup.size+1);lookup.set(atlas,id);textures[id]=atlas;}d.appearance={texture:id,...(d.appearance.layout?{layout:d.appearance.layout}:{})};}if(d.materialStyle)d.materialStyle=packMaterialState(d.materialStyle,lookup,textures);return d;});return {format:'zirzow-3d-project',version:2,name:projectName(),calibration:{...calibration},modelUnit,textures,objects};}
function validate(data){
 if(!data||data.format!=='zirzow-3d-project'||![1,2].includes(data.version)||!Array.isArray(data.objects)||data.objects.length>150)throw Error('Not a valid Zirzow Lab project (maximum 150 objects).');
 return {format:data.format,version:2,name:String(data.name||'Untitled model').slice(0,80),calibration:validCalibration(data.calibration),modelUnit:physicalUnits[data.modelUnit]?data.modelUnit:null,objects:data.objects.map(d=>{
 if(!d||!Object.hasOwn(defaults,d.type))throw Error('Unsupported shape in project.');
 const def=defaults[d.type],option={};for(const k of Object.keys(def.options))option[k]=number(d.options?.[k],k==='top'||k==='bottom'||k==='bevel'||k==='subdivision'?0:.001,k==='turns'?20:k==='subdivision'?4:100,def.options[k]);
 const v=(arr,def,lo,hi)=>Array.isArray(arr)&&arr.length===3?arr.map((x,i)=>number(x,lo,hi,def[i])):def;
 return {...(d.materialStyle?{materialStyle:unpackMaterialState(d.materialStyle,data.textures)}:{}),type:d.type,name:String(d.name||def.name).slice(0,80),color:/^#[0-9a-f]{6}$/i.test(d.color)?d.color:'#2f9eb3',detail:segments(d.detail),options:option,profile:String(d.profile??def.profile??'').slice(0,10000),position:v(d.position,[0,0,0],-10000,10000),rotation:v(d.rotation,[0,0,0],-1000,1000),scale:v(d.scale,[1,1,1],.001,10000),...(d.type==='mesh'?{mesh:d.mesh,...(d.importSource?{importSource:cleanImportSource(d.importSource)}:{}) ,...(d.repaired?{repaired:true}:{}),...(validTextureData(d.appearance?.atlas||data.textures?.[d.appearance?.texture])?{appearance:{atlas:d.appearance?.atlas||data.textures[d.appearance.texture],layout:d.appearance.layout}}:{})}:{})};
 })};
}
function makeMesh(d){const g=geometry(d),m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:d.color,roughness:.57,metalness:.07,side:THREE.DoubleSide,wireframe:$('wireframe').checked,vertexColors:!!g.getAttribute('color')}));m.name=d.name;m.userData={type:d.type,detail:d.detail,options:clone(d.options),profile:d.profile,...(d.mesh?{mesh:d.mesh}:{}) ,...(d.importSource?{importSource:d.importSource}:{}) ,...(d.repaired?{repaired:true}:{})};m.position.fromArray(d.position);m.rotation.set(...d.rotation);m.scale.fromArray(d.scale);if(d.appearance&&g.attributes.uv)assignAppearance(m,d.appearance);if(d.materialStyle){m.userData.materialStyle=cleanMaterialState(d.materialStyle,g);rebuildMaterialStyle(m);}return m;}
function disposeMesh(m){m.geometry.dispose();disposeModelMaterials(m);models.remove(m);}
function clearMeshes(){select(null);for(const m of [...models.children])disposeMesh(m);}
function restore(raw){const data=validate(raw),fresh=[];try{for(const d of data.objects)fresh.push(makeMesh(d));}catch(e){for(const m of fresh){m.geometry.dispose();disposeModelMaterials(m);}throw e;}stopMeasure(false);clearMeasurement();calibration=data.calibration;modelUnit=data.modelUnit;refreshCalibrationUI();clearMeshes();$('project-name').value=data.name;for(const m of fresh)models.add(m);serial=models.children.length;refreshList();updateStats();select(models.children.at(-1)||null);}
function checkHistory(){ $('undo').disabled=!undoStack.length;$('redo').disabled=!redoStack.length;}
function checkpoint(){undoStack.push(snapshot());if(undoStack.length>40)undoStack.shift();redoStack=[];checkHistory();}
function undo(){if(!undoStack.length)return;redoStack.push(snapshot());restore(undoStack.pop());checkHistory();setStatus('Undid last edit.');}
function redo(){if(!redoStack.length)return;undoStack.push(snapshot());restore(redoStack.pop());checkHistory();setStatus('Redid edit.');}
function refreshSelection(){
 if(measureMode)stopMeasure(false);
 if(meshEdit)leaveMeshEdit(false);
 selected=selection.length===1?selection[0]:null;
 transform.detach();if(selected)transform.attach(selected);
 for(const h of [...selectionOutlines.children]){selectionOutlines.remove(h);h.geometry.dispose();h.material.dispose();}
 if(selection.length>1)selection.forEach((m,i)=>{m.updateWorldMatrix(true,false);selectionOutlines.add(new THREE.BoxHelper(m,i===0?0xffcf59:0x5cd9ff));});
 if($('selected-label'))$('selected-label').textContent=selection.length>1?selection.length+' selected · Base: '+selection[0].name:selected?'Selected: '+selected.name:'No object selected';
 $('no-selection').hidden=!!selected;if(!selected)$('no-selection').textContent=selection.length>1?'Multiple objects selected. Select a single object to edit its properties, or use Combine & cut.':'Select or add a shape to edit it.';
 $('object-fields').disabled=!selected;$('duplicate').disabled=!selected;$('delete').disabled=!selected;if($('settle-platform'))$('settle-platform').disabled=!selected;
 updateBooleanControls();resetRepairInspector();refreshList();syncInspector(true);refreshPrecisionSelection();refreshTouchUI();refreshScaleControls();
}
function select(m,additive=false){
 if(additive){if(!m)return;const i=selection.indexOf(m);if(i>=0)selection.splice(i,1);else selection.push(m);}
 else selection=m?[m]:[];
 refreshSelection();
}
function updateBooleanControls(){
 refreshEditButton();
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
  button.type='button';button.dataset.objectIndex=String(i);button.textContent=m.name;button.title=m.name;button.setAttribute('aria-pressed',String(isSelected));button.style.borderInlineStart='4px solid #'+baseMat(m).color.getHexString();
  if(selection.length>1&&selection[0]===m){const tag=document.createElement('span');tag.className='ut-target-label';tag.textContent='Base';button.append(tag);}
  button.addEventListener('click',e=>select(m,multiMode||e.shiftKey||e.ctrlKey||e.metaKey));row.append(check,button);list.append(row);
 }
 if(!models.children.length){const p=document.createElement('p');p.className='ut-note';p.textContent='No objects. Add a shape.';list.append(p);}
 if(hadFocus){const controls=[...list.querySelectorAll(kind==='INPUT'?'input':'button')];(controls.find(el=>el.dataset.objectIndex===previous)||controls.at(-1)||$('shape-menu').querySelector('summary'))?.focus({preventScroll:true});}
}
$('multi-select')?.addEventListener('click',()=>{multiMode=!multiMode;$('multi-select').setAttribute('aria-pressed',String(multiMode));setStatus(multiMode?'Multi-select on. Click objects to add or remove them.':'Multi-select off. Click an object to select it alone.');});
$('clear-selection')?.addEventListener('click',()=>select(null));
$('boolean-target')?.addEventListener('change',e=>{const i=Number(e.target.value);if(i>0&&i<selection.length){const [m]=selection.splice(i,1);selection.unshift(m);refreshSelection();$('boolean-target')?.focus({preventScroll:true});}});
function updateStats(){refreshPrecisionSelection();let triangles=0,verts=0;for(const m of models.children){const g=m.geometry;verts+=g.attributes.position.count;triangles+=(g.index?g.index.count:g.attributes.position.count)/3;}$('scene-stats').textContent=models.children.length+' objects · '+Math.round(triangles).toLocaleString()+' triangles · '+verts.toLocaleString()+' vertices';}
function syncInspector(full=false){if(!selected)return;refreshPrecisionSelection();const m=selected;if(meshEdit&&meshEdit.geometry!==m.geometry&&!meshEdit.stroke)leaveMeshEdit();syncEditGuide();if(repairAnalysis&&(repairAnalysis.object!==m||repairAnalysis.geometry!==m.geometry))resetRepairInspector();syncRepairGuide();$('object-name').value=m.name;$('object-color').value='#'+baseMat(m).color.getHexString();for(const [key,v] of [['position',m.position],['rotation',m.rotation],['scale',m.scale]])for(const a of axes){const el=$(key+'-'+a);if(document.activeElement!==el)el.value=Number((key==='rotation'?THREE.MathUtils.radToDeg(v[a]):v[a]).toFixed(4));}if(!full)return;$('detail').value=m.userData.detail;const t=m.userData.type,profile=$('profile-control');$('detail').disabled=t==='box'||t==='icosahedron'||t==='mesh';if($('boolean-mesh-info'))$('boolean-mesh-info').hidden=t!=='mesh';
 if($('object-color-label'))$('object-color-label').textContent=m.geometry.getAttribute('color')||m.userData.appearance?'Tint':'Color';refreshAppearanceControls();
 if($('import-mesh-info')){const info=$('import-mesh-info'),source=m.userData.importSource;info.hidden=!source;if(source)info.textContent=source.format.toUpperCase()+' import · '+source.file+' · '+(source.topology==='closed'?'Closed mesh: Boolean operations available.':'Mesh may be open or non-manifold: repair before solid Boolean operations.');}
 profile.hidden=!['lathe','extrude','tube'].includes(t);$('profile').value=m.userData.profile||'';$('profile-label').textContent=t==='lathe'?'Radius, height':t==='tube'?'X, Y, Z curve points':'X, Y polygon points';$('profile-hint').textContent=t==='lathe'?'One radius and height per line; radius cannot be negative.':t==='tube'?'One X, Y, Z point per line.':'At least three X, Y points in boundary order.';const options=$('shape-options');options.replaceChildren();for(const [k,v] of Object.entries(m.userData.options)){const label=document.createElement('label'),input=document.createElement('input');label.textContent=optionLabels[k]||k;input.type='number';input.step=k==='subdivision'?'1':'0.01';input.min=['top','bottom','bevel','subdivision'].includes(k)?'0':'0.001';input.max=k==='turns'?'20':k==='subdivision'?'4':'100';input.value=v;input.addEventListener('change',()=>{if(!selected)return;const d=dataOf(selected);d.options[k]=number(input.value,Number(input.min),Number(input.max),v);if(k==='subdivision')d.options[k]=Math.round(d.options[k]);replaceGeometry(d);});label.append(input);options.append(label);}}
function replaceGeometry(d){try{const g=geometry(d);checkpoint();selected.geometry.dispose();selected.geometry=g;resetMaterialRegions(selected);selected.userData.detail=d.detail;selected.userData.options=clone(d.options);selected.userData.profile=d.profile;syncInspector(true);updateStats();setStatus('Geometry updated.');}catch(e){setStatus(e.message);}}
function add(t,offset=[0,.5,0]){if(models.children.length>=150){setStatus('Maximum 150 objects.');return;}const template=shapeLibrary[t],def=template||defaults[t],i=serial++;const d={type:template?'mesh':t,name:def.name+' '+(i+1),color:colors[i%colors.length],detail:32,options:clone(def.options||{}),profile:def.profile||'',position:[...offset],rotation:[0,0,0],scale:[1,1,1]};try{if(template){const g=libraryGeometry(t);try{d.mesh=encodeMesh(g);d.position[1]=-g.boundingBox.min.y;}finally{g.dispose();}}const mesh=makeMesh(d);checkpoint();models.add(mesh);select(mesh);updateStats();setStatus('Added '+mesh.name+'.');}catch(e){setStatus(e.message);}}
for(const b of document.querySelectorAll('[data-shape]'))b.addEventListener('click',()=>{const off=models.children.length?[(models.children.length%5)*.3,.5,0]:[0,.5,0];add(b.dataset.shape,off);$('shape-menu').open=false;$('shape-menu').querySelector('summary')?.focus({preventScroll:true});if(models.children.length===1)fit();});
for(const [key,step] of [['position','.05'],['rotation','1'],['scale','.05']])for(const a of axes){const label=document.createElement('label'),input=document.createElement('input');label.textContent=a.toUpperCase();input.type='number';input.id=key+'-'+a;input.step=step;input.min=key==='scale'?'0.001':'-10000';input.max='10000';label.append(input);$(key+'-fields').append(label);input.addEventListener('change',()=>{if(!selected)return;const v=Number(input.value);if(key==='scale'){if(input.value.trim()!=='')setAbsoluteScale(selected,a,v);input.value=Number(selected.scale[a].toFixed(6));return;}if(!Number.isFinite(v)||input.value.trim()===''){syncInspector(true);return;}checkpoint();selected[key][a]=key==='rotation'?THREE.MathUtils.degToRad(number(v,-36000,36000,0)):number(v,key==='scale'?.001:-10000,10000,1);syncInspector();});}
$('object-name').addEventListener('change',()=>{if(!selected)return;checkpoint();selected.name=$('object-name').value.trim()||'Object';if($('selected-label'))$('selected-label').textContent='Selected: '+selected.name;refreshList();syncInspector();});
$('object-color').addEventListener('change',()=>{if(!selected)return;checkpoint();baseMat(selected).color.set($('object-color').value);refreshList();});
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
 if(measureMode)stopMeasure();if(meshEdit)leaveMeshEdit();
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
$('new-project').addEventListener('click',()=>{if(models.children.length&&!confirm('Start a new empty project? Save the current project first if needed.'))return;checkpoint();stopMeasure(false);clearMeasurement();calibration=validCalibration(null);modelUnit=null;refreshCalibrationUI();clearMeshes();$('project-name').value='Untitled model';serial=0;refreshList();updateStats();fit();});
$('demo').addEventListener('click',()=>{if(models.children.length&&!confirm('Replace the scene with an example model? You can undo this.'))return;checkpoint();const obj=(type,name,color,position,scale,options,profile,rotation=[0,0,0])=>({type,name,color,position,scale,options,profile,rotation,detail:64});restore({format:'zirzow-3d-project',version:1,name:'Molecular model example',objects:[obj('sphere','Central atom','#399dc0',[0,0,0],[1.8,1.8,1.8],{},''),...[[1.6,0,0],[-.8,1.35,0],[-.8,-1.35,0],[0,0,1.6]].flatMap((p,i)=>{const v=new THREE.Vector3(...p),mid=v.clone().multiplyScalar(.5),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize()),e=new THREE.Euler().setFromQuaternion(q);return [obj('cylinder','Bond '+(i+1),'#9aaec1',vec(mid),[.22,v.length(),.22],{top:.5,bottom:.5,height:1},'', [e.x,e.y,e.z]),obj('sphere','Peripheral atom '+(i+1),'#dfae57',p,[1.05,1.05,1.05],{},'')];})]});select(null);fit();setStatus('Example loaded. Select any object to edit it.');});
/* Repair tools operate on a copy in a module worker. The editable object is
   replaced only after a successful operation and all edits enter the undo history. */
function clearRepairGuide(){for(const line of [...repairGuide.children]){repairGuide.remove(line);line.geometry.dispose();line.material.dispose();}}
function syncRepairGuide(){
 if(!selected||!repairAnalysis||repairAnalysis.object!==selected)return;
 selected.updateWorldMatrix(true,false);repairGuide.matrix.copy(selected.matrixWorld);repairGuide.matrixWorldNeedsUpdate=true;
}
function refreshRepairButtons(){
 refreshEditButton();
 if($('mesh-repair-open'))$('mesh-repair-open').disabled=!selected||repairBusy;
 if($('repair-fields'))$('repair-fields').disabled=!selected||repairBusy;
 if($('repair-fill')){const index=Number($('repair-hole')?.value??-1),report=repairAnalysis?.report,eligible=index<0?report?.loopCount>0:report?.loops.some(l=>l.index===index&&l.size<=1000);$('repair-fill').disabled=!selected||repairBusy||!eligible;}
}
function resetRepairInspector(){
 repairAnalysis=null;clearRepairGuide();
 const report=$('repair-report');if(report){const p=document.createElement('p');p.textContent=selected?'Inspect the selected mesh before choosing holes.':'Select one object to use mesh repair.';report.replaceChildren(p);}
 const selectHole=$('repair-hole');if(selectHole){selectHole.replaceChildren();const o=document.createElement('option');o.value='-1';o.textContent='Small simple openings';selectHole.append(o);}
 refreshRepairButtons();
}
function drawRepairGuide(){
 clearRepairGuide();
 if(!selected||!repairAnalysis||!$('repair-preview')?.checked)return;
 const index=Number($('repair-hole')?.value??-1);
 const lines=index<0?repairAnalysis.report.boundaryLines:repairAnalysis.report.loops.find(l=>l.index===index)?.lines;
 if(!lines?.length)return;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(lines,3));
 const line=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xff9c43,depthTest:false,transparent:true,opacity:.95}));line.renderOrder=20;repairGuide.add(line);syncRepairGuide();
}
function showRepairReport(result,object){
 repairAnalysis={object,geometry:object.geometry,report:result.report,tolerance:repairTolerance()};
 const {report,cleanup}=result,box=$('repair-report');if(!box)return;
 box.replaceChildren();
 const heading=document.createElement('strong');heading.textContent=report.closed?'Closed edge topology':'Open or irregular topology';box.append(heading);
 const add=s=>{const p=document.createElement('p');p.textContent=s;box.append(p);};
 add(report.triangles.toLocaleString()+' triangles · '+report.vertices.toLocaleString()+' vertices');
 add(report.loopCount+' simple opening(s) · '+report.boundaryCount+' boundary edges');
 add(report.nonManifold+' non-manifold edges · '+report.winding+' inconsistent edges'+(report.unresolved?' · '+report.unresolved+' unresolved boundary edges':''));
 if(result.summary.startsWith('Inspection only'))add('Cleanup preview: '+cleanup.welded+' vertices can be welded; '+(cleanup.degenerate+cleanup.duplicate)+' duplicate or degenerate triangles; '+cleanup.rawWinding+' winding issues. Geometry is unchanged.');
 else add(result.summary);
 if(report.previewLimited)add('Preview limited to the first 20,000 boundary edges and 250 simple rims.');
 add(report.closed?'Closed edge check passed; self-intersections still require visual review.':'Fill intended defects only. Branched or non-manifold boundaries may require manual repair.');
 const hole=$('repair-hole');if(hole){hole.replaceChildren();const all=document.createElement('option');all.value='-1';all.textContent='Small simple openings';hole.append(all);for(const item of report.loops){const option=document.createElement('option');option.value=String(item.index);option.textContent='Opening '+(item.index+1)+' · '+item.size+' edges'+(item.size>1000?' (too large)':'');option.disabled=item.size>1000;hole.append(option);}hole.value='-1';}
 drawRepairGuide();refreshRepairButtons();
}
const repairTolerance=()=>number($('repair-tolerance')?.value,.000001,.5,.001);
function repairJobData(object,op){
 const g=object.geometry,p=g.attributes.position,c=g.attributes.color,idx=g.index,available=idx?idx.count:p.count,start=g.drawRange.start||0,end=Math.min(available,Number.isFinite(g.drawRange.count)?start+g.drawRange.count:available),count=Math.floor((end-start)/3)*3;
 if(count<3||count/3>MESH_MAX_TRIANGLES)throw Error('Repair supports meshes of up to '+MESH_MAX_TRIANGLES.toLocaleString()+' triangles.');
 const positions=new Float32Array(p.count*3),colors=c?new Float32Array(p.count*3):null,indices=new Uint32Array(count);
 for(let i=0;i<p.count;i++){positions.set([p.getX(i),p.getY(i),p.getZ(i)],i*3);if(colors)colors.set([c.getX(i),c.getY(i),c.getZ(i)],i*3);}
 for(let i=0;i<count;i++)indices[i]=idx?idx.getX(start+i):start+i;
 return {op,positions,colors,indices,tolerance:repairTolerance(),holeIndex:Number($('repair-hole')?.value??-1),maxEdges:number($('repair-hole-limit')?.value,3,1000,64),iterations:number($('repair-iterations')?.value,1,30,5),keepPercent:number($('repair-keep')?.value,10,95,50)};
}
async function executeRepairJob(job){
 if(typeof Worker==='undefined'){const {runRepairJob}=await import('/utilities/mesh-repair.js?v=1');return runRepairJob(job);}
 let worker;
 try{worker=new Worker('/utilities/mesh-repair-worker.js?v=1',{type:'module'});}catch{const {runRepairJob}=await import('/utilities/mesh-repair.js?v=1');return runRepairJob(job);}
 let workerFailure=false;
 try{return await new Promise((resolve,reject)=>{
  worker.onmessage=e=>e.data.ok?resolve(e.data.result):reject(Error(e.data.error));
  worker.onerror=e=>{workerFailure=true;reject(Error(e.message||'Mesh repair worker unavailable.'));};
  worker.postMessage(job);
 });}catch(e){if(!workerFailure)throw e;const {runRepairJob}=await import('/utilities/mesh-repair.js?v=1');return runRepairJob(job);}finally{worker.terminate();}
}
async function runRepair(op){
 if(meshEdit)leaveMeshEdit();
 if(repairBusy||!selected)return;
 const object=selected,source=object.geometry;repairBusy=true;refreshRepairButtons();
 let geometryResult=null;
 try{
  
  if(op==='fill'&&(!repairAnalysis||repairAnalysis.object!==object||repairAnalysis.geometry!==source||repairAnalysis.tolerance!==repairTolerance()))throw Error('Inspect the mesh again before filling openings.');
  const data=repairJobData(object,op);setStatus('Working on '+object.name+'…');if($('repair-report'))$('repair-report').textContent='Processing mesh…';
  const result=await executeRepairJob(data);
  if(selected!==object||object.geometry!==source||!models.children.includes(object))throw Error('Selection or geometry changed. Select the object and inspect again.');
  if(op!=='inspect'){
   geometryResult=new THREE.BufferGeometry();geometryResult.setAttribute('position',new THREE.BufferAttribute(result.positions,3));geometryResult.setIndex(new THREE.BufferAttribute(result.indices,1));if(result.colors)geometryResult.setAttribute('color',new THREE.BufferAttribute(result.colors,3));geometryResult.computeVertexNormals();geometryResult.computeBoundingBox();geometryResult.computeBoundingSphere();
   let appearance=null;if(object.userData.appearance){const added=await transferRepairUV(geometryResult,source,op);if(selected!==object||object.geometry!==source)throw Error('Selection changed during texture transfer.');appearance=addTextureIslands(geometryResult,object,added);}
   const payload=encodeMesh(geometryResult);
   checkpoint();object.geometry.dispose();object.geometry=geometryResult;geometryResult=null;object.userData.type='mesh';object.userData.options={};object.userData.profile='';object.userData.mesh=payload;object.userData.repaired=true;
   if(object.userData.importSource)object.userData.importSource={...object.userData.importSource,topology:result.report.closed?'closed':'check'};
   if(appearance){clearAppearance(object);assignAppearance(object,appearance);}else if(object.userData.appearance?.layout)delete object.userData.appearance.layout;baseMat(object).vertexColors=!!object.geometry.attributes.color;baseMat(object).needsUpdate=true;resetMaterialRegions(object);
   updateStats();syncInspector(true);
  }
  showRepairReport(result,object);setStatus(result.summary+(result.report.closed?' Closed edge topology.':' Open or irregular edges remain.'));
 }catch(error){setStatus('Mesh repair: '+error.message);if(selected===object&&$('repair-report')){if(repairAnalysis?.object===object&&repairAnalysis.geometry===object.geometry){const p=document.createElement('p');p.textContent=error.message;$('repair-report').replaceChildren(p);}else $('repair-report').textContent=error.message;}}
 finally{geometryResult?.dispose();repairBusy=false;refreshRepairButtons();}
}
$('mesh-repair-open')?.addEventListener('click',()=>{if(meshEdit)leaveMeshEdit();if(!selected)return;showWorkspacePanel('properties');const panel=$('mesh-repair-panel');if(panel){panel.open=true;panel.scrollIntoView({block:'nearest',behavior:'auto'});panel.querySelector('summary')?.focus({preventScroll:true});}});
for(const [id,op] of [['repair-inspect','inspect'],['repair-clean','clean'],['repair-fill','fill'],['repair-smooth','smooth'],['repair-simplify','simplify']])$(id)?.addEventListener('click',()=>runRepair(op));
$('repair-hole')?.addEventListener('change',()=>{drawRepairGuide();refreshRepairButtons();});
$('repair-preview')?.addEventListener('change',drawRepairGuide);
$('repair-tolerance')?.addEventListener('change',resetRepairInspector);

/* World-space object reflection and repeat arrays. All copies are independently
   editable; each batch is a single history checkpoint. */
function selectionCenter(operands=selection){const b=new THREE.Box3();for(const m of operands){m.updateWorldMatrix(true,false);b.union(new THREE.Box3().setFromObject(m,true));}return b.isEmpty()?[0,0,0]:b.getCenter(new THREE.Vector3()).toArray();}
function patternOptions(){const type=$('pattern-type').value;return type==='linear'?{type,axis:$('pattern-linear-axis').value,count:$('pattern-linear-count').value,spacing:$('pattern-linear-spacing').value}:type==='circular'?{type,axis:$('pattern-circle-axis').value,count:$('pattern-circle-count').value,radius:$('pattern-circle-radius').value,step:$('pattern-circle-angle').value,rotate:$('pattern-circle-rotate').checked}:{type,plane:$('pattern-grid-plane').value,cols:$('pattern-grid-cols').value,rows:$('pattern-grid-rows').value,spacingU:$('pattern-grid-u').value,spacingV:$('pattern-grid-v').value};}
function patternBudget(operands,copies){
 const number=operands.length*copies;if(models.children.length+number>150)throw Error('This would exceed the 150-object scene limit. Reduce the pattern count.');
 const triangles=operands.reduce((sum,m)=>sum+(m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3,0)*copies;
 if(triangles>1200000)throw Error('This pattern would create more than 1.2 million triangles. Use fewer copies or simplify the model.');
 return number;
}
function refreshPatternControls(){
 if(!$('object-pattern-fields'))return;const disabled=!selection.length||repairBusy||booleanBusy;
 $('pattern-open').disabled=disabled;$('object-pattern-fields').disabled=disabled;
 $('mirror-custom-wrap').hidden=$('mirror-plane').value!=='custom';for(const type of ['linear','circular','grid'])$('pattern-'+type).hidden=$('pattern-type').value!==type;
 $('mirror-apply').disabled=disabled||($('mirror-copy').checked&&models.children.length+selection.length>150);
 $('pattern-apply').disabled=true;if(disabled){$('pattern-summary').textContent='Select one or more objects to create copies.';return;}
 try{const placements=arrayPlacements(patternOptions()),n=patternBudget(selection,placements.length);$('pattern-summary').textContent=n+' new object'+(n===1?'':'s')+' · '+(models.children.length+n)+' total in scene';$('pattern-apply').disabled=false;}
 catch(e){$('pattern-summary').textContent=e.message;}
}
function checkPatternPosition(p){if(p.some(x=>!Number.isFinite(x)||Math.abs(x)>10000))throw Error('A generated object would be outside the supported ±10,000 position range.');return p;}
function releasePatternObjects(objects){for(const m of objects){m.geometry.dispose();disposeModelMaterials(m);}}
function executePattern(){
 if(!selection.length||repairBusy||booleanBusy)return;if(meshEdit)leaveMeshEdit();
 const operands=[...selection],fresh=[];let committed=false;
 try{const center=selectionCenter(operands),placements=arrayPlacements(patternOptions(),center),n=patternBudget(operands,placements.length),type=$('pattern-type').value;
  for(const [i,place] of placements.entries())for(const source of operands){const d=dataOf(source);d.name=(source.name+' '+type+' '+(i+2)).slice(0,80);d.position=checkPatternPosition(placeObject(d.position,place));if(place.angle){const v=new THREE.Vector3();v[place.axis]=1;const q=new THREE.Quaternion().setFromAxisAngle(v,place.angle).multiply(source.quaternion);const e=new THREE.Euler().setFromQuaternion(q,'XYZ');d.rotation=[e.x,e.y,e.z];}fresh.push(makeMesh(d));}
  checkpoint();for(const m of fresh)models.add(m);committed=true;selection=[...fresh];refreshSelection();updateStats();setStatus('Created '+n+' independent '+type+' pattern copies. Undo removes this batch.');
 }catch(e){if(!committed)releasePatternObjects(fresh);setStatus('Pattern: '+e.message);}
}
function mirrorGeometry(source,axis){
 const d=editMeshData(source.geometry),normal=source.geometry.attributes.normal,col=source.geometry.attributes.color,n=normal?new Float32Array(normal.count*3):null,c=col?new Float32Array(col.count*3):null;
 if(n)for(let i=0;i<normal.count;i++)n.set([normal.getX(i),normal.getY(i),normal.getZ(i)],i*3);if(c)for(let i=0;i<col.count;i++)c.set([col.getX(i),col.getY(i),col.getZ(i)],i*3);
 const result=reflectedMesh(d.positions,d.indices,n,axis),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(result.positions,3));g.setIndex(new THREE.BufferAttribute(result.indices,1));if(result.normals)g.setAttribute('normal',new THREE.BufferAttribute(result.normals,3));else g.computeVertexNormals();if(c)g.setAttribute('color',new THREE.BufferAttribute(c,3));if(source.geometry.attributes.uv)g.setAttribute('uv',source.geometry.attributes.uv.clone());g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function executeMirror(){
 if(!selection.length||repairBusy||booleanBusy)return;if(meshEdit)leaveMeshEdit();const operands=[...selection],fresh=[];let committed=false;
 try{const axis=$('mirror-axis').value,coordinate=['x','y','z'].indexOf(axis),choice=$('mirror-plane').value,copy=$('mirror-copy').checked,plane=choice==='center'?selectionCenter(operands)[coordinate]:choice==='origin'?0:Number($('mirror-coordinate').value);
  if(!Number.isFinite(plane)||Math.abs(plane)>10000)throw Error('Enter a finite reflection plane coordinate within ±10,000.');if(copy)patternBudget(operands,1);
  for(const source of operands){let g;try{g=mirrorGeometry(source,axis);const d=dataOf(source),topology=checkMeshTopology(g),rotation=new THREE.Matrix4().makeRotationFromQuaternion(source.quaternion),mirrored=new THREE.Matrix4().fromArray(reflectedRotation(rotation.elements,axis)),e=new THREE.Euler().setFromRotationMatrix(mirrored,'XYZ');d.position=checkPatternPosition(mirrorPoint(d.position,axis,plane));d.rotation=[e.x,e.y,e.z];d.type='mesh';d.options={};d.profile='';d.mesh=encodeMesh(g);d.repaired=true;if(d.importSource)d.importSource={...d.importSource,topology};if(copy)d.name=(d.name+' mirrored '+axis.toUpperCase()).slice(0,80);fresh.push(makeMesh(d));}finally{g?.dispose();}}
  checkpoint();if(!copy)for(const source of operands)disposeMesh(source);for(const m of fresh)models.add(m);committed=true;selection=[...fresh];refreshSelection();updateStats();setStatus((copy?'Created ':'Mirrored ')+fresh.length+' object(s) across '+axis.toUpperCase()+' = '+Number(plane.toPrecision(6))+'. Winding and positive scales preserved.');
 }catch(e){if(!committed)releasePatternObjects(fresh);setStatus('Mirror: '+e.message);}
}
$('pattern-open').addEventListener('click',()=>{if(meshEdit)leaveMeshEdit();showWorkspacePanel('tools');const panel=$('object-pattern-panel');panel.open=true;panel.scrollIntoView({block:'nearest',behavior:'auto'});panel.querySelector('summary')?.focus({preventScroll:true});});
$('object-pattern-fields').addEventListener('input',refreshPatternControls);$('object-pattern-fields').addEventListener('change',refreshPatternControls);
$('pattern-circle-even').addEventListener('click',()=>{const n=Number($('pattern-circle-count').value);if(Number.isInteger(n)&&n>=2&&n<=150)$('pattern-circle-angle').value=360/n;refreshPatternControls();});
$('mirror-apply').addEventListener('click',executeMirror);$('pattern-apply').addEventListener('click',executePattern);

/* Element edit and local sculpt. Geometry changes are committed once per action/stroke. */
function clearEditGuide(){for(const child of [...editGuide.children]){editGuide.remove(child);child.geometry.dispose();child.material.dispose();}}
function syncEditGuide(){if(!meshEdit)return;meshEdit.object.updateWorldMatrix(true,false);editGuide.matrix.copy(meshEdit.object.matrixWorld);editGuide.matrixWorldNeedsUpdate=true;brushGuide.matrix.copy(meshEdit.object.matrixWorld);brushGuide.matrixWorldNeedsUpdate=true;}
function editMeshData(g){
 const p=g.attributes.position,index=g.index,n=index?index.count:p.count;if(n/3>MESH_MAX_TRIANGLES||p.count>MESH_MAX_VERTICES)throw Error('Mesh exceeds the editing limit of '+MESH_MAX_TRIANGLES.toLocaleString()+' triangles.');
 if(n%3||g.drawRange.start||Number.isFinite(g.drawRange.count)&&g.drawRange.count<n)throw Error('This mesh has a partial draw range; repair it before element editing.');
 const positions=new Float32Array(p.count*3),indices=new Uint32Array(n);for(let i=0;i<p.count;i++)positions.set([p.getX(i),p.getY(i),p.getZ(i)],i*3);for(let i=0;i<n;i++)indices[i]=index?index.getX(i):i;
 return {positions,indices,top:buildEditTopology(positions,indices)};
}
function editPoint(id){return groupPoint(meshEdit.data.positions,meshEdit.data.top,id);}
function editGeometry(list,kind,color,opacity=1,size=5){
 if(!list.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(list,3));let o;
 if(kind==='points')o=new THREE.Points(g,new THREE.PointsMaterial({color,size,sizeAttenuation:false,depthTest:opacity<1,depthWrite:false,transparent:opacity<1,opacity}));
 else if(kind==='lines')o=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color,depthTest:opacity<1,depthWrite:false,transparent:opacity<1,opacity}));
 else o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,depthTest:false,depthWrite:false,transparent:true,opacity,polygonOffset:true,polygonOffsetFactor:-2}));
 o.renderOrder=23;editGuide.add(o);
}
function selectedEditGroups(){const result=new Set();if(!meshEdit)return result;for(const item of meshEdit.picks.values())for(const id of item.ids)result.add(id);return result;}
function updateEditPanel(redraw=true){
 if(!meshEdit)return;$('paint-brush-options').hidden=!['paint','texture'].includes(meshEdit.brush);$('paint-prepare').hidden=meshEdit.brush!=='paint';$('texture-paint-mode-wrap').hidden=meshEdit.brush!=='texture';$('paint-mode-note').textContent=meshEdit.brush==='texture'?'Paint image pixels directly; Colorize retains existing shading and detail. Shared UV islands share painted pixels.':'Vertex paint needs baked appearance; image detail may be lost. Undo restores the original.';const s=meshEdit,mode=s.mode,element=['vertex','edge','face'].includes(mode);$('mesh-edit-elements').hidden=!element;$('mesh-edit-brush').hidden=mode!=='brush';host.dataset.editMode=mode;
 for(const b of document.querySelectorAll('[data-edit-mode]'))b.setAttribute('aria-pressed',String(b.dataset.editMode===mode));
 for(const b of document.querySelectorAll('[data-edit-brush]'))b.setAttribute('aria-pressed',String(b.dataset.editBrush===s.brush));
 $('mesh-edit-hint').textContent=({vertex:'Click near a visible vertex. Shift-click or Add to selection selects multiple vertices.',edge:'Click near an edge of a visible triangle. Shift-click or Add to selection selects multiple edges.',face:'Click a visible triangular face. Shift-click or Add to selection selects multiple faces.',brush:'Drag on the model to apply the active brush. Use Navigate to orbit, or Alt-drag with a mouse.',navigate:'Drag to orbit, scroll or pinch to zoom. Choose an editing mode when ready.'})[mode];
 $('mesh-edit-selection').textContent=s.picks.size?s.picks.size+' '+(mode==='vertex'?(s.picks.size===1?'vertex':'vertices'):mode+(s.picks.size===1?'':'s'))+' selected · '+selectedEditGroups().size+' linked vertices':'No elements selected';
 $('mesh-edit-move').disabled=!element||!s.picks.size||!!s.stroke;$('mesh-edit-clear').disabled=!s.picks.size;$('mesh-edit-remove').hidden=mode!=='face';$('mesh-edit-remove').disabled=mode!=='face'||!s.picks.size||!!s.stroke;
 for(const kind of ['vertex','edge','face'])$('mesh-topology-'+kind).hidden=mode!==kind;
 $('mesh-connect-vertices').disabled=mode!=='vertex'||s.picks.size!==2||!!s.stroke;
 $('mesh-split-edge').disabled=mode!=='edge'||!s.picks.size||!!s.stroke;
 for(const id of ['mesh-extrude-faces','mesh-subdivide-faces','mesh-insert-vertex','mesh-inset-faces'])$(id).disabled=mode!=='face'||!s.picks.size||!!s.stroke;
 $('mesh-round-corners').disabled=mode!=='vertex'||!s.picks.size||!!s.stroke;
 $('mesh-bevel-edges').disabled=mode!=='edge'||!s.picks.size||!!s.stroke;
 $('mesh-bridge-edges').disabled=mode!=='edge'||s.picks.size<2||!!s.stroke;
 $('mesh-bridge-faces').disabled=mode!=='face'||s.picks.size<2||!!s.stroke;
 $('mesh-texture-face-tools').hidden=mode!=='face';$('mesh-texture-open').disabled=mode!=='face'||!s.picks.size||!!s.stroke;$('mesh-texture-grow').disabled=$('mesh-texture-open').disabled;refreshTextureRegionUI();refreshMaterialUI();refreshTouchUI();if(redraw)drawEditGuide();
}
function drawEditGuide(){
 clearEditGuide();if(!meshEdit)return;const s=meshEdit,mode=s.mode,top=s.data.top;
 if(['vertex','edge','face'].includes(mode)&&$('mesh-edit-wire').checked){
  if(mode==='vertex'){const pts=[];const step=Math.max(1,Math.ceil(top.groups.length/45000));for(let i=0;i<top.groups.length;i+=step)pts.push(...editPoint(i));editGeometry(pts,'points',0x91d4f0,.55,3);}
  else{const wire=new THREE.WireframeGeometry(s.object.geometry),o=new THREE.LineSegments(wire,new THREE.LineBasicMaterial({color:0x81bdd6,transparent:true,opacity:.32,depthWrite:false}));o.renderOrder=21;editGuide.add(o);}
 }
 const points=[],lines=[],triangles=[];for(const pick of s.picks.values()){
  const q=pick.ids.map(editPoint);if(mode==='vertex')points.push(...q[0]);else if(mode==='edge')lines.push(...q[0],...q[1]);else if(mode==='face'){triangles.push(...q.flat());for(let i=0;i<3;i++)lines.push(...q[i],...q[(i+1)%3]);}
 }
 editGeometry(triangles,'faces',0xffc352,.44);editGeometry(lines,'lines',0xffc352,1);editGeometry(points,'points',0xffc352,1,10);syncEditGuide();
}
function refreshEditButton(){const b=$('mesh-edit-toggle');if(b)b.disabled=!selected||repairBusy||booleanBusy;refreshPatternControls();refreshAppearanceControls();}
function enterMeshEdit(){
 if(!selected||repairBusy||booleanBusy||meshEdit)return;if(measureMode)stopMeasure();
 try{const data=editMeshData(selected.geometry);selected.geometry.computeBoundingBox();const symmetryCenter=selected.geometry.boundingBox.getCenter(new THREE.Vector3()).toArray();meshEdit={object:selected,geometry:selected.geometry,data,mode:'vertex',brush:'pull',picks:new Map(),stroke:null,symmetryCenter};$('mesh-extrude-distance').value=Number((Math.max(data.top.span,1e-8)*.1).toPrecision(4));$('mesh-inset-distance').value=Number((Math.max(data.top.span,1e-8)*.05).toPrecision(4));transform.detach();orbit.enabled=true;resetRepairInspector();$('mesh-edit-panel').hidden=false;showWorkspacePanel('tools');$('mesh-edit-panel').scrollIntoView({block:'nearest',behavior:'auto'});$('mesh-edit-toggle').setAttribute('aria-pressed','true');$('mesh-edit-toggle').textContent='Editing mesh';$('object-fields').disabled=true;setTouchCameraOnly(false);updateEditPanel();setStatus('Mesh edit mode. Select vertices, edges, faces or Sculpt.');}
 catch(e){setStatus('Mesh edit: '+e.message);}
}
function leaveMeshEdit(attach=true){
 if(!meshEdit)return;cancelEditStroke();meshEdit=null;clearEditGuide();hideBrushPreview();delete host.dataset.editMode;$('mesh-edit-panel').hidden=true;$('mesh-edit-toggle').setAttribute('aria-pressed','false');$('mesh-edit-toggle').textContent='Edit mesh';orbit.enabled=true;$('object-fields').disabled=!selected;if(attach&&selected&&models.children.includes(selected)){transform.detach();transform.attach(selected);}refreshTextureRegionUI();refreshMaterialUI();setTouchCameraOnly(false);
}
function editHit(e){
 if(!meshEdit)return null;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);meshEdit.object.updateWorldMatrix(true,false);const hit=ray.intersectObject(meshEdit.object,false)[0];if(!hit||!hit.face)return null;return {face:hit.faceIndex,point:meshEdit.object.worldToLocal(hit.point.clone()),normal:hit.face.normal.clone().normalize()};
}
function pickElement(hit,add,keep=false){
 const s=meshEdit;if(!hit){if(!add)s.picks.clear();updateEditPanel();return;}const face=s.data.top.faces[hit.face];if(!face||new Set(face).size<3)return;
 let item;
 if(s.mode==='face')item={key:'f'+hit.face,ids:face,face:hit.face,point:hit.point.toArray()};
 else if(s.mode==='vertex'){let best=null,dist=Infinity;for(const id of face){const d=hit.point.distanceToSquared(new THREE.Vector3(...editPoint(id)));if(d<dist){dist=d;best=id;}}item={key:'v'+best,ids:[best]};}
 else{let best=null,dist=Infinity;for(let i=0;i<3;i++){const a=face[i],b=face[(i+1)%3],line=new THREE.Line3(new THREE.Vector3(...editPoint(a)),new THREE.Vector3(...editPoint(b))),d=line.closestPointToPoint(hit.point,true,new THREE.Vector3()).distanceToSquared(hit.point);if(d<dist){dist=d;best=[Math.min(a,b),Math.max(a,b)];}}item={key:'e'+best.join(','),ids:best};}
 if(keep&&s.picks.has(item.key)){updateEditPanel();return;}if(!add)s.picks.clear();if(add&&s.picks.has(item.key))s.picks.delete(item.key);else s.picks.set(item.key,item);updateEditPanel();
}
function editWorkingGeometry(s){
 const g=s.object.geometry.clone();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(s.data.positions),3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(s.data.indices),1));g.setDrawRange(0,Infinity);return g;
}
function updateWorkingGeometry(g){g.attributes.position.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();}
function commitEditGeometry(g,message,source,appearance=null){
 const s=meshEdit;if(!s||s.object.geometry!==source&&s.object.geometry!==g)throw Error('Selected object changed.');
 updateWorkingGeometry(g);const payload=encodeMesh(g),finalGeometry=decodeMesh(payload),topology=checkMeshTopology(finalGeometry),data=editMeshData(finalGeometry);
 checkpoint();s.object.geometry=finalGeometry;if(source!==g)source.dispose();g.dispose();g=finalGeometry;s.object.userData.type='mesh';s.object.userData.options={};s.object.userData.profile='';s.object.userData.mesh=payload;s.object.userData.repaired=true;if(s.object.userData.importSource)s.object.userData.importSource={...s.object.userData.importSource,topology};
 if(appearance){clearAppearance(s.object);assignAppearance(s.object,appearance);}else if(s.object.userData.appearance?.layout)delete s.object.userData.appearance.layout;baseMat(s.object).vertexColors=!!g.attributes.color;baseMat(s.object).needsUpdate=true;resetMaterialRegions(s.object,sameMaterialFaceOrder(source,g));s.geometry=g;s.data=data;s.textureNeighbors=null;s.picks.clear();resetRepairInspector();updateStats();syncInspector(true);updateEditPanel();setStatus(message+(topology==='closed'?' Closed edge topology.':' Open or irregular edges: inspect with Mesh repair.'));
}
function moveSelectedElements(){
 const s=meshEdit;if(!s||!s.picks.size||s.stroke)return;let g;
 try{const delta=['x','y','z'].map(a=>Number($('mesh-edit-'+a).value));if(delta.some(v=>!Number.isFinite(v)||Math.abs(v)>1e6))throw Error('Enter finite offsets in model units.');if(!delta.some(v=>v))return;g=editWorkingGeometry(s);const count=moveGroups(g.attributes.position.array,s.data.top,selectedEditGroups(),delta);commitEditGeometry(g,'Moved '+count+' linked vertices.',s.geometry);g=null;for(const a of ['x','y','z'])$('mesh-edit-'+a).value='0';}
 catch(e){g?.dispose();setStatus('Mesh edit: '+e.message);}
}
function removeSelectedFaces(){
 const s=meshEdit;if(!s||s.mode!=='face'||!s.picks.size||s.stroke)return;let g;
 try{const removed=new Set([...s.picks.values()].map(p=>p.face)),keep=[];for(let i=0;i<s.data.indices.length;i+=3)if(!removed.has(i/3))keep.push(s.data.indices[i],s.data.indices[i+1],s.data.indices[i+2]);if(!keep.length)throw Error('Cannot remove every face of an object.');g=editWorkingGeometry(s);g.setIndex(new THREE.BufferAttribute(new Uint32Array(keep),1));commitEditGeometry(g,'Deleted '+removed.size+' triangular face(s).',s.geometry);g=null;}
 catch(e){g?.dispose();setStatus('Mesh edit: '+e.message);}
}
/* Topology-changing actions preserve color and conforming adjacent triangles. */
function topologyEditData(s){
 const c=s.geometry.getAttribute('color'),uv=s.geometry.getAttribute('uv');let colors=null;if(c){colors=new Float32Array(c.count*3);for(let i=0;i<c.count;i++)colors.set([c.getX(i),c.getY(i),c.getZ(i)],i*3);}
 const uvs=uv?new Float32Array(uv.count*2):null;if(uv)for(let i=0;i<uv.count;i++)uvs.set([uv.getX(i),uv.getY(i)],i*2);return {...s.data,colors,uvs};
}
function topologyGeometry(result){
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(result.positions,3));g.setIndex(new THREE.BufferAttribute(result.indices,1));if(result.colors)g.setAttribute('color',new THREE.BufferAttribute(result.colors,3));if(result.uvs)g.setAttribute('uv',new THREE.BufferAttribute(result.uvs,2));updateWorkingGeometry(g);return g;
}
function selectTopologyResult(result,op){
 const s=meshEdit;if(!s)return;s.picks.clear();
 if(result.selectedFaces.length){
  s.mode='face';for(const i of result.selectedFaces){const ids=s.data.top.faces[i];if(!ids)continue;s.picks.set('f'+i,{key:'f'+i,ids,face:i});}
 }else if(result.newVertices.length||result.connected){
  // encodeMesh compacts raw indices, so recover selection using exact Float32
  // positions rather than stale indices from before the edit.
  const points=result.connected||result.newVertices,lookup=new Map(),pointKey=p=>Array.from(new Float32Array(p)).join(',');
  for(const p of points)lookup.set(pointKey(p),null);
  for(let id=0;id<s.data.top.groups.length;id++){const k=pointKey(editPoint(id));if(lookup.has(k))lookup.set(k,id);}
  if(result.connected){s.mode='edge';const ids=result.connected.map(p=>lookup.get(pointKey(p)));if(ids.every(Number.isInteger)&&ids[0]!==ids[1]){ids.sort((a,b)=>a-b);s.picks.set('e'+ids.join(','),{key:'e'+ids.join(','),ids});}}
  else{s.mode='vertex';for(const id of lookup.values())if(Number.isInteger(id))s.picks.set('v'+id,{key:'v'+id,ids:[id]});}
 }
 updateEditPanel();
}
function runTopologyEdit(op){
 const s=meshEdit;if(!s||!s.picks.size||s.stroke)return;let g=null;
 try{
  const data=topologyEditData(s),picks=[...s.picks.values()],faces=picks.map(p=>p.face),before=data.indices.length/3;
  let result,message;
  if(op==='extrude'&&s.mode==='face'){
   const distance=Number($('mesh-extrude-distance').value);result=extrudeMeshFaces(data,faces,distance,MESH_MAX_TRIANGLES);message='Extruded '+faces.length+' selected face(s) in '+result.components+' patch(es).';
  }else if(op==='subdivide'&&s.mode==='face'){
   result=subdivideMeshFaces(data,faces,MESH_MAX_TRIANGLES);message='Subdivided '+faces.length+' face(s); adjacent edges stitched.';
  }else if(op==='split'&&s.mode==='edge'){
   result=splitMeshEdges(data,picks.map(p=>p.ids),MESH_MAX_TRIANGLES);message='Split '+result.splitEdges+' edge(s); new midpoint vertices selected.';
  }else if(op==='insert'&&s.mode==='face'){
   const usePicked=$('mesh-insert-location').value==='picked',entries=picks.map(p=>{
    let weights=[1/3,1/3,1/3];
    if(usePicked){if(!p.point)throw Error('Pick a position on each face first, or use Face center.');const r=Array.from(data.indices.subarray(p.face*3,p.face*3+3)),verts=r.map(i=>new THREE.Vector3().fromArray(data.positions,i*3)),w=THREE.Triangle.getBarycoord(new THREE.Vector3(...p.point),...verts,new THREE.Vector3());if(!w)throw Error('Could not locate the picked point.');weights=w.toArray();}
    return {face:p.face,weights};
   });result=insertMeshVertices(data,entries,MESH_MAX_TRIANGLES);message='Inserted '+result.newVertices.length+' vertex/vertices and connected them to the face corners.';
   }else if(op==='connect'&&s.mode==='vertex'){
   result=connectMeshVertices(data,picks.map(p=>p.ids[0]),MESH_MAX_TRIANGLES);message='Connected the selected vertices by replacing the shared diagonal.';
  }else if(op==='bevel'&&s.mode==='edge'){
   result=bevelMeshEdges(data,picks.map(p=>p.ids),Number($('mesh-bevel-width').value)/100,MESH_MAX_TRIANGLES);message='Beveled '+result.count+' crease edge(s); chamfer faces selected.';
  }else if(op==='round'&&s.mode==='vertex'){
   result=roundMeshCorners(data,picks.map(p=>p.ids[0]),Number($('mesh-round-width').value)/100,Number($('mesh-round-segments').value),MESH_MAX_TRIANGLES);message='Rounded '+result.count+' corner(s); new surface selected.';
  }else if(op==='inset'&&s.mode==='face'){
   result=insetMeshFaces(data,faces,Number($('mesh-inset-distance').value),MESH_MAX_TRIANGLES);message='Inset '+result.count+' face patch(es); inner faces selected.';
  }else if(op==='bridge-edge'&&s.mode==='edge'){
   result=bridgeMeshEdges(data,picks.map(p=>p.ids),MESH_MAX_TRIANGLES);message='Bridged open boundaries; new connecting faces selected.';
  }else if(op==='bridge-face'&&s.mode==='face'){
   result=bridgeMeshFaces(data,faces,MESH_MAX_TRIANGLES);message='Bridged selected face patches; new connecting walls selected.';
  }else return;
  g=topologyGeometry(result);const appearance=s.object.userData.appearance?addTextureIslands(g,s.object,result.newSurfaceFaces):null;
  // An edit of a closed surface should not introduce open or irregular edges.
  if(checkMeshTopology(s.geometry)==='closed'&&checkMeshTopology(g)!=='closed')throw Error('Edit would break closed edge topology. Original retained; repair or choose a smaller region.');
  const after=result.indices.length/3;
  commitEditGeometry(g,message+' '+before.toLocaleString()+' → '+after.toLocaleString()+' triangles.',s.geometry,appearance);g=null;selectTopologyResult(result,op);
 }catch(e){g?.dispose();setStatus('Mesh topology: '+e.message);}
}
for(const [id,operation] of [['mesh-extrude-faces','extrude'],['mesh-subdivide-faces','subdivide'],['mesh-split-edge','split'],['mesh-insert-vertex','insert'],['mesh-connect-vertices','connect'],['mesh-bevel-edges','bevel'],['mesh-round-corners','round'],['mesh-inset-faces','inset'],['mesh-bridge-edges','bridge-edge'],['mesh-bridge-faces','bridge-face']])$(id).addEventListener('click',()=>runTopologyEdit(operation));

function brushRadius(){return Math.max(1e-9,meshEdit.data.top.span*Number($('mesh-brush-radius').value)/100);}
function sculptAxes(){return ['x','y','z'].filter(a=>$('sculpt-sym-'+a).checked);}
function hideBrushPreview(){brushRing.visible=false;for(const ring of symmetryRings)ring.visible=false;}
function symmetryMatches(hit,radius){
 const s=meshEdit,axes=sculptAxes(),origin=$('sculpt-sym-center').value==='origin'?[0,0,0]:s.symmetryCenter;
 if(!axes.length||['paint','texture'].includes(s.brush))return {hits:[],expected:0};
 const targets=reflectedBrushTargets(hit.point.toArray(),hit.normal.toArray(),axes,origin),hits=[],object=s.object,rc=new THREE.Raycaster(),reach=Math.max(radius*.65,s.data.top.span*1e-6),tolerance=Math.max(radius*.45,s.data.top.span*1e-6);
 for(const target of targets){
  const p=new THREE.Vector3(...target.point),n=new THREE.Vector3(...target.normal).normalize(),start=object.localToWorld(p.clone().addScaledVector(n,reach)),end=object.localToWorld(p.clone().addScaledVector(n,-reach)),direction=end.clone().sub(start);rc.set(start,direction.clone().normalize());rc.near=0;rc.far=direction.length()+1e-7;
  let best=null,dist=Infinity;
  for(const candidate of rc.intersectObject(object,false)){if(!candidate.face)continue;const local=object.worldToLocal(candidate.point.clone()),delta=local.distanceTo(p);if(delta<dist&&delta<=tolerance){best={face:candidate.faceIndex,point:local,normal:n.clone()};dist=delta;}}
  // A symmetry plane can pass directly through the picked surface.
  if(!best&&p.distanceTo(hit.point)<Math.max(radius*1e-5,1e-8))best={face:hit.face,point:p,normal:n};
  if(best)hits.push(best);
 }
 return {hits,expected:targets.length};
}
function showBrush(hit,matches=null){
 if(!meshEdit||meshEdit.mode!=='brush'||!hit){hideBrushPreview();return;}const radius=brushRadius(),sym=matches||symmetryMatches(hit,radius);
 const place=(ring,h)=>{ring.position.copy(h.point);ring.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),h.normal);ring.scale.setScalar(radius);ring.visible=true;};
 place(brushRing,hit);for(let i=0;i<symmetryRings.length;i++){if(sym.hits[i])place(symmetryRings[i],sym.hits[i]);else symmetryRings[i].visible=false;}
 $('sculpt-sym-status').textContent=sym.expected?sym.hits.length+' of '+sym.expected+' reflected brush locations matched.':'Symmetry off.';syncEditGuide();
}
function dabBrush(hit){
 const s=meshEdit,stroke=s?.stroke;if(!stroke||!hit)return;if(stroke.kind==='texture'){dabTexture(hit);return;}const g=stroke.geometry,radius=stroke.radius,sym=symmetryMatches(hit,radius);
 if(s.brush==='paint'){const changed=paintDab(g,hit,radius,Number($('mesh-brush-strength').value)/100,new THREE.Color($('paint-brush-color').value),s.data.top);stroke.changed+=changed;showBrush(hit,{hits:[],expected:0});return;}
 const brush=h=>({face:h.face,center:h.point.toArray(),normal:h.normal.toArray(),radius,strength:Number($('mesh-brush-strength').value)/100,tool:s.brush,protect:$('mesh-brush-protect').checked}),options=brush(hit);
 const changed=sym.hits.length?symmetricBrushEdit(g.attributes.position.array,s.data.top,[options,...sym.hits.map(brush)]):brushEdit(g.attributes.position.array,s.data.top,options);
 if(changed){stroke.changed+=changed;updateWorkingGeometry(g);}showBrush(hit,sym);
}
function beginEditStroke(e,hit){
 const s=meshEdit;if(!hit||s.stroke)return;if(s.brush==='texture'){beginTextureStroke(e,hit);return;}if(s.brush==='paint'&&!readyToPaint(s.object)){setStatus('Bake appearance for vertex paint before using the paint brush.');return;}const geometry=editWorkingGeometry(s);s.stroke={kind:s.brush==='paint'?'paint':'sculpt',geometry,source:s.geometry,changed:0,pointerId:e.pointerId,lastX:e.clientX,lastY:e.clientY,radius:brushRadius()};s.object.geometry=geometry;renderer.domElement.setPointerCapture(e.pointerId);dabBrush(hit);
}
function beginElementDrag(e,hit){
 const s=meshEdit;if(!hit||!s.picks.size||s.stroke)return;const geometry=editWorkingGeometry(s),world=s.object.localToWorld(hit.point.clone()),normal=camera.getWorldDirection(new THREE.Vector3()),plane=new THREE.Plane().setFromNormalAndCoplanarPoint(normal,world);
 s.stroke={kind:'move',geometry,source:s.geometry,changed:0,pointerId:e.pointerId,lastX:e.clientX,lastY:e.clientY,plane,start:hit.point.clone(),groups:selectedEditGroups()};s.object.geometry=geometry;editGuide.visible=false;renderer.domElement.setPointerCapture(e.pointerId);
}
function dragElements(e){
 const s=meshEdit,stroke=s.stroke,rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.ray.intersectPlane(stroke.plane,new THREE.Vector3());if(!hit)return;const delta=s.object.worldToLocal(hit).sub(stroke.start);if(!Number.isFinite(delta.lengthSq()))return;
 const a=stroke.geometry.attributes.position.array;a.set(s.data.positions);stroke.changed=delta.lengthSq()>1e-16?moveGroups(a,s.data.top,stroke.groups,delta.toArray()):0;updateWorkingGeometry(stroke.geometry);
}
function cancelEditStroke(){
 const s=meshEdit,stroke=s?.stroke;if(!stroke)return;s.stroke=null;if(stroke.kind==='texture')cancelTextureStroke(s,stroke);else{s.object.geometry=stroke.source;stroke.geometry.dispose();}editGuide.visible=true;if(renderer.domElement.hasPointerCapture(stroke.pointerId))renderer.domElement.releasePointerCapture(stroke.pointerId);hideBrushPreview();
}
function finishEditStroke(){
 const s=meshEdit,stroke=s?.stroke;if(!stroke)return;s.stroke=null;
 if(renderer.domElement.hasPointerCapture(stroke.pointerId))renderer.domElement.releasePointerCapture(stroke.pointerId);editGuide.visible=true;
 if(stroke.kind==='texture'){finishTextureStroke(s,stroke);return;}
 if(!stroke.changed){s.object.geometry=stroke.source;stroke.geometry.dispose();setStatus(stroke.kind==='move'?'Selection unchanged.':'No vertices affected. Increase the brush radius or use a denser mesh.');return;}
 try{commitEditGeometry(stroke.geometry,stroke.kind==='move'?'Moved selected elements.':stroke.kind==='paint'?'Paint stroke applied.':'Sculpt stroke applied.',stroke.source);}
 catch(e){s.object.geometry=stroke.source;stroke.geometry.dispose();setStatus('Sculpt stroke cancelled: '+e.message);}
}
$('mesh-edit-toggle').addEventListener('click',()=>meshEdit?leaveMeshEdit():enterMeshEdit());$('mesh-edit-done').addEventListener('click',()=>leaveMeshEdit());
for(const b of document.querySelectorAll('[data-edit-mode]'))b.addEventListener('click',()=>{if(!meshEdit)return;cancelEditStroke();meshEdit.mode=b.dataset.editMode;meshEdit.picks.clear();hideBrushPreview();updateEditPanel();});
for(const b of document.querySelectorAll('[data-edit-brush]'))b.addEventListener('click',()=>{if(meshEdit){meshEdit.brush=b.dataset.editBrush;updateEditPanel(false);}});
$('mesh-edit-clear').addEventListener('click',()=>{if(meshEdit){meshEdit.picks.clear();updateEditPanel();}});$('mesh-edit-wire').addEventListener('change',drawEditGuide);$('mesh-edit-move').addEventListener('click',moveSelectedElements);$('mesh-edit-remove').addEventListener('click',removeSelectedFaces);
for(const id of ['mesh-brush-radius','mesh-brush-strength'])$(id).addEventListener('input',()=>$(id+'-value').textContent=$(id).value+'%');
for(const id of ['sculpt-sym-x','sculpt-sym-y','sculpt-sym-z','sculpt-sym-center'])$(id).addEventListener('change',()=>{hideBrushPreview();const a=sculptAxes();$('sculpt-sym-status').textContent=a.length?'Symmetry on '+a.map(x=>x.toUpperCase()).join(', ')+'. Hover over the mesh to preview.':'Symmetry off.';});

/* Touch gesture arbitration: tap selects, drag orbits on element picks, and a
   second finger interrupts edit/measure gestures before changing the camera. */
let touchCameraOnly=false,touchSequenceMulti=false,touchPending=null,touchCustom=false,touchGesture=null;
const touchPoints=new Map();
function touchPosition(e){return {x:e.clientX,y:e.clientY};}
function touchPair(points){const [a,b]=[...points.values()];return a&&b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:null;}
function markTouchPerspective(){$('camera-view').value='perspective';$('view-label').textContent='Perspective';}
function touchZoom(factor){const offset=camera.position.clone().sub(orbit.target),length=offset.length();if(!length||!Number.isFinite(factor)||factor<=0)return;const distance=THREE.MathUtils.clamp(length*factor,Math.max(camera.near*4,.0001),Math.min(camera.far*.8,1e7));camera.position.copy(orbit.target).addScaledVector(offset,distance/length);orbit.update();}
function touchPan(dx,dy){const distance=camera.position.distanceTo(orbit.target),scale=2*distance*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/Math.max(1,host.clientHeight),right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion),up=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion),move=right.multiplyScalar(-dx*scale).addScaledVector(up,dy*scale);camera.position.add(move);orbit.target.add(move);orbit.update();}
function touchRotate(dx,dy){const offset=camera.position.clone().sub(orbit.target),spherical=new THREE.Spherical().setFromVector3(offset),scale=2*Math.PI/Math.max(1,host.clientHeight);spherical.theta-=dx*scale;spherical.phi=THREE.MathUtils.clamp(spherical.phi-dy*scale,.001,Math.PI-.001);camera.position.copy(orbit.target).add(new THREE.Vector3().setFromSpherical(spherical));orbit.update();markTouchPerspective();}
function captureTouch(e){e.preventDefault();e.stopImmediatePropagation();}
function captureTouchPointer(id){try{renderer.domElement.setPointerCapture(id);}catch{}}
function releaseTouchPointer(id){try{if(renderer.domElement.hasPointerCapture(id))renderer.domElement.releasePointerCapture(id);}catch{}}
function touchPointerDown(e){
 if(e.pointerType!=='touch')return;
 if(!touchPoints.size){touchSequenceMulti=false;touchCustom=false;touchPending=null;touchGesture=null;}
 touchPoints.set(e.pointerId,touchPosition(e));if(touchPoints.size>1)touchSequenceMulti=true;
 const editing=meshEdit&&meshEdit.mode!=='navigate'&&!touchCameraOnly,measuring=measureMode&&!touchCameraOnly;
 if(touchCustom||touchPoints.size>1&&(editing||measuring)){
  captureTouch(e);touchCustom=true;touchPending=null;if(meshEdit?.stroke)cancelEditStroke();if(measurePress){const id=measurePress.id;measurePress=null;releaseTouchPointer(id);drawMeasurement();}
  for(const id of touchPoints.keys())captureTouchPointer(id);touchGesture=touchPair(touchPoints);hideBrushPreview();return;
 }
 // Defer a finger tap until release, so a drag does not select a face.
 if(editing&&meshEdit.mode!=='brush'&&(!$('mesh-edit-drag').checked||$('mesh-edit-multi').checked)){captureTouch(e);captureTouchPointer(e.pointerId);touchPending={id:e.pointerId,start:touchPosition(e),last:touchPosition(e),moved:false};}
}
function touchPointerMove(e){
 if(e.pointerType!=='touch'||!touchPoints.has(e.pointerId))return;touchPoints.set(e.pointerId,touchPosition(e));
 if(touchCustom){captureTouch(e);const pair=touchPair(touchPoints);if(pair&&touchGesture){touchZoom(touchGesture.d/pair.d);touchPan(pair.x-touchGesture.x,pair.y-touchGesture.y);markTouchPerspective();}touchGesture=pair;return;}
 if(touchPending?.id===e.pointerId){captureTouch(e);const p=touchPosition(e),t=touchPending;if(Math.hypot(p.x-t.start.x,p.y-t.start.y)>9)t.moved=true;if(t.moved)touchRotate(p.x-t.last.x,p.y-t.last.y);t.last=p;}
}
function touchPointerEnd(e){
 if(e.pointerType!=='touch')return;const cancelled=e.type==='pointercancel',pending=touchPending?.id===e.pointerId;
 touchPoints.delete(e.pointerId);
 if(touchCustom){captureTouch(e);releaseTouchPointer(e.pointerId);touchGesture=touchPair(touchPoints);if(!touchPoints.size){touchCustom=false;touchGesture=null;}return;}
 if(pending){captureTouch(e);const t=touchPending;touchPending=null;releaseTouchPointer(e.pointerId);if(!cancelled&&!t.moved&&!touchSequenceMulti&&meshEdit){pickElement(editHit(e),$('mesh-edit-multi').checked,false);}}
}
const touchCanvas=renderer.domElement;touchCanvas.addEventListener('pointerdown',touchPointerDown,{capture:true,passive:false});touchCanvas.addEventListener('pointermove',touchPointerMove,{capture:true,passive:false});touchCanvas.addEventListener('pointerup',touchPointerEnd,{capture:true,passive:false});touchCanvas.addEventListener('pointercancel',touchPointerEnd,{capture:true,passive:false});
function setTouchCameraOnly(on){touchCameraOnly=!!on;if(on&&meshEdit?.stroke)cancelEditStroke();if(on&&measurePress){const id=measurePress.id;measurePress=null;releaseTouchPointer(id);drawMeasurement();}transform.enabled=!touchCameraOnly;gizmo.visible=!touchCameraOnly&&!!selected&&!meshEdit&&!measureMode;orbit.enabled=true;refreshTouchUI();}
function refreshTouchUI(){
 const b=$('touch-orbit');if(!b)return;refreshScaleControls();if(touchCameraOnly)gizmo.visible=false;b.setAttribute('aria-pressed',String(touchCameraOnly));b.textContent=touchCameraOnly?'Orbit on':'Orbit';$('touch-edit-controls').hidden=!meshEdit;$('touch-start-edit').hidden=!!meshEdit||!!measureMode;$('touch-start-edit').disabled=!selected||repairBusy||booleanBusy;
 for(const button of document.querySelectorAll('[data-touch-edit-mode]'))button.setAttribute('aria-pressed',String(!!meshEdit&&meshEdit.mode===button.dataset.touchEditMode&&!touchCameraOnly));
 $('touch-add-pick').setAttribute('aria-pressed',String($('mesh-edit-multi').checked));
}
$('touch-orbit').addEventListener('click',()=>{setTouchCameraOnly(!touchCameraOnly);setStatus(touchCameraOnly?'Camera only: drag to orbit; pinch or two fingers to pan. Tap Orbit again to edit.':'Editing enabled. Two fingers pan and pinch to zoom.');});
$('touch-zoom-in').addEventListener('click',()=>touchZoom(.8));$('touch-zoom-out').addEventListener('click',()=>touchZoom(1.25));$('touch-fit').addEventListener('click',()=>fit());
$('touch-start-edit').addEventListener('click',()=>{setTouchCameraOnly(false);enterMeshEdit();});$('touch-edit-done').addEventListener('click',()=>{leaveMeshEdit();setTouchCameraOnly(false);showWorkspacePanel('none');});
for(const b of document.querySelectorAll('[data-touch-edit-mode]'))b.addEventListener('click',()=>{setTouchCameraOnly(false);document.querySelector('[data-edit-mode="'+b.dataset.touchEditMode+'"]')?.click();});
$('touch-add-pick').addEventListener('click',()=>{$('mesh-edit-multi').checked=!$('mesh-edit-multi').checked;refreshTouchUI();});$('mesh-edit-multi').addEventListener('change',refreshTouchUI);

const editCanvas=renderer.domElement;
editCanvas.addEventListener('pointerdown',e=>{if(!meshEdit||meshEdit.mode==='navigate'||e.altKey||e.button!==0||touchCameraOnly)return;e.preventDefault();e.stopImmediatePropagation();editCanvas.focus({preventScroll:true});const hit=editHit(e);if(meshEdit.mode==='brush')beginEditStroke(e,hit);else{const add=e.shiftKey||e.ctrlKey||e.metaKey||$('mesh-edit-multi').checked,drag=$('mesh-edit-drag').checked&&!add;pickElement(hit,add,drag);if(drag)beginElementDrag(e,hit);}},true);
editCanvas.addEventListener('pointermove',e=>{if(!meshEdit||touchCameraOnly)return;const stroke=meshEdit.stroke;if(!stroke&&meshEdit.mode!=='brush')return;if(stroke){e.preventDefault();e.stopImmediatePropagation();if(e.pointerId!==stroke.pointerId)return;if(Math.hypot(e.clientX-stroke.lastX,e.clientY-stroke.lastY)<5)return;stroke.lastX=e.clientX;stroke.lastY=e.clientY;if(stroke.kind==='move')dragElements(e);else dabBrush(editHit(e));}else if(!e.buttons)showBrush(editHit(e));},true);
editCanvas.addEventListener('pointerup',e=>{if(!meshEdit)return;if(meshEdit.stroke&&e.pointerId===meshEdit.stroke.pointerId){e.preventDefault();e.stopImmediatePropagation();finishEditStroke();}},true);
editCanvas.addEventListener('pointercancel',()=>cancelEditStroke(),true);editCanvas.addEventListener('lostpointercapture',()=>{if(meshEdit?.stroke)cancelEditStroke();});editCanvas.addEventListener('pointerleave',()=>{if(!meshEdit?.stroke)hideBrushPreview();});

/* Local STL/OBJ/GLB import. Source files are parsed entirely on-device. */
const IMPORT_MAX_BYTES=50_000_000;
let importBusy=false;
function cleanImportSource(source){
 const format=['stl','obj','glb'].includes(source?.format)?source.format:'obj';
 return {format,file:String(source?.file||'Imported model').slice(0,160),topology:source?.topology==='closed'?'closed':'check'};
}
function representativeColor(mesh){
 const attribute=mesh.geometry.getAttribute('color'),tint=baseMat(mesh).color;
 if(!attribute)return '#'+tint.getHexString();
 let r=0,g=0,b=0,count=0;const step=Math.max(1,Math.ceil(attribute.count/10000));
 for(let i=0;i<attribute.count;i+=step){r+=attribute.getX(i);g+=attribute.getY(i);b+=attribute.getZ(i);count++;}
 return '#'+new THREE.Color(r/Math.max(1,count)*tint.r,g/Math.max(1,count)*tint.g,b/Math.max(1,count)*tint.b).getHexString();
}
function checkMeshTopology(g){
 const p=g.attributes.position,i=g.index;if(!p||!i||i.count<12)return 'check';
 g.computeBoundingBox();const box=g.boundingBox,span=Math.max(box.max.x-box.min.x,box.max.y-box.min.y,box.max.z-box.min.z);
 if(!(span>0))return 'check';
 // Position welding joins OBJ/STL seams even when the file duplicates vertices
 // for different face normals, colors, or UVs. Only connectivity is inspected.
 const eps=Math.max(span*1e-7,1e-10),weld=new Map(),ids=new Uint32Array(p.count);
 for(let j=0;j<p.count;j++){const key=Math.round((p.getX(j)-box.min.x)/eps)+','+Math.round((p.getY(j)-box.min.y)/eps)+','+Math.round((p.getZ(j)-box.min.z)/eps);let id=weld.get(key);if(id===undefined){id=weld.size;weld.set(key,id);}ids[j]=id;}
 const edges=new Map();
 function add(a,b){if(a===b)return;const key=Math.min(a,b)+','+Math.max(a,b),value=edges.get(key)||[0,0];value[0]++;value[1]+=a<b?1:-1;edges.set(key,value);}
 for(let j=0;j+2<i.count;j+=3){const a=ids[i.getX(j)],b=ids[i.getX(j+1)],c=ids[i.getX(j+2)];if(a===b||b===c||c===a)continue;add(a,b);add(b,c);add(c,a);}
 if(!edges.size)return 'check';
 for(const [count,balance] of edges.values())if(count!==2||balance!==0)return 'check';
 return 'closed';
}
function glbGeometryOnly(buffer){
 // Validate local GLB container without removing embedded images or materials.
 if(buffer.byteLength<20)throw Error('Invalid GLB file.');const v=new DataView(buffer);if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==buffer.byteLength)throw Error('Only valid GLB 2.0 files are supported.');let documentJSON=null;
 for(let offset=12;offset<buffer.byteLength;){if(offset+8>buffer.byteLength)throw Error('Invalid GLB chunk.');const length=v.getUint32(offset,true),type=v.getUint32(offset+4,true);offset+=8;if(length%4||offset+length>buffer.byteLength)throw Error('Invalid GLB chunk length.');if(type===0x4e4f534a){if(documentJSON)throw Error('Duplicate GLB JSON.');documentJSON=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,offset,length)).trimEnd());}offset+=length;}
 if(!documentJSON||documentJSON.asset?.version!=='2.0')throw Error('Unsupported GLB data.');for(const entry of [...(documentJSON.buffers||[]),...(documentJSON.images||[])])if(entry.uri&&!String(entry.uri).startsWith('data:'))throw Error('External GLB assets are not supported; export a self-contained GLB.');
 return {buffer,extensions:new Set([...(documentJSON.extensionsUsed||[]),...(documentJSON.extensionsRequired||[])])};
}
async function readImportedRoot(file,format,companions=[]){
 if(format==='stl'){
  const {STLLoader}=await import('three/addons/loaders/STLLoader.js'),g=new STLLoader().parse(await file.arrayBuffer());
  return new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:g.getAttribute('color')?0xffffff:0x2f9eb3,vertexColors:!!g.getAttribute('color')}));
 }
 if(format==='obj'){
  const {OBJLoader}=await import('three/addons/loaders/OBJLoader.js'),mtls=companions.filter(f=>/\.mtl$/i.test(f.name));if(!mtls.length)return new OBJLoader().parse(await file.text());
  const {MTLLoader}=await import('three/addons/loaders/MTLLoader.js'),manager=new THREE.LoadingManager(),urls=[],images=new Map(companions.filter(f=>/\.(?:png|jpe?g|webp|bmp)$/i.test(f.name)).map(f=>[f.name.toLowerCase(),f]));let resolveLoad,rejectLoad,pending=false;
  const ready=new Promise((resolve,reject)=>{resolveLoad=resolve;rejectLoad=reject;});ready.catch(()=>{});manager.onStart=()=>{pending=true;};manager.onLoad=()=>resolveLoad();manager.onError=url=>rejectLoad(Error('An OBJ texture image could not load: '+url));
  manager.setURLModifier(url=>{const name=decodeURIComponent(url).replace(/\\/g,'/').split('/').at(-1).toLowerCase(),asset=images.get(name);if(!asset)throw Error('Missing OBJ texture '+name+'. Select the OBJ, MTL and image files together.');const blob=URL.createObjectURL(asset);urls.push(blob);return blob;});
  try{const text=(await Promise.all(mtls.map(f=>f.text()))).join('\n'),materials=new MTLLoader(manager).parse(text,'');materials.preload();const obj=new OBJLoader(manager).setMaterials(materials).parse(await file.text());if(pending)await ready;return obj;}finally{for(const url of urls)URL.revokeObjectURL(url);}
 }
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js'),clean=glbGeometryOnly(await file.arrayBuffer()),manager=new THREE.LoadingManager();
 // No remote asset URLs from untrusted user files. Only their embedded data.
 manager.setURLModifier(url=>{if(/^data:|^blob:/i.test(url))return url;throw Error('External GLB assets are not supported.');});
 const loader=new GLTFLoader(manager);let draco;
 try{
  if(clean.extensions.has('KHR_draco_mesh_compression')){const {DRACOLoader}=await import('three/addons/loaders/DRACOLoader.js');draco=new DRACOLoader();draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/');loader.setDRACOLoader(draco);}
  if(clean.extensions.has('EXT_meshopt_compression')){const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js');loader.setMeshoptDecoder(MeshoptDecoder);}
  const gltf=await loader.parseAsync(clean.buffer,'');if(!gltf.scene)throw Error('GLB does not contain a scene.');return gltf.scene;
 }finally{draco?.dispose();}
}
function releaseImport(root){
 const geometries=new Set(),materials=new Set(),textures=new Set();
 root?.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m){materials.add(m);for(const value of Object.values(m))if(value?.isTexture)textures.add(value);}});
 for(const t of textures)t.dispose();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();
}
function collectImportParts(root){
 root.updateMatrixWorld(true);const parts=[],bounds=new THREE.Box3();let triangles=0;
 root.traverse(o=>{
  if(!o.isMesh||!o.geometry?.attributes.position)return;
  const g=o.geometry,p=g.attributes.position,index=g.index,available=index?index.count:p.count,start=g.drawRange.start||0,end=Math.min(available,Number.isFinite(g.drawRange.count)?start+g.drawRange.count:available),count=Math.floor((end-start)/3);
  if(count<=0)return;
  const copies=o.isInstancedMesh?o.count:1;triangles+=count*copies;
  if(triangles>MESH_MAX_TRIANGLES||copies>1000)throw Error('The file exceeds the '+MESH_MAX_TRIANGLES.toLocaleString()+' triangle import limit. Reduce mesh detail before importing.');
  g.computeBoundingBox();
  for(let i=0;i<copies;i++){
   const matrix=o.matrixWorld.clone();if(o.isInstancedMesh){const inst=new THREE.Matrix4();o.getMatrixAt(i,inst);matrix.multiply(inst);}
   bounds.union(g.boundingBox.clone().applyMatrix4(matrix));
   const name=(o.name||'Mesh')+(copies>1?' '+(i+1):'');parts.push({object:o,matrix,name});
  }
 });
 if(!parts.length||bounds.isEmpty())throw Error('No triangle mesh found in this file.');
 return {parts,bounds,triangles};
}
function textureUV(g,texture,index){const uv=g.getAttribute(texture.channel?'uv'+texture.channel:'uv');if(!uv)return null;const v=new THREE.Vector2().fromBufferAttribute(uv,index).applyMatrix3(texture.matrix);if(texture.flipY)v.y=1-v.y;return v;}
function prepareImportAtlas(parts){const entries=new Map(),wrap=v=>v===THREE.RepeatWrapping?'repeat':v===THREE.MirroredRepeatWrapping?'mirror':'clamp';for(const part of parts){const g=part.object.geometry;for(const mat of Array.isArray(part.object.material)?part.object.material:[part.object.material]){const t=mat?.map;if(!t||!g.getAttribute(t.channel?'uv'+t.channel:'uv'))continue;t.updateMatrix();let e=entries.get(t);if(!e){e={texture:t,image:t.image,min:[Infinity,Infinity],max:[-Infinity,-Infinity],wrapU:wrap(t.wrapS),wrapV:wrap(t.wrapT)};if(!e.image)throw Error('Texture image not loaded.');entries.set(t,e);}const uv=g.getAttribute(t.channel?'uv'+t.channel:'uv');for(let i=0;i<uv.count;i++){const v=textureUV(g,t,i);if(!v||!Number.isFinite(v.x)||!Number.isFinite(v.y))throw Error('Invalid texture coordinates.');e.min[0]=Math.min(e.min[0],v.x);e.min[1]=Math.min(e.min[1],v.y);e.max[0]=Math.max(e.max[0],v.x);e.max[1]=Math.max(e.max[1],v.y);}}}return makeColorAtlas([...entries.values()],textureLimit());}
function flattenImport(parts,pivot,factor){
 const atlas=prepareImportAtlas(parts),positions=[],normals=[],colors=[],uvs=[],indices=[];let recalcNormals=false;
 const pvec=new THREE.Vector3(),nvec=new THREE.Vector3(),defaultColor=new THREE.Color(0x2f9eb3);
 for(const part of parts){
  const m=part.object,g=m.geometry,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,i=g.index,available=i?i.count:p.count,start=g.drawRange.start||0,end=Math.min(available,Number.isFinite(g.drawRange.count)?start+g.drawRange.count:available),groups=[...g.groups].sort((a,b)=>a.start-b.start),matrix=part.matrix,normalMatrix=new THREE.Matrix3().getNormalMatrix(matrix),flip=matrix.determinant()<0,lookup=new Map();let group=0;
  recalcNormals ||= !n||m.isSkinnedMesh||!!m.morphTargetInfluences?.some(v=>v!==0);
  for(let offset=start;offset+2<end;offset+=3){
   while(group<groups.length&&offset>=groups[group].start+groups[group].count)group++;
   const materialIndex=groups[group]&&offset>=groups[group].start?groups[group].materialIndex:0;
   const mat=Array.isArray(m.material)?m.material[materialIndex]:m.material,base=mat?.color||defaultColor;
   const mapped=[];
   for(const k of [0,flip?2:1,flip?1:2]){
    const old=i?i.getX(offset+k):offset+k,key=old+':'+materialIndex;
    if(!lookup.has(key)){
     const id=positions.length/3;if(id>=MESH_MAX_VERTICES)throw Error('The file has too many mesh vertices.');
     lookup.set(key,id);
     if(m.isSkinnedMesh||m.morphTargetInfluences?.some(v=>v!==0))m.getVertexPosition(old,pvec);else pvec.fromBufferAttribute(p,old);
     pvec.applyMatrix4(matrix).sub(pivot).multiplyScalar(factor);
     if(!Number.isFinite(pvec.x)||!Number.isFinite(pvec.y)||!Number.isFinite(pvec.z))throw Error('The file contains invalid vertex coordinates.');
     positions.push(pvec.x,pvec.y,pvec.z);
     if(n)nvec.fromBufferAttribute(n,old).applyNormalMatrix(normalMatrix);else nvec.set(0,0,0);
     normals.push(Number.isFinite(nvec.x)?nvec.x:0,Number.isFinite(nvec.y)?nvec.y:0,Number.isFinite(nvec.z)?nvec.z:0);
     colors.push(THREE.MathUtils.clamp(base.r*(c?c.getX(old):1),0,1),THREE.MathUtils.clamp(base.g*(c?c.getY(old):1),0,1),THREE.MathUtils.clamp(base.b*(c?c.getZ(old):1),0,1));if(atlas){const entry=atlas.map.get(mat?.map),uv=entry?textureUV(g,mat.map,old):null;uvs.push(...(uv?atlasUV(uv.x,uv.y,entry,atlas.width,atlas.height):atlas.white));}
    }
    mapped.push(lookup.get(key));
   }
   if(new Set(mapped).size===3)indices.push(...mapped);
  }
 }
 if(indices.length<3||positions.length<9)throw Error('The imported mesh is empty.');
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));out.setIndex(new THREE.BufferAttribute(new Uint32Array(indices),1));
 if(recalcNormals)out.computeVertexNormals();
 let uniform=true;for(let i=3;i<colors.length&&uniform;i++)if(Math.abs(colors[i]-colors[i%3])>1e-6)uniform=false;
 const color=uniform?'#'+new THREE.Color(colors[0],colors[1],colors[2]).getHexString():'#ffffff';
 if(!uniform)out.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));if(atlas)out.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
 out.computeBoundingBox();out.computeBoundingSphere();return {geometry:out,color,appearance:atlas?{atlas:atlas.data}:null,downsampled:!!atlas?.downsampled};
}
async function importModelFile(file,companions=[]){
 if(importBusy||!file)return;
 const format=file.name.split('.').at(-1)?.toLowerCase();
 if(!['stl','obj','glb'].includes(format)){setStatus('Choose an STL, OBJ or GLB model file.');return;}
 if(!file.size||file.size>IMPORT_MAX_BYTES){setStatus('Choose a nonempty 3D model smaller than 50 MB.');return;}
 const fitSize=$('import-size')?.value==='fit',separate=!!$('import-separate')?.checked&&format!=='stl',temporary=[],fresh=[];let root=null,committed=false;
 importBusy=true;for(const id of ['import-model','import-quick'])if($(id))$(id).disabled=true;
 try{
  setStatus('Reading '+file.name+' locally…');
  root=await readImportedRoot(file,format,companions);const imported=collectImportParts(root),pivot=imported.bounds.getCenter(new THREE.Vector3()),size=imported.bounds.getSize(new THREE.Vector3()),span=Math.max(size.x,size.y,size.z);
  if(!Number.isFinite(span)||span<=0)throw Error('The model has no usable dimensions.');
  if(!fitSize&&span>10000)throw Error('The model is larger than the workspace supports at original size. Choose Fit longest side to 3 units.');
  if(!fitSize&&span<1e-7)throw Error('The model is too small at original size. Choose Fit longest side to 3 units.');
  const factor=fitSize?3/span:1,sets=separate?imported.parts.map(p=>[p]):[imported.parts];
  if(sets.length+models.children.length>150)throw Error('Too many separate mesh parts. Import as one object instead, or clear some scene objects.');
  setStatus('Preparing '+imported.triangles.toLocaleString()+' triangles…');await new Promise(r=>requestAnimationFrame(r));
  const flat=sets.map(part=>{const f=flattenImport(part,pivot,factor);temporary.push(f.geometry);return {name:part[0].name,...f};});
  const groupBox=new THREE.Box3();for(const f of flat)groupBox.union(f.geometry.boundingBox);
  if(fitSize){const actual=groupBox.getSize(new THREE.Vector3()),s=3/Math.max(actual.x,actual.y,actual.z);if(Number.isFinite(s)&&s>0){groupBox.makeEmpty();for(const f of flat){f.geometry.scale(s,s,s);f.geometry.computeBoundingBox();groupBox.union(f.geometry.boundingBox);}}}
  // Keep original dimensions and all relative part transforms, but place the
  // new model(s) next to existing scene objects, with the lowest point on y=0.
  const localCenter=groupBox.getCenter(new THREE.Vector3()),localSize=groupBox.getSize(new THREE.Vector3());
  models.updateMatrixWorld(true);const existing=new THREE.Box3().setFromObject(models,true);
  const gap=Math.max(.15,Math.max(localSize.x,localSize.y,localSize.z)*.08);
  const offset=new THREE.Vector3(existing.isEmpty()?-localCenter.x:existing.max.x+gap-groupBox.min.x,-groupBox.min.y,-localCenter.z);
  const base=file.name.replace(/\.[^.]+$/,'').slice(0,60)||'Imported model';let closed=0;
  for(const [i,f] of flat.entries()){
   const c=f.geometry.boundingBox.getCenter(new THREE.Vector3()),position=c.clone().add(offset);
   if([position.x,position.y,position.z].some(v=>!Number.isFinite(v)||Math.abs(v)>10000))throw Error('The model would be outside the editable workspace. Fit it to 3 units or clear the existing scene.');
   f.geometry.translate(-c.x,-c.y,-c.z);f.geometry.computeBoundingBox();f.geometry.computeBoundingSphere();
   const topology=checkMeshTopology(f.geometry);
   if(topology==='closed'){
    closed++;
    // Correct globally inward-facing closed shells before solid operations.
    if(meshVolume(f.geometry,true)<0){const idx=f.geometry.index,n=f.geometry.attributes.normal;for(let j=0;j+2<idx.count;j+=3){const b=idx.getX(j+1);idx.setX(j+1,idx.getX(j+2));idx.setX(j+2,b);}for(let j=0;j<n.count;j++)n.setXYZ(j,-n.getX(j),-n.getY(j),-n.getZ(j));}
   }
   const payload=encodeMesh(f.geometry),name=(separate?base+' · '+f.name:base).slice(0,80);
   const d={type:'mesh',name,color:f.color,detail:32,options:{},profile:'',mesh:payload,...(f.appearance?{appearance:f.appearance}:{}),importSource:{format,file:file.name.slice(0,160),topology},position:vec(position),rotation:[0,0,0],scale:[1,1,1]};
   fresh.push(makeMesh(d));
  }
  if(models.children.length+fresh.length>150)throw Error('Maximum 150 scene objects.');
  const payloadBytes=m=>{const d=m.userData.mesh;return d?d.positions.length+d.normals.length+d.indices.length+(d.colors?.length||0)+(d.uvs?.length||0)+(m.userData.appearance?.atlas?.length||0):0;};
  if([...models.children,...fresh].reduce((a,m)=>a+payloadBytes(m),0)>90_000_000)throw Error('The editable project would be too large. Remove some imported meshes first.');
  checkpoint();for(const m of fresh)models.add(m);committed=true;select(fresh[0]);updateStats();fit();
  setStatus('Imported '+file.name+' as '+fresh.length+' editable object'+(fresh.length===1?'':'s')+'. '+(flat.some(f=>f.appearance)?'Base-color textures retained. ':'')+(flat.some(f=>f.downsampled)?'Large textures resized for browser performance. ':'')+(closed===fresh.length?'Closed geometry: ready for Boolean modeling within detail limits.':'Some geometry is open or non-manifold; those parts can be edited but need repair before solid cuts.'));
 }catch(e){setStatus('Import failed: '+e.message);}
 finally{
  if(!committed)for(const m of fresh){m.geometry.dispose();disposeModelMaterials(m);}
  for(const g of temporary)g.dispose();releaseImport(root);importBusy=false;for(const id of ['import-model','import-quick'])if($(id))$(id).disabled=false;
 }
}
for(const id of ['import-model','import-quick'])$(id)?.addEventListener('click',()=>$('model-file')?.click());
$('model-file')?.addEventListener('change',async e=>{const files=[...e.target.files],main=files.filter(f=>/\.(?:obj|glb|stl)$/i.test(f.name));try{if(main.length!==1){setStatus('Select exactly one model and any OBJ material/image sidecars.');return;}if(files.reduce((n,f)=>n+f.size,0)>100_000_000){setStatus('Model and sidecars exceed 100 MB.');return;}await importModelFile(main[0],files.filter(f=>f!==main[0]));}finally{e.target.value='';}});

/* Solid constructive geometry. The BVH library is loaded only when needed,
   so the standard editor still works if the optional engine is unavailable. */
let csgModule;
function solidDescription(m){
 const t=m.userData.type,o=m.userData.options;
 if((m.userData.importSource||m.userData.repaired)&&checkMeshTopology(m.geometry)!=='closed')throw Error(m.name+' has open, non-manifold or inconsistently oriented surfaces. Use Mesh repair to inspect, clean, and close unintended openings before solid Boolean operations.');
 if(t==='tube'||t==='helix')throw Error(m.name+' is open-ended. Choose a closed solid such as a box, cylinder, sphere, torus or closed extrusion.');
 if(t==='torus'&&o.tube>=o.radius)throw Error(m.name+' has a self-intersecting torus profile. Set tube radius below major radius.');
 if(t==='cylinder'&&o.top===0&&o.bottom===0)throw Error(m.name+' has zero volume.');
 if(t==='lathe'){
  const p=parsePoints(m.userData.profile,2,2),a=p[0],b=p.at(-1);
  if(!(Math.abs(a[0])<1e-8&&Math.abs(b[0])<1e-8)&&!(Math.abs(a[0]-b[0])<1e-8&&Math.abs(a[1]-b[1])<1e-8))throw Error(m.name+' has an open lathe profile. Close both ends at radius 0 or make the first and last profile points identical.');
 }
}
function meshVolume(g,signed=false){
 const p=g.attributes.position,i=g.index,count=i?i.count:p.count,first=g.drawRange.start||0,end=Math.min(count,Number.isFinite(g.drawRange.count)?first+g.drawRange.count:count);let volume=0;
 for(let j=first;j+2<end;j+=3){
  const a=i?i.getX(j):j,b=i?i.getX(j+1):j+1,c=i?i.getX(j+2):j+2;
  const ax=p.getX(a),ay=p.getY(a),az=p.getZ(a),bx=p.getX(b),by=p.getY(b),bz=p.getZ(b),cx=p.getX(c),cy=p.getY(c),cz=p.getZ(c);
  volume+=ax*(by*cz-bz*cy)+ay*(bz*cx-bx*cz)+az*(bx*cy-by*cx);
 }
 return signed?volume/6:Math.abs(volume/6);
}
function prepareSolid(m,normalization,atlas){
 const g=m.geometry.clone(),matrix=new THREE.Matrix4().multiplyMatrices(normalization,m.matrixWorld);
 try{
  const det=matrix.determinant();if(!Number.isFinite(det)||det===0)throw Error(m.name+' has invalid scale.');
  g.applyMatrix4(matrix);g.clearGroups();
  colorAndUV(g,m,atlas);for(const attr of Object.keys(g.attributes))if(!['position','normal','color',...(atlas?['uv']:[])].includes(attr))g.deleteAttribute(attr);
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
  if(total>180000)throw Error('This selection exceeds the 180,000-triangle Boolean-operation limit. Use lower-detail models or combine in smaller steps.');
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
  const textureReady=await Promise.all(operands.filter(m=>m.userData.appearance).map(m=>m.userData.textureReady));if(textureReady.some(x=>!x))throw Error('A source texture failed to load.');if(before!==JSON.stringify(snapshot())||selection.some((m,i)=>m!==operands[i])||selection.length!==operands.length)throw Error('Scene changed while textures loaded.');const atlas=makeBooleanAtlas(operands),prepared=operands.map(m=>toBrush(prepareSolid(m,normalization,atlas)));
  const evaluator=new Evaluator();evaluator.attributes=['position','normal','color',...(atlas?['uv']:[])];evaluator.useGroups=false;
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
  const payload=encodeMesh(finalGeometry),d={type:'mesh',name:(base.name+(kind==='union'?' union':' cut')).slice(0,80),color:'#ffffff',detail:32,options:{},profile:'',mesh:payload,...(atlas?{appearance:atlas.appearance}:{}),position:vec(center),rotation:[0,0,0],scale:[1,1,1]};
  const mesh=makeMesh(d);
  checkpoint();select(null);for(const m of operands)disposeMesh(m);models.add(mesh);select(mesh);updateStats();fit();
  setStatus(kind==='union'?'Combined '+operands.length+' objects into one mesh. Undo restores the originals.':'Cut '+(operands.length-1)+' cutter'+(operands.length===2?'':'s')+' from '+base.name+'. Undo restores the originals.');
 }catch(e){setStatus('Boolean operation not completed: '+e.message);}
 finally{for(const brush of brushes)brush.disposeCacheData?.();for(const g of allocated)g.dispose();material.dispose();booleanBusy=false;updateBooleanControls();}
}
$('boolean-union')?.addEventListener('click',()=>runBoolean('union'));
$('boolean-subtract')?.addEventListener('click',()=>runBoolean('subtract'));

function refreshScaleControls(){
 const inScale=activeTransformMode==='scale',locked=scaleConstraintMode==='linked',mask=axisMask(scaleConstraintMode,scaleConstraintAxes);
 $('scale-strip').hidden=!inScale;$('scale-axis-options').hidden=!locked;
 for(const [i,a] of axes.entries()){
  transform['show'+a.toUpperCase()]=!inScale||!locked||mask[i];
  const field=$('scale-'+a);if(field)field.disabled=locked&&!mask[i];
  $('scale-link-'+a).disabled=!!transform.dragging;
 }
 $('scale-mode').disabled=!!transform.dragging;
 $('scale-apply').disabled=$('scale-factor').disabled=!selection.length||!!meshEdit||!!measureMode||repairBusy||booleanBusy||!!transform.dragging;
 $('scale-help').textContent=scaleConstraintMode==='uniform'?'All axes resize proportionally. Factor 2 doubles; 0.5 halves.':locked?'Checked axes resize together; unchecked axes stay unchanged.':'Drag individual axes or apply a factor to all axes (2 = double, 0.5 = half).';
}
function scaleEditAllowed(){if(!selection.length||meshEdit||measureMode||repairBusy||booleanBusy||transform.dragging){setStatus('Select objects and finish any active editing operation before scaling.');return false;}return true;}
function setAbsoluteScale(m,a,value){
 if(!scaleEditAllowed())return;
 try{
  const before=m.scale.toArray(),next=scaleFromValue(before,axes.indexOf(a),value,scaleConstraintMode,scaleConstraintAxes);
  if(next.every((v,i)=>v===before[i]))return;
  checkpoint();m.scale.fromArray(next);m.updateWorldMatrix(true,false);syncInspector();updateStats();setStatus('Scale updated.');
 }catch(e){setStatus('Scale not applied: '+e.message);}
}
function applyScaleFactor(){
 if(!scaleEditAllowed())return;
 const field=$('scale-factor'),factor=field.value.trim()===''?NaN:Number(field.value),mask=axisMask(scaleConstraintMode,scaleConstraintAxes);
 try{
  const changes=selection.map(m=>({m,before:m.scale.toArray(),next:scaledByFactor(m.scale.toArray(),mask,factor)}));
  if(changes.every(({before,next})=>next.every((v,i)=>v===before[i]))){setStatus('Scale is unchanged.');return;}
  checkpoint();for(const {m,next} of changes){m.scale.fromArray(next);m.updateWorldMatrix(true,false);}
  refreshSelection();updateStats();setStatus('Applied ×'+factor+' to '+changes.length+' object(s) on '+axes.filter((a,i)=>mask[i]).join('/').toUpperCase()+'.');
 }catch(e){setStatus('Scale not applied: '+e.message);}
}
$('scale-mode').addEventListener('change',()=>{scaleConstraintMode=$('scale-mode').value;refreshScaleControls();});
for(const [i,a] of axes.entries())$('scale-link-'+a).addEventListener('change',e=>{
 const next=scaleConstraintAxes.slice();next[i]=e.target.checked;
 if(!next.some(Boolean)){e.target.checked=true;setStatus('Keep at least one scale axis selected.');return;}
 scaleConstraintAxes=next;refreshScaleControls();
});
$('scale-apply').addEventListener('click',applyScaleFactor);
$('scale-factor').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();applyScaleFactor();}});
function setMode(m){if(measureMode)stopMeasure();if(meshEdit)leaveMeshEdit();activeTransformMode=m;transform.setMode(m);refreshScaleControls();for(const [id,mode] of [['move','translate'],['rotate','rotate'],['scale','scale']])$(id).setAttribute('aria-pressed',String(mode===m));}
for(const [id,m] of [['move','translate'],['rotate','rotate'],['scale','scale']])$(id).addEventListener('click',()=>setMode(m));$('snap').addEventListener('change',()=>{$('precision-snap').checked=$('snap').checked;updateSnapSettings();});
$('show-grid').addEventListener('change',()=>grid.visible=$('show-grid').checked);$('wireframe').addEventListener('change',()=>{for(const m of models.children){baseMat(m).wireframe=$('wireframe').checked;syncMaterialCommon(m);}});
let dragStart=null;
transform.addEventListener('dragging-changed',e=>{
 orbit.enabled=!e.value;
 if(e.value){
  dragStart=snapshot();
  scaleDrag=activeTransformMode==='scale'&&selected?{object:selected,start:selected.scale.toArray(),mode:scaleConstraintMode,checked:scaleConstraintAxes.slice()}:null;
 }else{
  scaleDrag=null;
  if(dragStart){if(JSON.stringify(dragStart)!==JSON.stringify(snapshot())){undoStack.push(dragStart);if(undoStack.length>40)undoStack.shift();redoStack=[];checkHistory();}dragStart=null;syncInspector();}
 }
 refreshScaleControls();
});
transform.addEventListener('objectChange',()=>{
 if(scaleDrag&&selected===scaleDrag.object){
  try{selected.scale.fromArray(scaleFromHandle(scaleDrag.start,selected.scale.toArray(),scaleDrag.mode,scaleDrag.checked,transform.axis));}
  catch(e){selected.scale.fromArray(scaleDrag.start);setStatus(e.message);}
  selected.updateWorldMatrix(true,false);
 }
 syncInspector();
});
/* Local base-color appearance, painting and physical calibration. */
/* Preserve images and UV islands; assign new, paintable UV space only to
   surfaces that did not exist on the input mesh. */
function textureLimit(){return Math.min(8192,renderer.capabilities.maxTextureSize||4096);}
function atlasData(canvas){const data=canvas.toDataURL('image/png');if(!validTextureData(data))throw Error('Result texture exceeds the project image budget. Original preserved.');return {atlas:data};}
function requireTextureImage(m){const image=baseMat(m).map?.image;if(!image?.width||!image?.height)throw Error('Texture is still loading. Try again once it is visible.');return image;}
function makeBooleanAtlas(operands){
 const textured=operands.filter(m=>m.userData.appearance);if(!textured.length)return null;const images=[],lookup=new Map(),byObject=new Map();for(const m of textured){const key=m.userData.appearance.atlas;let i=lookup.get(key);if(i===undefined){i=images.length;lookup.set(key,i);images.push(requireTextureImage(m));}byObject.set(m,i);}
 // Reuse an identical atlas without repacking where every operand already uses it.
 if(images.length===1&&textured.length===operands.length)return {appearance:{atlas:textured[0].userData.appearance.atlas},layout:null,byObject};
 for(const m of operands)if(!byObject.has(m)){const blank=document.createElement('canvas');blank.width=blank.height=256;const ctx=blank.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,256,256);byObject.set(m,images.length);images.push(blank);}const atlas=mergeAtlases(images,textureLimit());return {appearance:atlasData(atlas.canvas),layout:atlas,byObject};
}
function colorAndUV(g,m,atlas){
 const p=g.attributes.position,c=g.attributes.color,oldUV=g.attributes.uv,colors=new Float32Array(p.count*3),uvs=new Float32Array(p.count*2),tint=baseMat(m).color;
 const has=!!m.userData.appearance&&!!oldUV;
 for(let i=0;i<p.count;i++){colors.set([tint.r*(c?c.getX(i):1),tint.g*(c?c.getY(i):1),tint.b*(c?c.getZ(i):1)],i*3);if(atlas){let uv=atlas.layout?.white||[0,0];if(has)uv=atlas.layout?remapUV(oldUV.getX(i),oldUV.getY(i),atlas.layout.rects[atlas.byObject.get(m)],atlas.layout.width,atlas.layout.height):[oldUV.getX(i),oldUV.getY(i)];else if(oldUV&&atlas.layout&&atlas.byObject.has(m))uv=remapUV(THREE.MathUtils.clamp(oldUV.getX(i),0,1),THREE.MathUtils.clamp(oldUV.getY(i),0,1),atlas.layout.rects[atlas.byObject.get(m)],atlas.layout.width,atlas.layout.height);uvs.set(uv,i*2);}}
 g.setAttribute('color',new THREE.BufferAttribute(colors,3));if(atlas)g.setAttribute('uv',new THREE.BufferAttribute(uvs,2));
}
function addTextureIslands(g,m,faceList){
 const faces=[...new Set(faceList||[])];if(!faces.length)return null;const image=requireTextureImage(m),side=faces.length>4096?16:32,cols=Math.ceil(Math.sqrt(faces.length)),rows=Math.ceil(faces.length/cols),blank=document.createElement('canvas');blank.width=cols*side;blank.height=rows*side;const ctx=blank.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,blank.width,blank.height);
 const layout=mergeAtlases([image,blank],textureLimit()),appearance=atlasData(layout.canvas),old=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,idx=g.index,indices=Array.from(idx.array),positions=[],normals=[],colors=[],uvs=[];
 for(let i=0;i<p.count;i++){positions.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));if(c)colors.push(c.getX(i),c.getY(i),c.getZ(i));uvs.push(...remapUV(old?old.getX(i):0,old?old.getY(i):0,layout.rects[0],layout.width,layout.height));}
 faces.forEach((face,j)=>{if(face<0||face*3+2>=indices.length)return;const x=j%cols*side,y=Math.floor(j/cols)*side,tile=[[x+2,y+2],[x+side-2,y+2],[x+2,y+side-2]];for(let k=0;k<3;k++){const i=indices[face*3+k],id=positions.length/3;if(id>=MESH_MAX_VERTICES)throw Error('New UV islands exceed the editable vertex limit. Use a smaller operation.');positions.push(...positions.slice(i*3,i*3+3));normals.push(...normals.slice(i*3,i*3+3));if(c)colors.push(...colors.slice(i*3,i*3+3));uvs.push(...remapUV(tile[k][0]/blank.width,tile[k][1]/blank.height,layout.rects[1],layout.width,layout.height));indices[face*3+k]=id;}});
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));if(c)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(new THREE.BufferAttribute(new Uint32Array(indices),1));return appearance;
}
async function transferRepairUV(g,source,op){
 const {MeshBVH}=await import('three-mesh-bvh'),reference=source.clone();try{if(!reference.index)reference.setIndex(new THREE.BufferAttribute(Uint32Array.from({length:reference.attributes.position.count},(_,i)=>i),1));const tree=new MeshBVH(reference),rp=reference.attributes.position,ru=reference.attributes.uv,rc=reference.attributes.color,ri=reference.index,p=g.attributes.position,n=g.attributes.normal,idx=g.index,positions=[],normals=[],colors=[],uvs=[],newFaces=[],map=new Map(),indices=[],tri=new THREE.Triangle(),center=new THREE.Vector3(),hit={},v=new THREE.Vector3(),closest=new THREE.Vector3(),weights=new THREE.Vector3();
 reference.computeBoundingBox();const span=reference.boundingBox.getSize(new THREE.Vector3()).length();
 for(let face=0;face<idx.count/3;face++){const ids=[idx.getX(face*3),idx.getX(face*3+1),idx.getX(face*3+2)];center.set(0,0,0);for(const i of ids)center.add(v.fromBufferAttribute(p,i));center.multiplyScalar(1/3);const nearest=tree.closestPointToPoint(center,hit);if(!nearest||nearest.faceIndex===undefined)throw Error('Could not transfer source UV coordinates.');
  const src=[ri.getX(nearest.faceIndex*3),ri.getX(nearest.faceIndex*3+1),ri.getX(nearest.faceIndex*3+2)];tri.set(...src.map(i=>new THREE.Vector3().fromBufferAttribute(rp,i)));
  if(op==='fill'&&nearest.distance>span*.001)newFaces.push(face);
  for(const i of ids){v.fromBufferAttribute(p,i);tri.closestPointToPoint(v,closest);tri.getBarycoord(closest,weights);let w=weights.toArray();if(w.some(x=>!Number.isFinite(x)||x<-.001||x>1.001))w=[1,0,0];const u=w.reduce((sum,x,j)=>sum+x*ru.getX(src[j]),0),vv=w.reduce((sum,x,j)=>sum+x*ru.getY(src[j]),0),color=rc?[0,1,2].map(k=>w.reduce((sum,x,j)=>sum+x*(k===0?rc.getX(src[j]):k===1?rc.getY(src[j]):rc.getZ(src[j])),0)):null,key=i+':'+u.toFixed(8)+':'+vv.toFixed(8)+(color?':'+color.map(v=>v.toFixed(6)).join(','):'');
   let id=map.get(key);if(id===undefined){id=positions.length/3;if(id>=MESH_MAX_VERTICES)throw Error('UV transfer exceeds vertex limit. Original preserved.');map.set(key,id);positions.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i));uvs.push(u,vv);if(color)colors.push(...color.map(v=>THREE.MathUtils.clamp(v,0,1)));}indices.push(id);}
 }
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));if(rc)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));else g.deleteAttribute('color');g.setIndex(new THREE.BufferAttribute(new Uint32Array(indices),1));g.computeBoundingBox();g.computeBoundingSphere();return newFaces;
 }finally{reference.dispose();}
}
function textureFaceNeighbors(s){if(s.textureNeighbors)return s.textureNeighbors;const f=s.data.top.faces,adj=Array.from({length:f.length},()=>[]),edges=new Map();for(let i=0;i<f.length;i++)for(let k=0;k<3;k++){const a=f[i][k],b=f[i][(k+1)%3],key=Math.min(a,b)+','+Math.max(a,b),previous=edges.get(key);if(previous!==undefined){adj[i].push(previous);adj[previous].push(i);}else edges.set(key,i);}s.textureNeighbors=adj;return adj;}
function beginTextureStroke(e,hit){
 const s=meshEdit,m=s.object;if(!m.userData.appearance||!m.geometry.attributes.uv){setStatus('Select a textured model to paint its texture. Use vertex paint for untextured models.');return;}
 try{const image=requireTextureImage(m),canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;if(canvas.width*canvas.height>33554432)throw Error('This texture is too large for interactive painting. Original resolution retained.');const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);s.stroke={kind:'texture',canvas,ctx,pixels,originalImage:image,changed:0,pointerId:e.pointerId,lastX:e.clientX,lastY:e.clientY,radius:brushRadius()};baseMat(m).map.image=canvas;baseMat(m).map.needsUpdate=true;renderer.domElement.setPointerCapture(e.pointerId);dabTexture(hit);}
 catch(err){setStatus('Texture paint: '+err.message);}
}
function dabTexture(hit){
 const s=meshEdit,stroke=s?.stroke;if(!stroke||stroke.kind!=='texture'||!hit)return;const g=s.geometry,p=g.attributes.position,uv=g.attributes.uv,index=g.index,adj=textureFaceNeighbors(s),queue=[hit.face],seen=new Set(),brush=new THREE.Color($('paint-brush-color').value),srgb=brush.clone().convertLinearToSRGB(),rgb=[srgb.r*255,srgb.g*255,srgb.b*255],strength=Number($('mesh-brush-strength').value)/100,radius=stroke.radius,coverage=new Map();let changed=0;
 for(let j=0;j<queue.length;j++){const face=queue[j];if(seen.has(face))continue;seen.add(face);const ids=[0,1,2].map(k=>index?index.getX(face*3+k):face*3+k),verts=ids.map(i=>new THREE.Vector3().fromBufferAttribute(p,i)),tri=new THREE.Triangle(...verts);if(tri.closestPointToPoint(hit.point,new THREE.Vector3()).distanceTo(hit.point)>radius)continue;const coords=ids.map(i=>[uv.getX(i),uv.getY(i)]);changed+=paintTriangle(stroke.pixels.data,stroke.canvas.width,stroke.canvas.height,coords,verts.map(v=>v.toArray()),hit.point.toArray(),radius,strength,rgb,$('texture-paint-mode').value,coverage);for(const next of adj[face]||[])if(!seen.has(next))queue.push(next);}
 if(changed){stroke.changed+=changed;stroke.ctx.putImageData(stroke.pixels,0,0);baseMat(s.object).map.needsUpdate=true;}showBrush(hit,{hits:[],expected:0});
}
function cancelTextureStroke(s,stroke){baseMat(s.object).map.image=stroke.originalImage;baseMat(s.object).map.needsUpdate=true;}
function finishTextureStroke(s,stroke){if(!stroke.changed){cancelTextureStroke(s,stroke);setStatus('No texture pixels affected. This surface may not have a usable UV island.');return;}try{const appearance={...atlasData(stroke.canvas),...(s.object.userData.appearance?.layout?{layout:s.object.userData.appearance.layout}:{})};checkpoint();s.object.userData.appearance=appearance;s.object.userData.textureReady=Promise.resolve(true);baseMat(s.object).map.image=stroke.canvas;baseMat(s.object).map.needsUpdate=true;setStatus('Texture painted at its existing resolution. Undo restores the previous image.');}catch(e){cancelTextureStroke(s,stroke);setStatus('Texture paint cancelled: '+e.message);}}

function assignAppearance(m,appearance){
 if(!validTextureData(appearance?.atlas)||!m.geometry.attributes.uv)return;
 const tex=new THREE.Texture(),image=new Image();tex.colorSpace=THREE.SRGBColorSpace;tex.flipY=false;tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;
 baseMat(m).map=tex;baseMat(m).needsUpdate=true;syncMaterialCommon(m);m.userData.appearance={atlas:appearance.atlas,...(validRegionLayout(appearance.layout,m.geometry)?{layout:appearance.layout}:{})};m.userData.textureReady=new Promise(resolve=>{image.onload=()=>{tex.image=image;tex.needsUpdate=true;resolve(true);};image.onerror=()=>resolve(false);image.src=appearance.atlas;});if(m.userData.materialStyle)rebuildMaterialStyle(m);
}
function clearAppearance(m){baseMat(m).map?.dispose();baseMat(m).map=null;syncMaterialCommon(m);delete m.userData.appearance;delete m.userData.textureReady;baseMat(m).needsUpdate=true;}

/* Face-index material regions; color atlas is shared across materials. */
function materialList(m){return Array.isArray(m.material)?m.material:[m.material];}
function baseMat(m){return materialList(m)[0];}
function activeModelMaterials(m){return Array.isArray(m.material)?[...new Set(m.geometry.groups.filter(g=>g.count>0).map(g=>m.material[g.materialIndex]))]:[m.material];}
function syncMaterialCommon(m){const b=baseMat(m);for(const mat of materialList(m)){mat.color=b.color;mat.map=b.map;mat.vertexColors=b.vertexColors;mat.wireframe=b.wireframe;mat.needsUpdate=true;}}
function disposeModelMaterials(m){const list=materialList(m),textures=new Set();for(const mat of list){if(mat.map)textures.add(mat.map);if(mat.normalMap)textures.add(mat.normalMap);mat.dispose();}for(const t of textures)t.dispose();}
function materialDefaults(){return {roughness:.57,metalness:.07,opacity:1,strength:1,repeatU:1,repeatV:1,kind:'normal'};}
function cleanStyle(r){r=r||{};return {roughness:number(r.roughness,0,1,.57),metalness:number(r.metalness,0,1,.07),opacity:number(r.opacity,0,1,1),strength:number(r.strength,0,4,1),repeatU:number(r.repeatU,.1,8,1),repeatV:number(r.repeatV,.1,8,1),kind:r.kind==='height'?'height':'normal',...(validTextureData(r.map)?{map:r.map}:{})};}
function cleanMaterialState(state,g){const count=(g.index?.count||g.attributes.position.count)/3,seen=new Set(),regions=[];for(const r of (Array.isArray(state?.regions)?state.regions.slice(0,64):[])){if(!r||!Array.isArray(r.faces))continue;const faces=[...new Set(r.faces.filter(i=>Number.isInteger(i)&&i>=0&&i<count&&!seen.has(i)))];if(!faces.length)continue;for(const i of faces)seen.add(i);regions.push({id:String(r.id||'m'+regions.length).slice(0,80),name:String(r.name||'Material '+(regions.length+1)).slice(0,60),faces,style:cleanStyle(r.style)});}return {base:cleanStyle(state?.base),regions};}
function packMaterialState(state,lookup,textures){const pack=r=>{if(!r.map)return {...r};let id=lookup.get(r.map);if(!id){id='texture'+(lookup.size+1);lookup.set(r.map,id);textures[id]=r.map;}const {map,...rest}=r;return {...rest,texture:id};};return {base:pack(state.base),regions:state.regions.map(r=>({...r,style:pack(r.style)}))};}
function unpackMaterialState(state,textures){const unpack=r=>cleanStyle({...r,map:r?.map||textures?.[r?.texture]});return {base:unpack(state?.base),regions:(Array.isArray(state?.regions)?state.regions.slice(0,64):[]).filter(r=>r&&typeof r==='object').map(r=>({...r,style:unpack(r.style)}))};}
function materialOwnerGroups(count,regions){const owner=new Uint16Array(count);regions.forEach((r,i)=>{for(const f of r.faces)owner[f]=i+1;});const groups=[];for(let start=0;start<count;){let end=start+1;while(end<count&&owner[end]===owner[start])end++;groups.push([start*3,(end-start)*3,owner[start]]);start=end;}return groups;}
function uvRegionBounds(g,faces){const uv=g.attributes.uv;if(!uv)return null;const index=g.index,count=(index?.count||uv.count)/3,min=[Infinity,Infinity],max=[-Infinity,-Infinity];const visit=f=>{for(let k=0;k<3;k++){const j=index?index.getX(f*3+k):f*3+k,u=uv.getX(j),v=uv.getY(j);min[0]=Math.min(min[0],u);min[1]=Math.min(min[1],v);max[0]=Math.max(max[0],u);max[1]=Math.max(max[1],v);}};if(faces)faces.forEach(visit);else for(let f=0;f<count;f++)visit(f);if(!Number.isFinite(min[0]))return null;return {min,span:max.map((v,i)=>Math.max(v-min[i],1e-5))};}
function setupSurface(mat,style,m,faces){
 mat.roughness=style.roughness;mat.metalness=style.metalness;mat.opacity=style.opacity;mat.transparent=style.opacity<.999;mat.depthWrite=!mat.transparent;mat.normalScale.set(style.strength,style.strength);mat.normalMap?.dispose();mat.normalMap=null;
 if(!style.map||!m.geometry.attributes.uv)return null;const bounds=uvRegionBounds(m.geometry,faces);if(!bounds)return null;const tex=new THREE.Texture(),image=new Image();tex.colorSpace=THREE.NoColorSpace;tex.flipY=!m.userData.appearance;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(style.repeatU/bounds.span[0],style.repeatV/bounds.span[1]);tex.offset.set(-bounds.min[0]*tex.repeat.x,-bounds.min[1]*tex.repeat.y);tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;mat.normalMap=tex;mat.needsUpdate=true;
 return new Promise(resolve=>{image.onload=()=>{tex.image=image;tex.needsUpdate=true;resolve(true);};image.onerror=()=>resolve(false);image.src=style.map;});
}
function rebuildMaterialStyle(m){
 const state=m.userData.materialStyle;if(!state)return;const old=materialList(m),base=old[0],g=m.geometry,clean=cleanMaterialState(state,g);m.userData.materialStyle=clean;
 for(const mat of old.slice(1)){mat.normalMap?.dispose();mat.dispose();}const list=[base],promises=[],apply=(mat,style,faces)=>{const task=setupSurface(mat,style,m,faces);if(task)promises.push(task);mat.needsUpdate=true;};
 apply(base,clean.base,null);g.clearGroups();
 for(const r of clean.regions){const mat=new THREE.MeshStandardMaterial({color:base.color,side:base.side,map:base.map,vertexColors:base.vertexColors,wireframe:base.wireframe});mat.name=r.name;mat.color=base.color;apply(mat,r.style,r.faces);list.push(mat);}
 if(list.length>1){const count=(g.index?.count||g.attributes.position.count)/3;for(const [start,n,owner] of materialOwnerGroups(count,clean.regions))g.addGroup(start,n,owner);m.material=list;}else m.material=base;
 m.userData.materialReady=promises;syncMaterialCommon(m);
}
function sameMaterialFaceOrder(a,b){const n=a.index?.count||a.attributes.position.count;if(n!==(b.index?.count||b.attributes.position.count))return false;const map=new Map(),reverse=new Map();for(let i=0;i<n;i++){const x=a.index?a.index.getX(i):i,y=b.index?b.index.getX(i):i;if(map.has(x)&&map.get(x)!==y||reverse.has(y)&&reverse.get(y)!==x)return false;map.set(x,y);reverse.set(y,x);}return true;}
function resetMaterialRegions(m,keep=false){if(!m.userData.materialStyle)return;if(!keep)m.userData.materialStyle={base:m.userData.materialStyle.base,regions:[]};rebuildMaterialStyle(m);}
function heightToNormalPixels(p,w,h){const out=new Uint8ClampedArray(w*h*4),v=(x,y)=>{const j=4*(Math.max(0,Math.min(h-1,y))*w+Math.max(0,Math.min(w-1,x)));return (.2126*p[j]+.7152*p[j+1]+.0722*p[j+2])/255;};for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(v(x+1,y)-v(x-1,y))*2,dy=(v(x,y+1)-v(x,y-1))*2,len=Math.hypot(dx,dy,1),i=4*(y*w+x);out[i]=255*(.5-.5*dx/len);out[i+1]=255*(.5+.5*dy/len);out[i+2]=255*(.5+.5/len);out[i+3]=255;}return out;}
const surfaceDrafts=new WeakMap(),surfaceDisplayed=new WeakMap();let surfaceActiveObject=null;
function surfaceFaces(){return meshEdit?.object===selected&&meshEdit.mode==='face'?[...meshEdit.picks.values()].map(p=>p.face).sort((a,b)=>a-b):[];}
function currentSurface(){return selected?.userData.materialStyle?.base||materialDefaults();}
function fillSurfaceControls(style){const r=cleanStyle(style);for(const [id,val] of Object.entries({'material-roughness':r.roughness,'material-gloss':Number((1-r.roughness).toFixed(3)),'material-metal':r.metalness,'material-opacity':r.opacity,'material-strength':r.strength,'material-repeat-u':r.repeatU,'material-repeat-v':r.repeatV,'material-map-kind':r.kind}))$(id).value=val;if(selected)surfaceDrafts.set(selected,{map:r.map||null,kind:r.kind});refreshMaterialUI();}
function refreshMaterialUI(){
 const target=$('material-target');if(!target)return;if(surfaceActiveObject!==selected){surfaceActiveObject=selected;if(selected){target.value='whole';$('material-name').value='';fillSurfaceControls(currentSurface());return;}}const disabled=!selected||repairBusy||booleanBusy;
 $('material-open').disabled=disabled;$('material-fields').disabled=disabled;const active=target.value==='faces',faces=surfaceFaces(),regions=selected?.userData.materialStyle?.regions||[],list=$('material-regions'),old=list.value,d=selected&&surfaceDrafts.get(selected);
 $('material-region-tools').hidden=!active;$('material-selection').textContent=faces.length?faces.length+' faces selected.':'Select faces or load a material region.';
 const sig=JSON.stringify(regions.map(r=>[r.id,r.name,r.faces.length]));if(sig!==list.dataset.signature){list.replaceChildren(new Option('Choose region',''));for(const r of regions)list.add(new Option(r.name+' ('+r.faces.length+' faces)',r.id));list.value=old;list.dataset.signature=sig;}
 $('material-load').disabled=!list.value||disabled;$('material-apply').disabled=disabled||(active&&!faces.length);$('material-map-preview-wrap').hidden=!d?.map;const preview=$('material-map-preview');if(d?.map){if(preview.getAttribute('src')!==d.map)preview.src=d.map;$('material-map-info').textContent=d.kind==='height'?'Height converted to tangent-space normal map':'RGB normal map';}else preview.removeAttribute('src');
 if($('mesh-material-open'))$('mesh-material-open').disabled=!faces.length||disabled;
}
function openSurface(faces=false){if(!selected)return;if(faces){if(!meshEdit||meshEdit.mode!=='face')selectRegionFaces([]);$('material-target').value='faces';$('mesh-edit-multi').checked=true;}else $('material-target').value='whole';if(!surfaceDisplayed.has(selected)||!faces){surfaceDisplayed.set(selected,true);fillSurfaceControls(currentSurface());}showWorkspacePanel('tools');const panel=$('material-panel');panel.open=true;panel.scrollIntoView({block:'nearest'});refreshMaterialUI();}
async function uploadSurfaceMap(file){if(!selected||!file)return;const m=selected,kind=$('material-map-kind').value;try{if(file.size>20_000_000||!(/\.(png|jpe?g|webp)$/i.test(file.name)||['image/png','image/jpeg','image/webp'].includes(file.type)))throw Error('Choose PNG, JPEG or WebP up to 20 MB.');const src=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Could not read image'));reader.readAsDataURL(file);});const image=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Could not decode image'));i.src=src;});if(!models.children.includes(m))return;
 const w=image.naturalWidth,h=image.naturalHeight;if(w*h>16777216||Math.max(w,h)>textureLimit())throw Error('Detail map exceeds device limit. Choose a smaller image.');const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);if(kind==='height'){const pixels=ctx.getImageData(0,0,w,h);pixels.data.set(heightToNormalPixels(pixels.data,w,h));ctx.putImageData(pixels,0,0);}const map=canvas.toDataURL('image/png');if(!validTextureData(map))throw Error('Detail image exceeds project budget.');surfaceDrafts.set(m,{map,kind});if(selected===m){refreshMaterialUI();setStatus('Detail map ready. Apply material to preview.');}
 }catch(e){setStatus('Detail map: '+e.message);}}
function generatedDetailUV(source){const p=source.attributes.position,n=source.attributes.normal,c=source.attributes.color,idx=source.index,count=idx?.count||p.count;source.computeBoundingBox();const bounds={min:source.boundingBox.min.toArray(),max:source.boundingBox.max.toArray()},pos=[],norm=[],colors=[],uv=[],indices=[],map=new Map();for(let i=0;i<count;i+=3){const ids=[0,1,2].map(k=>idx?idx.getX(i+k):i+k),points=ids.map(j=>[p.getX(j),p.getY(j),p.getZ(j)]),coords=projectTextureTriangle(points,null,'box',bounds);for(let k=0;k<3;k++){const j=ids[k],q=coords[k],key=j+':'+q.join(':');let vi=map.get(key);if(vi===undefined){vi=pos.length/3;if(vi>=MESH_MAX_VERTICES)throw Error('Projected UVs exceed vertex limit.');map.set(key,vi);pos.push(...points[k]);norm.push(n.getX(j),n.getY(j),n.getZ(j));uv.push(q[0],1-q[1]);if(c)colors.push(c.getX(j),c.getY(j),c.getZ(j));}indices.push(vi);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(c)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(indices),1));g.computeBoundingBox();g.computeBoundingSphere();return g;}
function applySurface(){
 if(!selected||repairBusy||booleanBusy)return;const m=selected,regional=$('material-target').value==='faces',faces=regional?surfaceFaces():[],draft=surfaceDrafts.get(m),old=m.userData.materialStyle||{base:materialDefaults(),regions:[]};if(regional&&!faces.length)return;
 let g;try{const read=(id,min,max)=>{const v=Number($(id).value);if(!$(id).value||!Number.isFinite(v)||v<min||v>max)throw Error('Enter material values within their allowed ranges.');return v;};
 const style={roughness:read('material-roughness',0,1),metalness:read('material-metal',0,1),opacity:read('material-opacity',0,1),strength:read('material-strength',0,4),repeatU:read('material-repeat-u',.1,8),repeatV:read('material-repeat-v',.1,8),kind:draft?.kind||'normal',...(draft?.map?{map:draft.map}:{})};
 let state;if(regional){const set=new Set(faces),prior=old.regions.find(r=>r.faces.length===faces.length&&r.faces.every(i=>set.has(i))),regions=old.regions.map(r=>({...r,faces:r.faces.filter(i=>!set.has(i))})).filter(r=>r.faces.length);if(regions.length>=64)throw Error('Maximum 64 separate material regions.');regions.push({id:prior?.id||'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),name:$('material-name').value.trim().slice(0,60)||prior?.name||'Material '+(regions.length+1),faces,style});state={base:old.base,regions};}else state={base:style,regions:[]};
 if(style.map&&!m.geometry.attributes.uv){g=generatedDetailUV(m.geometry);if(meshEdit)leaveMeshEdit();setAppearanceGeometry(m,g,baseMat(m).color.getHex(),false);g=null;}else checkpoint();
 m.userData.materialStyle=cleanMaterialState(state,m.geometry);rebuildMaterialStyle(m);if(regional){selectRegionFaces(faces);$('material-regions').value=m.userData.materialStyle.regions.at(-1).id;}refreshMaterialUI();refreshList();setStatus(regional?'Material applied to '+faces.length+' faces. Other regions preserved.':'Material applied to entire object. Export GLB to retain the surface properties.');
 }catch(e){g?.dispose();setStatus('Material: '+e.message);}
}
$('material-open').addEventListener('click',()=>openSurface());$('mesh-material-open').addEventListener('click',()=>openSurface(true));
$('material-target').addEventListener('change',()=>{if($('material-target').value==='faces')openSurface(true);else{fillSurfaceControls(currentSurface());refreshMaterialUI();}});
$('material-pick').addEventListener('click',()=>{if(!meshEdit||meshEdit.mode!=='face')selectRegionFaces([]);$('mesh-edit-multi').checked=true;host.scrollIntoView({block:'nearest'});});
$('material-regions').addEventListener('change',refreshMaterialUI);
$('material-load').addEventListener('click',()=>{const r=selected?.userData.materialStyle?.regions.find(r=>r.id===$('material-regions').value);if(!r)return;$('material-target').value='faces';$('material-name').value=r.name;selectRegionFaces(r.faces);fillSurfaceControls(r.style);setStatus('Material region loaded. Adjust settings and Apply.');});
$('material-roughness').addEventListener('input',()=>{$('material-gloss').value=Number((1-Number($('material-roughness').value)).toFixed(3));});$('material-gloss').addEventListener('input',()=>{$('material-roughness').value=Number((1-Number($('material-gloss').value)).toFixed(3));});
$('material-map-file').addEventListener('change',e=>{const file=e.target.files[0];e.target.value='';uploadSurfaceMap(file);});$('material-clear-map').addEventListener('click',()=>{if(selected){surfaceDrafts.set(selected,{map:null,kind:$('material-map-kind').value});refreshMaterialUI();}});$('material-apply').addEventListener('click',applySurface);

const textureDrafts=new WeakMap();

function regionFaces(){
 return meshEdit?.object===selected&&meshEdit.mode==='face'&&!meshEdit.stroke?[...meshEdit.picks.values()].map(p=>p.face).sort((a,b)=>a-b):[];
}
function validRegionLayout(layout,g){
 if(!layout||!Array.isArray(layout.regions)||layout.regions.length>64)return false;
 const count=(g.index?.count||g.attributes.position.count)/3,rect=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isInteger)&&r[0]>=0&&r[1]>=0&&r[2]>0&&r[3]>0&&r[0]+r[2]<=8192&&r[1]+r[3]<=8192;
 if(layout.base!==null&&!rect(layout.base))return false;
 const seen=new Set(),ids=new Set();for(const r of layout.regions){if(!r||typeof r.id!=='string'||r.id.length>80||ids.has(r.id)||typeof r.name!=='string'||r.name.length>60||!rect(r.rect)||!rect(r.source)||r.source[0]+r.source[2]>r.rect[2]||r.source[1]+r.source[3]>r.rect[3]||!Array.isArray(r.faces)||!r.faces.length||r.faces.length>count)return false;ids.add(r.id);for(const i of r.faces){if(!Number.isInteger(i)||i<0||i>=count||seen.has(i))return false;seen.add(i);}}
 return layout.base!==null||seen.size===count;
}
function selectRegionFaces(ids){
 if(!meshEdit)enterMeshEdit();if(!meshEdit)return;meshEdit.mode='face';meshEdit.picks.clear();
 for(const i of ids){const face=meshEdit.data.top.faces[i];if(face&&new Set(face).size===3)meshEdit.picks.set('f'+i,{key:'f'+i,ids:face,face:i});}
 updateEditPanel();
}
function openFaceTextures(){if(!selected)return;if(!meshEdit||meshEdit.mode!=='face')selectRegionFaces([]);$('texture-target').value='faces';$('mesh-edit-multi').checked=true;openAppearance();refreshTextureUpload();}
function refreshTextureRegionUI(){
 const target=$('texture-target');if(!target)return;const active=target.value==='faces',faces=regionFaces(),regions=selected?.userData.appearance?.layout?.regions||[],list=$('texture-region-list'),old=list.value;
 $('texture-region-tools').hidden=!active;
 if(list.dataset.signature!==JSON.stringify(regions.map(r=>[r.id,r.name,r.faces.length]))){list.replaceChildren(new Option('Choose a region',''));for(const r of regions)list.add(new Option(r.name+' ('+r.faces.length+' faces)',r.id));list.value=old;list.dataset.signature=JSON.stringify(regions.map(r=>[r.id,r.name,r.faces.length]));}
 $('texture-use-region').disabled=!active||!list.value;
 $('texture-region-status').textContent=faces.length?faces.length+' triangular faces selected. Apply affects only these faces.':'Select faces on the model, or load a saved region.';
 $('texture-apply').disabled=!selected||!textureDrafts.get(selected)?.image||repairBusy||booleanBusy||(active&&!faces.length);
}
function cropTexture(image,rect){const [x,y,w,h]=rect;if(x+w>image.width||y+h>image.height)throw Error('Texture region bounds are invalid.');const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(image,x,y,w,h,0,0,w,h);return canvas;}
const regionRect=r=>[r.x,r.y,r.width,r.height];
function readRegionSettings(r){const s=r?.settings||{};return {projection:['box','xy','xz','yz','cylinder','sphere'].includes(s.projection)?s.projection:'box',wrap:['repeat','mirror','clamp'].includes(s.wrap)?s.wrap:'repeat',repeatU:number(s.repeatU,.1,8,1),repeatV:number(s.repeatV,.1,8,1),offsetU:number(s.offsetU,-4,4,0),offsetV:number(s.offsetV,-4,4,0),rotation:number(s.rotation,-180,180,0),keepColors:!!s.keepColors};}
function showRegionSettings(r){const s=readRegionSettings(r);for(const [id,v] of Object.entries({'texture-projection':s.projection,'texture-wrap':s.wrap,'texture-repeat-u':s.repeatU,'texture-repeat-v':s.repeatV,'texture-offset-u':s.offsetU,'texture-offset-v':s.offsetV,'texture-rotation':s.rotation}))$(id).value=v;$('texture-keep-colors').checked=s.keepColors;}
async function loadTextureRegion(){
 const m=selected,r=m?.userData.appearance?.layout?.regions.find(r=>r.id===$('texture-region-list').value);if(!r)return;
 try{const geom=m.geometry;if(!(await m.userData.textureReady)||selected!==m||m.geometry!==geom)throw Error('Selection or image changed.');
 const image=requireTextureImage(m),rect=[r.rect[0]+r.source[0],r.rect[1]+r.source[1],r.source[2],r.source[3]],canvas=cropTexture(image,rect),data=canvas.toDataURL('image/png');
 const src=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Could not load region image'));i.src=data;});
 if(selected!==m||m.geometry!==geom)throw Error('Selection changed.');
 textureDrafts.set(m,{image:src,name:r.name,geometry:geom,baseUV:initialTextureUV(m),regionId:r.id});$('texture-target').value='faces';$('texture-region-name').value=r.name;selectRegionFaces(r.faces);showRegionSettings(r);refreshTextureUpload();setStatus('Region loaded. Adjust its settings and Apply to update only the selected faces.');
 }catch(e){setStatus('Load region: '+e.message);}
}
function mappedRegionGeometry(m,d,settings,faces){
 const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,uv=g.attributes.uv,idx=g.index,count=(idx?idx.count:p.count)/3,selectedFaces=new Set(faces);
 if(!faces.length||faces.some(i=>!Number.isInteger(i)||i<0||i>=count))throw Error('Select valid faces first.');
 if(count>MESH_MAX_TRIANGLES)throw Error('Mesh exceeds editable limit.');
 const sourceImage=m.userData.appearance?requireTextureImage(m):null,oldLayout=m.userData.appearance?.layout,layout=validRegionLayout(oldLayout,g)?oldLayout:null;
 const baseImage=sourceImage||document.createElement('canvas');if(!sourceImage){baseImage.width=baseImage.height=16;const ctx=baseImage.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,16,16);}
 const baseRect=layout?layout.base:[0,0,baseImage.width,baseImage.height],oldRegions=layout?.regions||[],owners=new Map();
 for(const r of oldRegions)for(const f of r.faces)owners.set(f,r);
 const matching=oldRegions.find(r=>r.faces.length===faces.length&&r.faces.every(f=>selectedFaces.has(f))),remaining=oldRegions.map(r=>({...r,faces:r.faces.filter(f=>!selectedFaces.has(f))})).filter(r=>r.faces.length);
 if(remaining.length>=64)throw Error('Region limit reached. Combine selected regions or replace the entire texture.');
 const pointsFor=i=>[0,1,2].map(k=>{const j=idx?idx.getX(i*3+k):i*3+k;return [p.getX(j),p.getY(j),p.getZ(j)];});
 const bounds={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};for(const i of faces)for(const q of pointsFor(i))for(let a=0;a<3;a++){bounds.min[a]=Math.min(bounds.min[a],q[a]);bounds.max[a]=Math.max(bounds.max[a],q[a]);}
 const coords=new Map(),min=[Infinity,Infinity],max=[-Infinity,-Infinity];for(const i of faces){const mapped=projectTextureTriangle(pointsFor(i),null,settings.projection,bounds).map(v=>transformTextureUV(v,settings));coords.set(i,mapped);for(const v of mapped)for(let a=0;a<2;a++){min[a]=Math.min(min[a],v[a]);max[a]=Math.max(max[a],v[a]);}}
 const key={},newAtlas=makeColorAtlas([{texture:key,image:d.image,min,max,wrapU:settings.wrap,wrapV:settings.wrap}],textureLimit()),entry=newAtlas.map.get(key),tile=cropTexture(newAtlas.canvas,[entry.x,entry.y,entry.width,entry.height]),images=[],slots=new Map();
 const needBase=faces.length+remaining.reduce((n,r)=>n+r.faces.length,0)<count;
 if(needBase){if(!baseRect)throw Error('Missing base texture.');slots.set('base',images.length);images.push(cropTexture(baseImage,baseRect));}
 for(const r of remaining){slots.set(r.id,images.length);images.push(cropTexture(baseImage,r.rect));}
 const newSlot=images.length;images.push(tile);const packed=mergeAtlases(images,textureLimit()),newRect=packed.rects[newSlot],appearance=atlasData(packed.canvas),name=$('texture-region-name').value.trim().slice(0,60)||matching?.name||d.name.slice(0,60)||'Texture region',id=matching?.id||'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
 const records=remaining.map(r=>({...r,rect:regionRect(packed.rects[slots.get(r.id)])}));records.push({id,name,faces:faces.slice(),rect:regionRect(newRect),source:[-entry.u.start*d.image.naturalWidth,-entry.v.start*d.image.naturalHeight,d.image.naturalWidth,d.image.naturalHeight],settings:{...settings}});
 appearance.layout={base:needBase?regionRect(packed.rects[slots.get('base')]):null,regions:records};
 const positions=[],normals=[],colors=[],uvs=[],indices=[],lookup=new Map(),tint=baseMat(m).color;
 for(let i=0;i<count;i++){const active=selectedFaces.has(i),owner=owners.get(i),old=owner?.rect||baseRect,rect=active?newRect:packed.rects[slots.get(owner?.id||'base')];
 for(let k=0;k<3;k++){const j=idx?idx.getX(i*3+k):i*3+k;let v;
 if(active){const raw=coords.get(i)[k];v=[(raw[0]-entry.u.start)/(entry.u.end-entry.u.start),(raw[1]-entry.v.start)/(entry.v.end-entry.v.start)];}
 else if(sourceImage&&uv)v=[(uv.getX(j)*baseImage.width-old[0])/old[2],(uv.getY(j)*baseImage.height-old[1])/old[3]];else v=[.5,.5];
 const mapped=remapUV(v[0],v[1],rect,packed.width,packed.height),col=active&&!settings.keepColors?[1,1,1]:[tint.r*(c?c.getX(j):1),tint.g*(c?c.getY(j):1),tint.b*(c?c.getZ(j):1)],key=j+':'+mapped.map(x=>x.toFixed(9)).join(':')+':'+col.join(':');let vi=lookup.get(key);
 if(vi===undefined){vi=positions.length/3;if(vi>=MESH_MAX_VERTICES)throw Error('Texture seams exceed the editable vertex limit.');lookup.set(key,vi);positions.push(p.getX(j),p.getY(j),p.getZ(j));normals.push(n.getX(j),n.getY(j),n.getZ(j));colors.push(...col);uvs.push(...mapped);}indices.push(vi);}
 }
 const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));out.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));out.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));out.setIndex(new THREE.BufferAttribute(new Uint32Array(indices),1));out.computeBoundingBox();out.computeBoundingSphere();return {g:out,appearance,id};
}
$('texture-target').addEventListener('change',()=>{if($('texture-target').value==='faces')openFaceTextures();else refreshTextureUpload();});
$('texture-pick-faces').addEventListener('click',()=>{if(!meshEdit||meshEdit.mode!=='face')selectRegionFaces([]);$('mesh-edit-multi').checked=true;host.scrollIntoView({block:'nearest'});setStatus('Select triangular faces. Add to selection is enabled. Use Grow face selection for a larger patch.');});
$('texture-region-list').addEventListener('change',refreshTextureRegionUI);$('texture-use-region').addEventListener('click',loadTextureRegion);
$('mesh-texture-open').addEventListener('click',openFaceTextures);
$('mesh-texture-grow').addEventListener('click',()=>{const faces=regionFaces();if(!faces.length)return;const adj=textureFaceNeighbors(meshEdit),grown=new Set(faces);for(const i of faces)for(const j of adj[i]||[])grown.add(j);selectRegionFaces(grown);});

function refreshTextureUpload(){
 const d=selected&&textureDrafts.get(selected),preview=$('texture-preview'),available=!!d?.image;
 $('texture-source').hidden=!available;$('texture-info').textContent=available?d.name+' · '+d.image.naturalWidth+' × '+d.image.naturalHeight+' px':'';
 if(available){if(preview.getAttribute('src')!==d.image.src)preview.src=d.image.src;}else preview.removeAttribute('src');
 $('texture-apply').disabled=!available||repairBusy||booleanBusy||!!d?.loading;
 const hasUV=$('texture-target').value!=='faces'&&!!(d&&d.geometry===selected?.geometry?d.baseUV:selected?.geometry.attributes.uv);
 const opt=$('texture-projection').querySelector('option[value="existing"]');opt.disabled=!hasUV;
 if(!hasUV&&$('texture-projection').value==='existing')$('texture-projection').value='box';refreshTextureRegionUI();
}
function resetTextureMapping(){for(const [id,v] of Object.entries({'texture-repeat-u':1,'texture-repeat-v':1,'texture-offset-u':0,'texture-offset-v':0,'texture-rotation':0,'texture-wrap':'repeat'}))$(id).value=v;$('texture-keep-colors').checked=false;$('texture-projection').value=selected?.geometry.attributes.uv?'existing':'box';refreshTextureUpload();}
function initialTextureUV(m){const uv=m.geometry.attributes.uv;if(!uv)return null;const out=new Float32Array(uv.count*2),imageSpace=!!m.userData.appearance;for(let i=0;i<uv.count;i++){out[i*2]=uv.getX(i);out[i*2+1]=imageSpace?uv.getY(i):1-uv.getY(i);}return out;}
async function uploadTextureImage(file){
 if(!file||!selected)return;const m=selected,previous=textureDrafts.get(m);
 try{if(!['image/png','image/jpeg','image/webp'].includes(file.type)&&!(file.type===''&&/\.(png|jpe?g|webp)$/i.test(file.name)))throw Error('Choose a PNG, JPEG or WebP image.');if(file.size>48_000_000)throw Error('Image file exceeds 48 MB.');const source=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('Could not read image.'));r.readAsDataURL(file);});const image=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Could not decode image.'));i.src=source;});
 if(!models.children.includes(m))return;if(image.naturalWidth*image.naturalHeight>33554432||Math.max(image.naturalWidth,image.naturalHeight)+4>textureLimit())throw Error('Image is too large for this device. Choose a smaller source; no automatic resizing is performed.');
 textureDrafts.set(m,{image,name:file.name,geometry:m.geometry,baseUV:initialTextureUV(m)});if(selected===m){resetTextureMapping();setStatus('Image loaded. Choose mapping and apply to the selected model.');}
 }catch(e){if(previous&&models.children.includes(m))textureDrafts.set(m,previous);if(selected===m){refreshTextureUpload();setStatus('Image texture: '+e.message);}}
}
function mappedTextureGeometry(m,d,settings){
 const source=m.geometry,p=source.attributes.position,n=source.attributes.normal,c=source.attributes.color,idx=source.index,count=idx?idx.count:p.count;
 if(count/3>MESH_MAX_TRIANGLES)throw Error('Model exceeds editable triangle limit.');
 if(d.geometry!==source){d.baseUV=initialTextureUV(m);d.geometry=source;}
 source.computeBoundingBox();const bounds={min:source.boundingBox.min.toArray(),max:source.boundingBox.max.toArray()},positions=[],normals=[],colors=[],uvs=[],base=[],indices=[],lookup=new Map(),min=[Infinity,Infinity],max=[-Infinity,-Infinity];
 for(let i=0;i<count;i+=3){const ids=[0,1,2].map(k=>idx?idx.getX(i+k):i+k),points=ids.map(j=>[p.getX(j),p.getY(j),p.getZ(j)]),original=d.baseUV?ids.map(j=>[d.baseUV[j*2],d.baseUV[j*2+1]]):null,coords=projectTextureTriangle(points,original,settings.projection,bounds);
 for(let k=0;k<3;k++){const old=ids[k],uv=transformTextureUV(coords[k],settings),key=old+':'+uv[0].toFixed(9)+':'+uv[1].toFixed(9);let id=lookup.get(key);if(id===undefined){id=positions.length/3;if(id>=MESH_MAX_VERTICES)throw Error('Projection generates too many seam vertices. Simplify the mesh first.');lookup.set(key,id);positions.push(...points[k]);normals.push(n.getX(old),n.getY(old),n.getZ(old));if(c&&settings.keepColors)colors.push(c.getX(old),c.getY(old),c.getZ(old));if(original)base.push(...original[k]);uvs.push(...uv);for(let a=0;a<2;a++){min[a]=Math.min(min[a],uv[a]);max[a]=Math.max(max[a],uv[a]);}}indices.push(id);}
 }
 const key={},atlas=makeColorAtlas([{texture:key,image:d.image,min,max,wrapU:settings.wrap,wrapV:settings.wrap}],textureLimit()),entry=atlas.map.get(key);
 for(let i=0;i<uvs.length;i+=2){const uv=atlasUV(uvs[i],uvs[i+1],entry,atlas.width,atlas.height);uvs[i]=uv[0];uvs[i+1]=uv[1];}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));if(colors.length)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(indices),1));g.computeBoundingBox();g.computeBoundingSphere();
 return {g,appearance:{atlas:atlas.data},baseUV:d.baseUV?new Float32Array(base):null};
}
function applyImageTexture(){
 if(!selected||repairBusy||booleanBusy)return;const m=selected,d=textureDrafts.get(m);if(!d?.image)return;const regional=$('texture-target').value==='faces',faces=regional?regionFaces():[];if(regional&&!faces.length){setStatus('Select faces first.');return;}if(!regional&&meshEdit)leaveMeshEdit();let g;
 try{const read=(id,min,max)=>{const v=Number($(id).value);if(!$(id).value||!Number.isFinite(v)||v<min||v>max)throw Error('Check the mapping values and allowed ranges.');return v;};
 const settings={projection:$('texture-projection').value,wrap:$('texture-wrap').value,repeatU:read('texture-repeat-u',.1,8),repeatV:read('texture-repeat-v',.1,8),offsetU:read('texture-offset-u',-4,4),offsetV:read('texture-offset-v',-4,4),rotation:read('texture-rotation',-180,180),keepColors:$('texture-keep-colors').checked};
 if(regional){const result=mappedRegionGeometry(m,d,settings,faces);g=result.g;leaveMeshEdit();setAppearanceGeometry(m,g,0xffffff,true);g=null;assignAppearance(m,result.appearance);d.geometry=m.geometry;d.baseUV=initialTextureUV(m);d.regionId=result.id;selectRegionFaces(faces);$('texture-region-list').value=result.id;refreshTextureUpload();refreshList();setStatus('Image applied to '+faces.length+' selected faces. Other regions retained. Adjust and Apply again or load another region.');return;}
 const result=mappedTextureGeometry(m,d,settings);g=result.g;setAppearanceGeometry(m,g,settings.keepColors?baseMat(m).color.getHex():0xffffff,true);g=null;assignAppearance(m,result.appearance);d.geometry=m.geometry;d.baseUV=result.baseUV;refreshAppearanceControls();refreshList();setStatus('Image applied at native pixel density. Adjust mapping and Apply again, or export as GLB. Undo restores prior texture.');
 }catch(e){g?.dispose();setStatus('Image mapping: '+e.message);}
}
$('texture-file').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';uploadTextureImage(f);});
$('texture-reset').addEventListener('click',resetTextureMapping);$('texture-apply').addEventListener('click',applyImageTexture);
function refreshAppearanceControls(){if(!$('appearance-fields'))return;const disabled=!selected||repairBusy||booleanBusy;$('appearance-open').disabled=disabled;$('appearance-fields').disabled=disabled;refreshTextureUpload();refreshMaterialUI();
 if(!selected){$('appearance-status').textContent='Select one model.';return;}const textured=!!selected.userData.appearance;$('appearance-status').textContent=textured?'Original base-color texture retained. Paint directly on image pixels or edit geometry without baking.':selected.geometry.attributes.color?'Vertex colors retained. Paint individual connected areas.':'Solid material color. Repaint or bake for local painting.';}
function openAppearance(){showWorkspacePanel('tools');const p=$('appearance-panel');p.open=true;p.scrollIntoView({block:'nearest',behavior:'auto'});p.querySelector('summary')?.focus({preventScroll:true});if(selected)$('repaint-color').value='#'+baseMat(selected).color.getHexString();}
function setAppearanceGeometry(m,g,color,removeTexture){
 const payload=encodeMesh(g),finalGeometry=decodeMesh(payload),topology=checkMeshTopology(finalGeometry);checkpoint();const old=m.geometry;m.geometry=finalGeometry;old.dispose();g.dispose();g=finalGeometry;m.userData.type='mesh';m.userData.options={};m.userData.profile='';m.userData.mesh=payload;m.userData.repaired=true;if(m.userData.importSource)m.userData.importSource={...m.userData.importSource,topology};if(removeTexture)clearAppearance(m);baseMat(m).color.set(color);baseMat(m).vertexColors=!!g.attributes.color;baseMat(m).needsUpdate=true;if(m.userData.materialStyle)rebuildMaterialStyle(m);syncInspector(true);updateStats();
}
function solidRepaint(){if(!selected)return;if(meshEdit)leaveMeshEdit();const m=selected,color=$('repaint-color').value;let g;try{if(m.userData.type!=='mesh'&&!m.geometry.attributes.color&&!m.userData.appearance){checkpoint();baseMat(m).color.set(color);syncInspector(true);refreshList();setStatus('Applied solid color.');return;}g=m.geometry.clone();g.deleteAttribute('color');setAppearanceGeometry(m,g,color,true);g=null;refreshList();setStatus('Repainted model with a solid color. Undo restores original appearance.');}catch(e){g?.dispose();setStatus('Repaint: '+e.message);}}
async function bakeAppearance(){
 if(!selected)return false;if(meshEdit)leaveMeshEdit();const m=selected,source=m.geometry;let g;
 try{const texture=baseMat(m).map;if(texture&&!(await m.userData.textureReady))throw Error('Texture could not be loaded.');if(selected!==m||m.geometry!==source)throw Error('Selection changed. Try again.');
  g=source.clone();const p=g.attributes.position,orig=g.attributes.color,uv=g.attributes.uv,colors=new Float32Array(p.count*3),tint=baseMat(m).color;let pixels=null,w=0,h=0;
  if(texture?.image&&uv){const canvas=document.createElement('canvas');w=canvas.width=texture.image.width;h=canvas.height=texture.image.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(texture.image,0,0);pixels=ctx.getImageData(0,0,w,h).data;}
  const sample=new THREE.Color();for(let i=0;i<p.count;i++){sample.setRGB(1,1,1);if(pixels){const x=Math.max(0,Math.min(w-1,Math.floor(uv.getX(i)*w))),y=Math.max(0,Math.min(h-1,Math.floor(uv.getY(i)*h))),j=(y*w+x)*4;sample.setRGB(pixels[j]/255,pixels[j+1]/255,pixels[j+2]/255,THREE.SRGBColorSpace);}colors[i*3]=THREE.MathUtils.clamp(sample.r*tint.r*(orig?orig.getX(i):1),0,1);colors[i*3+1]=THREE.MathUtils.clamp(sample.g*tint.g*(orig?orig.getY(i):1),0,1);colors[i*3+2]=THREE.MathUtils.clamp(sample.b*tint.b*(orig?orig.getZ(i):1),0,1);}
  g.setAttribute('color',new THREE.BufferAttribute(colors,3));setAppearanceGeometry(m,g,0xffffff,true);g=null;refreshList();setStatus('Appearance baked to vertex colors. Local painting and topology tools are available. Undo restores original texture.');return true;
 }catch(e){g?.dispose();setStatus('Bake appearance: '+e.message);return false;}
}
function readyToPaint(m){return !m.userData.appearance&&!!m.geometry.attributes.color&&baseMat(m).color.getHex()===0xffffff;}
function choosePaintBrush(kind='texture'){if(!selected)return;if(!meshEdit)enterMeshEdit();if(meshEdit){meshEdit.mode='brush';meshEdit.brush=kind;meshEdit.picks.clear();updateEditPanel();showWorkspacePanel('tools');$('mesh-edit-panel').scrollIntoView({block:'nearest',behavior:'auto'});setStatus(kind==='texture'?(selected.userData.appearance?'Paint directly on the texture at its current resolution.':'No texture attached. Choose vertex paint instead.'):(readyToPaint(selected)?'Paint connected areas with the selected brush color.':'Bake appearance for vertex paint before painting.'));}}
function paintDab(g,hit,radius,strength,brushColor,top){
 const p=g.attributes.position.array,c=g.attributes.color;if(!c)return 0;const center=hit.point.toArray(),seen=new Set(),queue=[...top.faces[hit.face]||[]],target=[brushColor.r,brushColor.g,brushColor.b];let moved=0;
 for(let j=0;j<queue.length;j++){const id=queue[j];if(seen.has(id))continue;seen.add(id);const q=groupPoint(p,top,id),d=Math.hypot(q[0]-center[0],q[1]-center[1],q[2]-center[2]);if(d>radius)continue;const weight=(1-d/radius)**2*strength;if(weight>0){for(const i of top.groups[id]){const old=[c.getX(i),c.getY(i),c.getZ(i)],next=old.map((v,k)=>v+(target[k]-v)*weight);c.setXYZ(i,...next);}moved++;}for(const next of top.neighbors[id])if(!seen.has(next))queue.push(next);}
 if(moved)c.needsUpdate=true;return moved;
}
function resizeCalibration(){
 if(calibration.unit==='model units'||!models.children.length)return;if(meshEdit)leaveMeshEdit();stopMeasure();const originals=[...models.children],fresh=[],oldSelection=[...selection];let committed=false;
 try{const target=$('calibration-export-unit').value,factor=physicalScale(calibration,target);for(const source of originals){let g;try{const d=dataOf(source);d.position=d.position.map(v=>v*factor);if(d.position.some(v=>!Number.isFinite(v)||Math.abs(v)>10000))throw Error('Calibrated positions exceed workspace bounds. Choose a larger coordinate unit.');g=source.geometry.clone();g.scale(factor,factor,factor);g.computeBoundingBox();const size=g.boundingBox.getSize(new THREE.Vector3()).multiply(source.scale);if(Math.max(size.x,size.y,size.z)>10000||Math.max(size.x,size.y,size.z)<1e-7)throw Error('Calibrated model dimensions are outside workspace range. Choose a different coordinate unit.');d.type='mesh';d.options={};d.profile='';d.mesh=encodeMesh(g);fresh.push(makeMesh(d));}finally{g?.dispose();}}
  checkpoint();for(const source of originals)disposeMesh(source);for(const m of fresh)models.add(m);committed=true;selection=oldSelection.map(m=>fresh[originals.indexOf(m)]).filter(Boolean);if(!selection.length&&fresh.length)selection=[fresh[0]];modelUnit=target;calibration={unit:target,factor:1};clearMeasurement();refreshCalibrationUI();refreshSelection();updateStats();fit();setStatus('Physically resized scene ×'+Number(factor.toPrecision(7))+'; one model unit now equals one '+target+'. GLB exports in meters.');
 }catch(e){if(!committed)releasePatternObjects(fresh);setStatus('Resize calibration: '+e.message);}
}
$('appearance-open').addEventListener('click',openAppearance);$('repaint-tint').addEventListener('click',()=>{if(!selected)return;checkpoint();baseMat(selected).color.set($('repaint-color').value);syncInspector(true);refreshList();setStatus('Tint applied; original texture and vertex colors preserved.');});
$('repaint-solid').addEventListener('click',solidRepaint);$('appearance-bake').addEventListener('click',bakeAppearance);$('appearance-paint').addEventListener('click',()=>choosePaintBrush('texture'));$('appearance-vertex-paint').addEventListener('click',()=>choosePaintBrush('paint'));$('paint-prepare').addEventListener('click',async()=>{if(await bakeAppearance())choosePaintBrush('paint');});$('calibration-resize').addEventListener('click',resizeCalibration);

/* Precision tools: measurement points are attached to local surface coordinates;
   the displayed calibration is project-wide and does not modify exported meshes. */
function disposeGuide(group){for(const child of [...group.children]){group.remove(child);child.geometry.dispose();child.material.dispose();}}
function guideSegments(group,points,color,opacity=1){if(!points.length)return;const g=new THREE.BufferGeometry().setFromPoints(points),o=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color,transparent:opacity<1,opacity,depthTest:false,depthWrite:false}));o.renderOrder=31;group.add(o);}
function guidePoints(group,points,color){if(!points.length)return;const g=new THREE.BufferGeometry().setFromPoints(points),o=new THREE.Points(g,new THREE.PointsMaterial({color,size:10,sizeAttenuation:false,depthTest:false,depthWrite:false}));o.renderOrder=32;group.add(o);}
function measureFormat(n){if(!Number.isFinite(n))return 'Unavailable';const digits=Number($('measure-precision').value)||3;return n!==0&&(Math.abs(n)<10**(-digits)||Math.abs(n)>=1e9)?n.toExponential(digits):n.toLocaleString(undefined,{minimumFractionDigits:digits,maximumFractionDigits:digits});}
function unitLabel(power=1){const unit=calibration.unit==='model units'?'model unit':calibration.unit;return unit+(power===2?'²':power===3?'³':calibration.unit==='model units'?'s':'');}
function measurementPointWorld(point){if(!point)return null;if(point.world)return point.world.clone();if(!models.children.includes(point.object)||point.object.geometry!==point.geometry)return null;point.object.updateWorldMatrix(true,false);return point.object.localToWorld(point.local.clone());}
function measuredPoints(){return measurePoints.map(measurementPointWorld);}
function refreshCalibrationUI(){
 $('calibration-status').textContent=calibration.unit==='model units'?'Uncalibrated · model units.':'Calibrated: 1 model unit = '+measureFormat(calibration.factor)+' '+calibration.unit+'. Applies to this project.';
 $('calibration-reset').disabled=calibration.unit==='model units';$('calibration-resize').disabled=calibration.unit==='model units'||!models.children.length;$('physical-scale-status').textContent=modelUnit?'Physical model unit: '+modelUnit+' · GLB exports in meters; STL/OBJ use '+modelUnit+' numeric coordinates.':'No physical export unit assigned.';$('snap-calibrated').disabled=calibration.unit==='model units';updateSnapSettings();refreshGeometryResult();
}
function refreshMeasureUI(){
 refreshMeasureOverlay();
 for(const b of document.querySelectorAll('[data-measure-mode]'))b.setAttribute('aria-pressed',String(b.dataset.measureMode===measureMode));
 $('measure-done').disabled=!measureMode;$('measure-clear').disabled=!measurePoints.length;
 const points=measuredPoints(),valid=points.every(Boolean),target=measureType==='angle'?3:2,complete=valid&&points.length===target;
 $('calibration-apply').disabled=measureType!=='calibrate'||!complete;
 $('measure-hint').textContent=measureMode==='angle'?'Click three points; the second is the angle vertex. Alt-drag or Done to orbit.':measureMode==='distance'?'Click two endpoints or drag a line across the model. Alt-drag or Done to orbit.':measureMode==='calibrate'?'Click both ends of the known reference line, or drag from one end to the other. Then enter the reference length and unit.':'Choose a measurement mode to pick points. Done returns to object controls.';
 if(!valid){$('measure-result').textContent='Measured geometry changed. Clear and pick new endpoints.';refreshMeasureOverlay();return;}
 if(!complete){$('measure-result').textContent=measureType?points.length+' / '+target+' points picked.':'No measurement yet.';refreshMeasureOverlay();return;}
 try{const v=points.map(p=>p.toArray());if(measureType==='angle')$('measure-result').textContent='Angle: '+measureFormat(angle3(...v))+'°';
 else{const d=distance3(...v),delta=v[1].map((x,i)=>Math.abs(x-v[0][i]));$('measure-result').textContent=(measureType==='calibrate'?'Reference line: ':'Distance: ')+measureFormat(calibrated(d,calibration))+' '+unitLabel()+'\nModel distance: '+measureFormat(d)+' units\nΔX: '+measureFormat(calibrated(delta[0],calibration))+' · ΔY: '+measureFormat(calibrated(delta[1],calibration))+' · ΔZ: '+measureFormat(calibrated(delta[2],calibration))+' '+unitLabel();}}
 catch(e){$('measure-result').textContent=e.message;}refreshMeasureOverlay();
}
function refreshMeasureOverlay(){const element=$('measure-overlay');if(!element)return;element.hidden=!measureMode&&!measurePoints.length;$('measure-overlay-done').hidden=!measureMode;$('measure-overlay-text').textContent=$('measure-result').textContent.split('\n')[0];}
function drawMeasurement(preview=null,first=null){
 disposeGuide(measureGuide);const points=measuredPoints().filter(Boolean);if(points.length!==measurePoints.length){refreshMeasureUI();return;}
 const head=first?measurementPointWorld(first):null,tail=preview?measurementPointWorld(preview):null,segments=[];
 for(let i=1;i<points.length;i++)segments.push(points[i-1],points[i]);if(head&&tail)segments.push(head,tail);else if(tail&&points.length&&(points.length<(measureType==='angle'?3:2)))segments.push(points.at(-1),tail);
 guideSegments(measureGuide,segments,0xffce62);guidePoints(measureGuide,points,0xffce62);if(head)guidePoints(measureGuide,[head],0x67d8ef);if(tail)guidePoints(measureGuide,[tail],0x67d8ef);
}
function clearMeasurement(){measurePoints=[];measureType=measureMode;measurePress=null;drawMeasurement();refreshMeasureUI();}
function stopMeasure(attach=true){if(!measureMode)return;measureMode=null;measurePress=null;delete host.dataset.measuring;if(attach&&selected&&!meshEdit){transform.detach();transform.attach(selected);}drawMeasurement();refreshMeasureUI();setTouchCameraOnly(false);}
function startMeasure(mode){if(meshEdit)leaveMeshEdit();stopMeasure(false);measureMode=mode;measureType=mode;setTouchCameraOnly(false);measurePoints=[];measurePress=null;transform.detach();host.dataset.measuring=mode;drawMeasurement();refreshMeasureUI();host.scrollIntoView({block:'nearest',behavior:'auto'});setStatus(mode==='calibrate'?'Mark the known-length reference line.':'Measurement mode: pick points on a visible surface.');}
function updateMeasurementGuides(){if(measurePoints.length){drawMeasurement();refreshMeasureUI();}}
function measureRayHit(e){
 const rect=renderer.domElement.getBoundingClientRect(),pt=new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),r=new THREE.Raycaster();r.setFromCamera(pt,camera);const method=$('measure-pick').value;
 if(method==='grid'){const p=r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3());if(!p)return null;let step;try{step=translationStep();}catch{return null;}p.x=snapCoordinate(p.x,step);p.z=snapCoordinate(p.z,step);return {world:p};}
 const hit=r.intersectObjects(models.children,false)[0];if(!hit)return null;const m=hit.object,g=m.geometry;let world=hit.point.clone();if(method!=='surface'&&hit.face){
  const verts=[hit.face.a,hit.face.b,hit.face.c].map(i=>m.localToWorld(new THREE.Vector3().fromBufferAttribute(g.attributes.position,i)));let closest=null,dist=Infinity;
  const choose=p=>{const d=p.distanceToSquared(hit.point);if(d<dist){dist=d;closest=p;}};
  if(method==='vertex')verts.forEach(choose);else for(let i=0;i<3;i++){const a=verts[i],b=verts[(i+1)%3];choose(method==='midpoint'?a.clone().lerp(b,.5):new THREE.Line3(a,b).closestPointToPoint(hit.point,true,new THREE.Vector3()));}
  if(closest)world=closest;
 }
 return {object:m,geometry:g,local:m.worldToLocal(world)};
}
function acceptMeasurePoint(point){if(!point)return;const target=measureType==='angle'?3:2;if(measurePoints.length>=target||measurePoints.some(p=>!measurementPointWorld(p)))measurePoints=[];measurePoints.push(point);drawMeasurement();refreshMeasureUI();}
function applyCalibration(){try{if(measureType!=='calibrate'||measurePoints.length!==2)throw Error('Draw a reference line first.');const p=measuredPoints();if(p.some(v=>!v))throw Error('Reference geometry changed. Mark the line again.');const value=createCalibration(p[0].toArray(),p[1].toArray(),$('calibration-length').value,$('calibration-unit').value);checkpoint();calibration=value;refreshCalibrationUI();refreshMeasureUI();setStatus('Project measurement calibration applied. Geometry and exported dimensions are unchanged.');}catch(e){setStatus('Calibration: '+e.message);}}
function resetCalibration(){if(calibration.unit==='model units')return;checkpoint();calibration=validCalibration(null);refreshCalibrationUI();refreshMeasureUI();setStatus('Calibration cleared. Measurements use model units.');}
function measureObject(m){m.updateWorldMatrix(true,false);const g=m.geometry,p=g.attributes.position,idx=g.index,count=idx?idx.count:p.count,start=g.drawRange.start||0,end=Math.min(count,Number.isFinite(g.drawRange.count)?start+g.drawRange.count:count),positions=new Float64Array(p.count*3),indices=new Uint32Array(Math.floor((end-start)/3)*3);for(let i=0;i<p.count;i++){positions[i*3]=p.getX(i);positions[i*3+1]=p.getY(i);positions[i*3+2]=p.getZ(i);}for(let i=0;i<indices.length;i++)indices[i]=idx?idx.getX(start+i):start+i;return meshMetrics(positions,indices,m.matrixWorld.elements);}
function refreshGeometryResult(){const box=$('measure-mesh-result');if(!meshMeasurement){box.textContent=selection.length?'Click Calculate for the selected geometry.':'Select one or more objects.';return;}const q=meshMeasurement,lines=['Surface area: '+measureFormat(calibrated(q.area,calibration,2))+' '+unitLabel(2),'Volume: '+(q.open? 'Unavailable for '+q.open+' open or irregular mesh(es).':measureFormat(calibrated(q.volume,calibration,3))+' '+unitLabel(3)),'World bounds X × Y × Z: '+q.size.map(x=>measureFormat(calibrated(x,calibration))).join(' × ')+' '+unitLabel(),q.triangles.toLocaleString()+' triangles · '+q.count+' object(s)'];if(q.open&&q.open<q.count)lines.push('Closed-object volume only: '+measureFormat(calibrated(q.volume,calibration,3))+' '+unitLabel(3));if(q.degenerate)lines.push(q.degenerate+' degenerate triangle(s) detected. Mesh repair recommended.');if(q.count>1)lines.push('Individual areas and volumes summed; overlapping material is counted more than once.');box.textContent=lines.join('\n');}
function calculateGeometry(){
 if(!selection.length)return;try{const result={count:selection.length,area:0,volume:0,open:0,triangles:0,degenerate:0},box=new THREE.Box3();for(const m of selection){const x=measureObject(m);result.area+=x.area;result.triangles+=x.triangles;result.degenerate+=x.degenerate;if(x.volume===null)result.open++;else result.volume+=x.volume;box.union(new THREE.Box3().setFromObject(m,true));}
 result.size=box.getSize(new THREE.Vector3()).toArray();meshMeasurement=result;refreshGeometryResult();setStatus('Measured selected geometry in '+unitLabel()+'.');}catch(e){meshMeasurement=null;$('measure-mesh-result').textContent='Measurement failed: '+e.message;}
}
function translationStep(){const v=Number($('snap-distance').value),factor=$('snap-calibrated').checked&&calibration.unit!=='model units'?calibration.factor:1,step=v/factor;if(!Number.isFinite(step)||step<=0)throw Error('Enter a positive translation increment.');return step;}
function updateSnapSettings(){
 const on=$('precision-snap').checked;let translation,rotation,scale;
 try{translation=translationStep();rotation=Number($('snap-angle').value);scale=Number($('snap-scale').value);if(!(rotation>0&&rotation<=180&&scale>0&&Number.isFinite(scale)))throw Error('Rotation must be 0–180° and scale step must be positive.');transform.setTranslationSnap(on?translation:null);transform.setRotationSnap(on?THREE.MathUtils.degToRad(rotation):null);transform.setScaleSnap(on?scale:null);$('snap-unit-label').textContent=$('snap-calibrated').checked&&calibration.unit!=='model units'?'Translation: '+measureFormat(Number($('snap-distance').value))+' '+calibration.unit+' = '+measureFormat(translation)+' model units.':'Translation step uses model units.';}
 catch(e){transform.setTranslationSnap(null);transform.setRotationSnap(null);transform.setScaleSnap(null);$('snap-unit-label').textContent='Snapping not active: '+e.message;}
}
function boundsOfSelection(){return selection.map(m=>{m.updateWorldMatrix(true,false);const b=new THREE.Box3().setFromObject(m,true);return {min:b.min.toArray(),max:b.max.toArray()};});}
function alignmentDescription(axis,feature,reference){const vertical=axis==='y',f=feature==='min'?(vertical?'bottom edges':'minimum edges'):feature==='max'?(vertical?'top edges':'maximum edges'):'centers';return {feature:f,reference:reference==='first'?'first-selected '+selection[0]?.name:reference==='average'?'average selected '+f:reference+' selected '+f};}
function drawAlignmentGuide(){
 disposeGuide(alignmentGuide);
 if(selection.length<2){$('align-status').textContent='Select at least two objects to align. Choose an axis, a matching feature, and the target reference.';return;}
 try{
 const bounds=boundsOfSelection(),axis=$('align-axis').value,feature=$('align-feature').value,reference=$('align-reference').value,plane=alignmentTarget(bounds,axis,feature,reference),desc=alignmentDescription(axis,feature,reference),factor=calibration.unit!=='model units'?calibration.factor:1;
 $('align-status').textContent=selection.length+' selected · '+axis.toUpperCase()+' '+desc.feature+' → '+desc.reference+' ('+measureFormat(plane*factor)+' '+calibration.unit+').';
 if(!$('precision-panel').open||!$('align-guides').checked)return;
 const lo=new THREE.Vector3(...[0,1,2].map(i=>Math.min(...bounds.map(b=>b.min[i])))),hi=new THREE.Vector3(...[0,1,2].map(i=>Math.max(...bounds.map(b=>b.max[i])))),center=lo.clone().add(hi).multiplyScalar(.5),size=hi.clone().sub(lo),span=Math.max(size.x,size.y,size.z,.1);
 center[axis]=plane;
 for(const [a,color] of [['x',0xf17a83],['y',0x92e5a4],['z',0x73bcff]]){const p=center.clone(),q=center.clone(),half=Math.max(size[a]*.55,span*.1);p[a]-=half;q[a]+=half;guideSegments(alignmentGuide,[p,q],color,.65);}
 const u=axes.filter(a=>a!==axis),corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>{const p=center.clone();p[u[0]]+=x*Math.max(size[u[0]]*.57,span*.12);p[u[1]]+=y*Math.max(size[u[1]]*.57,span*.12);return p;});
 guideSegments(alignmentGuide,corners.flatMap((p,i)=>[p,corners[(i+1)%4]]),0xffdd76,.9);
 }catch(e){$('align-status').textContent='Alignment unavailable: '+e.message;}
}
function refreshPrecisionSelection(invalidate=true){
 $('calibration-resize').disabled=calibration.unit==='model units'||!models.children.length;
 if(invalidate)meshMeasurement=null;$('measure-mesh').disabled=!selection.length;$('snap-origins').disabled=!selection.length;$('align-apply').disabled=selection.length<2||repairBusy||booleanBusy;$('distribute-apply').disabled=selection.length<3||repairBusy||booleanBusy;$('quick-align').hidden=selection.length<2;$('quick-align-open').hidden=selection.length<2;for(const id of ['align-top-highest','align-bottom-lowest','align-average-center','align-more'])$(id).disabled=selection.length<2||repairBusy||booleanBusy;
 refreshGeometryResult();drawAlignmentGuide();updateMeasurementGuides();
}
function precisionPosition(kind){
 if(!selection.length||repairBusy||booleanBusy||kind==='align'&&selection.length<2||kind==='distribute'&&selection.length<3)return;if(meshEdit)leaveMeshEdit();stopMeasure();try{const axis=$('align-axis').value;let target;
  if(kind==='snap'){const step=translationStep();target=selection.map(m=>m.position.toArray().map(v=>snapCoordinate(v,step)));}
  else{const bounds=boundsOfSelection(),offset=kind==='align'?alignmentOffsets(bounds,axis,$('align-feature').value,$('align-reference').value):distributionOffsets(bounds,axis);target=selection.map((m,i)=>{const p=m.position.clone();p[axis]+=offset[i];return p.toArray();});}
  if(target.some(p=>p.some(v=>!Number.isFinite(v)||Math.abs(v)>10000)))throw Error('Position exceeds supported range.');if(!target.some((p,i)=>p.some((v,a)=>Math.abs(v-selection[i].position.toArray()[a])>1e-12))){setStatus('Selection is already positioned at the requested alignment.');return;}
  checkpoint();for(let i=0;i<selection.length;i++){selection[i].position.fromArray(target[i]);selection[i].updateWorldMatrix(true,false);}refreshSelection();updateStats();setStatus(kind==='snap'?'Snapped selection origins to grid.':kind==='align'?'Aligned '+selection.length+' objects’ '+alignmentDescription(axis,$('align-feature').value,$('align-reference').value).feature+' to the '+alignmentDescription(axis,$('align-feature').value,$('align-reference').value).reference+' along '+axis.toUpperCase()+'.':'Distributed selected centers evenly along '+axis.toUpperCase()+'.');
 }catch(e){setStatus('Precision placement: '+e.message);}
}
$('precision-open').addEventListener('click',()=>{showWorkspacePanel('tools');const p=$('precision-panel');p.open=true;p.scrollIntoView({block:'nearest',behavior:'auto'});p.querySelector('summary')?.focus({preventScroll:true});drawAlignmentGuide();});
$('precision-panel').addEventListener('toggle',drawAlignmentGuide);
for(const b of document.querySelectorAll('[data-measure-mode]'))b.addEventListener('click',()=>startMeasure(b.dataset.measureMode));
$('measure-done').addEventListener('click',()=>stopMeasure());$('measure-overlay-done').addEventListener('click',()=>stopMeasure());$('measure-clear').addEventListener('click',clearMeasurement);$('calibration-apply').addEventListener('click',applyCalibration);$('calibration-reset').addEventListener('click',resetCalibration);$('measure-mesh').addEventListener('click',calculateGeometry);
$('measure-precision').addEventListener('change',()=>{refreshCalibrationUI();refreshMeasureUI();});$('precision-snap').addEventListener('change',()=>{$('snap').checked=$('precision-snap').checked;updateSnapSettings();});
for(const id of ['snap-distance','snap-angle','snap-scale','snap-calibrated'])$(id).addEventListener('change',updateSnapSettings);
for(const id of ['align-axis','align-feature','align-reference','align-guides'])$(id).addEventListener('change',drawAlignmentGuide);
for(const [id,feature,reference] of [['align-top-highest','max','highest'],['align-bottom-lowest','min','lowest'],['align-average-center','center','average']])$(id).addEventListener('click',()=>{$('align-axis').value='y';$('align-feature').value=feature;$('align-reference').value=reference;precisionPosition('align');drawAlignmentGuide();});
$('align-more').addEventListener('click',()=>{showWorkspacePanel('tools');const p=$('precision-panel');p.open=true;$('alignment-section').scrollIntoView({block:'nearest',behavior:'auto'});$('align-axis').focus({preventScroll:true});drawAlignmentGuide();});
$('snap-origins').addEventListener('click',()=>precisionPosition('snap'));$('align-apply').addEventListener('click',()=>precisionPosition('align'));$('distribute-apply').addEventListener('click',()=>precisionPosition('distribute'));
const measureCanvas=renderer.domElement;
measureCanvas.addEventListener('pointerdown',e=>{if(!measureMode||e.altKey||e.button!==0||touchCameraOnly)return;e.preventDefault();e.stopImmediatePropagation();measureCanvas.focus({preventScroll:true});const point=measureRayHit(e);measurePress={point,x:e.clientX,y:e.clientY,id:e.pointerId};if(point)measureCanvas.setPointerCapture(e.pointerId);},true);
measureCanvas.addEventListener('pointermove',e=>{if(!measureMode||e.altKey||measurePress&&measurePress.id!==e.pointerId||touchCameraOnly)return;if(e.buttons&&!measurePress)return;const p=measureRayHit(e);if(measurePress&&measureType!=='angle'&&measurePress.point&&Math.hypot(e.clientX-measurePress.x,e.clientY-measurePress.y)>5){e.preventDefault();e.stopImmediatePropagation();drawMeasurement(p,measurePress.point);}else if(!e.buttons)drawMeasurement(p);},true);
measureCanvas.addEventListener('pointerup',e=>{if(!measureMode||!measurePress||measurePress.id!==e.pointerId)return;e.preventDefault();e.stopImmediatePropagation();const press=measurePress;measurePress=null;if(measureCanvas.hasPointerCapture(e.pointerId))measureCanvas.releasePointerCapture(e.pointerId);const end=measureRayHit(e),drag=Math.hypot(e.clientX-press.x,e.clientY-press.y)>5;if(drag&&measureType!=='angle'&&press.point&&end){measurePoints=[press.point,end];drawMeasurement();refreshMeasureUI();}else if(!drag)acceptMeasurePoint(end||press.point);else drawMeasurement();},true);
measureCanvas.addEventListener('pointercancel',()=>{measurePress=null;drawMeasurement();},true);measureCanvas.addEventListener('pointerleave',()=>{if(!measurePress)drawMeasurement();});

const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(meshEdit||measureMode||(touchCameraOnly||e.pointerType==='touch'&&touchSequenceMulti)){down=null;return;}down={x:e.clientX,y:e.clientY,axis:transform.axis,id:e.pointerId};});renderer.domElement.addEventListener('pointerup',e=>{if(meshEdit||measureMode||(touchCameraOnly||e.pointerType==='touch'&&touchSequenceMulti)){down=null;return;}if(!down)return;const d=down;down=null;if(d.id!==e.pointerId||transform.dragging||d.axis||Math.hypot(e.clientX-d.x,e.clientY-d.y)>(e.pointerType==='touch'?10:5))return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);select(ray.intersectObjects(models.children,false)[0]?.object||null,multiMode||e.shiftKey||e.ctrlKey||e.metaKey);});
renderer.domElement.addEventListener('pointercancel',()=>{down=null;});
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
/* Canvas-first workspace. Panels share one independently scrolling drawer. */

function touchNudge(direction){
 if(!selected||meshEdit||measureMode||repairBusy||booleanBusy)return;
 const mode=$('touch-nudge-mode').value,axis=$('touch-nudge-axis').value,step=Number($('touch-nudge-step').value);if(!['position','rotation','scale'].includes(mode)||!axes.includes(axis)||!Number.isFinite(step)||step<=0||step>10000){setStatus('Enter a positive nudge step.');return;}
 const m=selected,current=m[mode][axis],delta=mode==='rotation'?THREE.MathUtils.degToRad(step):step,next=current+direction*delta;
 if(!Number.isFinite(next)||Math.abs(next)>10000||mode==='scale'&&next<.001){setStatus('Nudge is outside the allowed range.');return;}
 if(mode==='scale'){setAbsoluteScale(m,axis,next);return;}
 checkpoint();m[mode][axis]=next;m.updateWorldMatrix(true,false);syncInspector(true);updateStats();setStatus('Nudged '+mode+' '+axis.toUpperCase()+' by '+(direction*step)+(mode==='rotation'?'°':mode==='position'?' model units':'')+'.');
}
$('touch-nudge-mode').addEventListener('change',()=>{$('touch-nudge-step').value=$('touch-nudge-mode').value==='rotation'?5:.1;});$('touch-nudge-minus').addEventListener('click',()=>touchNudge(-1));$('touch-nudge-plus').addEventListener('click',()=>touchNudge(1));

function showWorkspacePanel(target='none',focus=false){
 const workspace=$('builder-workspace'),drawer=$('workspace-drawer'),previous=workspace.dataset.panel||'none';
 if(!['none','scene','properties','tools','project'].includes(target))return;
 workspace.dataset.panel=target;drawer.hidden=target==='none';if(previous!==target){workspace.dataset.drawerExpanded='false';$('drawer-expand').setAttribute('aria-pressed','false');$('drawer-expand').textContent='Expand';}
 for(const name of ['scene','properties','tools','project'])$(name+'-panel').hidden=name!==target;
 for(const b of workspace.querySelectorAll('[data-panel-target]'))b.setAttribute('aria-pressed',String(b.dataset.panelTarget===target));
 $('drawer-title').textContent=({scene:'Objects',properties:'Object properties',tools:'Modeling tools',project:'Project & export'})[target]||'Workspace controls';
 if(previous!==target)$('drawer-scroll').scrollTop=0;
 if(focus&&target==='none')workspace.querySelector('[data-panel-target="'+previous+'"]')?.focus({preventScroll:true});
 requestAnimationFrame(resize);
}

/* Render the same default meshes used by Add Shape into a tiny offscreen
   target. No extra WebGL context, network assets, or changes to the model. */

/* Rasterize the real model into a small 2D image. No GPU readback, no second
   WebGL context, and no risk of modifying the visible renderer on mobile. */
function makeShapeThumbnail(g,color){
 const w=176,h=136,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas preview unavailable.');
 const p=g.attributes.position,n=g.attributes.normal,ind=g.index;
 const view=new THREE.Vector3(2.2,1.4,3.5).normalize(),right=new THREE.Vector3(0,1,0).cross(view).normalize(),up=view.clone().cross(right).normalize();
 const light=new THREE.Vector3(-.3,.9,1.1).normalize(),fill=new THREE.Vector3(1,.3,-.6).normalize();
 const projected=new Float32Array(p.count*4);let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=x*right.x+y*right.y+z*right.z,b=x*up.x+y*up.y+z*up.z,k=i*4;projected[k]=a;projected[k+1]=b;projected[k+2]=x*view.x+y*view.y+z*view.z;minX=Math.min(minX,a);maxX=Math.max(maxX,a);minY=Math.min(minY,b);maxY=Math.max(maxY,b);
  const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i),d=Math.max(0,nx*light.x+ny*light.y+nz*light.z),f=Math.max(0,nx*fill.x+ny*fill.y+nz*fill.z);projected[k+3]=.48+.66*d+.19*f;
 }
 const scale=Math.min((w-24)/Math.max(.001,maxX-minX),(h-20)/Math.max(.001,maxY-minY));
 for(let i=0;i<p.count;i++){const k=i*4;projected[k]=(projected[k]-(maxX+minX)/2)*scale+w/2;projected[k+1]=h/2-(projected[k+1]-(maxY+minY)/2)*scale;}
 const depth=new Float32Array(w*h).fill(-Infinity),image=ctx.createImageData(w,h),rgba=image.data;
 const rgb=color.match(/[a-f0-9]{2}/gi).map(x=>parseInt(x,16)),count=ind?ind.count:p.count;
 for(let i=0;i+2<count;i+=3){const a=(ind?ind.getX(i):i)*4,b=(ind?ind.getX(i+1):i+1)*4,c=(ind?ind.getX(i+2):i+2)*4;
  const ax=projected[a],ay=projected[a+1],bx=projected[b],by=projected[b+1],cx=projected[c],cy=projected[c+1],det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(Math.abs(det)<1e-8)continue;
  const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/det,v=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/det,t=1-u-v;if(u<-.0001||v<-.0001||t<-.0001)continue;const z=u*projected[a+2]+v*projected[b+2]+t*projected[c+2],idx=y*w+x;if(z<=depth[idx])continue;depth[idx]=z;const shade=u*projected[a+3]+v*projected[b+3]+t*projected[c+3],k=4*idx;for(let j=0;j<3;j++)rgba[k+j]=Math.min(255,rgb[j]*shade+Math.max(0,shade-1)*45);rgba[k+3]=255;}
 }
 ctx.putImageData(image,0,0);return canvas.toDataURL('image/png');
}
let previewFrame=0;
function renderShapePreviews(){
 if(previewFrame)return;
 const menu=$('shape-menu');
 function batch(){previewFrame=0;if(!menu.open)return;
  const tiles=[...menu.querySelectorAll('[data-shape]:not([data-preview])')].filter(b=>!b.hidden&&!b.closest('.ut-shape-category').hidden);
  if(!tiles.length)return;
  const body=$('shape-buttons'),bounds=body.getBoundingClientRect();
  tiles.sort((a,b)=>{const dist=e=>Math.abs(e.getBoundingClientRect().top-bounds.top);return dist(a)-dist(b);});
  const start=performance.now();
  for(const b of tiles){let g;const type=b.dataset.shape,img=b.querySelector('img'),wait=b.querySelector('.ut-preview-wait');
   try{const d=defaults[type];g=shapeLibrary[type]?libraryGeometry(type):geometry({type,detail:24,options:d.options,profile:d.profile||''});img.src=makeShapeThumbnail(g,colors[[...menu.querySelectorAll('[data-shape]')].indexOf(b)%colors.length]);img.hidden=false;wait.hidden=true;b.dataset.preview='ready';}
   catch(e){b.dataset.preview='error';wait.textContent='Preview unavailable';console.warn('Shape preview unavailable:',type,e.message);}
   finally{g?.dispose();}
   if(performance.now()-start>10)break;
  }
  previewFrame=requestAnimationFrame(batch);
 }
 previewFrame=requestAnimationFrame(batch);
}
function setupShapeLibrary(menu){
 const search=$('shape-search'),filter=$('shape-category'),scroll=$('shape-buttons'),popup=menu.querySelector('.ut-shape-popup');
 function apply(){const q=search.value.trim().toLowerCase();let count=0;for(const section of scroll.querySelectorAll('[data-category]')){let visible=0;for(const b of section.querySelectorAll('[data-shape]')){const match=(!filter.value||section.dataset.category===filter.value)&&(!q||b.querySelector('.ut-shape-name').textContent.toLowerCase().includes(q)||b.dataset.shape.includes(q));b.hidden=!match;if(match)visible++;}section.hidden=!visible;count+=visible;}$('shape-count').textContent=count+' shape'+(count===1?'':'s');$('shape-empty').hidden=!!count;scroll.scrollTop=0;renderShapePreviews();}
 function size(){if(!menu.open)return;const vv=window.visualViewport;popup.style.setProperty('--ut-library-vh',Math.round(vv?.height||innerHeight)+'px');popup.style.setProperty('--ut-library-top',Math.round(vv?.offsetTop||0)+'px');}
 search.addEventListener('input',apply);filter.addEventListener('change',apply);
 menu.addEventListener('toggle',()=>{if(menu.open){size();renderShapePreviews();}else if(previewFrame){cancelAnimationFrame(previewFrame);previewFrame=0;}});
 const close=()=>{menu.open=false;menu.querySelector('summary')?.focus({preventScroll:true});};
 $('shape-close').addEventListener('click',close);menu.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}else if(e.target===search)e.stopPropagation();});
 window.visualViewport?.addEventListener('resize',size);window.visualViewport?.addEventListener('scroll',size);window.addEventListener('resize',size);
}

function setupWorkspaceLayout(){
 const workspace=$('builder-workspace'),toggle=$('fullscreen'),label=$('fullscreen-label');
 if(!workspace||!toggle||!label)return;
 const project=$('project-actions'),shapeMenu=$('shape-menu');
 if(project)project.open=true;setupShapeLibrary(shapeMenu);
 workspace.dataset.enhanced='true';showWorkspacePanel('none');
 for(const button of workspace.querySelectorAll('[data-panel-target]')){
  button.addEventListener('click',()=>{shapeMenu.open=false;const target=button.dataset.panelTarget;showWorkspacePanel(workspace.dataset.panel===target?'none':target);});
 }
 $('drawer-close').addEventListener('click',()=>showWorkspacePanel('none',true));$('drawer-expand').addEventListener('click',()=>{const expanded=workspace.dataset.drawerExpanded!=='true';workspace.dataset.drawerExpanded=String(expanded);$('drawer-expand').setAttribute('aria-pressed',String(expanded));$('drawer-expand').textContent=expanded?'Compact':'Expand';requestAnimationFrame(resize);});$('quick-align-open').addEventListener('click',()=>{showWorkspacePanel('tools');$('quick-align').scrollIntoView({block:'nearest'});});
 $('shape-import').addEventListener('click',()=>{shapeMenu.open=false;showWorkspacePanel('scene');$('import-model').click();});
 document.addEventListener('pointerdown',e=>{if(shapeMenu.open&&!shapeMenu.contains(e.target))shapeMenu.open=false;});
 let fallback=false,oldOverflow='',oldRootOverflow='',scrollPosition=0,background=[],lastFullscreen=false;
 const nativeElement=()=>document.fullscreenElement||document.webkitFullscreenElement;
 function active(){return fallback||nativeElement()===workspace;}
 function refreshFullscreen(){
  const on=active();if(on&&window.visualViewport)workspace.style.setProperty('--ut-screen-height',Math.round(window.visualViewport.height)+'px');else workspace.style.removeProperty('--ut-screen-height');if(on&&!lastFullscreen){showWorkspacePanel('none');shapeMenu.open=false;workspace.scrollTop=0;}lastFullscreen=on;
  toggle.setAttribute('aria-pressed',String(on));toggle.setAttribute('aria-label',on?'Exit full screen':'Full screen');toggle.title=on?'Exit full screen':'Full screen';label.textContent=on?'Exit full screen':'Full screen';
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
 for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,refreshFullscreen);window.visualViewport?.addEventListener('resize',()=>{if(active())workspace.style.setProperty('--ut-screen-height',Math.round(window.visualViewport.height)+'px');requestAnimationFrame(resize);});window.addEventListener('orientationchange',()=>requestAnimationFrame(resize));
 document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;if(shapeMenu.open){event.preventDefault();event.stopImmediatePropagation();shapeMenu.open=false;shapeMenu.querySelector('summary')?.focus({preventScroll:true});return;}if(meshEdit||measureMode)return;if(workspace.dataset.panel!=='none'){event.preventDefault();event.stopImmediatePropagation();showWorkspacePanel('none',true);return;}if(fallback){event.preventDefault();exitFallback();}});
}
setupWorkspaceLayout();

function animate(){requestAnimationFrame(animate);if(!busy){orbit.update();if(meshEdit)syncEditGuide();renderer.render(scene,camera);}}animate();
function download(data,name,type){const blob=data instanceof Blob?data:new Blob([data],{type});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;($('builder-workspace')||document.body).append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
$('save-project').addEventListener('click',()=>{download(JSON.stringify(snapshot(),null,2),basename()+'.zirzow3d.json','application/json');setStatus('Editable project downloaded.');});
$('open-project').addEventListener('click',()=>$('project-file').click());$('project-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>100_000_000)throw Error('Project file is too large.');const d=JSON.parse(await file.text()),before=snapshot();restore(d);undoStack.push(before);if(undoStack.length>40)undoStack.shift();redoStack=[];checkHistory();fit();setStatus('Project opened.');}catch(e){setStatus('Could not open project: '+e.message);}finally{e.target.value='';}});
$('export-model').addEventListener('click',async()=>{if(!models.children.length){setStatus('Add at least one shape first.');return;}const b=$('export-model'),format=$('export-format').value;b.disabled=true;const wire=models.children.map(m=>baseMat(m).wireframe),previousScale=models.scale.clone();try{if(format==='glb'){const loaded=await Promise.all(models.children.filter(m=>m.userData.appearance).map(m=>m.userData.textureReady));if(loaded.some(x=>!x))throw Error('A model texture could not be loaded.');const details=await Promise.all(models.children.flatMap(m=>m.userData.materialReady||[]));if(details.some(x=>!x))throw Error('A detail map could not be loaded.');}models.scale.setScalar(exportScale(modelUnit,format));models.updateMatrixWorld(true);models.children.forEach(m=>{baseMat(m).wireframe=false;syncMaterialCommon(m);});if(format==='glb'){const buf=await new GLTFExporter().parseAsync(models,{binary:true,onlyVisible:true,maxTextureSize:Infinity});if(models.children.some(m=>m.userData.appearance)||models.children.some(m=>activeModelMaterials(m).some(mat=>mat.normalMap)))verifyEmbeddedTextures(buf,models.children.filter(m=>m.visible&&m.userData.appearance).length,models.children.some(m=>activeModelMaterials(m).some(mat=>mat.normalMap)));download(buf,basename()+'.glb','model/gltf-binary');}else if(format==='obj'){download(new OBJExporter().parse(models),basename()+'.obj','text/plain');}else{const stl=new STLExporter().parse(models,{binary:true});download(stl,basename()+'.stl','model/stl');}setStatus(format.toUpperCase()+' model downloaded.'+(format==='glb'&&models.children.some(m=>m.userData.appearance)?' Base-color textures embedded.':format!=='glb'&&models.children.some(m=>m.userData.appearance)?' Geometry only: use GLB for textures.':'')+(modelUnit?' Physical coordinates: '+(format==='glb'?'meters':modelUnit)+' ('+(format==='glb'?'GLB standard':'unitless file; choose this unit on import')+').':''));}catch(e){setStatus('Export failed: '+e.message);}finally{models.scale.copy(previousScale);models.updateMatrixWorld(true);models.children.forEach((m,i)=>{baseMat(m).wireframe=wire[i]??false;syncMaterialCommon(m);});b.disabled=false;}});
function verifyEmbeddedTextures(buf,expected,normalExpected=false){
 const view=new DataView(buf);if(view.getUint32(0,true)!==0x46546c67||view.getUint32(16,true)!==0x4e4f534a)throw Error('Invalid GLB file.');
 const json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,view.getUint32(12,true))).trim());
 const mapped=(json.materials||[]).filter(m=>m.pbrMetallicRoughness?.baseColorTexture);
 if(!json.images?.length||mapped.length<expected||(normalExpected&&!json.materials?.some(m=>m.normalTexture&&json.images?.[json.textures?.[m.normalTexture.index]?.source]?.bufferView!==undefined))||mapped.some(m=>{const texture=json.textures?.[m.pbrMetallicRoughness.baseColorTexture.index],image=json.images?.[texture?.source];return !image||image.bufferView===undefined||image.uri;})||json.images.some(i=>i.bufferView===undefined||i.uri))throw Error('Texture embedding could not be verified. Export cancelled to prevent texture loss.');
}
function pngBytes(){const encoded=renderer.domElement.toDataURL('image/png').split(',')[1],str=atob(encoded),bytes=new Uint8Array(str.length);for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i);return bytes;}
function captureCurrent(){const was=gizmo.visible,wasOutlines=selectionOutlines.visible,wasRepair=repairGuide.visible,wasEdit=editGuide.visible,wasBrush=brushGuide.visible,wasMeasure=measureGuide.visible,wasAlign=alignmentGuide.visible;measureGuide.visible=$('measure-capture').checked;alignmentGuide.visible=false;gizmo.visible=false;selectionOutlines.visible=false;repairGuide.visible=false;editGuide.visible=false;brushGuide.visible=false;try{renderer.render(scene,camera);if($('measure-capture').checked&&measurePoints.length){const canvas=document.createElement('canvas');canvas.width=renderer.domElement.width;canvas.height=renderer.domElement.height;const ctx=canvas.getContext('2d');ctx.drawImage(renderer.domElement,0,0);const label=$('measure-result').textContent.split('\n')[0],font=Math.max(14,Math.round(canvas.width*.024));ctx.font='600 '+font+'px sans-serif';const w=Math.min(canvas.width-24,ctx.measureText(label).width+24);ctx.fillStyle='rgba(15,30,44,.88)';ctx.fillRect(12,12,w,font+20);ctx.fillStyle='#ffdd76';ctx.fillText(label,24,12+font+4,w-24);const raw=atob(canvas.toDataURL('image/png').split(',')[1]);return Uint8Array.from(raw,c=>c.charCodeAt(0));}return pngBytes();}finally{gizmo.visible=was;selectionOutlines.visible=wasOutlines;repairGuide.visible=wasRepair;editGuide.visible=wasEdit;brushGuide.visible=wasBrush;measureGuide.visible=wasMeasure;alignmentGuide.visible=wasAlign;renderer.render(scene,camera);}}
$('screenshot').addEventListener('click',()=>{try{download(captureCurrent(),basename()+'-current-view.png','image/png');setStatus('Current view downloaded.');}catch(e){setStatus('Screenshot failed: '+e.message);}});
/* A standards-compliant uncompressed ZIP containing six independent PNG files. */
function zipFiles(files){const enc=new TextEncoder(),parts=[],central=[];let offset=0,centralSize=0;const table=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;table[i]=c>>>0;}const crc=data=>{let c=0xffffffff;for(const b of data)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;};const packet=n=>{const b=new Uint8Array(n);return [b,new DataView(b.buffer)];};for(const f of files){const name=enc.encode(f.name),sum=crc(f.data),size=f.data.length,[h,v]=packet(30);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint32(14,sum,true);v.setUint32(18,size,true);v.setUint32(22,size,true);v.setUint16(26,name.length,true);parts.push(h,name,f.data);const [c,d]=packet(46);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint32(16,sum,true);d.setUint32(20,size,true);d.setUint32(24,size,true);d.setUint16(28,name.length,true);d.setUint32(42,offset,true);central.push(c,name);centralSize+=46+name.length;offset+=30+name.length+size;}const [end,e]=packet(22);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);return new Blob([...parts,...central,end],{type:'application/zip'});}
$('six-views').addEventListener('click',async()=>{if(!models.children.length){setStatus('Add at least one shape before exporting views.');return;}if(busy)return;busy=true;const button=$('six-views'),wasGrid=grid.visible,wasGizmo=gizmo.visible,wasOutlines=selectionOutlines.visible,wasRepair=repairGuide.visible,wasEdit=editGuide.visible,wasBrush=brushGuide.visible,wasMeasure=measureGuide.visible,wasAlign=alignmentGuide.visible,wasRatio=renderer.getPixelRatio(),savedSize=renderer.getSize(new THREE.Vector2());button.disabled=true;setStatus('Rendering six orthographic views…');try{await new Promise(r=>requestAnimationFrame(r));grid.visible=false;gizmo.visible=false;selectionOutlines.visible=false;repairGuide.visible=false;editGuide.visible=false;brushGuide.visible=false;measureGuide.visible=false;alignmentGuide.visible=false;renderer.setPixelRatio(1);renderer.setSize(1024,1024,false);const {center,radius}=bounds(),half=radius*1.18,distance=radius*4+1,cam=new THREE.OrthographicCamera(-half,half,half,-half,.001,distance+radius*3+10),files=[];for(const direction of ['front','back','left','right','top','bottom']){cam.position.copy(center).addScaledVector(new THREE.Vector3(...dirs[direction]),distance);cam.up.set(0,1,0);if(direction==='top')cam.up.set(0,0,-1);if(direction==='bottom')cam.up.set(0,0,1);cam.lookAt(center);cam.updateMatrixWorld(true);renderer.render(scene,cam);files.push({name:direction+'.png',data:pngBytes()});}download(zipFiles(files),basename()+'-six-views.zip','application/zip');setStatus('Six 1024 × 1024 PNG views downloaded in one ZIP.');}catch(e){setStatus('Snapshot export failed: '+e.message);}finally{grid.visible=wasGrid;gizmo.visible=wasGizmo;selectionOutlines.visible=wasOutlines;repairGuide.visible=wasRepair;editGuide.visible=wasEdit;brushGuide.visible=wasBrush;measureGuide.visible=wasMeasure;alignmentGuide.visible=wasAlign;renderer.setPixelRatio(wasRatio);renderer.setSize(savedSize.x,savedSize.y,false);busy=false;button.disabled=false;resize();renderer.render(scene,camera);}});
document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select,button,[contenteditable]'))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();}else if(e.key==='Escape'&&measureMode){stopMeasure();}else if(e.key==='Escape'&&meshEdit){if(meshEdit.stroke)cancelEditStroke();else leaveMeshEdit();}else if(e.key==='Delete'){if(measureMode){clearMeasurement();}else if(meshEdit){if(meshEdit.mode==='face')removeSelectedFaces();}else $('delete').click();}else if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target===renderer.domElement){const key=e.key.toLowerCase();if(key==='m'||key==='r'||key==='s'){e.preventDefault();setMode({m:'translate',r:'rotate',s:'scale'}[key]);}else if(key==='f'){e.preventDefault();fit();}else if(key==='g'){e.preventDefault();settleOnPlatform();}}});
refreshCalibrationUI();refreshMeasureUI();select(null);checkHistory();updateStats();add('sphere',[0,.5,0]);undoStack=[];checkHistory();fit(dirs.perspective);setStatus('Select the starter sphere or add a new shape. Drag to orbit, scroll or pinch to zoom.');
