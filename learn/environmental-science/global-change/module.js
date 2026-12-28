(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const model = () => {
    const c=Number($('gc-co2').value), a=Number($('gc-albedo').value), f=5.35*Math.log(c/280), total=f+340*(.30-a);
    const fmt = (x,n=2) => (x>0.00001?'+':'')+(Math.abs(x)<0.00001?0:x).toFixed(n)+' W/m²';
    $('gc-co2-out').textContent=c+' ppm';
    $('gc-albedo-out').textContent=a.toFixed(2);
    $('gc-reflected').textContent=(340*a).toFixed(1)+' W/m²';
    $('gc-absorbed').textContent=(340*(1-a)).toFixed(1)+' W/m²';
    $('gc-forcing').textContent=fmt(f);
    $('gc-combined').textContent=fmt(total);
    $('gc-reflected-bar').style.width=(a*100)+'%';
    $('gc-absorbed-bar').style.width=((1-a)*100)+'%';
  };
  ['gc-co2','gc-albedo'].forEach(id=>$(id).addEventListener('input',model));
  $('gc-reset').addEventListener('click',()=>{ $('gc-co2').value='280'; $('gc-albedo').value='0.30'; model(); });
  $('gc-modern').addEventListener('click',()=>{ $('gc-co2').value='426'; model(); });
  model();
  const data=JSON.parse($('gc-data').textContent);
  const byYear=Object.fromEntries(Object.entries(data).map(([k,rows])=>[k,new Map(rows)]));
  const yearUpdate=()=>{
    const year=Number($('gc-year').value), co=byYear.co.get(year), t=byYear.temp.get(year);
    $('gc-year-out').textContent=year;
    $('gc-year-co').textContent=co.toFixed(2)+' ppm';
    $('gc-year-temp').textContent=(t>0?'+':'')+t.toFixed(2)+'°C';
    document.querySelectorAll('[data-chart]').forEach(svg=>{
      const d=svg.dataset,v=byYear[d.chart].get(year),x=72+(year-Number(d.first))/(Number(d.last)-Number(d.first))*762,y=24+(Number(d.max)-v)/(Number(d.max)-Number(d.min))*250;
      const cursor=svg.querySelector('.gc-cursor'),dot=svg.querySelector('.gc-point');
      cursor.setAttribute('x1',x);cursor.setAttribute('x2',x);dot.setAttribute('cx',x);dot.setAttribute('cy',y);
    });
  };
  $('gc-year').addEventListener('input',yearUpdate);yearUpdate();
  const questions=Array.from(document.querySelectorAll('.gc-question')),correct=new Set();
  const updateProgress=()=>{if(correct.size===questions.length)window.ZLStudentComplete?.({certificate:false,score:100}); $('gc-progress').value=correct.size; $('gc-quiz-score').textContent=correct.size+' of '+questions.length+' correct'+(correct.size===questions.length?' — Excellent work!':''); };
  questions.forEach((q,i)=>{
    const feedback=q.querySelector('.gc-answer'), original=feedback.textContent;
    q.querySelector('.gc-check').addEventListener('click',()=>{
      const selected=Array.from(q.querySelectorAll('input:checked')).map(x=>x.value),expected=q.dataset.answer.split(',');
      feedback.hidden=false;
      if(!selected.length){feedback.textContent='Choose an answer first.';return;} if(expected.length>1&&selected.length!==expected.length){feedback.textContent='Select exactly '+expected.length+' answers, then check again.';return;}
      if(selected.length===expected.length&&expected.every(v=>selected.includes(v))){
        correct.add(i);q.dataset.result='correct';feedback.textContent='Correct! '+original;
        q.querySelectorAll('input').forEach(input=>input.disabled=true);q.querySelector('.gc-check').disabled=true;
      }else{
        q.dataset.result='incorrect';feedback.textContent='Not quite. '+original+' Try again.';
      }
      updateProgress();
    });
    q.addEventListener('change',()=>{if(!correct.has(i)){delete q.dataset.result;feedback.hidden=true;}});
  });
  $('gc-quiz-reset').addEventListener('click',()=>{correct.clear(); questions.forEach(q=>{delete q.dataset.result;q.querySelectorAll('input').forEach(input=>{input.checked=false;input.disabled=false;});q.querySelector('.gc-check').disabled=false;q.querySelector('.gc-answer').hidden=true;});updateProgress();});
  updateProgress();
})();