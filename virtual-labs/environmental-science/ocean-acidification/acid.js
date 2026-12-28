(() => {
'use strict';
if(!document.querySelector('[data-acid-lab]'))return;
const by=id=>document.getElementById(id), qs=JSON.parse(by('acid-data').textContent), reference=8.2, levels=[8.0,7.8,7.6], records=new Set();
const quiz=by('acid-quiz'),fields=[...quiz.querySelectorAll('fieldset')],cert=by('cycle-certificate'),region=by('certificate-region');
let passed=false,issuedName='',issuedDate='';
function calc(pH){return {pH,h:10**(reference-pH),ratio:100*10**(pH-reference)};}
function updateProgress(){
 by('acid-record-progress').textContent=records.size+' of 3 CO₂ treatment samples recorded.';
 by('acid-analyze').disabled=records.size!==levels.length;
}
function clearQuiz(){
 passed=false;by('acid-score').textContent='';region.hidden=true;cert.hidden=true;by('acid-cert-actions').hidden=true;
 fields.forEach(f=>{delete f.dataset.result;f.querySelector('.cycle-feedback').hidden=true;});
}
by('acid-measure').addEventListener('click',()=>{
 const choice=document.querySelector('input[name="exposure"]:checked');if(!choice)return;
 const pH=Number(choice.value);if(!levels.includes(pH))return;
 const r=calc(pH);records.add(pH);by('acid-treatment-ph').textContent=r.pH.toFixed(1);
 by('acid-measurement').textContent='Measured modeled pH '+r.pH.toFixed(1)+'. Hydrogen-ion activity: '+r.h.toFixed(2)+'× control; carbonate:bicarbonate ratio: '+r.ratio.toFixed(1)+'% of control.';
 by('acid-H-value').textContent=r.h.toFixed(2)+'×';by('acid-H-bar').style.width=Math.min(100,r.h/4*100)+'%';
 by('acid-ratio-value').textContent=r.ratio.toFixed(1)+'%';by('acid-ratio-bar').style.width=r.ratio+'%';
 const row=document.querySelector('[data-sample="'+r.pH.toFixed(1)+'"]');const cells=row.querySelectorAll('td');cells[0].textContent=r.pH.toFixed(1);cells[1].textContent=r.h.toFixed(2)+'×';cells[2].textContent=r.ratio.toFixed(1)+'%';row.dataset.recorded='true';
 updateProgress();
});
by('acid-analyze').addEventListener('click',()=>{
 if(records.size!==levels.length)return;
 by('acid-questions').hidden=false;
 by('acid-questions-title').focus();by('acid-questions').scrollIntoView({block:'start',behavior:'instant'});
});
by('acid-reset').addEventListener('click',()=>{
 records.clear();document.querySelectorAll('[data-sample]').forEach(row=>{delete row.dataset.recorded;row.querySelectorAll('td').forEach(cell=>cell.textContent='—');});
 by('acid-treatment-ph').textContent='—';by('acid-measurement').textContent='Select a treatment and measure it.';by('acid-H-value').textContent='—';by('acid-ratio-value').textContent='—';by('acid-H-bar').style.width='0';by('acid-ratio-bar').style.width='0';
 quiz.reset();clearQuiz();by('acid-questions').hidden=true;updateProgress();
});
quiz.addEventListener('change',clearQuiz);quiz.addEventListener('reset',clearQuiz);
quiz.addEventListener('submit',e=>{
 e.preventDefault();if(records.size!==levels.length)return;
 let score=0;fields.forEach((f,i)=>{
  const [,options,answer,why]=qs[i],selected=f.querySelector('input:checked'),correct=selected&&Number(selected.value)===answer;
  if(correct)score++;f.dataset.result=correct?'correct':'incorrect';
  const note=f.querySelector('.cycle-feedback');note.textContent=(correct?'Correct! ':'Not quite. Correct choice: '+options[answer]+'. ')+why;note.hidden=false;
 });
 passed=score===fields.length;if(passed){window.ZLStudentComplete?.({certificate:true,score:100});}by('acid-score').textContent=score+' of '+fields.length+' correct. '+(passed?'Virtual lab complete! Your certificate is unlocked.':'Review the explanations and try again.');
 region.hidden=!passed;cert.hidden=true;by('acid-cert-actions').hidden=true;
 if(passed){by('acid-name').focus();region.scrollIntoView({block:'start',behavior:'instant'});}
});
by('acid-name').addEventListener('input',()=>by('acid-name').setCustomValidity(''));
by('acid-cert-form').addEventListener('submit',e=>{
 e.preventDefault();if(!passed||records.size!==levels.length)return;
 issuedName=by('acid-name').value.trim();if(!issuedName){by('acid-name').setCustomValidity('Please enter a name.');by('acid-name').reportValidity();return;}
 issuedDate=new Date().toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
 by('acid-cert-student').textContent=issuedName;by('acid-cert-date').textContent=issuedDate;cert.hidden=false;by('acid-cert-actions').hidden=false;by('acid-cert-heading').focus();cert.scrollIntoView({block:'center',behavior:'instant'});
});
by('acid-print').addEventListener('click',()=>{if(passed&&!cert.hidden)window.print();});
by('acid-download').addEventListener('click',async()=>{
 if(!passed||cert.hidden)return;const button=by('acid-download'),message=by('acid-download-status');button.disabled=true;message.textContent='Preparing certificate…';
 try{
  const canvas=document.createElement('canvas');canvas.width=1500;canvas.height=1050;const ctx=canvas.getContext('2d');if(!ctx)throw Error();
  ctx.fillStyle='#fffcf2';ctx.fillRect(0,0,1500,1050);ctx.strokeStyle='#337366';ctx.lineWidth=10;ctx.strokeRect(29,29,1442,992);ctx.lineWidth=2;ctx.strokeRect(45,45,1410,960);
  const image=by('acid-cert-image');await image.decode();const dw=1220,dh=290,s=Math.max(dw/image.naturalWidth,dh/image.naturalHeight),sw=dw/s,sh=dh/s;ctx.drawImage(image,(image.naturalWidth-sw)/2,(image.naturalHeight-sh)/2,sw,sh,140,80,dw,dh);
  ctx.fillStyle='#173c42';ctx.textAlign='center';ctx.font='700 31px sans-serif';ctx.fillText('ZIRZOWLAB • INTRODUCTION TO ENVIRONMENTAL SCIENCE',750,430);
  ctx.font='700 59px Georgia';ctx.fillText('Certificate of Completion',750,515);ctx.font='30px sans-serif';ctx.fillText('Presented to',750,570);
  let size=65;do{ctx.font='italic 700 '+size+'px Georgia';if(ctx.measureText(issuedName).width<=1220)break;size--;}while(size>21);ctx.fillStyle='#14594f';ctx.fillText(issuedName,750,665,1220);
  ctx.fillStyle='#173c42';ctx.font='30px sans-serif';ctx.fillText('for successfully completing the Environmental Science virtual lab',750,730);ctx.font='700 45px Georgia';ctx.fillText('Ocean Acidification',750,800);ctx.font='27px sans-serif';ctx.fillText('3 of 3 treatments recorded • 4 of 4 correct',750,870);ctx.fillText(issuedDate,750,927);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error();const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ocean-acidification-virtual-lab-certificate.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);message.textContent='Certificate prepared. Check your downloads.';
 }catch{message.textContent='Could not prepare the PNG. Use Print / Save as PDF instead.';}finally{button.disabled=false;}
});
updateProgress();
})();