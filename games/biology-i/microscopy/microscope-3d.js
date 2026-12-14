import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const bench=document.getElementById('microscope-area'), instrument=document.getElementById('scope-instrument'), panel=document.getElementById('scope-model'), mount=document.getElementById('scope-model-canvas'), status=document.getElementById('scope-model-status'), toggle=document.getElementById('scope-view-toggle');
let started=false, ready=false, renderer, camera, controls, scene, specimenLight;
const base=new URL('.',import.meta.url);
function draw(){if(ready && !bench.hidden)renderer.render(scene,camera);}
function resize(){if(!ready)return;const w=mount.clientWidth,h=mount.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw();}
function reset(){camera.position.set(1.15,0.91,1.72);controls.target.set(0,.49,0);controls.update();draw();}
async function geometry(){
 const chunks=await Promise.all(Array.from({length:5},(_,i)=>fetch(new URL('microscope-geometry-'+i+'.bin',base)).then(r=>{if(!r.ok)throw Error('Model download failed');return r.arrayBuffer();})));
 const raw=await new Response(new Blob(chunks).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const d=new DataView(raw), n=d.getUint32(0,true), count=d.getUint32(4,true), lo=[0,1,2].map(i=>d.getFloat32(8+4*i,true)), hi=[0,1,2].map(i=>d.getFloat32(20+4*i,true));
 if(raw.byteLength!==32+13*n+2*count)throw Error('Unexpected model length');
 let offset=32;const take=(type,bytes)=>{const v=new type(raw.slice(offset,offset+bytes));offset+=bytes;return v;};
 const p=take(Uint16Array,n*6), no=take(Int8Array,n*3), uv=take(Uint16Array,n*4), ix=take(Uint16Array,count*2);
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(p,(v,i)=>lo[i%3]+v/65535*(hi[i%3]-lo[i%3])),3));
 g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(no,v=>v/127),3));
 g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(uv,v=>v/65535),2));
 g.setIndex(new THREE.BufferAttribute(ix,1));g.computeBoundingSphere();return g;
}
async function init(){
 if(started||bench.hidden)return;started=true;status.hidden=false;
 try{
 const g=await geometry();
 const texture=await new THREE.TextureLoader().loadAsync(new URL('microscope-texture.jpg',base).href);texture.flipY=false;texture.colorSpace=THREE.SRGBColorSpace;
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
 renderer.domElement.setAttribute('aria-label','Interactive 3D compound microscope. Drag to rotate; scroll or pinch to zoom.');mount.append(renderer.domElement);
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(34,1,.03,20);
 const material=new THREE.MeshStandardMaterial({map:texture,roughness:.55,metalness:.05});
 const mesh=new THREE.Mesh(g,material);scene.add(mesh);
 scene.add(new THREE.HemisphereLight(0xe5f7ff,0x7b8a91,2.3));
 for(const [x,y,z,color,intensity] of [[2,3,3,0xfff4e3,2.7],[-2,1,1,0x9edcff,1.5],[-1,2,-3,0xc3f9ed,2.2]]){const light=new THREE.DirectionalLight(color,intensity);light.position.set(x,y,z);scene.add(light);}
 specimenLight=new THREE.PointLight(0xffe8ae,0,.35,2);specimenLight.position.set(0,.27,.1);scene.add(specimenLight);
 controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.minDistance=.8;controls.maxDistance=3.5;controls.maxPolarAngle=Math.PI*.88;controls.addEventListener('change',draw);
 ready=true;instrument.classList.add('scope-3d-ready');status.hidden=true;reset();new ResizeObserver(resize).observe(mount);resize();
 const zoom=(factor)=>{const direction=camera.position.clone().sub(controls.target);const len=THREE.MathUtils.clamp(direction.length()*factor,controls.minDistance,controls.maxDistance);camera.position.copy(controls.target).add(direction.setLength(len));controls.update();draw();};
 document.getElementById('scope-view-reset').addEventListener('click',reset);document.getElementById('scope-zoom-in').addEventListener('click',()=>zoom(.8));document.getElementById('scope-zoom-out').addEventListener('click',()=>zoom(1.25));
 toggle.addEventListener('click',()=>{const diagram=instrument.classList.toggle('diagram-view');toggle.textContent=diagram?'Show interactive 3D microscope':'Show labeled diagram';toggle.setAttribute('aria-pressed',String(diagram));resize();});
 const power=document.getElementById('power'), light=document.getElementById('light');function lamp(){specimenLight.intensity=power.getAttribute('aria-pressed')==='true'?0.5+Number(light.value)/100:0;draw();}new MutationObserver(lamp).observe(power,{attributes:true,attributeFilter:['aria-pressed']});light.addEventListener('input',lamp);lamp();
 }catch(e){console.warn('3D microscope unavailable:',e);status.textContent='3D view unavailable on this device. The interactive diagram is available below.';instrument.classList.remove('scope-3d-ready');ready=false;}
}
new MutationObserver(()=>{init();if(ready)requestAnimationFrame(resize);}).observe(bench,{attributes:true,attributeFilter:['hidden','class']});init();
