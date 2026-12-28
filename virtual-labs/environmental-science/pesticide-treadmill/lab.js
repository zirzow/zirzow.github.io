(()=>{'use strict';
const $=id=>document.getElementById(id), MAX=24, names=['Untreated control','Calendar A','Calendar A/B rotation','Threshold IPM + flowers'], colors=['#334b5d','#c45a2b','#8558b2','#12836a'], insectColors=['#f2d291','#e38c4d','#ba9dea','#ff6866'], sum=a=>a.reduce((s,x)=>s+x,0), round=x=>Math.round(x*10)/10, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let config, fields=[], history=[], generation=0, timer=null, lastTick=0, lastEvent=0, completeRun=false;
function settings(){return {initial:+$('initial').value/100,interval:+$('interval').value,enemy:+$('enemy').value/100,cost:+$('cost').value/100,threshold:+$('threshold').value}}
function createField(p){return {n:[120*(1-p)**2,120*p*(1-p),120*p*(1-p),120*p*p],enemies:33,crop:100,sprays:0,burden:0,mode:'None'}}
function evolve(f,k,g,c){
 const ipm=k===3, due=k>0&&(ipm?sum(f.n)>=c.threshold:g%c.interval===0);
 let mode='None';
 if(due){mode=k===1?'A':f.sprays%2===0?'A':'B';f.sprays++;f.burden+=ipm?.35:1;
 f.n=f.n.map((n,i)=>n*((mode==='A'?(i&1):(i&2))?(ipm?.8:.75):(ipm?.2:.1)));f.enemies*=1-(ipm?.08:c.enemy)}
 const survival=Math.exp(-.013*f.enemies);f.n=f.n.map(n=>n*survival);const n=sum(f.n);
 const growth=Math.max(0,1+1.5*(1-n/600));
 f.n=f.n.map((v,i)=>v*growth*(1-c.cost)**((i&1?1:0)+(i&2?1:0)));
 const tot=sum(f.n);if(tot>600)f.n=f.n.map(v=>v*600/tot);
 const cap=ipm?115:70;f.enemies=clamp(f.enemies+(.04+(ipm?.13:.035)+.18*sum(f.n)/600)*(cap-f.enemies)-.025*f.enemies,0,cap);
 f.crop=clamp(f.crop-.075*sum(f.n)/12,0,100);f.mode=mode;
}
function snapshot(f,k){const n=sum(f.n);return {plot:names[k],k,g:generation,pests:n,ra:n?(f.n[1]+f.n[3])*100/n:0,rb:n?(f.n[2]+f.n[3])*100/n:0,both:n?f.n[3]*100/n:0,enemies:f.enemies,crop:f.crop,sprays:f.sprays,burden:f.burden,mode:f.mode}}
function capture(){history.push(...fields.map(snapshot))}
function lock(yes){['initial','interval','enemy','cost','threshold'].forEach(id=>$(id).disabled=yes)}
function halt(){clearInterval(timer);timer=null;$('pause').disabled=true;$('run').disabled=completeRun;$('step').disabled=completeRun;$('batch').disabled=completeRun}
function reset(){halt();completeRun=false;generation=0;config=settings();fields=names.map(()=>createField(config.initial));history=[];capture();lock(false);$('certificate').hidden=true;$('print').hidden=true;$('completion').textContent='';$('event').textContent='All four plots start with the same population.';halt();render()}
function advance(refresh=true){if(generation>=MAX)return; if(generation===0){config=settings();fields=names.map(()=>createField(config.initial));history=[];capture();lock(true)}generation++;fields.forEach((f,k)=>evolve(f,k,generation,config));capture();lastTick=performance.now();lastEvent=lastTick;const applied=fields.map((f,k)=>f.mode==='None'?'':names[k]+': '+f.mode).filter(Boolean);$('event').textContent=applied.length?'Generation '+generation+' · Treated '+applied.join(' · '):'Generation '+generation+' · No treatment; survival, predation and reproduction continue.';if(generation===MAX){completeRun=true;halt()}if(refresh)render()}
function run(){if(timer||completeRun)return;$('run').disabled=true;$('step').disabled=true;$('batch').disabled=false;$('pause').disabled=false;advance();if(!completeRun)timer=setInterval(()=>advance(),+$('speed').value)}
function render(){
 $('progress').textContent='Generation '+generation+' / '+MAX;
 fields.forEach((f,k)=>{const s=snapshot(f,k);$('p'+k).textContent=Math.round(s.pests);$('r'+k).textContent=round(s.ra)+'%';$('e'+k).textContent=Math.round(s.enemies);$('c'+k).textContent=round(s.crop)+'%';$('m'+k).textContent=f.mode==='None'?'No treatment':'Mode '+f.mode+' applied'});
 $('data').innerHTML=history.map(d=>'<tr><td>'+d.plot+'</td><td>'+d.g+'</td><td>'+round(d.pests)+'</td><td>'+round(d.ra)+'</td><td>'+round(d.rb)+'</td><td>'+round(d.both)+'</td><td>'+round(d.enemies)+'</td><td>'+round(d.crop)+'</td><td>'+d.sprays+'</td><td>'+round(d.burden)+'</td><td>'+d.mode+'</td></tr>').join('');
 $('summary').textContent=generation===0?'Run the experiment to compare the treatments.':names.map((n,k)=>n+': '+round(fields[k].crop)+'% crop condition, '+fields[k].sprays+' treatments, '+Math.round(sum(fields[k].n))+' pests').join(' | ');
 drawGraph();
}
function download(name,data,mime){const url=URL.createObjectURL(new Blob([data],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function csv(){let head=['Plot','Generation','Pests','Resistant_A_pct','Resistant_B_pct','Dual_resistance_pct','Enemies','Crop_condition_pct','Applications','Burden_index','Treatment'];return [head.join(','),...history.map(d=>[d.plot,d.g,round(d.pests),round(d.ra),round(d.rb),round(d.both),round(d.enemies),round(d.crop),d.sprays,round(d.burden),d.mode].join(','))].join('\n')}
function drawGraph(){const canv=$('chart'),r=canv.getBoundingClientRect();if(!r.width)return;const dpr=Math.min(window.devicePixelRatio||1,2),W=r.width,H=r.height;canv.width=W*dpr;canv.height=H*dpr;const ctx=canv.getContext('2d');ctx.scale(dpr,dpr);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);const m=$('metric').value,label=$('metric').selectedOptions[0].textContent, left=54, right=W-15, top=70,bottom=H-44;
 const ymax=['ra','rb','both','crop'].includes(m)?100:m==='pests'?600:m==='enemies'?120:m==='sprays'||m==='burden'?24:100;
 ctx.font='12px system-ui';ctx.fillStyle='#254b40';ctx.textAlign='left';ctx.fillText(label,12,18); names.forEach((n,k)=>{let x=12+(k%2)*(W/2),y=37+Math.floor(k/2)*16;ctx.fillStyle=colors[k];ctx.fillRect(x,y-8,12,3);ctx.fillStyle='#254b40';ctx.font=(W<450?'9':'11')+'px system-ui';ctx.fillText(n,x+16,y);});ctx.font='12px system-ui';
 for(let i=0;i<=4;i++){const y=bottom-(bottom-top)*i/4;ctx.strokeStyle='#e2e9e3';ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(right,y);ctx.stroke();ctx.textAlign='right';ctx.fillStyle='#516c61';ctx.fillText(String(ymax*i/4),left-6,y+4)}
 for(let i=0;i<=24;i+=4){const x=left+(right-left)*i/24;ctx.strokeStyle='#edf1ed';ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();ctx.textAlign='center';ctx.fillStyle='#516c61';ctx.fillText(i,x,bottom+18)}
 ctx.fillText('Generation',(left+right)/2,H-8);
 names.forEach((name,k)=>{const rows=history.filter(x=>x.k===k);ctx.strokeStyle=colors[k];ctx.fillStyle=colors[k];ctx.lineWidth=2.7;ctx.setLineDash(k===1?[7,3]:k===2?[3,3]:k===3?[12,3]:[]);ctx.beginPath();rows.forEach((d,i)=>{let x=left+(right-left)*d.g/24,y=bottom-(bottom-top)*d[m]/ymax;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();ctx.setLineDash([]);rows.forEach(d=>{ctx.beginPath();ctx.arc(left+(right-left)*d.g/24,bottom-(bottom-top)*d[m]/ymax,2.6,0,Math.PI*2);ctx.fill()})});
}
function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function drawField(k,time){const cv=$('field'+k),ctx=cv.getContext('2d'),W=cv.width,H=cv.height,f=fields[k];if(!f)return;const t=reduced?0:time/1000;const random=rng(628+k*5);
 let grd=ctx.createLinearGradient(0,0,0,H);grd.addColorStop(0,'#a4cacc');grd.addColorStop(.28,'#c8e0c4');grd.addColorStop(.29,'#536a44');grd.addColorStop(1,'#263e23');ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#62866d';ctx.beginPath();ctx.moveTo(0,H*.29);for(let x=0;x<=W;x+=8)ctx.lineTo(x,64+Math.sin(x*.02)*11+Math.sin(x*.043)*8);ctx.lineTo(W,H*.3);ctx.closePath();ctx.fill();
 ctx.fillStyle='#738d4a';ctx.fillRect(0,H*.29,W,H*.1);
 for(let r=0;r<8;r++){let y=H*.34+((r+1)/8)**1.7*H*.65;ctx.strokeStyle=r%2?'#536443':'#71844b';ctx.lineWidth=2+r*1.4;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();for(let j=0;j<24;j++){let x=j*W/23+(random()-.5)*9,scale=(.34+(r/7)*.95),h=31*scale,dx=Math.sin(t*1.8+x*.02)*3*scale;ctx.strokeStyle=f.crop>65?'#b4cf65':f.crop>35?'#c2aa54':'#9c803d';ctx.lineWidth=1.8*scale;for(let a=-2;a<=2;a++){ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+a*5*scale+dx,y-h*.55,x+a*8*scale+dx,y-h*(1-Math.abs(a)*.17));ctx.stroke();}}}
 if(k===3){for(let j=0;j<40;j++){let x=random()*W,y=H-9-random()*28;ctx.strokeStyle='#4fa15d';ctx.beginPath();ctx.moveTo(x,y+13);ctx.lineTo(x,y);ctx.stroke();for(let a=0;a<5;a++){ctx.fillStyle=j%2?'#eecb73':'#f8e8e0';ctx.beginPath();ctx.arc(x+Math.cos(a*1.26)*3,y+Math.sin(a*1.26)*3,2.2,0,Math.PI*2);ctx.fill()}ctx.fillStyle='#b37a37';ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill()}}
 const count=Math.min(95,Math.max(0,Math.round(sum(f.n)/6))),n=sum(f.n),cut=f.n.map((_,i)=>sum(f.n.slice(0,i+1))/Math.max(n,.000001));for(let j=0;j<count;j++){let p=random(),type=cut.findIndex(c=>p<c);if(type<0)type=3;const x=18+random()*(W-36)+Math.sin(t*(1+j%3*.13)+j)*5,y=H*.4+random()*H*.56+Math.cos(t*1.3+j)*3,ang=Math.sin(t+j)*.55;ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.strokeStyle='#1d2921';ctx.lineWidth=1;for(let l=-1;l<=1;l++){ctx.beginPath();ctx.moveTo(-2,l*3);ctx.lineTo(-7,l*3-3);ctx.moveTo(2,l*3);ctx.lineTo(7,l*3-3);ctx.stroke()}ctx.fillStyle=insectColors[type];ctx.beginPath();ctx.ellipse(0,1,4.1,7.5,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#29382a';ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(0,7);ctx.stroke();ctx.fillStyle='#344337';ctx.beginPath();ctx.arc(0,-6,2.8,0,Math.PI*2);ctx.fill();ctx.restore()}
 for(let j=0;j<Math.round(f.enemies/5);j++){const x=15+random()*(W-30)+Math.sin(t*1.6+j*3)*8,y=H*.35+random()*H*.6+Math.cos(t+j)*4;ctx.strokeStyle='#193b30';ctx.lineWidth=1.4;for(let l=0;l<8;l++){let a=l*Math.PI/4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*8,y+Math.sin(a)*8);ctx.stroke()}ctx.fillStyle='#5de0c4';ctx.beginPath();ctx.ellipse(x,y,4.3,5.5,0,0,Math.PI*2);ctx.fill();}
 if(f.mode!=='None'&&!reduced&&time-lastEvent<550){ctx.fillStyle='rgba(215,243,247,'+(.2*(1-(time-lastEvent)/550))+')';ctx.fillRect(0,0,W,H);ctx.fillStyle='#e8f8fb';for(let j=0;j<55;j++){let x=random()*W,y=(random()*H+(time-lastEvent)*.22)%H;ctx.fillRect(x,y,1.6,5)}}
}
let frame=0;function animate(t){if(t-frame>55){fields.forEach((_,k)=>drawField(k,t));frame=t}if(!reduced)requestAnimationFrame(animate)}
$('plots').innerHTML=names.map((n,k)=>'<article class="plot"><div class="plot-head"><strong>'+n+'</strong><span id="m'+k+'"></span></div><canvas id="field'+k+'" width="580" height="290" aria-label="Animated illustrative field: '+n+'" role="img"></canvas><div class="plotstats"><span><b id="p'+k+'"></b>Pests</span><span><b id="r'+k+'"></b>A resistance</span><span><b id="e'+k+'"></b>Enemies</span><span style="grid-column:1/-1"><b id="c'+k+'"></b>Crop condition</span></div></article>').join('');
$('chartLegend').innerHTML=names.map((n,k)=>'<span><i style="background:'+colors[k]+'"></i>'+n+'</span>').join('');
// Render static field immediately for reduced-motion users
function renderStatic(){if(reduced)fields.forEach((_,k)=>drawField(k,0))}
['initial','enemy','cost','threshold'].forEach(id=>$(id).addEventListener('input',()=>{$(id==='initial'?'resOut':id+'Out').textContent=$(id).value+(id==='threshold'?'':'%');if(generation===0){reset();renderStatic()}}));
$('interval').onchange=()=>{if(!generation){reset();renderStatic()}};$('run').onclick=run;$('step').onclick=()=>{advance();renderStatic()};$('batch').onclick=()=>{halt();while(generation<MAX)advance(false);render();renderStatic()};$('pause').onclick=halt;$('reset').onclick=()=>{reset();renderStatic()};$('speed').onchange=()=>{if(timer){clearInterval(timer);timer=setInterval(()=>advance(),+$('speed').value)}};$('metric').onchange=drawGraph;window.addEventListener('resize',drawGraph);
$('saveCSV').onclick=()=>download('pesticide-treadmill-data.csv',csv(),'text/csv;charset=utf-8');$('saveGraph').onclick=()=>{$('chart').toBlob(blob=>{if(!blob)return;const link=document.createElement('a'),url=URL.createObjectURL(blob);link.href=url;link.download='pesticide-treadmill-'+$('metric').value+'.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)})};
const qids=['hypothesis','a1','a2','a3','a4','student'];function persist(){try{localStorage.setItem('zl-pesticide-lab-notes-v1',JSON.stringify(Object.fromEntries(qids.map(id=>[id,$(id).value]))))}catch(e){}}
try{let saved=JSON.parse(localStorage.getItem('zl-pesticide-lab-notes-v1')||'{}');qids.forEach(id=>{$(id).value=saved[id]||'';$(id).addEventListener('input',persist)})}catch(e){}
$('report').onclick=()=>download('pesticide-treadmill-lab-report.txt','Zirzow Lab | Pesticide Treadmill\nName: '+$('student').value+'\nGeneration: '+generation+' / 24\nSettings: '+JSON.stringify(config)+'\n\nHypothesis: '+$('hypothesis').value+'\n\n'+['a1','a2','a3','a4'].map((id,i)=>(i+1)+'. '+$(id).value).join('\n\n')+'\n\nData:\n'+csv(),'text/plain;charset=utf-8');
$('complete').onclick=()=>{if(!completeRun||qids.some(id=>!$(id).value.trim())){$('completion').textContent='Finish a 24-generation run, then enter a name, hypothesis and all four responses.';return}$('certName').textContent=$('student').value.trim();$('certDate').textContent=new Date().toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});$('certificate').hidden=false;$('print').hidden=false;$('completion').textContent='Certificate created. Print or save it as a PDF.';$('certificate').scrollIntoView({behavior:reduced?'instant':'smooth',block:'center'})};$('print').onclick=()=>window.print();
reset();renderStatic();if(!reduced)requestAnimationFrame(animate);
// When reduced motion is enabled, draw a stationary snapshot after each automatic step.
if(reduced){const observer=new MutationObserver(renderStatic);observer.observe($('progress'),{childList:true,subtree:true})}
})();