(()=>{'use strict';const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],target=key=>document.querySelector('[data-target="'+key+'"]');const actions=[['water','slide','Add the virtual water droplet','The slide needs a virtual water droplet.'],['loop','fix','Sterilize the virtual loop','A sterile virtual loop helps prevent carryover between samples.'],['loop','plate','Select an isolated virtual colony','An isolated colony is the starting point for this virtual sample.'],['loop','slide','Distribute the virtual sample','The film should be thin and evenly dispersed.'],['dry','slide','Allow the smear to dry','The virtual film must be dry before fixation.'],['fix','fix','Simulate fixation of the dry smear','Fixation is represented by the selected virtual heat station.']];const questions=[['thick','The smear appears opaque and clumpy. What is the quality issue?',['Too much material','An ideal thin film','No material present'],0,'Thick smears obscure individual cell morphology.'],['wet','The slide still has a visible water droplet. Is it ready for virtual fixation?',['Yes','No, it is still wet','It has already been stained'],1,'The virtual water must be gone before fixation.'],['patchy','The sample is distributed unevenly. What is the concern?',['Uneven film obscures interpretation','Cells are definitely Gram-negative','It is already fixed'],0,'Uneven films can make observations inconsistent.'],['thin','The dried smear is barely visible. What does this suggest?',['It cannot contain cells','It may be an appropriately thin smear','It must be Gram-positive'],1,'Individual cells are not visible to the unaided eye.'],['thin','Which tool state prevents carryover between virtual samples?',['Used loop','Clean virtual loop','Water dropper'],1,'A clean loop state is required for each sample.'],['thin','What is the purpose of simulated fixation?',['Change the Gram reaction','Determine species','Help retain the film on the slide'],2,'Fixation represents retaining the smear for later staining.']];let mode='',round=0,total=0,step=0,selected='',score=0,errors=0,busy=false,review=0,answered=false,run=0;
function feedback(s,bad=false){$('sp-feedback').textContent=s;$('sp-feedback').className=bad?'bad':'good'}
function hud(){trackOptional();let reviewMode=mode==='review';$('sp-round').textContent=(reviewMode?'Question ':'Slide ')+Math.min(round+1,total)+' / '+total+' · '+(mode==='flame'?'Alcohol burner lab':mode==='challenge'?'Independent':reviewMode?'Quality review':'Guided');$('sp-score').textContent='Score: '+score;$('sp-errors').textContent='Mistakes: '+errors;$('sp-progress').max=total*(reviewMode?1:6);$('sp-progress').value=reviewMode?round+(answered?1:0):round*6+step;}
function clearHints(){all('.sp-target, [data-tool]').forEach(b=>b.classList.remove('hint'))}
const toolLabels = {water: 'Water dropper', loop: 'Reusable loop', dry: 'Air-dry', fix: 'Clothespin'};
const stationLabels = {slide: 'Glass slide', plate: 'Prepared colony plate'};

let slideHeld = false;

function renderHeldSlide(show) {
  // SVG visibility is controlled by the [hidden] selector.
  $('sp-picked-up-slide').toggleAttribute('hidden', !show);
  document.querySelector('#practice .sp-glass').hidden = show;
}

function fixationInstruction() {
  if (slideHeld) return 'Heat-fix the clamped slide';
  if (selected === 'fix') return 'Click the glass slide to pick it up';
  return 'Pick up the clothespin';
}

function fixationTarget() {
  if (slideHeld) return 'fix';
  return selected === 'fix' ? 'slide' : null;
}

function clearRevealedHint() {
  all('.sp-hint-focus').forEach(element => element.classList.remove('sp-hint-focus'));
  $('sp-hint-message').hidden = true;
  $('sp-hint').setAttribute('aria-expanded', 'false');
}

function showHint() {
  if (busy || step >= actions.length) return;
  const [tool, workArea] = actions[step];
  const station = step === 5 && !slideHeld ? 'slide' : workArea;
  const stationName = station === 'fix' ? $('sp-fix-label').textContent : stationLabels[station];
  const message = $('sp-hint-message');
  document.querySelector('[data-tool="' + tool + '"]').classList.add('sp-hint-focus');
  target(station).classList.add('sp-hint-focus');
  message.hidden = false;
  message.textContent = selected === tool
    ? 'With ' + toolLabels[tool] + ' selected, click ' + stationName + '.'
    : 'Select ' + toolLabels[tool] + ', then click ' + stationName + '.';
  $('sp-hint').setAttribute('aria-expanded', 'true');
}

function highlight() {
  clearHints();
  if (!['guided', 'flame'].includes(mode) || step >= actions.length) return;
  if (step === 5) {
    const nextTarget = fixationTarget();
    if (!nextTarget) {
      document.querySelector('[data-tool="fix"]').classList.add('hint');
      return;
    }
    target(nextTarget).classList.add('hint');
    return;
  }
  target(actions[step][1]).classList.add('hint');
}
function resetSlide(){step=0;selected='';
  slideHeld = false;
  renderHeldSlide(false);
  document.querySelector('.sp-bench').removeAttribute('data-active-tool');
  all('[data-tool]').forEach(button => button.setAttribute('aria-pressed', 'false'));
  busy=false;$('sp-next').hidden=true;$('sp-clock').hidden=true;$('sp-drop').classList.remove('visible');$('sp-film').classList.remove('visible');document.querySelector('.sp-glass').classList.remove('drying');$('sp-slide-state').textContent='Empty slide';$('sp-selected').textContent='Select a tool';all('[data-tool]').forEach(b=>b.classList.remove('active'));target('fix').classList.remove('gq-inc-active','sp-loop-heating');
  const flame = mode === 'flame' || (mode === 'guided' && round >= 3) || (mode === 'challenge' && round % 2 === 1);
  $('sp-electric').hidden=flame;$('sp-flame').hidden=!flame;$('sp-fix-label').textContent=flame?'Virtual alcohol burner':'Virtual microincinerator';draw();}
function draw(){clearRevealedHint();$('sp-hint').disabled=step>=actions.length;$('sp-task').textContent=step===6?'Slide complete!':step===5?fixationInstruction():mode==='challenge'?'Prepare the virtual smear · action '+(step+1)+' of 6':actions[step][2];highlight();hud();}
// Broth recognition activity. Each station is presented separately.
const lab = $('practice');
const style = document.createElement('style');
style.textContent = `
#practice #sp-picked-up-slide { width:min(100%,300px); height:auto; aspect-ratio:199/32; flex-shrink:0; filter:drop-shadow(0 3px 3px #05182699); }
#practice #sp-picked-up-slide [data-flame-jaw] { transform:translate(2px,0px) scale(.26); }
#practice #sp-picked-up-slide [data-flame-jaw="behind-glass"] { transform:translate(2px,1px) scale(.26); }
@media(min-width:900px){#practice .sp-mode{grid-template-columns:repeat(5,minmax(0,1fr))}}
@media(max-width:899px){#practice .sp-mode{grid-template-columns:repeat(2,minmax(0,1fr))}}
.br-scene{display:flex;justify-content:space-evenly;align-items:stretch;background:linear-gradient(#0a2435 68%,#365666 68%,#163544);border:1px solid #607e91;border-radius:12px;margin:.6rem 0;padding:6px;gap:6px}
.br-scene button,.br-choice{background:#112e40;color:#f1fbff;border:1px solid #7099ad;padding:.5rem .8rem;border-radius:9px;font:inherit;cursor:pointer;min-height:44px}
.br-scene button{width:46%;background:transparent;border-color:transparent;padding:3px;font-weight:600}
.br-scene button:hover,.br-choice:hover,.br-choice[aria-pressed=true],.br-scene button:focus-visible{background:#225568;border-color:#a2efff}
.br-scene button.br-lit{box-shadow:inset 0 0 0 2px #92ffff;background:#66e5ff10}
.br-art{height:152px;display:grid;place-items:center;overflow:hidden}
.br-art svg{height:148px;width:100%;max-width:220px}
.br-art svg.gq-incinerator{height:128px}
.br-art .gq-burner{transform:scale(.78);margin:-15px auto}
.br-choices{display:flex;gap:8px;flex-wrap:wrap}
.br-choice{flex:1 1 160px}
.br-point{animation:br-point 1s ease-out both}
@keyframes br-point{from{transform:translate(-46px,18px);opacity:0}to{transform:translate(0,0);opacity:1}}
@media(prefers-reduced-motion:reduce){.br-point{animation:none}}
.br-help{color:#b5f3ff;margin:.4rem 0}
#br-demo{margin-top:1rem}
#br-demo summary{cursor:pointer;font-weight:bold;color:#a6edff;padding:.6rem 0}
#br-task:before{content:"";display:inline-block;width:10px;height:10px;background:#9fffff;box-shadow:0 0 11px cyan;border-radius:50%;margin-right:10px}
`;
document.head.append(style);

lab.querySelector('[data-mode="review"]').insertAdjacentHTML('beforebegin','<button type="button" data-mode="broth">Broth Culture Challenge · 2 rounds</button>');
$('sp-round').textContent='Choose a lab mode';
lab.previousElementSibling.insertAdjacentHTML('beforeend',`
<details id="br-demo"><summary>From broth to a finished smear · animated overview</summary>
<p>Follow sample B17 from the broth tube to the finished slide. The dots are enlarged for visibility. This model illustrates changes in appearance. Your instructor demonstrates handling technique.</p>
<div id="br-scenes" aria-label="Animation scenes"></div>
<div id="br-example"></div><p role="status" id="br-caption"></p>
<div id="br-controls"><button type="button" class="br-choice" id="br-play">Play</button><button type="button" class="br-choice" id="br-restart">Restart</button><input id="br-seek" type="range" min="0" max="16000" value="0" step="100" aria-label="Broth animation timeline"></div>
<button type="button" class="az-button" id="br-go">Start the broth models →</button></details>`);
$('sp-play').insertAdjacentHTML('beforebegin',`
<div id="br-game" hidden>
<div class="sp-instruction"><div><h3 id="br-task" tabindex="-1"></h3><p id="br-status" role="status"></p></div>
<button type="button" class="az-button" id="br-hint" aria-controls="br-help" aria-expanded="false">Hint</button></div>
<p class="br-help" id="br-help" role="status" hidden></p>
<div id="br-board"></div><div class="br-choices" id="br-options"></div>
<button type="button" class="az-button" id="br-next" hidden>Next round →</button></div>`);
const stations=['Electric microincinerator','Alcohol burner'];
function stationArt(n,id){
  const device=document.querySelector(n?'#sp-flame .gq-burner':'#sp-electric svg').cloneNode(true);
  device.querySelectorAll('[id]').forEach(el=>el.id=id+el.id);
  device.querySelectorAll('*').forEach(el=>{
    for(const a of el.attributes) if(a.value.includes('url(#')) el.setAttribute(a.name,a.value.replaceAll('url(#','url(#'+id));
  });
  return device;
}
function bench(host,n,pick){
  const id=host.id;
  const device=stationArt(n,id);
  host.innerHTML=`<div class="br-scene">
  <button type="button"><div class="br-art"><svg viewBox="0 0 200 164" aria-hidden="true">
  <defs>
  <linearGradient id="${id}blue" x2=".3" y2="1"><stop stop-color="#9ae3ff"/><stop offset=".5" stop-color="#4197df"/><stop offset="1" stop-color="#16509c"/></linearGradient></defs>
  ${slantArt(false,id+"tube",true)}
  <rect x="88" y="47" width="34" height="29" rx="3" fill="#fffbea"/><text x="105" y="67" text-anchor="middle" fill="#102340" font-size="13" font-family="Arial,sans-serif" font-weight="bold">${n?'B17':'A12'}</text>
  <g class="br-point" fill="url(#${id}blue)" stroke="#154e8c"><path d="M1 88L17 69Q23 56 37 56L72 55Q83 60 73 66L49 69Q60 73 55 81Q61 86 54 92Q56 101 47 102Q39 114 24 110L12 121Z"/><path d="M54 81L41 79Q34 71 49 69M54 92L39 89Q32 82 41 79M47 102L36 99Q29 93 39 89" fill="none"/><path d="M2 85L20 117L11 126L0 105" /></g>
  </svg></div>Capped tube · ${n?'B17':'A12'}</button>
  <button type="button"><div class="br-art"></div>${host.id==="br-board"?"Bench equipment":stations[n]}</button></div>`;
  host.querySelectorAll('.br-art')[1].append(device);
  host.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>pick(i));
}
// A conceptual view of one sample, with an enlarged illustration beside the slide.
function setupBrothPreview(){
  const panel=$('br-demo'),play=$('br-play'),seek=$('br-seek');
  const stages=[
    ['Broth','The capped tube contains a liquid sample. The enlarged view represents cells suspended in the liquid.'],
    ['Target circle','The circle marks the area of interest on the glass. The matching B17 labels connect the tube and slide.'],
    ['Distribution','Watch the dots spread across the circle. The enlarged view shows how much space separates the cells.'],
    ['Drying','The liquid sheen fades while the cell pattern remains. The animation compresses time.'],
    ['Finished smear','The dry film is faint on the slide. In the enlarged illustration, individual cells are easier to distinguish.']
  ];
  const css=document.createElement('style');
  css.textContent=`
  #br-example{border:1px solid #55798f;border-radius:14px;overflow:hidden;background:#0b2030}
  #br-example>svg{display:block;width:100%;height:auto;max-height:310px}
  #br-scenes{display:flex;gap:5px;flex-wrap:wrap;margin:.6rem 0}
  #br-demo #br-scenes button{flex:1 1 110px;font-size:.9rem;padding:6px}
  #br-caption{margin:.5rem 0;min-height:3em;color:#edfaff}
  #br-controls{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;margin-bottom:.8rem}
  #br-controls input{flex:1 1 135px;accent-color:#89f4ea;min-width:70px;cursor:pointer}
  #br-demo button:focus-visible{outline:2px solid #a5ffff;outline-offset:2px}
  @media(max-width:560px){#br-demo #br-scenes button{font-size:.8rem;flex-basis:76px}#br-caption{min-height:5.8em}}
  `;
  document.head.append(css);
  const dots=(size,n)=>Array.from({length:n},(_,i)=>{
    const a=i*2.39996,r=size*Math.sqrt((i+.45)/n);
    return '<circle cx="'+(Math.cos(a)*r).toFixed(2)+'" cy="'+(Math.sin(a)*r).toFixed(2)+'" r="'+(size>40?3.2:.69)+'"/>';
  }).join('');
  $('br-example').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 248" role="img" aria-label="Broth tube B17, matching glass slide with target circle and enlarged illustration of cells">
  <defs>
    <linearGradient id="brGlass" x2=".2" y2="1"><stop stop-color="#accddf" stop-opacity=".55"/><stop offset=".32" stop-color="#5991af" stop-opacity=".18"/><stop offset=".92" stop-color="#a7d3db" stop-opacity=".12"/><stop offset="1" stop-color="#b9e3ec" stop-opacity=".6"/></linearGradient>
    <radialGradient id="brLiquid" cx=".35" cy=".25" r=".78"><stop stop-color="#fcf6c7" stop-opacity=".7"/><stop offset=".32" stop-color="#ecbd61" stop-opacity=".41"/><stop offset=".86" stop-color="#d09437" stop-opacity=".38"/><stop offset="1" stop-color="#ffe9a4" stop-opacity=".8"/></radialGradient>
    <radialGradient id="brLens"><stop stop-color="#fcfbf1"/><stop offset=".89" stop-color="#e5edf2"/><stop offset="1" stop-color="#abbec7"/></radialGradient>
  </defs>
  <rect width="760" height="248" fill="#0d2436"/>
  <path d="M0 173H760V248H0Z" fill="#163447"/>
  <ellipse cx="88" cy="191" rx="48" ry="5" fill="#061824"/>
  ${slantArt(false,'brSample').replace('<svg ','<svg x="57" y="8" width="62" height="188" ')}
  <g font-family="Arial,sans-serif" text-anchor="middle">
  <rect x="67" y="69" width="42" height="31" rx="2" fill="#f1efe6"/><text x="88" y="90" fill="#162937" font-size="16" font-weight="bold">B17</text>
  <g transform="translate(171 57)">
    <rect y="6" width="336" height="110" rx="4" fill="#081a2b"/>
    <rect width="336" height="110" rx="4" fill="url(#brGlass)" stroke="#b8e3ed" stroke-width="2"/>
    <path d="M3 111H333L331 115H5Z" fill="#85afbc"/>
    <rect x="4" y="4" width="59" height="102" fill="#c3d7da" opacity=".82"/>
    <text x="33" y="62" fill="#162937" font-size="20" font-weight="bold">B17</text>
    <path d="M68 5H329M68 106H329" stroke="#dbf7ff" opacity=".5"/>
    <g transform="translate(192 55)">
      <circle id="br-ring" r="46" fill="none" stroke="#80fff0" stroke-dasharray="5 4" stroke-width="2"/>
      <g id="br-wet"><circle r="41" fill="url(#brLiquid)"/><path d="M-30 -14Q-23 -31 -6 -33" stroke="white" stroke-opacity=".74" stroke-linecap="round" stroke-width="4" fill="none"/></g>
      <g id="br-film" fill="#fff7cb"><circle r="39" opacity=".09"/>${dots(38,165)}</g>
    </g>
  </g>
  <path id="br-leader" d="M406 94L553 73M406 130L553 151" stroke="#9de1e5" stroke-dasharray="5 5" fill="none"/>
  <circle cx="630" cy="112" r="85" fill="#233f51" stroke="#7fb4c5" stroke-width="2"/>
  <circle cx="630" cy="112" r="78" fill="url(#brLens)"/>
  <circle id="br-zoom-ring" cx="630" cy="112" r="64" stroke="#197b7f" stroke-width="2" stroke-dasharray="5 4" fill="none"/>
  <g transform="translate(630 112)"><g id="br-cells" fill="#66468c" stroke="#442664" stroke-width=".6">${dots(70,67)}</g></g>
  <g fill="#eefbff" font-size="19" font-weight="bold"><text x="88" y="225">Broth</text><text x="340" y="225">Glass slide</text><text x="630" y="225">Enlarged view</text></g>
  </g></svg>`;
  let time=0,frame=null,last=0,current=-1;
  const end=16000,reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  function pause(){
    if(frame!==null)cancelAnimationFrame(frame);
    frame=null;play.textContent=time>=end?'Replay':'Play';
  }
  function show(t){
    time=Math.min(end,Math.max(0,t));
    const k=Math.min(4,Math.floor(time/3200));
    const ease=(start,duration)=>{
      const x=Math.max(0,Math.min(1,(time-start)/duration));
      return x*x*(3-2*x);
    };
    const enter=ease(3200,800),spread=ease(6400,3100),dry=ease(9600,3100);
    function set(id,name,value){$(id).setAttribute(name,String(value))}
    set('br-ring','opacity',enter*(1-.7*dry));
    set('br-leader','opacity',enter*.72);
    set('br-zoom-ring','opacity',enter*(1-ease(6400,500)));
    set('br-wet','opacity',ease(6400,450)*(1-dry));
    set('br-wet','transform','scale('+(.35+.65*spread)+')');
    set('br-film','opacity',ease(6400,750)*.65);
    set('br-film','transform','scale('+(.32+.68*spread)+')');
    set('br-cells','opacity',1-ease(2700,500)+ease(6400,500));
    set('br-cells','transform','scale('+(time<3200?1:.36+.64*spread)+') rotate('+(time<3200?time*.004:0)+')');
    seek.value=time;
    if(k!==current){
      current=k;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)));
      $('br-caption').textContent=stages[k][1];
      seek.setAttribute('aria-valuetext',stages[k][0]);
    }
  }
  function tick(now){
    show(time+Math.min(100,Math.max(0,now-last)));last=now;
    if(time>=end||!panel.open)pause();else frame=requestAnimationFrame(tick);
  }
  function runPreview(){
    pause();if(time>=end)show(0);
    play.textContent='Pause';last=performance.now();frame=requestAnimationFrame(tick);
  }
  const buttons=stages.map(([name],i)=>{
    const button=document.createElement('button');button.type='button';button.className='br-choice';
    button.textContent=(i+1)+' · '+name;
    button.onclick=()=>{pause();show(i*3200+(reduce.matches?3000:0));if(!reduce.matches)runPreview()};
    $('br-scenes').append(button);return button;
  });
  play.onclick=()=>frame===null?runPreview():pause();
  $('br-restart').onclick=()=>{pause();show(0);if(!reduce.matches)runPreview()};
  seek.oninput=()=>{pause();show(Number(seek.value));pause()};
  panel.ontoggle=()=>{if(!panel.open)pause();else if(!reduce.matches)runPreview()};
  show(0);
  if(window.location?.hash==='#br-demo')panel.open=true;
  if(panel.open&&!reduce.matches)runPreview();
}
$('br-go').onclick=()=>{$('br-demo').open=false;start('models',2);lab.scrollIntoView()};
const checks=[
  ['The record says A12. Which object carries the sample ID?',0,'Look for the white label.',
   'The broth looks cloudy. What can you conclude?',['It contains only one species','Appearance alone cannot establish purity','The label must be wrong'],1,'Cloudiness cannot tell you how many species are present.','Think about what you can actually see.'],
  ['Which object is the alcohol burner?',1,'Look for the glass reservoir.',
   'The record says B71. The tube says B17. What should you report?',['The IDs match','The sample is contaminated','The IDs disagree and need verification'],2,'A mismatch raises an identity question. It does not prove contamination.','Compare the order of the digits.']
];
function brothRound(){
  step=0;
  const q=checks[round];
  const title=$('br-task'), status=$('br-status'), next=$('br-next'), hint=$('br-hint'), help=$('br-help');
  function update(message){
    title.textContent=message;
    hint.disabled=step===2;
    help.hidden=true;
    hint.setAttribute('aria-expanded','false');
    $('sp-progress').max=4;
    $('sp-progress').value=round*2+step;
    $('sp-round').textContent='Round '+(round+1)+' / 2 · Broth Culture Challenge';
    $('sp-score').textContent='Score: '+score;
    $('sp-errors').textContent='Mistakes: '+errors;
    all('#br-board button').forEach(b=>b.classList.remove('br-lit'));
  }
  next.hidden=true;
  next.textContent=round?'Review slides →':'Next round →';
  status.textContent='Select an object on the bench.';
  $('br-options').replaceChildren();
  hint.onclick=()=>{
    help.hidden=!help.hidden;
    help.textContent=step?q[7]:q[2];
    hint.setAttribute('aria-expanded',String(!help.hidden));
    all('#br-board button')[q[1]].classList.toggle('br-lit',!step&&!help.hidden);
  };
  function retry(){
    errors++;
    status.textContent='Try again. Select Hint for a clue.';
    $('sp-errors').textContent='Mistakes: '+errors;
  }
  bench($('br-board'),round,i=>{
    if(step){status.textContent=i?stations[round]:"Tube ID · "+(round?"B17":"A12");if(step===2)status.textContent=q[6];return;}
    if(i!==q[1])return retry();
    step++;score++;
    update(q[3]);
    status.textContent='Correct! Choose the best answer below.';
    q[4].forEach((label,j)=>{
      const b=document.createElement('button');
      b.className='br-choice';b.type='button';b.textContent=label;
      b.onclick=()=>{
        if(step!==1)return;
        if(j!==q[5]){b.disabled=true;return retry()}
        step++;score++;
        update('Round '+(round+1)+' complete!');
        status.textContent=q[6];
        $('br-options').replaceChildren();
        next.hidden=false;next.focus();
      };
      $('br-options').append(b);
    });
    title.focus();
  });
  update(q[0]);title.focus();
}
$('br-next').onclick=()=>{if(mode!=='broth'||step!==2)return;if(++round===2)showCase();else brothRound()};

// Three-part learning path. Only completed sections persist within this tab.
const sources=['Petri dish','Agar slant','Broth'];
const key='zirzow.smear.parts.v2';
let completed=0,part=0,caseIndex=0;
try { completed=Number(sessionStorage.getItem(key))&7 } catch {}
const slantArt=(sloped,id,benchView=false)=>{
  const paint=name=>'url(#'+id+name+')';
  const gradient=(name,colors,dir='')=>`<linearGradient id="${id+name}" ${dir}>${colors.split(' ').map(pair=>{
    const [offset,color,alpha=1]=pair.split(':');
    return `<stop offset="${offset}%" stop-color="#${color}" stop-opacity="${alpha}"/>`;
  }).join('')}</linearGradient>`;
  const cap=sloped?'0:1c1429 6:503958 21:a997bd 30:9174a9 48:614573 78:382348 93:684977 100:271933':'0:101f37 6:204b74 21:86b7e2 30:4685bd 48:24639e 78:102d55 93:275687 100:132336';
  return `<svg xmlns:xlink="http://www.w3.org/1999/xlink" xmlns="http://www.w3.org/2000/svg" ${benchView?'x="78" y="0" style="width:54px;height:157px"':''} viewBox="0 0 100 300" role="img" aria-label="${sloped?'Solid amber agar with a long inclined face':'Pale gold broth with a level meniscus'} in a glass tube with a smooth lift-off cap">
<defs>
${gradient('cap',cap)}
${gradient('wall','0:061722 2:96b8bb 4:f4ffff 6:6b919c 9:163040 12:95bbcc 17:e4ffff 23:779cac 37:364e5c 64:223643 80:162632 90:54707b 94:dff9ff 96:7d94a2 98:efffff 100:0a1a28')}
${gradient('media',sloped?'0:8c5619 6:b87c26 18:ebc361 43:f3d278 65:eabb51 91:b4701e 100:ffda78':'0:92541b 6:dc9823 19:ffe89a 34:f5d173 64:e6ab36 87:b77515 96:efb839 100:fff1a6')}
${gradient('face','0:a16b26 6:f5d074 18:ffefad 43:fae297 77:eec15c 95:ffec9b 100:fffacd','x1="0" y1="1" x2="1" y2=".6"')}
${gradient('bottom','0:582509:0 70:7b3800:0 86:a95700:.35 95:793600:.65 100:ffe768','x2="0" y2="1"')}
${gradient('glare','0:ffffff:0 8:ffffff:.7 40:edffff:.24 76:ffffff:.55 100:ffffff:0','x2="0" y2="1"')}
<path id="${id}fill" d="M23 ${sloped?91:173} ${sloped?'Q25 83 34 99L74 202Q77 210 77 221':'Q50 179 77 173'} V259a27 28 0 0 1-54 0Z"/>
</defs>
<ellipse cx="50" cy="293" rx="33" ry="4" fill="#031423" opacity=".44"/>
<path d="M18 46V260a32 33 0 0 0 64 0V46Z" fill="${paint('wall')}" stroke="#baced3" stroke-width=".9"/>
<path d="M23 50V259a27 28 0 0 0 54 0V50Z" fill="#102733" opacity=".42"/>
<use xlink:href="#${id}fill" fill="${paint('media')}"/>
<use xlink:href="#${id}fill" fill="${paint('bottom')}"/>
${sloped?`<path d="M23 95C23 71 43 108 59 148S84 230 70 211C52 189 23 121 23 95Z" fill="${paint('face')}" stroke="#fce298" stroke-width="1.2"/>
<path d="M25 91Q25 121 63 199" fill="none" stroke="#fff9cf" stroke-width="2" opacity=".8"/>`:
`<path d="M23 172Q50 167 77 172Q75 181 50 181T23 172" fill="#a86108"/>
<ellipse cx="50" cy="174" rx="26.8" ry="4.9" fill="#ffdf74" stroke="#ffedb3" stroke-width="1.3"/>
<path d="M26 174Q39 170 66 173" stroke="#ffffdc" stroke-width="2" fill="none"/>`}
<path d="M26 58H35L32 260Q32 273 40 281Q25 277 26 250Z" fill="${paint('glare')}"/>
<path d="M72 53L74 255Q73 277 59 283" fill="none" stroke="#fffee7" opacity=".48" stroke-width="2"/>
<path d="M20 252Q21 289 49 290Q65 290 74 279" stroke="#e9fbff" stroke-width="2" fill="none"/>
<path d="M18 60H82V70Q50 76 18 70Z" fill="#061323" opacity=".55"/>
<path d="M14 10Q14 4 50 4T86 10V63Q50 70 14 63Z" fill="${paint('cap')}" stroke="#101827" stroke-width="1.2"/>
<ellipse cx="50" cy="9" rx="35" ry="4.6" fill="#c2d0e0" fill-opacity=".28" stroke="#e2ecff" stroke-opacity=".55"/>
<path d="M24 13L31 14V59L24 58Z" fill="${paint('glare')}" opacity=".45"/>
<path d="M13 60Q50 66 87 60V65Q50 72 13 65Z" fill="${paint('cap')}" stroke="#101621" stroke-width=".8"/>
<path d="M14 61Q50 67 86 61" fill="none" stroke="#e3efff" stroke-opacity=".56"/>
</svg>`;
};
setupBrothPreview();
const navStyle=document.createElement('style');
navStyle.textContent=`
#sp-parts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:.5rem 0}
#sp-parts button{font:inherit;color:#f3fbff;background:linear-gradient(140deg,#1d4359,#102638);border:1px solid #668fa5;border-radius:12px;padding:9px;cursor:pointer;display:grid;justify-items:center;align-content:center}
#sp-parts button:is(:hover,[aria-pressed=true]){border-color:#99f9ff;box-shadow:inset 0 0 0 1px #99f9ff;background:#20465b}
#sp-parts :is(img,svg){height:clamp(92px,14vh,136px);width:90%;object-fit:contain;margin:4px auto}
#sp-parts small,#sp-path{color:#a3efdf;font-weight:700}
#practice .sp-mode{grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin:.5rem 0}
#practice [hidden]{display:none!important}
#sp-cases .br-scene svg{height:clamp(140px,21vh,190px);max-width:38%;width:160px}
#sp-cases .br-scene strong{padding:4px}
@media(max-width:540px){#sp-cases .br-scene svg{width:30%}}
#sp-cases .br-scene{align-items:center;color:white}

#sp-cases h3,#sp-cases p{margin:.5rem 0}
#sp-cases button:disabled{opacity:.6}
#sp-extra summary{cursor:pointer;color:#b9e6f6}
@media(max-width:540px){#sp-parts button{font-size:.88rem;padding:5px}#sp-parts{gap:4px}}
`;
document.head.append(navStyle);
document.querySelector('.sp-hero h2').textContent='Three sources. Can you read the slides?';
document.querySelector('.sp-hero p:not(.gq-kicker)').textContent='Explore a Petri dish, an agar slant and broth. Complete all three parts to earn your virtual lab certificate.';
lab.querySelector('.sp-lab-goal').textContent='Build six virtual slide models per source. Start with three at the microincinerator, then three at the alcohol burner. Each model and question is worth one point. Each station includes one question. These models assess observation and identification. Practice hands-on technique with your instructor.';
const resumeCert=document.createElement('button');
resumeCert.type='button';resumeCert.textContent='View certificate';resumeCert.className='az-button';
resumeCert.onclick=()=>{$('sp-finish').hidden=false;$('sp-finish-title').textContent='All three parts complete!';$('sp-result').textContent=pointText();$('sp-certificate-form').hidden=false;$('sp-finish-link').onclick=null;$('sp-finish-link').href='/games/microbiology/gram-stain/';$('sp-finish-link').textContent='Continue to Gram Quest →';$('sp-finish-title').focus()};
const modes=lab.querySelector('.sp-mode');
modes.insertAdjacentHTML('beforebegin',`<div id="sp-path" role="status"></div><div id="sp-parts">
${sources.map((name,i)=>`<button type="button" id="sp-part-${i}"><small>PART 0${i+1}</small>${i?slantArt(i===1,'src'+i):'<img alt="" src="/games/microbiology/gram-stain/cream-streak-plate.webp">'}<strong>${name}</strong><small id="sp-state-${i}"></small></button>`).join('')}</div>
<details id="sp-extra"><summary>Optional Petri dish bench and quality review</summary></details>`);
$('sp-extra').append(modes);$('sp-path').after(resumeCert);
lab.querySelector('[data-mode="guided"]').textContent='Guided Petri dish bench · 6 slides';
lab.querySelector('[data-mode="broth"]').hidden=true;
$('sp-play').insertAdjacentHTML('beforebegin',`<div id="sp-cases" hidden>
<div class="sp-instruction"><div class="sp-instruction-copy"><h3 id="sc-title" tabindex="-1"></h3><p id="sc-note" role="status"></p></div><button class="az-button" id="sc-hint" type="button" aria-expanded="false" aria-controls="sc-help">Hint</button></div>
<p id="sc-help" hidden class="br-help"></p><div class="br-scene" id="sc-art"></div><div class="br-choices" id="sc-answers"></div><button type="button" id="sc-next" class="az-button" hidden>Continue →</button></div>`);
function pathStatus(){
  resumeCert.hidden=completed!==7;
  const count=sources.filter((_,i)=>completed&(1<<i)).length;
  $('sp-path').textContent=count+' of 3 parts complete · '+pointText()+' · '+(count===3?'Certificate unlocked':'Progress saved in this tab');
  sources.forEach((_,i)=>{
    $('sp-state-'+i).textContent=completed&(1<<i)?'✓ '+countPoints(credits[i])+'/8 · Replay':records[i].pos?'Resume · '+records[i].pos+'/8':i===part&&mode==='models'?'In progress':'Start →';
    $('sp-part-'+i).setAttribute('aria-pressed',String(i===part&&mode==='models'));
  });
}
// Source-specific slide models. A block contains three models and a checkpoint.
const checkpoints=[
  [
    ['What identifies the Petri dish in this set?',['A shallow round plate','A tube with a sloping surface','A tube of liquid'],0,'Look at the container shape.','A Petri dish is a shallow, round container.'],
    ['Two cell outlines overlap. What is hardest to judge?',['The slide ID','Where one cell ends and the other begins','Which station is pictured'],1,'Look for the boundary between cells.','Overlapping outlines make individual boundaries harder to see.']
  ],[
    ['Which feature distinguishes the agar slant from broth?',['The cap color','The tube label','An inclined solid surface'],2,'Compare the surfaces inside the tubes.','The slant has an inclined solid surface. Liquid broth has a level surface.'],
    ['The slant is S24. The slide reads S42. What can you conclude?',['The IDs disagree','Both identify the same sample','The slide shows rods'],0,'Compare the digits in order.','The records disagree. The slide’s identity is uncertain.']
  ],[
    ['The broth appears cloudy. Does that establish purity?',['Yes, always','No, appearance alone cannot establish purity','Only for a blue cap'],1,'Think about what the eye can distinguish.','Cloudiness alone cannot tell you how many species are present.'],
    ['One field is crowded and another is sparse. Which statement fits both?',['All cells have the same shape','The label must be wrong','The distribution varies across the slide'],2,'Compare the number of cells in each field.','A single field may give an incomplete picture of the slide.']
  ]
];
const modelStyle=document.createElement('style');
modelStyle.textContent=`
#sp-cases .model-board{display:grid;grid-template-columns:1fr 1.6fr 1fr;align-items:center;text-align:center;padding:8px;gap:4px}
.model-board>div{min-width:0;font-size:.87rem;font-weight:600}
#sp-cases .model-board .br-art{height:114px}
#sp-cases .model-board .br-art :is(img,svg){max-width:100%;height:106px;width:100%;object-fit:contain}
#sp-cases .model-board .br-art .gq-burner{transform:scale(.58);margin:-30px auto}
#sp-cases .model-board .model-glass svg{width:100px;height:100px;max-width:none} #sp-cases .model-board .model-glass{width:100%;max-width:252px;height:auto;display:block;margin:12px auto}
#sc-answers{margin-bottom:.55rem}
#sc-answers .br-choice{display:flex;align-items:center;justify-content:center;gap:.6rem;flex:1 1 95px}
#sc-answers svg{width:62px;height:48px}
@media(max-width:550px){#sp-cases .model-board{grid-template-columns:1fr 1fr}.model-board>div:nth-child(2){grid-row:2;grid-column:1/-1}.model-board>div{font-size:.76rem}#sp-cases .model-board .br-art{height:86px}#sp-cases .model-board .br-art :is(img,svg){height:82px}#sp-cases .model-board .br-art .gq-burner{transform:scale(.46);margin:-44px auto}#sc-answers .br-choice{flex-direction:column;flex-basis:68px;padding:.35rem}}
`;
document.head.append(modelStyle);
const records=sources.map((_,i)=>{
  try{
    const v=JSON.parse(sessionStorage.getItem(key+'.'+i));
    if(v&&Number.isInteger(v.pos)&&v.pos>=0&&v.pos<8&&Number.isSafeInteger(v.errors)&&v.errors>=0)return v;
  }catch{}
  return {pos:0,errors:0};
});
// Keep one bit per required item. Replaying an earned item cannot increase the total.
const credits=records.map((r,i)=>{
  try{
    const saved=sessionStorage.getItem(key+'.earned.'+i);
    if(saved!=null)return Number(saved)&255;
  }catch{}
  // Before skipping existed every previously passed item required a correct response.
  return completed&(1<<i)?255:(1<<r.pos)-1;
});
const countPoints=mask=>mask.toString(2).split('1').length-1;
const labPoints=()=>credits.reduce((sum,v)=>sum+countPoints(v),0);
const pointText=()=>labPoints()+' / 24 points';
const optionalModes={guided:['Guided',39],challenge:['Independent',57],flame:['Alcohol burner',39],review:['Quality review',6]};
const best={};
for(const [m,[,limit]] of Object.entries(optionalModes)){
  try{
    const value=sessionStorage.getItem(key+'.best.'+m);
    if(value!=null&&Number.isInteger(+value)&&+value>=0&&+value<=limit)best[m]=+value;
  }catch{}
}
function trackOptional(){
  if(!optionalModes[mode]||score<=(best[mode]??-1))return;
  best[mode]=score;
  try{sessionStorage.setItem(key+'.best.'+mode,String(score))}catch{}
}
function savePoints(i){
  try{sessionStorage.setItem(key+'.earned.'+i,String(credits[i]))}catch{}
}
credits.forEach((_,i)=>savePoints(i));
function showPoints(){
  $('sp-score').textContent=pointText();
  pathStatus();
}
function moveModel(to){
  const r=records[part];
  r.pos=to;
  if(to>=8){
    errors=r.errors;score=countPoints(credits[part]);r.pos=r.errors=0;
    saveModel();$('sp-progress').value=8;completePart();return;
  }
  saveModel();pathStatus();modelRound();
}
const progress=$('sp-progress');
const jump=document.createElement('button');
jump.type='button';jump.id='sp-jump';jump.disabled=true;
jump.setAttribute('aria-label','Advance one item without points, or click farther along the bar to skip ahead');
progress.before(jump);jump.append(progress);
jump.insertAdjacentHTML('afterend','<small id="sp-skip-note" role="status"></small>');
const jumpStyle=document.createElement('style');
jumpStyle.textContent=`
#practice #sp-jump{display:flex;align-items:center;width:100%;min-height:28px;padding:0;border:0;background:transparent;cursor:pointer}
#sp-jump #sp-progress{width:100%;height:10px;pointer-events:none;margin:0}
#sp-jump:is(:focus-visible,:hover):enabled{outline:2px solid #a4edff;outline-offset:2px;border-radius:6px}
#practice #sp-jump:disabled{cursor:default}
#sp-skip-note{display:block;color:#b5deec;font-size:.84rem}
#sp-certificate-points{font-size:1.45rem;font-weight:bold;margin:.45rem 0}
#sp-certificate-extra{font-size:.9rem}
`;
document.head.append(jumpStyle);
$('sp-certificate-details').insertAdjacentHTML('beforebegin','<p id="sp-certificate-points"></p><p id="sp-certificate-parts"></p><p id="sp-certificate-extra"></p>');
function enableJump(active){
  jump.disabled=!active;
  $('sp-skip-note').textContent=active?'Click the bar to skip ahead. Skipped items earn 0 points.':'';
}
jump.onclick=e=>{
  if(jump.disabled||busy||!mode)return;
  const box=jump.getBoundingClientRect();
  const here=Number(progress.value),limit=Number(progress.max);
  const requested=e.detail&&box.width?Math.round((e.clientX-box.left)*limit/box.width):0;
  const cases=!$('sp-cases').hidden;
  const pending=cases?!$('sc-next').hidden:mode==='review'?answered:step===6;
  const to=Math.min(limit,Math.max(here+(pending?0:1),requested));
  if(mode==='models'){
    moveModel(to);
  }else if(cases){
    caseIndex=to;
    if(to===limit)finish();else showCase();
  }else if(mode==='review'){
    round=to;
    if(to===limit)finish();else drawReview();
  }else if(optionalModes[mode]){
    round=Math.floor(to/6);
    if(round>=total){caseIndex=0;showCase()}
    else{
      resetSlide();step=to%6;
      if(step>0&&step<5)$('sp-drop').classList.add('visible');
      if(step>=4)$('sp-film').classList.add('visible');
      if(step>0)$('sp-slide-state').textContent=step===5?'Dry virtual smear':step===4?'Thin wet smear':'Water on slide';
      if(step===0)feedback('Select a tool, then select its work area.');
      else feedback('Choose a tool to continue.');
      draw();
    }
  }
  if(!jump.disabled&&to>here)$('sp-skip-note').textContent='Skipped '+(to-here)+' · 0 points added. Click the bar to skip ahead.';
};

function saveModel(){
  try{sessionStorage.setItem(key+'.'+part,JSON.stringify(records[part]))}catch{}
}
function modelField(shape,layout,seed){
  let marks='';
  for(let i=0;i<42;i++){
    const angle=i*2.4+seed*.8,r=Math.sqrt((i+.5)/42)*(layout===1?17:42);
    let x=r*Math.cos(angle),y=r*Math.sin(angle);
    if(layout===2&&i%7)x=x*.32-17;
    marks+='<ellipse cx="0" cy="0" transform="translate('+(50+x).toFixed(1)+' '+(50+y).toFixed(1)+') rotate('+((i*37+seed*23)%180)+')" rx="'+(shape?5:3.5)+'" ry="'+(shape?1.9:3.5)+'" fill="#68459b" stroke="#412363" opacity=".84"/>';
  }
  return '<svg viewBox="0 0 100 100" role="img" aria-label="'+['Round','Rod-shaped'][shape]+' cells, '+['evenly spaced','crowded in the center','denser on the left'][layout]+'"><circle cx="50" cy="50" r="48" fill="#f1eff9" stroke="#a6dbe5" stroke-width="3"/>'+marks+'</svg>';
}
function modelRound(){
  const record=records[part],pos=record.pos,station=pos>=4?1:0,quiz=pos%4===2;
  const index=station*3+[0,1,1,2][pos%4],seed=part*6+index;
  const id=quiz&&part===1&&station?'S24':'PSB'[part]+(12+seed*3),layout=(index+part+station)%3,shape=seed%2;
  const task=$('sc-title'),note=$('sc-note'),art=$('sc-art'),answers=$('sc-answers'),next=$('sc-next'),hint=$('sc-hint'),help=$('sc-help');
  const q=checkpoints[part][station];
  let phase=0;
  $('sp-play').hidden=$('br-game').hidden=$('sp-review').hidden=true;
  $('sp-cases').hidden=false;next.hidden=true;
  $('sp-round').textContent=sources[part]+' · '+stations[station]+' · '+(quiz?'Question '+(station+1)+' / 2':'Slide '+(index+1)+' / 6');
  $('sp-progress').max=8;$('sp-progress').value=pos;
  showPoints();
  $('sp-errors').textContent='Mistakes: '+record.errors;
  art.classList.add('model-board');
  const specimen=part?slantArt(part===1,'modelSource'):'<img alt="Colony plate" src="/games/microbiology/gram-stain/cream-streak-plate.webp">';
  art.innerHTML='<div><div class="br-art">'+specimen+'</div>'+sources[part]+' · '+id+'</div><div id="model-center"></div><div><div class="br-art" id="model-station"></div>'+stations[station]+'</div>';
  $('model-station').append(stationArt(station,'modelStation'));
  const center=$('model-center');
  function glass(label,filled){
    center.innerHTML='<svg class="model-glass" viewBox="0 0 216 76" role="img" aria-label="Slide '+label+'"><rect x="2" y="2" width="212" height="72" rx="3" fill="#b6edff" fill-opacity=".14" stroke="#bce8ef" stroke-width="2"/><rect x="5" y="5" width="42" height="66" fill="#cce0e6"/><text x="26" y="43" font-size="15" text-anchor="middle" fill="#152838">'+label+'</text>'+(filled?'<ellipse cx="130" cy="38" rx="42" ry="26" fill="#f4ebcb" opacity=".15"/><g transform="translate(104 12) scale(.52)">'+modelField(shape,layout,seed).replace('<svg ', '<svg width="100" height="100" ')+'</g>':'')+'</svg>'+(filled?'Slide model complete':'Virtual glass slide');
  }
  function ask(title,labels,correct,clue,done){
    task.textContent=title;note.textContent='Choose one answer.';hint.disabled=false;help.hidden=true;help.textContent=clue;
    hint.setAttribute('aria-expanded','false');
    hint.onclick=()=>{help.hidden=!help.hidden;hint.setAttribute('aria-expanded',String(!help.hidden))};
    const offset=quiz?0:(seed+phase+1)%labels.length;
    answers.replaceChildren(...labels.map((_,j)=>{
      const i=(j+offset)%labels.length,b=document.createElement('button');
      b.type='button';b.className='br-choice';b.innerHTML=labels[i];
      b.onclick=()=>{
        if(b.disabled||!next.hidden)return;
        if(i!==correct){b.disabled=true;record.errors++;saveModel();$('sp-errors').textContent='Mistakes: '+record.errors;note.textContent='Try again. '+clue;return}
        phase++;done();
      };return b;
    }));
    task.focus({preventScroll:true});
  }
  function success(){
    answers.replaceChildren();hint.disabled=help.hidden=true;hint.setAttribute('aria-expanded','false');
    if(!quiz)glass(id,true);
    task.textContent=quiz?'Correct!':'Slide '+(index+1)+' complete!';
    note.textContent=quiz?q[4]:id+' · '+(shape?'Rod-shaped':'Round')+' cells · '+['evenly spaced','crowded in the center','denser on the left'][layout]+'.';
    $('sp-progress').value=pos+1;credits[part]|=1<<pos;savePoints(part);showPoints();
    next.hidden=false;next.textContent=pos===7?'Finish part →':pos===3?'Continue to alcohol burner →':pos%4===1?'Quick question →':'Next slide →';
    next.onclick=()=>{
      if(record.pos!==pos||mode!=='models')return;
      moveModel(pos+1);
    };
    next.focus({preventScroll:true});
  }
  if(quiz){center.textContent='Knowledge check '+(station+1)+' of 2';ask(q[0],q[1],q[2],q[3],success);return}
  glass('—',false);
  ask('Choose the slide label that matches the sample',[id,id[0]+(Number(id.slice(1))+1),'SBP'[part]+id.slice(1)],0,'Match the letter and both digits.',()=>{
    glass(id,false);
    task.textContent='Select the '+stations[station]+' to reveal the reference field.';
    note.textContent='Slide '+id+' selected. Open the station’s image to build your model.';
    answers.replaceChildren();
    help.hidden=true;help.textContent='Select the equipment on the right side of the bench.';hint.setAttribute('aria-expanded','false');
    const open=document.createElement('button');
    open.type='button';open.className='br-choice';open.setAttribute('aria-label','Open '+stations[station]+' reference field');
    open.style.padding='0';open.style.width='100%';open.style.height='100%';open.style.display='grid';open.style.placeItems='center';open.style.overflow='hidden';
    const device=$('model-station');
    device.replaceChildren(open);open.append(stationArt(station,'modelStation'));open.focus({preventScroll:true});
    open.onclick=()=>{
      device.replaceChildren(stationArt(station,'modelStation'));phase++;
      center.innerHTML='<div class="br-art">'+modelField(shape,layout,seed)+'</div>Reference field · '+id;
      ask('Build the slide model. Match the cell shape.',['Round cells','Rod-shaped cells'],shape,'Compare the width and length of individual outlines.',()=>{
        ask('Choose the distribution that matches the reference',[0,1,2].map(i=>modelField(shape,i,seed+1)+'<span>'+['Even','Clustered','One-sided'][i]+'</span>'),layout,'Compare the center and both sides of the field.',success);
      });
    };
  });
}

sources.forEach((_,i)=>$('sp-part-'+i).onclick=()=>start('models',i));
pathStatus();
const slantChecks=[
 ['Which tube shows an agar slant?',['Tube A','Tube B'],1,'Compare the two upper surfaces.','Tube B has a sloped, solid surface. Tube A shows liquid with a level surface.'],
 ['The tube and record both say S24. The slide reads S42. What stands out?',['All three match','The culture is impure','The slide ID differs'],2,'Read each ID digit by digit.','S42 and S24 differ. The slide cannot be confidently linked to this record.'],
 ['What can the slanted surface tell you?',['The medium has a solid slope','The species is known','The Gram reaction is known'],0,'Separate the shape of the medium from the identity of the cells.','The shape identifies the medium format. Species and Gram reaction require other evidence.']
];
const views=[
 ['Which description fits this field?',['Evenly spaced cells','Overlapping clusters','An empty field'],1,'Look for individual outlines in the center.','Several outlines overlap. Counting individual cells here would be difficult.'],
 ['What do you notice across this field?',['The cells are evenly spaced','There are no visible cells','One side is much denser'],2,'Compare the left and right halves.','The left side is crowded while the right side is sparse. One small area may be misleading.'],
 ['Which observation is supported by the image?',['Individual outlines are easy to distinguish','The species is known','The sample is definitely pure'],0,'Which statement can you verify by looking at the outlines?','Separate outlines make cell shape easier to describe. This image alone cannot establish purity or species.']
];
function field(k){
  let dots='';
  for(let i=0;i<48;i++){
    const a=i*2.4+part*.73,r=Math.sqrt((i+.5)/48)*(k===0?21:55);
    const x=70+r*Math.cos(a),y=70+r*Math.sin(a);
    dots+='<ellipse cx="'+(k===1&&i%8?35+(x-15)*.31:x)+'" cy="'+y+'" rx="4.5" ry="3" fill="#664292" stroke="#42316b" opacity=".84"/>';
  }
  return '<svg viewBox="0 0 140 140" role="img" aria-label="'+['Dense overlapping outlines','Many more outlines on the left','Distinct separated outlines'][k]+'"><circle cx="70" cy="70" r="65" fill="#f0eefa" stroke="#9dcad9" stroke-width="4"/>'+dots+'</svg>';
}
function showCase(){trackOptional();
  $('sp-play').hidden=$('br-game').hidden=true;
  $('sp-cases').hidden=false;
  const intro=part===1&&caseIndex<3, n=part===1?6:3;
  const k=(caseIndex+part)%3,q=intro?slantChecks[caseIndex]:views[k];
  const title=$('sc-title'),note=$('sc-note'),next=$('sc-next'),help=$('sc-help'),hint=$('sc-hint');
  title.textContent=q[0];title.focus();
  $('sp-round').textContent=sources[part]+' · '+(intro?'Source check':'Slide review')+' · '+(caseIndex+1)+' / '+n;
  $('sp-progress').max=n;$('sp-progress').value=caseIndex;
  $('sp-score').textContent='Score: '+score;$('sp-errors').textContent='Mistakes: '+errors;
  $('sc-art').innerHTML=intro?(caseIndex===0?'<strong>A</strong>'+slantArt(false,'qa')+'<strong>B</strong>'+slantArt(true,'qb'):slantArt(true,'qs')+'<strong>'+(caseIndex===1?'Tube S24 · Record S24 · Slide S42':'Agar slant')+'</strong>'):field(k)+'<strong>'+sources[part]+'<br>Illustrated microscope field</strong>';
  note.textContent='Choose the best answer.';next.hidden=help.hidden=true;hint.disabled=false;
  hint.setAttribute('aria-expanded','false');help.textContent=q[3];
  hint.onclick=()=>{help.hidden=!help.hidden;hint.setAttribute('aria-expanded',String(!help.hidden))};
  next.textContent=caseIndex+1===n?'Finish this part →':'Next check →';
  next.onclick=()=>{if(++caseIndex===n)finish();else showCase()};
  $('sc-answers').replaceChildren(...q[1].map((label,j)=>{
    const b=document.createElement('button');b.type='button';b.textContent=label;b.className='br-choice';
    b.onclick=()=>{
      if(!next.hidden||b.disabled)return;
      if(j!==q[2]){b.disabled=true;$('sp-errors').textContent='Mistakes: '+(++errors);note.textContent='Look again. '+q[3];return}
      $('sp-score').textContent='Score: '+(++score);trackOptional();$('sp-progress').value=caseIndex+1;
      note.textContent='Correct! '+q[4];$('sc-answers').replaceChildren();hint.disabled=help.hidden=true;next.hidden=false;next.focus();
    };return b;
  }));
}
function completePart(){enableJump(false);
  completed|=1<<part;
  try{sessionStorage.setItem(key,String(completed))}catch{}
  pathStatus();
  $('sp-cases').hidden=$('br-game').hidden=$('sp-certificate').hidden=true;
  $('sp-finish').hidden=false;
  $('sp-finish-title').textContent=completed===7?'All three parts complete! Your certificate is ready.':sources[part]+' complete!';
  $('sp-result').textContent=sources[part]+' · '+score+' / 8 points · Total '+pointText();
  $('sp-certificate-form').hidden=completed!==7;
  const link=$('sp-finish-link'),i=sources.findIndex((_,j)=>!(completed&(1<<j)));
  link.href=i<0?'/games/microbiology/gram-stain/':'#practice';
  link.textContent=i<0?'Continue to Gram Quest →':'Continue to '+sources[i]+' →';
  link.onclick=i<0?null:e=>{e.preventDefault();$('sp-part-'+i).click();lab.scrollIntoView()};
  $('sp-finish-title').focus();
}

function start(m,source=0){enableJump(true);$('sc-art').classList.remove('model-board');run++;mode=m;round=step=score=errors=review=0;answered=false;busy=false;total=m==='challenge'?9:6;all('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));$('sp-finish').hidden=true;$('sp-review').hidden=m!=='review';$('sp-play').hidden=m==='review';$('br-game').hidden=m!=='broth';
part=m==='models'?source:m==='slant'?1:m==='broth'?2:0;caseIndex=0;
$('sp-cases').hidden=true;$('sp-extra').open=false;pathStatus();
if(m==='models'){modelRound();return}
if(m==='slant'){showCase();return}
if(m==='broth'){$('sp-play').hidden=true;total=2;brothRound();return}
if(m==='review')drawReview();else{resetSlide();feedback(m==='challenge'?'Choose each action independently. Hints are available.':'Select a tool, then select its work area.');}}
function finish() {enableJump(false);trackOptional();
  busy = false;
  $('sp-cases').hidden=$('br-game').hidden=true;
  $('sp-finish-link').onclick=null;
  const earnedCertificate = completed===7;if(earnedCertificate){window.ZLStudentComplete?.({certificate:true});}
  $('sp-play').hidden = true;
  $('sp-review').hidden = true;
  $('sp-finish').hidden = false;
  $('sp-progress').value = $('sp-progress').max;
  $('sp-finish-title').textContent = mode==='review'?'Quality review complete!':'Optional activity complete!';
  $('sp-result').textContent = (mode==='review'?'Completed '+total+' quality questions.':'Optional bench and slide review complete.') +
    ' Correct actions: ' + score + '. Mistakes: ' + errors + '.';
  $('sp-certificate-form').hidden = !earnedCertificate;
  $('sp-certificate').hidden = true;
  const link = $('sp-finish-link');
  link.href = earnedCertificate ? '/games/microbiology/gram-stain/' : '#practice';
  link.textContent = earnedCertificate ? 'Continue to Gram Quest →' : 'Return to the three lab parts ↑';
  $('sp-finish-title').focus();
}

function printCertificate(event) {
  event.preventDefault();
  if(completed!==7)return;
  const input = $('sp-name');
  const name = input.value.trim();
  if (!name) {
    input.setCustomValidity('Enter the name you want on your certificate.');
    input.reportValidity();
    return;
  }
  const date = new Intl.DateTimeFormat('en-US', {dateStyle: 'long'}).format(new Date());
  $('sp-certificate-name').textContent = name;
  $('sp-certificate-points').textContent='Required lab score · '+pointText();
  $('sp-certificate-parts').textContent=sources.map((name,i)=>name+' '+countPoints(credits[i])+'/8').join(' · ');
  const extra=Object.entries(optionalModes).filter(([m])=>m in best).map(([m,[label,max]])=>label+' '+best[m]+'/'+max);
  $('sp-certificate-extra').textContent=extra.length?'Optional best scores · '+extra.join(' · '):'';
  $('sp-certificate-details').textContent='Virtual slide models and knowledge checks · '+date;
  $('sp-certificate').hidden = false;
  window.print();
}
function clock(label,done){busy=true;clearRevealedHint();$('sp-hint').disabled=true;let token=run;let start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,duration=reduced?0:1800;$('sp-clock').hidden=false;function tick(t){if(token!==run)return;let p=duration?Math.min(1,(t-start)/duration):1;$('sp-clock-text').textContent=label+' · '+Math.floor(p*100)+'% · simulated';$('sp-clock-progress').value=p;if(p<1)requestAnimationFrame(tick);else{$('sp-clock').hidden=true;busy=false;done();}}requestAnimationFrame(tick);}
function advance(){step++;score++;if(step===6){$('sp-next').textContent=round+1===total?'Review slides →':'Next slide →';feedback('Excellent! Your virtual smear is complete.');$('sp-next').hidden=false;clearHints();}draw();}
function apply(k){if(busy||step>=6||!mode||mode==='review')return;
if (step === 5 && selected === 'fix' && k === 'slide' && !slideHeld) {
  slideHeld = true;
  renderHeldSlide(true);
  $('sp-slide-state').textContent = 'Clothespin gripping the slide';
  feedback('Slide picked up. Click the ' + $('sp-fix-label').textContent + ' to heat-fix it.');
  draw();
  return;
}
if (step === 5 && !slideHeld) {
  errors++;
  feedback('Pick up the clothespin, then click the glass slide before using the heat station.', true);
  hud();
  return;
}
let a=actions[step];if(selected!==a[0]||k!==a[1]){errors++;feedback('Not yet. '+(mode==='challenge'?'Consider what state the slide is in, or use Hint.':a[3]),true);hud();return;}feedback(a[3]);
if (step === 1) {
  const station = target('fix');
  station.classList.add('sp-loop-heating');
  clock('Virtual loop sterilization', () => {
    station.classList.remove('sp-loop-heating');
    feedback('The virtual loop is sterile and cool.');
    advance();
  });
  return;
}
if(step===0){$('sp-drop').classList.add('visible');$('sp-slide-state').textContent='Water on slide';}if(step===3){$('sp-film').classList.add('visible');$('sp-slide-state').textContent='Thin wet smear';}if(step===4){document.querySelector('.sp-glass').classList.add('drying');clock('Virtual air-drying',()=>{$('sp-drop').classList.remove('visible');$('sp-slide-state').textContent='Dry virtual smear';feedback('Select the clothespin, click the slide to pick it up, then click the heat station.');advance();});return;}if(step===5){renderHeldSlide(false);document.querySelector('#practice .sp-glass').hidden=true;$('sp-slide-state').textContent='Slide at the heat station';target('fix').classList.add('gq-inc-active');clock('Virtual fixation',()=>{target('fix').classList.remove('gq-inc-active');slideHeld=false;renderHeldSlide(false);$('sp-slide-state').textContent='Prepared virtual smear';advance();});return;}advance();}
function drawReview(){answered=false;let q=questions[round];$('sp-quality-art').className=q[0];$('sp-question').textContent=q[1];$('sp-review-feedback').textContent='';$('sp-review-next').hidden=true;$('sp-options').replaceChildren(...q[2].map((t,i)=>{let b=document.createElement('button');b.textContent=t;b.onclick=()=>{if(answered)return;answered=true;let good=i===q[3];if(good)score++;else errors++;$('sp-review-feedback').textContent=(good?'Correct. ':'Not quite. ')+q[4];$('sp-review-feedback').className=good?'good':'bad';$('sp-review-next').hidden=false;hud();};return b;}));hud();}
all('[data-mode]').forEach(b=>b.onclick=()=>start(b.dataset.mode));all('[data-tool]').forEach(b=>b.onclick=()=>{if(busy)return;selected=b.dataset.tool;
  document.querySelector('.sp-bench').dataset.activeTool = selected;
  all('[data-tool]').forEach(tool => {
    tool.classList.toggle('active', tool === b);
    tool.setAttribute('aria-pressed', String(tool === b));
  });$('sp-selected').textContent=b.textContent.trim()+' selected';
  if(step===5){draw();if(selected==='fix'&&!slideHeld)feedback('Clothespin ready. Click the glass slide to pick it up.');}});all('[data-target]').forEach(b=>b.onclick=()=>apply(b.dataset.target));$('sp-hint').onclick=showHint;$('sp-next').onclick=()=>{if(++round>=total)showCase();else{resetSlide();feedback('New slide. Practice again.');}};$('sp-review-next').onclick=()=>{if(++round>=total)finish();else drawReview();};$('sp-certificate-form').addEventListener('submit', printCertificate);
$('sp-name').addEventListener('input', event => event.target.setCustomValidity(''));$('sp-demo-flame').onclick=()=>{let d=$('sp-flame-demo');d.hidden=false;d.classList.remove('play');void d.offsetWidth;d.classList.add('play');};})();




