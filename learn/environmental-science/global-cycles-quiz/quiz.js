
(() => {
'use strict';
const questions=JSON.parse(document.getElementById('quiz-data').textContent);
const area=document.getElementById('question-area'),progress=document.getElementById('quiz-progress'),meter=document.getElementById('progress-meter'),progressText=document.getElementById('progress-text'),scoreText=document.getElementById('score-text');
const labRoot='/virtual-labs/environmental-science/';
const topics={carbon:'Carbon cycle',nitrogen:'Nitrogen cycle',water:'Water / hydrologic cycle',phosphorus:'Phosphorus cycle',oxygen:'Oxygen cycle',sulfur:'Sulfur cycle'};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const same=(a,b)=>a.length===b.length&&a.every(i=>b.includes(i));
let round=questions.map((_,i)=>i),position=0,answers=[],mode='practice';
function current(){return questions[round[position]]}
function score(){return answers.filter(a=>a.correct).length}
function update(){progressText.textContent='Question '+(position+1)+' of '+round.length+(mode==='review'?' · review':'');scoreText.textContent='Score: '+score()+' / '+answers.length;meter.max=round.length;meter.value=answers.length}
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
 answers.push({index:round[position],selected,correct});update();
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
function start(indices,kind){round=indices;position=0;answers=[];mode=kind;render(true);document.getElementById('practice').scrollIntoView({block:'start'})}
function finish(){
 const total=round.length,correct=score(),missed=answers.filter(a=>!a.correct).map(a=>a.index),pct=Math.round(correct/total*100);
 progressText.textContent=mode==='review'?'Review complete':'Practice complete';scoreText.textContent='Score: '+correct+' / '+total;meter.value=total;
 area.innerHTML='<section class="result-card" aria-labelledby="result-title"><h2 id="result-title" tabindex="-1">'+(mode==='review'?'Review complete':'Practice complete')+'</h2><p class="result-score">'+correct+' / '+total+' <small>'+pct+'%</small></p><p>'+(missed.length?'Review your answers and practice the questions you missed.':'Great work! You answered every question in this round correctly.')+'</p><div class="quiz-actions">'+(missed.length?'<button type="button" id="retry">Practice missed questions ('+missed.length+')</button>':'')+'<button type="button" class="secondary" id="restart">Restart full quiz</button><a href="'+labRoot+'">Explore the global cycles labs</a></div><h3>Review your answers</h3><div class="result-review">'+answers.map((a,i)=>{const q=questions[a.index];return '<details class="review-item" '+(!a.correct?'open':'')+'><summary><span class="review-status">'+(a.correct?'✓ Correct':'✕ Review')+'</span> · '+esc(q.prompt)+'</summary><p><strong>Your '+(a.selected.length>1?'answers':'answer')+':</strong> '+esc(a.selected.map(j=>q.options[j]).join('; '))+'</p><p><strong>Correct '+(q.correct.length>1?'answers':'answer')+':</strong> '+esc(q.correct.map(j=>q.options[j]).join('; '))+'</p><p>'+esc(q.feedback)+'</p><a href="'+labRoot+q.topic+'/">Review '+esc(topics[q.topic].toLowerCase())+'</a></details>'}).join('')+'</div></section>';
 document.getElementById('retry')?.addEventListener('click',()=>start(missed,'review'));
 document.getElementById('restart').addEventListener('click',()=>start(questions.map((_,i)=>i),'practice'));
 document.getElementById('result-title').focus();
}
render();
})();