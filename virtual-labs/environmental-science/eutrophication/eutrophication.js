'use strict';
function simulate(n,p,temp,mix){
const sat=7.8-(temp-24)*.16, strength=Math.min(n,p)/100, rows=[];
let a=8,organic=0,o=sat;
for(let d=0;d<=14;d++){
 if(d){const growth=d<=7?(.12+.75*strength)*a*(1-a/100):.04*a*(1-a/100);
 const death=(d<=7?.06:.28)*a; a=Math.max(0,a+growth-death);
 organic=.78*organic+death;const demand=.14+.052*organic*(1+.04*(temp-24)); o=Math.max(0,Math.min(sat,o+(sat-o)*(.045+.42*mix/100)-demand));}
 rows.push({day:d,algae:a,oxygen:o,organic});
}return rows;
}
const presets=[{name:'Reference',v:[20,20,28,55]},{name:'Storm runoff',v:[85,85,28,55]},{name:'Nutrient reduction',v:[35,35,28,55]},{name:'Improved mixing',v:[85,85,28,100]}];
function summarize(rows){return {peak:Math.max(...rows.map(r=>r.algae)),min:Math.min(...rows.map(r=>r.oxygen)),days:rows.slice(1).filter(r=>r.oxygen<2).length}}
if(typeof document!=='undefined')(()=>{
const $=id=>document.getElementById(id), data=JSON.parse($('eu-data').textContent), sliders=['n','p','temp','mix'].map(x=>$('eu-'+x)), buttons=[...document.querySelectorAll('[data-preset]')], stationButtons=[...document.querySelectorAll('[data-station]')], fields=[...$('eu-quiz').querySelectorAll('fieldset')], records=new Map();
let selected=0, day=0, rows=[],timer=null,passed=false;
stationButtons.forEach(b=>b.addEventListener('click',()=>{const i=Number(b.dataset.station);stationButtons.forEach(x=>x.setAttribute('aria-expanded',String(x===b)));const s=data.stations[i];$('eu-explain-title').textContent=s[0];$('eu-explain-chem').textContent=s[1];$('eu-explain-text').textContent=s[2];$('eu-explain').focus({preventScroll:true});if(window.matchMedia('(max-width: 760px)').matches)$('eu-explain').scrollIntoView({block:'nearest'});}));
const values=()=>sliders.map(x=>Number(x.value));
function stop(){if(timer!==null){clearInterval(timer);timer=null;}$('eu-run').textContent='Run 14-day trial'}
function graph(canvas,key,max,color){
 const c=canvas.getContext('2d'); if(!c)return;const w=canvas.width,h=canvas.height,l=43,r=16,t=18,b=36,iw=w-l-r,ih=h-t-b; c.clearRect(0,0,w,h);c.font='14px system-ui';c.textAlign='right';c.textBaseline='middle';
 const x=d=>l+iw*d/14,y=v=>t+ih*(1-v/max);
 for(let i=0;i<=4;i++){let v=max*i/4;c.strokeStyle='#41606a';c.lineWidth=1;c.beginPath();c.moveTo(l,y(v));c.lineTo(w-r,y(v));c.stroke();c.fillStyle='#c8e4e8';c.fillText(String(v),l-7,y(v))}
 c.textAlign='center';[0,3,7,10,14].forEach(d=>{c.fillText(String(d),x(d),h-17)});c.fillText('Day',w/2,h-3);
 if(key==='oxygen'){c.save();c.strokeStyle='#ffb16c';c.setLineDash([8,5]);c.beginPath();c.moveTo(l,y(2));c.lineTo(w-r,y(2));c.stroke();c.restore();}
 c.strokeStyle=color;c.lineWidth=3;c.beginPath();rows.slice(0,day+1).forEach((a,i)=>{if(i)c.lineTo(x(a.day),y(a[key]));else c.moveTo(x(a.day),y(a[key]));});c.stroke();c.fillStyle=color;c.beginPath();c.arc(x(day),y(rows[day][key]),5,0,Math.PI*2);c.fill();
}
function render(){
 const r=rows[day];$('eu-day').value=String(day);$('eu-day-value').textContent=day;
 $('eu-algae').textContent=r.algae.toFixed(0)+' / 100';$('eu-do').textContent=r.oxygen.toFixed(2)+' mg/L';
 $('eu-surface').style.background='linear-gradient(135deg,#175e68, hsl('+Math.round(174-r.algae*.8)+' 55% '+Math.round(37-r.algae*.13)+'%))';document.querySelector('.eu-particles').style.opacity=String(.12+.85*r.algae/100);
 $('eu-bottom').style.background=r.oxygen<2?'linear-gradient(135deg,#56422e,#282a2c)':r.oxygen<4?'linear-gradient(135deg,#31565b,#383f3a)':'linear-gradient(135deg,#11627a,#123745)';
 document.querySelector('.eu-fish').style.opacity=r.oxygen<2?'0.13':r.oxygen<4?'0.4':'0.85';
 $('eu-condition').dataset.low=String(r.oxygen<2);$('eu-condition').textContent=r.oxygen<.01?'Near-anoxic model state · essentially no dissolved oxygen':r.oxygen<2?'Hypoxia · bottom DO below 2 mg/L':r.oxygen<4?'Reduced oxygen · some organisms may experience stress':'Oxygen available · tolerance varies among organisms';
 graph($('eu-do-chart'),'oxygen',8,'#8bdbeb');graph($('eu-algae-chart'),'algae',100,'#b3e451');
 $('eu-record').disabled=day!==14||selected===-1;
 $('eu-daily').replaceChildren(...rows.slice(0,day+1).map(a=>{let tr=document.createElement('tr');tr.dataset.low=String(a.oxygen<2);[a.day,a.algae.toFixed(1),a.oxygen.toFixed(2)].forEach((v,i)=>{let td=document.createElement(i?'td':'th');if(!i)td.scope='row';td.textContent=v;tr.append(td)});return tr}));
}
function update(){stop();day=0;const v=values();rows=simulate(...v);sliders.forEach((s,i)=>$(s.id+'-value').textContent=s.value+(i===2?'°C':'%'));selected=presets.findIndex(p=>p.v.every((x,i)=>x===v[i]));buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));$('eu-trial').textContent=selected<0?'Custom exploration · choose a named preset to record a trial.':presets[selected].name+' preset selected.';render()}
function choose(i){presets[i].v.forEach((x,j)=>sliders[j].value=x);update()}
buttons.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));sliders.forEach(s=>s.addEventListener('input',update));
$('eu-day').addEventListener('input',()=>{stop();day=Number($('eu-day').value);render()});
$('eu-run').addEventListener('click',()=>{if(timer!==null){stop();return}day=0;render();if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.hasAttribute('data-az-motion-paused')){day=14;render();return}$('eu-run').textContent='Pause trial';timer=setInterval(()=>{day++;render();if(day===14)stop()},230)});
function clearCertificate(){passed=false;$('certificate-region').hidden=true;$('cycle-certificate').hidden=true;$('eu-cert-actions').hidden=true}
function paintNotebook(){presets.forEach((p,i)=>{let r=records.get(i), cells=r?[p.v[0]+' / '+p.v[1],p.v[2]+'°C / '+p.v[3]+'%',r.peak.toFixed(1),r.min.toFixed(2),r.days]:['—','—','—','—','—'];cells.forEach((x,j)=>$('eu-nb-'+i+'-'+j).textContent=x)});$('eu-progress').textContent=records.size+' of 4 treatments recorded.';$('eu-analyze').disabled=records.size!==4;$('eu-csv').disabled=!records.size;}
$('eu-record').addEventListener('click',()=>{if(day!==14||selected<0)return;records.set(selected,summarize(rows));paintNotebook();$('eu-progress').textContent=records.size+' of 4 treatments recorded · '+presets[selected].name+' saved.';});
$('eu-analyze').addEventListener('click',()=>{if(records.size!==4)return;$('eu-questions').hidden=false;$('eu-question-title').focus();$('eu-questions').scrollIntoView({block:'start'});});
$('eu-quiz').addEventListener('submit',e=>{e.preventDefault();if(records.size!==4)return;let score=0;fields.forEach((f,i)=>{const a=f.querySelector('input:checked');const ok=!!a&&Number(a.value)===data.questions[i][2];if(ok)score++;f.dataset.result=ok?'correct':'incorrect';const p=f.querySelector('.cycle-feedback');p.hidden=false;p.textContent=(ok?'Correct! ':'Try again. ')+data.questions[i][3]});$('eu-score').textContent=score+' of 7 correct.';if(score===7){passed=true;window.ZLStudentComplete?.({certificate:true,score:100});$('certificate-region').hidden=false;$('certificate-region').scrollIntoView({block:'start'})}else clearCertificate()});
function resetQuiz(){fields.forEach(f=>{delete f.dataset.result;f.querySelector('.cycle-feedback').hidden=true});$('eu-score').textContent='';clearCertificate()}
$('eu-quiz').addEventListener('reset',resetQuiz);$('eu-quiz').addEventListener('change',()=>{if(passed)clearCertificate()});
$('eu-reset').addEventListener('click',()=>{records.clear();paintNotebook();$('eu-quiz').reset();$('eu-questions').hidden=true;choose(0)});
function dl(blob,name){let u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}
$('eu-csv').addEventListener('click',()=>{let out=['Treatment,N index,P index,Temperature C,Mixing index,Peak algae index,Minimum DO mg/L,Days below 2 mg/L'];presets.forEach((p,i)=>{let r=records.get(i);if(r)out.push([p.name,...p.v,r.peak.toFixed(1),r.min.toFixed(2),r.days].join(','))});dl(new Blob([out.join('\n')],{type:'text/csv;charset=utf-8'}),'zirzowlab-eutrophication-notebook.csv')});
$('eu-cert-form').addEventListener('submit',e=>{e.preventDefault();if(!passed||records.size!==4)return;let n=$('eu-name').value.trim();if(!n){$('eu-name').setCustomValidity('Please enter your name.');$('eu-name').reportValidity();return;}$('eu-cert-student').textContent=n;$('eu-cert-date').textContent=new Date().toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});$('cycle-certificate').hidden=false;$('eu-cert-actions').hidden=false;$('eu-cert-heading').focus();});$('eu-name').addEventListener('input',()=>$('eu-name').setCustomValidity(''));
$('eu-print').addEventListener('click',()=>{if(passed)window.print()});
$('eu-download').addEventListener('click',()=>{if(!passed||$('cycle-certificate').hidden)return;const c=document.createElement('canvas');c.width=1600;c.height=1000;const ctx=c.getContext('2d');ctx.fillStyle='#fffdf4';ctx.fillRect(0,0,1600,1000);ctx.strokeStyle='#3f736c';ctx.lineWidth=8;ctx.strokeRect(35,35,1530,930);ctx.lineWidth=2;ctx.strokeRect(54,54,1492,892);const img=$('cycle-certificate').querySelector('img');if(img.complete&&img.naturalWidth){const scale=Math.max(1440/img.naturalWidth,245/img.naturalHeight),sw=1440/scale,sh=245/scale;ctx.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,80,80,1440,245)}ctx.textAlign='center';ctx.fillStyle='#173c42';function write(txt,y,font){ctx.font=font;ctx.fillText(txt,800,y,1400)}write('ZIRZOWLAB · INTRODUCTION TO ENVIRONMENTAL SCIENCE',385,'bold 26px system-ui');write('Certificate of Completion',480,'bold 60px Georgia');write('Presented to',550,'30px system-ui');write($('eu-cert-student').textContent,630,'italic bold 56px Georgia');write('for completing the virtual laboratory investigation',700,'28px system-ui');write('Eutrophication & Hypoxia',775,'bold 45px Georgia');write('4 of 4 experiments recorded · 7 of 7 correct',845,'26px system-ui');write($('eu-cert-date').textContent,900,'26px system-ui');c.toBlob(b=>{if(b){dl(b,'zirzowlab-eutrophication-certificate.png');$('eu-download-status').textContent='Certificate download prepared.'}else $('eu-download-status').textContent='PNG unavailable; use Print / Save as PDF.'},'image/png')});
choose(0);paintNotebook();
})();
