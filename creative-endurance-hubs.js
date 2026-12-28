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
  all('[data-zl-answer]').forEach(button=>button.addEventListener('click',()=>{set('zl-quiz-feedback',button.dataset.zlAnswer==='mitochondria'?'Correct. Oxidative phosphorylation takes place on the inner mitochondrial membrane.':'Not quite. Look for the organelle with an inner membrane used for oxidative phosphorylation.');}));
  if($('zl-hr')){const update=()=>{const hr=num('zl-hr'),sv=num('zl-sv');set('zl-hr-value',hr);set('zl-sv-value',sv);set('zl-co-value',(hr*sv/1000).toFixed(1)+' L/min');$('zl-co-bar').style.width=Math.min(100,hr*sv/252)+'%';};on('zl-hr','input',update);on('zl-sv','input',update);update();}
})();