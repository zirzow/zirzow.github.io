(() => {
'use strict';
const root=document.querySelector('[data-cycle-lab]');
if(!root)return;
const data=JSON.parse(document.getElementById('cycle-data').textContent);
const by=id=>document.getElementById(id), dialog=by('cycle-dialog'), visited=new Set();
const stations=[...document.querySelectorAll('[data-station]')], start=by('cycle-start');
let lastTrigger=null, activeStation=0, step=1, quizPassed=false, quizScore=0;
const path=data.path;
const model=by('cycle-model');
const layerInputs=[...document.querySelectorAll('[data-cycle-layer]')];
const presetButtons=[...document.querySelectorAll('[data-cycle-preset]')];
const presets={simple:['arrows','reservoirs','hotspots'],process:['arrows','reservoirs','labels','hotspots'],chemistry:['arrows','labels','formulas','hotspots'],all:['arrows','reservoirs','labels','formulas','hotspots']};
function syncLayers(){
 if(!model)return;
 layerInputs.forEach(input=>{model.dataset[input.dataset.cycleLayer]=input.checked?'on':'off';});
 presetButtons.forEach(b=>{const names=presets[b.dataset.cyclePreset];b.setAttribute('aria-pressed',String(layerInputs.every(input=>input.checked===names.includes(input.dataset.cycleLayer))));});
}
layerInputs.forEach(input=>input.addEventListener('change',syncLayers));
presetButtons.forEach(button=>button.addEventListener('click',()=>{const names=presets[button.dataset.cyclePreset];layerInputs.forEach(input=>input.checked=names.includes(input.dataset.cycleLayer));syncLayers();}));
if(!presetButtons.length)by('cycle-layers-reset')?.addEventListener('click',()=>{layerInputs.forEach(input=>input.checked=true);syncLayers();});
syncLayers();
function syncVisited(){
 stations.forEach(b=>{if(visited.has(Number(b.dataset.station)))b.dataset.visited='true';else delete b.dataset.visited;});
 by('cycle-visited').value=visited.size;
 by('cycle-visited-text').textContent=visited.size+' of '+data.stations.length+' stations explored';
 start.disabled=visited.size!==data.stations.length;
 by('cycle-start-hint').textContent=start.disabled?'Explore all six stations to unlock the lab.':'All stations explored. You are ready to begin the lab.';
}
function openStation(i,trigger){
 activeStation=i;visited.add(i);syncVisited();
 if(trigger)lastTrigger=trigger;
 const [title,detail,takeaway]=data.stations[i];
 by('cycle-dialog-number').textContent='Station '+(i+1)+' of '+data.stations.length;
 by('cycle-dialog-title').textContent=title;by('cycle-dialog-description').textContent=detail;by('cycle-dialog-detail').textContent=takeaway;
 if(by('cycle-dialog-chemistry'))by('cycle-dialog-chemistry').textContent=data.chemistry?.[i] || '';
 by('cycle-next-station').textContent=i===data.stations.length-1?'Close station':'Next station →';
 if(!dialog.open){dialog.showModal();by('cycle-dialog-title').focus();}
}
stations.forEach(b=>{b.addEventListener('click',()=>openStation(Number(b.dataset.station),b));if(b.getAttribute('role')==='button'&&b.tagName.toLowerCase()!=='button'){b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openStation(Number(b.dataset.station),b);}});}});
by('cycle-close').addEventListener('click',()=>dialog.close());
by('cycle-next-station').addEventListener('click',()=>{
 if(activeStation===data.stations.length-1)dialog.close();else openStation(activeStation+1);
});
dialog.addEventListener('close',()=>lastTrigger?.focus());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
// Every simple label opens its own lesson. Process stations remain independently required.
const placeDialog=by('cycle-place-dialog');
if(placeDialog){
 const places=JSON.parse(by('cycle-place-data').textContent),placeLabels=[...document.querySelectorAll('[data-place-index]')],seenPlaces=new Set();
 let activePlace=0,placeTrigger=null,transitionToStation=false;
 function showPlace(i,trigger){
  if(!places[i])return;
  activePlace=i;if(trigger)placeTrigger=trigger;
  const p=places[i];seenPlaces.add(i);
  placeLabels.forEach(b=>{if(seenPlaces.has(Number(b.dataset.placeIndex)))b.dataset.placeVisited='true';});
  by('cycle-place-progress').textContent=seenPlaces.size+' of '+places.length+' simple labels explored';
  by('cycle-place-number').textContent='Discover the landscape · '+(i+1)+' of '+places.length;
  by('cycle-place-title').textContent=p.title;
  by('cycle-place-what').textContent=p.what;
  by('cycle-place-how').textContent=p.how;
  by('cycle-place-why').textContent=p.why;
  by('cycle-place-chem').textContent=p.chem;
  const more=by('cycle-place-more');by('cycle-place-more-wrap').hidden=!p.more;
  if(p.more){more.href=p.more.href;more.textContent=p.more.label;}else{more.removeAttribute('href');more.textContent='';}
  by('cycle-place-related').hidden=!Number.isInteger(p.station);
  by('cycle-place-related').textContent=Number.isInteger(p.station)?'Explore '+data.stations[p.station][0]+' →':'Explore related process →';
  by('cycle-place-prev').disabled=i===0;
  by('cycle-place-next').textContent=i===places.length-1?'Close label':'Next label →';
  if(!placeDialog.open)placeDialog.showModal();
  by('cycle-place-title').focus();
 }
 placeLabels.forEach(b=>{const i=Number(b.dataset.placeIndex);b.addEventListener('click',()=>showPlace(i,b));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showPlace(i,b);}});});
 by('cycle-place-close').addEventListener('click',()=>placeDialog.close());
 by('cycle-place-prev').addEventListener('click',()=>{if(activePlace>0)showPlace(activePlace-1);});
 by('cycle-place-next').addEventListener('click',()=>{if(activePlace===places.length-1)placeDialog.close();else showPlace(activePlace+1);});
 by('cycle-place-related').addEventListener('click',()=>{const s=places[activePlace].station;if(!Number.isInteger(s))return;transitionToStation=true;placeDialog.close();openStation(s,placeTrigger);});
 placeDialog.addEventListener('close',()=>{if(!transitionToStation&&!dialog.open)placeTrigger?.focus();transitionToStation=false;});
 placeDialog.addEventListener('click',e=>{if(e.target===placeDialog){const r=placeDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)placeDialog.close();}});
}
const lab=by('cycle-lab'), questions=by('cycle-questions'), options=by('cycle-path-options'), sequence=by('cycle-path'), pathText=by('cycle-path-feedback');
function roundedShuffle(items){
 const out=items.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;
}
function renderPath(){
 sequence.replaceChildren();
 for(let i=0;i<path.length;i++){
  if(i){const arrow=document.createElement('span');arrow.className='cycle-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='→';sequence.append(arrow);}
  const node=document.createElement('span');node.className='cycle-node';
  if(i<step){node.dataset.filled='true';node.textContent=path[i];}
  else{node.textContent='?';node.setAttribute('aria-label','Unfilled step '+(i+1));}
  sequence.append(node);
 }
 options.replaceChildren();
 if(step>=path.length){
   pathText.textContent='Pathway completed! Now apply what you learned in the knowledge check below.';
   questions.hidden=false;by('cycle-questions-title').focus();return;
 }
 const candidates=roundedShuffle([...new Set(path.slice(step))]);
 candidates.forEach(label=>{
  const b=document.createElement('button');b.className='cycle-choice';b.type='button';b.textContent=label;
  b.addEventListener('click',()=>{
   if(label===path[step]){
    step++;renderPath();
    if(step<path.length){pathText.textContent='Correct! Choose the next stage.';options.querySelector('button')?.focus();}
   }else{pathText.textContent='Not quite. Consider how '+path[step-1]+' connects to the next stage. Try again.';}
  });options.append(b);
 });
}
start.addEventListener('click',()=>{
 if(visited.size!==data.stations.length)return;
 if(lab.hidden){lab.hidden=false;renderPath();}
 by('cycle-lab-title').focus();lab.scrollIntoView({block:'start',behavior:'instant'});
});
const form=by('cycle-quiz'), fields=[...form.querySelectorAll('fieldset')], score=by('cycle-score'), certRegion=by('certificate-region'), certificate=by('cycle-certificate');
function clearQuiz(){
 quizPassed=false;quizScore=0;score.textContent='';certRegion.hidden=true;certificate.hidden=true;by('cycle-cert-actions').hidden=true;
 fields.forEach(f=>{delete f.dataset.result;const note=f.querySelector('.cycle-feedback');note.hidden=true;});
}
form.addEventListener('change',clearQuiz);form.addEventListener('reset',clearQuiz);
form.addEventListener('submit',e=>{
 e.preventDefault();if(step<path.length||visited.size!==data.stations.length)return;
 quizScore=0;
 fields.forEach((f,index)=>{
  const [,opts,answer,explanation]=data.questions[index];
  const correct=Number(f.querySelector('input:checked')?.value)===answer;
  if(correct)quizScore++;
  f.dataset.result=correct?'correct':'incorrect';
  const n=f.querySelector('.cycle-feedback');n.textContent=(correct?'Correct! ':'Not quite. Correct choice: '+opts[answer]+'. ')+explanation;n.hidden=false;
 });
 quizPassed=quizScore===fields.length;
 score.textContent='You answered '+quizScore+' of '+fields.length+' correctly. '+(quizPassed?'Lab complete! Your certificate is unlocked.':'Review the explanations and try again.');
 if(quizPassed){window.ZLStudentComplete?.({certificate:true,score:100});}certRegion.hidden=!quizPassed;certificate.hidden=true;by('cycle-cert-actions').hidden=true;
 if(quizPassed){by('cycle-name').focus();certRegion.scrollIntoView({block:'start',behavior:'instant'});}
});
let issuedName='',issuedDate='';
by('cycle-certificate-form').addEventListener('submit',e=>{
 e.preventDefault();if(!quizPassed||visited.size!==data.stations.length||step!==path.length)return;
 issuedName=by('cycle-name').value.trim();
 if(!issuedName){by('cycle-name').setCustomValidity('Please enter a name.');by('cycle-name').reportValidity();return;}
 issuedDate=new Date().toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
 by('cycle-cert-student').textContent=issuedName;by('cycle-cert-date').textContent=issuedDate;
 certificate.hidden=false;by('cycle-cert-actions').hidden=false;
 certificate.scrollIntoView({block:'center',behavior:'instant'});by('cycle-cert-heading').focus();
});
by('cycle-name').addEventListener('input',()=>by('cycle-name').setCustomValidity(''));
by('cycle-print').addEventListener('click',()=>{if(quizPassed&&!certificate.hidden)window.print();});
by('cycle-download').addEventListener('click',async()=>{
 if(!quizPassed||certificate.hidden)return;
 const button=by('cycle-download'),message=by('cycle-download-status');button.disabled=true;message.textContent='Preparing certificate…';
 try{
  const canvas=document.createElement('canvas');canvas.width=1500;canvas.height=1050;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fffcf2';ctx.fillRect(0,0,1500,1050);ctx.strokeStyle='#337366';ctx.lineWidth=10;ctx.strokeRect(29,29,1442,992);ctx.lineWidth=2;ctx.strokeRect(45,45,1410,960);
  const image=by('cycle-certificate-image');await image.decode();
  const dw=1220,dh=290,s=Math.max(dw/image.naturalWidth,dh/image.naturalHeight),sw=dw/s,sh=dh/s;
  ctx.drawImage(image,(image.naturalWidth-sw)/2,(image.naturalHeight-sh)/2,sw,sh,140,80,dw,dh);
  ctx.fillStyle='#173c42';ctx.textAlign='center';
  ctx.font='700 31px sans-serif';ctx.fillText('ZIRZOWLAB • INTRODUCTION TO ENVIRONMENTAL SCIENCE',750,430);
  ctx.font='700 59px Georgia';ctx.fillText('Certificate of Completion',750,515);
  ctx.font='30px sans-serif';ctx.fillText('Presented to',750,570);
  let size=65;do{ctx.font='italic 700 '+size+'px Georgia';if(ctx.measureText(issuedName).width<=1220)break;size-=1;}while(size>21);
  ctx.fillStyle='#14594f';ctx.fillText(issuedName,750,665,1220);
  ctx.fillStyle='#173c42';ctx.font='30px sans-serif';ctx.fillText('for successfully completing the Global Cycles virtual lab',750,730);
  ctx.font='700 45px Georgia';ctx.fillText(data.title,750,800);
  ctx.font='27px sans-serif';ctx.fillText(data.stations.length+' of '+data.stations.length+' stations explored • Pathway completed • '+fields.length+' of '+fields.length+' correct',750,870);ctx.fillText(issuedDate,750,927);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Image export unavailable');
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=data.id+'-cycle-virtual-lab-certificate.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  message.textContent='Certificate prepared. Check your downloads.';
 }catch{message.textContent='Could not prepare the PNG. Use Print / Save as PDF instead.';}
 finally{button.disabled=false;}
});
syncVisited();
})();