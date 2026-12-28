/* Progressive enhancements: no external dependencies, no uploads. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const on = (id,event,fn) => { const el=$(id); if(el)el.addEventListener(event,fn); };
  const num = id => Number($(id).value);
  const set = (id,value) => { if($(id))$(id).textContent=value; };
  const storage = {
    get(key,fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback;}catch{return fallback;}},
    put(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
  };
  all('[data-gallery-filter]').forEach(button => button.addEventListener('click',()=>{
    const filter=button.dataset.galleryFilter;
    all('[data-gallery-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    all('[data-gallery-category]').forEach(card=>card.hidden=filter!=='all'&&card.dataset.galleryCategory!==filter);
  }));
  const dialog=$('zl-art-dialog');
  if(dialog){
    let previous;
    all('[data-art-open]').forEach(button=>button.addEventListener('click',()=>{
      const art=button.querySelector('img');const target=dialog.querySelector('img');
      previous=button;target.src=art.src;target.alt=art.alt;
      set('zl-art-dialog-title',button.dataset.title);
      $('zl-art-story').href=button.closest('article').querySelector('a').href;
      if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
    }));
    dialog.addEventListener('close',()=>previous?.focus());
    on('zl-art-story','click',()=>dialog.close());
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  }
  if($('zl-frame-art')){
    const updateFrame=()=>{const image=$('zl-framed-art');image.src=$('zl-frame-art').value;image.alt=$('zl-frame-art').selectedOptions[0].textContent+' in a simulated frame';image.style.borderColor=$('zl-frame').value;image.style.width=$('zl-frame-size').value+'%';$('zl-wall-preview').style.backgroundColor=$('zl-wall').value;};
    ['zl-frame-art','zl-wall','zl-frame','zl-frame-size'].forEach(id=>on(id,'input',updateFrame));updateFrame();
  }
  if($('zl-sketch-subject')){
    const prompts={shell:'Start with the outer outline. Mark the opening and growth lines, then add a scale bar if you measured the specimen.',bird:'Observe the bill, wing outline and foot position. Sketch the overall posture before adding feather patterns. Observe from a distance.',leaf:'Sketch the outline and midrib. Record the vein pattern, edge shape and any asymmetry. Add a measured scale bar if possible.'};
    const key='zl-sketch-notes-v1';const note=$('zl-sketch-notes');const subject=$('zl-sketch-subject');let saved=storage.get(key,{});
    const show=()=>{set('zl-sketch-prompt',prompts[subject.value]);note.value=saved[subject.value]||'';set('zl-note-status','');};
    on('zl-sketch-subject','change',show);show();
    on('zl-save-notes','click',()=>{saved[subject.value]=note.value;set('zl-note-status',storage.put(key,saved)?'Notes saved on this device.':'Storage is unavailable; copy your notes before leaving.');});
  }
  function duration(seconds){seconds=Math.round(seconds);const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=seconds%60;return h? h+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0'):m+':'+String(s).padStart(2,'0');}
  const updatePace=()=>{
    const unit=$('zl-pace-unit').value, d=num('zl-pace-distance'), t=num('zl-pace-h')*3600+num('zl-pace-m')*60+num('zl-pace-s');
    if(!(d>0&&t>0&&Number.isFinite(d+t))){set('zl-pace-result','Enter a positive distance and elapsed time.');return;}
    const km=unit==='mi'?d*1.609344:d;
    set('zl-pace-result',duration(t/km)+' min/km · '+duration(t/(km/1.609344))+' min/mi · '+(km/(t/3600)).toFixed(2)+' km/h');
  };
  if($('zl-pace-form')){on('zl-pace-form','submit',event=>{event.preventDefault();updatePace();});updatePace();}
  const updateTri=()=>{const mins=['swim','t1','bike','t2','run'].map(id=>num('zl-tri-'+id));const total=mins.reduce((a,b)=>a+b,0);set('zl-tri-result',mins.every(n=>n>=0&&Number.isFinite(n))&&total>0?'Projected total: '+duration(total*60)+' (h:mm:ss or m:ss)':'Enter valid segment times.');};
  if($('zl-tri-form')){on('zl-tri-form','submit',event=>{event.preventDefault();updateTri();});updateTri();}
  if($('zl-log-form')){
    const key='zl-training-log-v1';let entries=storage.get(key,[]);if(!Array.isArray(entries))entries=[];
    entries=entries.filter(e=>e&&typeof e.date==='string'&&typeof e.type==='string'&&Number.isFinite(e.km)&&Number.isFinite(e.min));
    const today=new Date();$('zl-log-date').value=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
    const persist=msg=>set('zl-log-status',storage.put(key,entries)?msg:'Browser storage unavailable; export your entries before leaving.');
    const render=()=>{
      set('zl-log-count',entries.length);set('zl-log-distance',entries.reduce((a,b)=>a+b.km,0).toFixed(2));set('zl-log-time',entries.reduce((a,b)=>a+b.min,0).toFixed(1));
      const list=$('zl-log-list');list.replaceChildren();$('zl-log-export').disabled=!entries.length;
      if(!entries.length){const p=document.createElement('p');p.textContent='No activities yet.';list.append(p);}
      entries.forEach((e,i)=>{const row=document.createElement('div');row.className='zl-log-entry';const left=document.createElement('div');const name=document.createElement('strong');name.textContent=e.type+' · '+e.km+' km';const date=document.createElement('small');date.textContent=e.date+' · '+e.min+' min';left.append(name,date);const b=document.createElement('button');b.type='button';b.textContent='Remove';b.setAttribute('aria-label','Remove '+e.type+' on '+e.date);b.addEventListener('click',()=>{entries.splice(i,1);persist('Activity removed.');render();});row.append(left,b);list.append(row);});
    };
    on('zl-log-form','submit',event=>{event.preventDefault();if(!event.target.checkValidity())return;const km=num('zl-log-km'),min=num('zl-log-min');if(km<0||min<=0||!Number.isFinite(km+min))return;entries.unshift({date:$('zl-log-date').value,type:$('zl-log-type').value,km,min});persist('Activity added.');render();$('zl-log-km').value='';$('zl-log-min').value='';});
    on('zl-log-export','click',()=>{const csv=['Date,Activity,Distance (km),Duration (min)',...entries.map(e=>[e.date,e.type,e.km,e.min].join(','))].join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='zirzow-endurance-log.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});render();
  }
  all('[data-zl-answer]').forEach(button=>button.addEventListener('click',()=>{set('zl-quiz-feedback',button.dataset.zlAnswer==='mitochondria'?'Correct. Oxidative phosphorylation takes place on the inner mitochondrial membrane.':'Not quite. Look for the organelle with an inner membrane used for oxidative phosphorylation.');}));
  if($('zl-hr')){const update=()=>{const hr=num('zl-hr'),sv=num('zl-sv');set('zl-hr-value',hr);set('zl-sv-value',sv);set('zl-co-value',(hr*sv/1000).toFixed(1)+' L/min');$('zl-co-bar').style.width=Math.min(100,hr*sv/252)+'%';};on('zl-hr','input',update);on('zl-sv','input',update);update();}
})();