
(() => {
'use strict';
const questions=JSON.parse(document.getElementById('quiz-data').textContent);
const area=document.getElementById('question-area'),progress=document.getElementById('quiz-progress'),meter=document.getElementById('progress-meter'),progressText=document.getElementById('progress-text'),scoreText=document.getElementById('score-text');
const labRoot='/virtual-labs/environmental-science/';
const topics={carbon:'Carbon cycle',nitrogen:'Nitrogen cycle',water:'Water / hydrologic cycle',phosphorus:'Phosphorus cycle',oxygen:'Oxygen cycle',sulfur:'Sulfur cycle'};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const same=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i));
let round=questions.map((_,i)=>i),position=0,answers=[],mode='practice';
const mastered=new Set(),latest=new Map(),firstAnswers=new Map();
let issuedName='',issuedDate='';
const allMastered=()=>mastered.size===questions.length;
const remaining=()=>questions.map((_,i)=>i).filter(i=>!mastered.has(i));
function current(){return questions[round[position]]}
function score(){return answers.filter(a=>a.correct).length}
function update(){progressText.textContent='Question '+(position+1)+' of '+round.length+(mode==='review'?' · review':'');scoreText.textContent='Mastered: '+mastered.size+' / '+questions.length;meter.max=questions.length;meter.value=mastered.size}
function render(focus=false){
 const q=current(),multiple=q.correct.length>1;
 progress.hidden=false;update();
 area.innerHTML='<article class="question-card"><p class="question-topic">'+esc(topics[q.topic])+'</p><form id="question-form"><fieldset><legend id="question-prompt" tabindex="-1">'+esc(q.prompt)+'</legend><p class="answer-instruction" id="question-instructions">'+(q.exact?'Select exactly '+q.exact+' answers.':multiple?'Select all answers that apply.':'Select one answer.')+'</p><div id="diagram-slot"></div><div class="answer-list" aria-describedby="question-instructions">'+q.options.map((option,i)=>'<label class="answer-option"><input type="'+(multiple?'checkbox':'radio')+'" name="answer" value="'+i+'"><span class="option-text">'+esc(option)+'</span><span class="option-result"></span></label>').join('')+'</div></fieldset><p class="quiz-error" role="alert" id="answer-error"></p><div class="quiz-actions"><button type="submit" id="check-answer">Check answer</button></div></form><div id="feedback-slot"></div></article>';
 if(q.diagram)document.getElementById('diagram-slot').append(document.getElementById('carbon-diagram').content.cloneNode(true));
 document.getElementById('question-form').addEventListener('submit',check);
 area.querySelectorAll('input').forEach(input=>input.addEventListener('change',()=>document.getElementById('answer-error').textContent=''));
 if(focus)document.getElementById('question-prompt').focus();
}
function check(event){
 event.preventDefault();
 if(answers.length>position)return;
 const q=current(),inputs=[...area.querySelectorAll('input[name=answer]')],selected=inputs.filter(i=>i.checked).map(i=>Number(i.value));
 const error=document.getElementById('answer-error');
 if(!selected.length){error.textContent='Choose an answer before checking.';inputs[0]?.focus();return}
 if(q.exact&&selected.length!==q.exact){error.textContent='Select exactly '+q.exact+' answers before checking.';return}
 const correct=same(selected,q.correct);
 const result={index:round[position],selected,correct};answers.push(result);latest.set(result.index,result);if(!firstAnswers.has(result.index))firstAnswers.set(result.index,result);if(correct)mastered.add(result.index);update();
 inputs.forEach((input,i)=>{
  const label=input.closest('.answer-option'),status=label.querySelector('.option-result');
  input.disabled=true;
  if(q.correct.includes(i)){label.classList.add('reveal-correct');status.textContent='✓ Correct answer'}
  else if(selected.includes(i)){label.classList.add('reveal-wrong');status.textContent='✕ Your selection'}
 });
 document.getElementById('check-answer').disabled=true;
 const correctText=q.correct.map(i=>q.options[i]).join('; ');
 document.getElementById('feedback-slot').innerHTML='<div class="quiz-feedback '+(correct?'ok':'missed')+'" tabindex="-1" id="answer-feedback" role="status"><h3>'+(correct?'✓ Correct!':'Not quite — here’s why')+'</h3><p><strong>Correct '+(q.correct.length>1?'answers':'answer')+':</strong> '+esc(correctText)+'</p><p>'+esc(q.feedback)+'</p><p><a href="'+labRoot+q.topic+'/" target="_blank" rel="noopener">Review '+esc(topics[q.topic].toLowerCase())+' (opens in a new tab)</a></p></div><div class="quiz-actions"><button type="button" id="next-question">'+(position===round.length-1?'See my results':'Next question →')+'</button></div>';
 document.getElementById('next-question').addEventListener('click',()=>{if(position===round.length-1)finish();else{position++;render(true)}});
 document.getElementById('answer-feedback').focus();
}

function start(indices,kind){
 if(kind==='practice'){mastered.clear();latest.clear();firstAnswers.clear();issuedName='';issuedDate=''}
 round=kind==='review'?indices.filter(i=>!mastered.has(i)):indices;
 if(!round.length){finish();return}
 position=0;answers=[];mode=kind;render(true);document.getElementById('practice').scrollIntoView({block:'start'})
}
const certificateImage='/learn/environmental-science/environmental-science-banner.webp';
function certificateForm(){return '<section class="certificate-region" aria-labelledby="certificate-title"><h3 id="certificate-title">Your certificate is unlocked!</h3><p>Congratulations! You have mastered all '+questions.length+' questions across the six global cycles. Enter your name to personalize your certificate.</p><form id="certificate-form"><label for="certificate-name">Name as it should appear on your certificate</label><div class="certificate-input-row"><input id="certificate-name" name="student" autocomplete="name" maxlength="100" placeholder="First and last name" required><button class="az-button" type="submit">Create certificate</button></div><small>Your name is used only in this browser to make your certificate.</small></form><div class="quiz-certificate" id="quiz-certificate" hidden><img id="certificate-image" src="'+certificateImage+'" width="2172" height="724" alt=""><p class="cert-kicker">ZIRZOWLAB · INTRODUCTION TO ENVIRONMENTAL SCIENCE</p><h2 id="cert-heading" tabindex="-1">Certificate of Completion</h2><p>Presented to</p><p class="cert-name" id="cert-student"></p><p>for successfully completing the</p><p class="cert-activity">Global Cycles Practice Quiz</p><p class="cert-mastery">'+questions.length+' of '+questions.length+' questions mastered · Six global biogeochemical cycles</p><p class="cert-date" id="cert-date"></p></div><div class="quiz-actions certificate-actions" id="certificate-actions" hidden><button type="button" id="certificate-download">Download PNG certificate</button><button type="button" class="secondary" id="certificate-print">Print / Save as PDF</button><p role="status" id="certificate-status"></p></div></section>'}
function setupCertificate(){
 const form=document.getElementById('certificate-form'),input=document.getElementById('certificate-name'),certificate=document.getElementById('quiz-certificate');
 if(!form)return;
 input.addEventListener('input',()=>input.setCustomValidity(''));
 form.addEventListener('submit',e=>{
  e.preventDefault();if(!allMastered())return;
  const name=input.value.trim();
  if(!name){input.setCustomValidity('Please enter your name.');input.reportValidity();return}
  issuedName=name;issuedDate=new Date().toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'});
  document.getElementById('cert-student').textContent=issuedName;document.getElementById('cert-date').textContent=issuedDate;
  certificate.hidden=false;document.getElementById('certificate-actions').hidden=false;
  document.getElementById('cert-heading').focus({preventScroll:true});certificate.scrollIntoView({block:'center',behavior:'instant'});
 });
 document.getElementById('certificate-print').addEventListener('click',()=>{if(allMastered()&&!certificate.hidden)window.print()});
 document.getElementById('certificate-download').addEventListener('click',downloadCertificate);
}
async function downloadCertificate(){
 const certificate=document.getElementById('quiz-certificate');if(!allMastered()||!certificate||certificate.hidden||!issuedName)return;
 const button=document.getElementById('certificate-download'),status=document.getElementById('certificate-status'),name=issuedName,date=issuedDate;
 button.disabled=true;status.textContent='Preparing certificate…';
 try{
  const canvas=document.createElement('canvas');canvas.width=1500;canvas.height=1050;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
  ctx.fillStyle='#fffcf2';ctx.fillRect(0,0,1500,1050);ctx.strokeStyle='#337366';ctx.lineWidth=10;ctx.strokeRect(29,29,1442,992);ctx.lineWidth=2;ctx.strokeRect(45,45,1410,960);
  const image=document.getElementById('certificate-image');await image.decode();
  const dw=1220,dh=275,scale=Math.max(dw/image.naturalWidth,dh/image.naturalHeight),sw=dw/scale,sh=dh/scale;
  ctx.drawImage(image,(image.naturalWidth-sw)/2,(image.naturalHeight-sh)/2,sw,sh,140,80,dw,dh);
  ctx.textAlign='center';ctx.fillStyle='#173c42';ctx.font='700 31px sans-serif';ctx.fillText('ZIRZOWLAB • INTRODUCTION TO ENVIRONMENTAL SCIENCE',750,410);
  ctx.font='700 59px Georgia';ctx.fillText('Certificate of Completion',750,495);
  ctx.font='30px sans-serif';ctx.fillText('Presented to',750,552);
  let size=66;do{ctx.font='italic 700 '+size+'px Georgia';if(ctx.measureText(name).width<=1220)break;size--}while(size>21);
  ctx.fillStyle='#14594f';ctx.fillText(name,750,645,1220);
  ctx.fillStyle='#173c42';ctx.font='30px sans-serif';ctx.fillText('for successfully completing the',750,713);
  ctx.font='700 44px Georgia';ctx.fillText('Global Cycles Practice Quiz',750,783);
  ctx.font='27px sans-serif';ctx.fillText(questions.length+' of '+questions.length+' questions mastered • Six global biogeochemical cycles',750,864);
  ctx.fillText(date,750,925);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Image export unavailable');
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='global-cycles-practice-quiz-certificate.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  status.textContent='Certificate prepared. Check your downloads.';
 }catch{status.textContent='Could not prepare the PNG. Use Print / Save as PDF instead.'}
 finally{button.disabled=false}
}
function finish(){
 const total=questions.length,correct=mastered.size,missed=remaining(),pct=Math.round(correct/total*100),firstCorrect=[...firstAnswers.values()].filter(a=>a.correct).length;
 progressText.textContent=allMastered()?'Quiz complete':'Review available';scoreText.textContent='Mastered: '+correct+' / '+total;meter.max=total;meter.value=correct;
 const review=questions.map((q,index)=>{const a=latest.get(index);if(!a)return '';const original=firstAnswers.get(index),fixed=a.correct&&original&&!original.correct;return '<details class="review-item" '+(!a.correct?'open':'')+'><summary><span class="review-status">'+(fixed?'✓ Mastered after retry':a.correct?'✓ Correct':'✕ Review')+'</span> · Question '+(index+1)+': '+esc(q.prompt)+'</summary>'+(fixed?'<p><strong>First attempt:</strong> '+esc(original.selected.map(j=>q.options[j]).join('; '))+'</p>':'')+'<p><strong>Your latest '+(a.selected.length>1?'answers':'answer')+':</strong> '+esc(a.selected.map(j=>q.options[j]).join('; '))+'</p><p><strong>Correct '+(q.correct.length>1?'answers':'answer')+':</strong> '+esc(q.correct.map(j=>q.options[j]).join('; '))+'</p><p>'+esc(q.feedback)+'</p><a href="'+labRoot+q.topic+'/">Review '+esc(topics[q.topic].toLowerCase())+'</a>'+(!a.correct?'<div class="quiz-actions"><button type="button" class="secondary" data-retry-index="'+index+'">Retry this question</button></div>':'')+'</details>'}).join('');
 area.innerHTML='<section class="result-card" aria-labelledby="result-title"><div class="result-overview"><h2 id="result-title" tabindex="-1">'+(allMastered()?'Quiz complete!':'Keep practicing')+'</h2><p class="result-score">'+correct+' / '+total+' <small>'+pct+'% mastered</small></p><p class="first-score">First-attempt score: '+firstCorrect+' / '+total+'</p><p>'+(missed.length?'You have '+missed.length+' question'+(missed.length===1?'':'s')+' left to master. Retry only the questions you missed, as often as needed. Your correct answers are kept. Master all '+total+' to earn your personalized certificate.':'Excellent work! You answered every question correctly, including any that you retried.')+'</p><div class="quiz-actions">'+(missed.length?'<button type="button" id="retry">Retry missed questions ('+missed.length+')</button>':'')+'<button type="button" class="secondary" id="restart">Restart full quiz</button><a href="'+labRoot+'">Explore the global cycles labs</a></div></div>'+(allMastered()?certificateForm():'<p class="certificate-locked">Certificate locked · '+missed.length+' question'+(missed.length===1?'':'s')+' remaining</p>')+'<div class="result-review-section"><h3>Review all your answers</h3><div class="result-review">'+review+'</div></div></section>';
 document.getElementById('retry')?.addEventListener('click',()=>start(missed,'review'));
 area.querySelectorAll('[data-retry-index]').forEach(b=>b.addEventListener('click',()=>start([Number(b.dataset.retryIndex)],'review')));
 document.getElementById('restart').addEventListener('click',()=>start(questions.map((_,i)=>i),'practice'));
 if(allMastered()){window.ZLStudentComplete?.({certificate:true,score:100});setupCertificate();}
 document.getElementById('result-title').focus();
}
render();
})();