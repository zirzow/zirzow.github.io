(() => {
'use strict';
const ref=[280,700,270], presets=[[280,700,270],[560,700,270],[280,1400,270],[280,700,340],[426,1936,339]], names=['Reference control','Double CO₂','Double CH₄','Elevated N₂O','2025 gas mixture'];
const lambda=5.35*Math.log(2)/3;
const overlap=(m,n)=>.47*Math.log(1+2.01e-5*(m*n)**.75+5.31e-15*m*(m*n)**1.52);
const model=([c,m,n])=>{
 const co=5.35*Math.log(c/ref[0]),ch=.036*(Math.sqrt(m)-Math.sqrt(ref[1]))-(overlap(m,ref[2])-overlap(ref[1],ref[2])),nit=.12*(Math.sqrt(n)-Math.sqrt(ref[2]))-(overlap(ref[1],n)-overlap(ref[1],ref[2]));
 const f=co+ch+nit;return {co,ch,nit,f,target:f/lambda};
};
const flux=(f,t)=>f-lambda*t;
const step=(t,target)=>t+.13*(target-t);
const match=v=>presets.findIndex(p=>p.every((x,i)=>x===v[i]));
if(typeof module!=='undefined'&&module.exports){module.exports={model,flux,step,match,presets,lambda};return;}
const $=id=>document.getElementById(id);
const controls=['gh-co','gh-ch','gh-n'].map($);
const records=new Map(), mastered=new Set();
const qfields=[...document.querySelectorAll('.gh-question')], buttons=[...document.querySelectorAll('.gh-preset')];
let values=[...ref], result=model(values), temperature=0, history=[0], timer=null, settled=false, issuedName='',issuedDate='';
const fmt=(x,n=2)=>{if(Math.abs(x)<.5*10**-n)return (0).toFixed(n);return (x>0?'+':'')+x.toFixed(n);};
const rounded=x=>Math.abs(x)<.005?0:x;
const status=t=>$('gh-run-status').textContent=t;
function paintPlot(){
 const canvas=$('gh-graph'), ctx=canvas.getContext('2d');if(!ctx)return;
 const w=canvas.width,h=canvas.height, left=55,right=14,top=17,bottom=32, theme=getComputedStyle(document.documentElement);
 const text=theme.getPropertyValue('--az-ink').trim()||'#173b45',edge=theme.getPropertyValue('--az-edge').trim()||'#b3c7cc';
 ctx.clearRect(0,0,w,h);const low=Math.min(0,result.target,...history),high=Math.max(0,result.target,...history),pad=Math.max(.15,(high-low)*.12),min=low-pad,max=high+pad;
 const y=v=>top+(max-v)/(max-min)*(h-top-bottom),x=i=>left+i/40*(w-left-right);
 ctx.font='13px system-ui';ctx.fillStyle=text;ctx.strokeStyle=edge;ctx.lineWidth=1;
 [max,0,min].forEach(v=>{ctx.beginPath();ctx.moveTo(left,y(v));ctx.lineTo(w-right,y(v));ctx.stroke();ctx.textAlign='right';ctx.fillText(v.toFixed(1)+'°',left-7,y(v)+4)});
 ctx.textAlign='center';[0,10,20,30,40].forEach(i=>ctx.fillText(String(i),x(i),h-9));
 ctx.setLineDash([5,4]);ctx.strokeStyle='#bd8051';ctx.beginPath();ctx.moveTo(left,y(result.target));ctx.lineTo(w-right,y(result.target));ctx.stroke();ctx.setLineDash([]);
 ctx.strokeStyle='#288d80';ctx.lineWidth=3;ctx.beginPath();history.forEach((v,i)=>i===0?ctx.moveTo(x(i),y(v)):ctx.lineTo(x(i),y(v)));ctx.stroke();
 ctx.fillStyle='#288d80';ctx.beginPath();ctx.arc(x(history.length-1),y(history[history.length-1]),4,0,Math.PI*2);ctx.fill();
}
function updateNumbers(){
 const imbalance=flux(result.f,temperature),out=238-imbalance;
 $('gh-forcing').textContent=fmt(result.f)+' W/m²';$('gh-imbalance').textContent=fmt(imbalance)+' W/m²';$('gh-temp').textContent=fmt(temperature)+'°C';$('gh-target').textContent=fmt(result.target)+'°C';$('gh-outgoing').textContent=out.toFixed(2)+' W/m²';$('gh-outbar').style.width=Math.max(0,Math.min(100,out/250*100))+'%';
 $('gh-heat-glow').style.opacity=String(Math.max(0,Math.min(.72,temperature/8)));
 $('gh-f-co').textContent=fmt(result.co);$('gh-f-ch').textContent=fmt(result.ch);$('gh-f-n').textContent=fmt(result.nit);paintPlot();
}
function syncButtons(){
 const i=match(values);const running=timer!==null;
 $('gh-run').disabled=running;$('gh-record').disabled=running||!settled||i<0;
 buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));b.dataset.recorded=String(records.has(j));b.querySelector('.gh-preset-status').textContent=records.has(j)?'✓ Recorded':'Load treatment →';});
}
function stop(){if(timer!==null){clearInterval(timer);timer=null;}}
function setValues(v,write=true){
 stop();values=v.map(Number);if(write)controls.forEach((c,i)=>c.value=String(values[i]));result=model(values);temperature=0;history=[0];settled=false;
 ['gh-co-value','gh-ch-value','gh-n-value'].forEach((id,i)=>$(id).textContent=values[i]+(i===0?' ppm':' ppb'));
 updateNumbers();syncButtons();const i=match(values);status(i<0?'Exploration mode. Run this custom atmosphere; use the five matching treatments to record your notebook.':names[i]+' selected. Run the model to measure equilibrium.');
}
controls.forEach(c=>c.addEventListener('input',()=>setValues(controls.map(i=>Number(i.value)),false)));
buttons.forEach((b,i)=>b.addEventListener('click',()=>setValues(presets[i])));
$('gh-reset').addEventListener('click',()=>setValues(ref));
$('gh-run').addEventListener('click',()=>{
 stop();temperature=0;history=[0];settled=false;let i=0;status('Model adjusting toward equilibrium…');updateNumbers();
 const finish=()=>{stop();temperature=result.target;history[history.length-1]=temperature;settled=true;updateNumbers();syncButtons();status(match(values)<0?'Exploration complete. Load a required treatment to record the notebook.':'Equilibrium reached. Record this treatment in your notebook.');};
 timer=setInterval(()=>{i++;temperature=step(temperature,result.target);history.push(temperature);if(i>=40)finish();else updateNumbers();},65);syncButtons();
});
function updateProgress(){
 $('gh-trial-score').textContent=records.size+' of 5 trials recorded';$('gh-trial-progress').value=records.size;$('gh-csv').disabled=records.size===0;
 const complete=records.size===presets.length;$('gh-next').hidden=!complete;$('questions').hidden=!complete;
}
$('gh-record').addEventListener('click',()=>{const i=match(values);if(i<0||!settled||timer!==null)return;records.set(i,{f:result.f,t:result.target});
 const row=document.querySelector('[data-trial="'+i+'"]');row.dataset.recorded='true';row.querySelector('.gh-cell-forcing').textContent=fmt(result.f);row.querySelector('.gh-cell-temp').textContent=fmt(result.target);updateProgress();syncButtons();status(records.size===5?'All five treatments recorded! Continue to the interpretation questions.':names[i]+' saved. Choose another treatment or keep exploring.');});
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1600);}
$('gh-csv').addEventListener('click',()=>{if(!records.size)return;const rows=['trial,CO2_ppm,CH4_ppb,N2O_ppb,initial_forcing_W_m2,equilibrium_temperature_change_C'];presets.forEach((p,i)=>{if(records.has(i)){let r=records.get(i);rows.push([names[i],...p,rounded(r.f).toFixed(3),rounded(r.t).toFixed(3)].join(','));}});downloadBlob(new Blob([rows.join('\n')+'\n'],{type:'text/csv;charset=utf-8'}),'greenhouse-effect-lab-notebook.csv');});
qfields.forEach((q,i)=>{
 const feedback=q.querySelector('.gh-feedback'),explanation=feedback.textContent,check=q.querySelector('.gh-check');check.addEventListener('click',()=>{
 if(records.size!==5||mastered.has(i))return;const answer=Array.from(q.querySelectorAll('input:checked')).map(x=>x.value),expected=q.dataset.answer.split(',');feedback.hidden=false;
 if(!answer.length){feedback.textContent='Choose an answer first.';return;}if(expected.length>1&&answer.length!==expected.length){feedback.textContent='Select exactly '+expected.length+' answers, then check again.';return;}
 if(answer.length===expected.length&&expected.every(v=>answer.includes(v))){mastered.add(i);q.dataset.result='correct';feedback.textContent='Correct! '+explanation;check.disabled=true;q.querySelectorAll('input').forEach(input=>input.disabled=true);}
 else{q.dataset.result='incorrect';feedback.textContent='Not quite. '+explanation+' Try again.';}
 $('gh-quiz-score').textContent=mastered.size+' of '+qfields.length+' questions mastered';
 if(mastered.size===qfields.length){$('certificate-region').hidden=false;window.ZLStudentComplete?.({certificate:true,score:100});}
 });q.addEventListener('change',()=>{if(!mastered.has(i)){delete q.dataset.result;feedback.hidden=true;}});
});
const eligible=()=>records.size===5&&mastered.size===qfields.length;
const cert=$('cycle-certificate');
$('gh-name').addEventListener('input',()=>$('gh-name').setCustomValidity(''));
$('gh-cert-form').addEventListener('submit',e=>{e.preventDefault();if(!eligible())return;const name=$('gh-name').value.trim();if(!name){$('gh-name').setCustomValidity('Enter your name.');$('gh-name').reportValidity();return;}issuedName=name;issuedDate=new Date().toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});$('gh-cert-student').textContent=issuedName;$('gh-cert-date').textContent=issuedDate;cert.hidden=false;$('gh-cert-actions').hidden=false;$('gh-cert-heading').focus();});
$('gh-print').addEventListener('click',()=>{if(eligible()&&!cert.hidden)window.print();});
$('gh-download').addEventListener('click',async()=>{
 if(!eligible()||cert.hidden||!issuedName)return;const button=$('gh-download'),message=$('gh-download-status'),name=issuedName,date=issuedDate;button.disabled=true;message.textContent='Preparing certificate…';
 try{const canvas=document.createElement('canvas');canvas.width=1500;canvas.height=1050;const ctx=canvas.getContext('2d');if(!ctx)throw Error('No canvas');
 ctx.fillStyle='#fffdf4';ctx.fillRect(0,0,1500,1050);ctx.strokeStyle='#337366';ctx.lineWidth=10;ctx.strokeRect(29,29,1442,992);ctx.lineWidth=2;ctx.strokeRect(45,45,1410,960);
 const image=$('gh-cert-image');await image.decode();const dw=1220,dh=275,s=Math.max(dw/image.naturalWidth,dh/image.naturalHeight),sw=dw/s,sh=dh/s;ctx.drawImage(image,(image.naturalWidth-sw)/2,(image.naturalHeight-sh)/2,sw,sh,140,80,dw,dh);
 ctx.textAlign='center';ctx.fillStyle='#173c42';ctx.font='700 31px sans-serif';ctx.fillText('ZIRZOWLAB • INTRODUCTION TO ENVIRONMENTAL SCIENCE',750,410);ctx.font='700 59px Georgia';ctx.fillText('Certificate of Completion',750,495);ctx.font='30px sans-serif';ctx.fillText('Presented to',750,552);
 let size=66;do{ctx.font='italic 700 '+size+'px Georgia';if(ctx.measureText(name).width<=1220)break;size--;}while(size>21);ctx.fillStyle='#14594f';ctx.fillText(name,750,645,1220);
 ctx.fillStyle='#173c42';ctx.font='30px sans-serif';ctx.fillText('for completing the virtual laboratory investigation',750,713);ctx.font='700 42px Georgia';ctx.fillText('Greenhouse Effect & Global Warming',750,783,1220);ctx.font='27px sans-serif';ctx.fillText('5 of 5 experiments recorded • '+qfields.length+' of '+qfields.length+' questions mastered',750,864);ctx.fillText(date,750,925);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Image unavailable');downloadBlob(blob,'greenhouse-effect-global-warming-certificate.png');message.textContent='Certificate prepared. Check your downloads.';
 }catch(e){message.textContent='Unable to export PNG. Use Print / Save as PDF.';}finally{button.disabled=false;}
});
/* Conceptual radiation animation, independent of numerical energy calculation. */
const scene=$('gh-photons'),ctx=scene.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');let paused=reduce.matches,time=0,last=0;
function syncMotion(){$('gh-motion').textContent=paused?'Play animation':'Pause animation';$('gh-motion').setAttribute('aria-pressed',String(paused));}
$('gh-motion').addEventListener('click',()=>{paused=!paused;syncMotion();});
function setupCanvas(){const bounds=scene.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);scene.width=Math.max(1,Math.round(bounds.width*dpr));scene.height=Math.max(1,Math.round(bounds.height*dpr));}
window.addEventListener('resize',setupCanvas);if(typeof ResizeObserver!=='undefined')new ResizeObserver(setupCanvas).observe(scene);setupCanvas();
function ray(ax,ay,bx,by,color,phase,amp=0){
 const w=scene.width,h=scene.height,dx=bx-ax,dy=by-ay,len=Math.hypot(dx*w,dy*h)||1,nx=-dy*h/len,ny=dx*w/len;
 const pt=p=>[(ax+dx*p)*w+nx*Math.sin(p*22)*amp*w,(ay+dy*p)*h+ny*Math.sin(p*22)*amp*w];
 ctx.strokeStyle=color;ctx.lineWidth=Math.max(1.2,w*.0023);ctx.globalAlpha=.62;ctx.beginPath();for(let i=0;i<=32;i++){const [x,y]=pt(i/32);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();ctx.globalAlpha=1;
 const [x,y]=pt(1),ang=Math.atan2(dy*h,dx*w),a=Math.max(7,w*.014);ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-a*Math.cos(ang-.5),y-a*Math.sin(ang-.5));ctx.lineTo(x-a*Math.cos(ang+.5),y-a*Math.sin(ang+.5));ctx.closePath();ctx.fill();
 const [px,py]=pt(phase);ctx.shadowBlur=w*.016;ctx.shadowColor=color;ctx.beginPath();ctx.arc(px,py,Math.max(2,w*.004),0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
}
function frame(now){
 if(ctx){const dt=last?Math.min(60,now-last):0;last=now;if(!paused&&!document.hidden&&!document.documentElement.hasAttribute('data-az-motion-paused'))time+=dt;const w=scene.width,h=scene.height;ctx.clearRect(0,0,w,h);
 const warmth=Math.max(0,Math.min(1,result.f/7)),phase=(i,s=1800)=>((time+i*370)%s)/s;
 if($('gh-rays').checked){
  for(let i=0;i<3;i++)ray(.13+i*.075,.04,.28+i*.075,.81,'#ffdb76',phase(i,2100));
  ray(.36,.79,.23,.12,'#ffe5a2',phase(3,2400));
  for(let i=0;i<2;i++)ray(.63+i*.13,.83,.78+i*.12,.04,'#ff986a',phase(i+6,2400),.008);
  for(let i=0;i<2+Math.round(warmth*3);i++){let x=.43+i*.073,y=.49+(.035*(i%2));ray(x,.84,x+.035,y,'#ff9566',phase(i+1,1500),.0065);ray(x+.035,y,x+.095,.82,'#ff9566',phase(i+4,1550),.0065);}
 }
 if($('gh-molecules').checked){const count=12+Math.round(warmth*12);for(let i=0;i<count;i++){const x=(.06+((i*0.173)%0.89))*w,y=(.38+((i*.061)%0.29)+.012*Math.sin(time/1200+i))*h;const rr=Math.max(2.2,w*.004);ctx.fillStyle=['#79d6ef','#ffd29a','#a3c7ff'][i%3];ctx.globalAlpha=.65;ctx.beginPath();ctx.arc(x,y,rr,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(x+rr*1.3,y+rr*.6,rr*.73,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}}
 }requestAnimationFrame(frame);
}
syncMotion();setValues(ref);updateProgress();requestAnimationFrame(frame);
})();