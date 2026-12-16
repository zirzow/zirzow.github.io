(()=>{'use strict';const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],target=key=>document.querySelector('[data-target="'+key+'"]');const actions=[['water','slide','Add the virtual water droplet','The slide needs a virtual water droplet.'],['loop','fix','Sterilize the virtual loop','A sterile virtual loop helps prevent carryover between samples.'],['loop','plate','Select an isolated virtual colony','An isolated colony is the starting point for this virtual sample.'],['loop','slide','Distribute the virtual sample','The film should be thin and evenly dispersed.'],['dry','slide','Allow the smear to dry','The virtual film must be dry before fixation.'],['fix','fix','Simulate fixation of the dry smear','Fixation is represented by the selected virtual heat station.']];const questions=[['thick','The smear appears opaque and clumpy. What is the quality issue?',['Too much material','An ideal thin film','No material present'],0,'Thick smears obscure individual cell morphology.'],['wet','The slide still has a visible water droplet. Is it ready for virtual fixation?',['Yes','No, it is still wet','It has already been stained'],1,'The virtual water must be gone before fixation.'],['patchy','The sample is distributed unevenly. What is the concern?',['Uneven film obscures interpretation','Cells are definitely Gram-negative','It is already fixed'],0,'Uneven films can make observations inconsistent.'],['thin','The dried smear is barely visible. What does this suggest?',['It cannot contain cells','It may be an appropriately thin smear','It must be Gram-positive'],1,'Individual cells are not visible to the unaided eye.'],['thin','Which tool state prevents carryover between virtual samples?',['Used loop','Clean virtual loop','Water dropper'],1,'A clean loop state is required for each sample.'],['thin','What is the purpose of simulated fixation?',['Change the Gram reaction','Determine species','Help retain the film on the slide'],2,'Fixation represents retaining the smear for later staining.']];let mode='',round=0,total=0,step=0,selected='',score=0,errors=0,busy=false,review=0,answered=false,run=0;
function feedback(s,bad=false){$('sp-feedback').textContent=s;$('sp-feedback').className=bad?'bad':'good'}
function hud(){let reviewMode=mode==='review';$('sp-round').textContent=(reviewMode?'Question ':'Slide ')+Math.min(round+1,total)+' / '+total+' · '+(mode==='flame'?'Alcohol burner lab':mode==='challenge'?'Independent':reviewMode?'Quality review':'Guided');$('sp-score').textContent='Score: '+score;$('sp-errors').textContent='Mistakes: '+errors;$('sp-progress').max=total*(reviewMode?1:6);$('sp-progress').value=reviewMode?round+(answered?1:0):round*6+step;}
function clearHints(){all('.sp-target, [data-tool]').forEach(b=>b.classList.remove('hint'))}
const toolLabels = {water: 'Water dropper', loop: 'Reusable loop', dry: 'Air-dry', fix: 'Clothespin'};
const stationLabels = {slide: 'Glass slide', plate: 'Prepared colony plate'};

let slideHeld = false;

function renderHeldSlide(show) {
  $('sp-picked-up-slide').hidden = !show;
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
lab.querySelector('.sp-lab-goal').textContent='Earn a certificate by completing one slide lab or both rounds of the Broth Culture Challenge. The quality review is optional.';
lab.querySelector('[data-mode="review"]').insertAdjacentHTML('beforebegin','<button type="button" data-mode="broth">Broth Culture Challenge · 2 rounds</button>');
$('sp-round').textContent='Choose a lab mode';
lab.previousElementSibling.insertAdjacentHTML('beforeend',`
<details id="br-demo"><summary>Explore broth cultures · interactive demo</summary>
<p>Broth is a liquid medium. Compare the two benches and select the capped tube or the equipment to learn more. For hands-on technique, follow your instructor’s demonstration.</p>
<div class="br-choices"><button class="br-choice" type="button">Electric microincinerator</button><button class="br-choice" type="button">Alcohol burner</button></div>
<div id="br-example"></div><p role="status" id="br-caption"></p>
<button type="button" class="az-button" id="br-go">Try both rounds →</button></details>`);
$('sp-play').insertAdjacentHTML('beforebegin',`
<div id="br-game" hidden>
<div class="sp-instruction"><div><h3 id="br-task" tabindex="-1"></h3><p id="br-status" role="status"></p></div>
<button type="button" class="az-button" id="br-hint" aria-controls="br-help" aria-expanded="false">Hint</button></div>
<p class="br-help" id="br-help" role="status" hidden></p>
<div id="br-board"></div><div class="br-choices" id="br-options"></div>
<button type="button" class="az-button" id="br-next" hidden>Next round →</button></div>`);
const stations=['Electric microincinerator','Alcohol burner'];
function bench(host,n,pick){
  const id=host.id;
  const device=document.querySelector(n?'#sp-flame .gq-burner':'#sp-electric svg').cloneNode(true);
  device.querySelectorAll('[id]').forEach(el=>el.id=id+el.id);
  device.querySelectorAll('*').forEach(el=>{
    for(const a of el.attributes) if(a.value.includes('url(#')) el.setAttribute(a.name,a.value.replaceAll('url(#','url(#'+id));
  });
  host.innerHTML=`<div class="br-scene">
  <button type="button"><div class="br-art"><svg viewBox="0 0 200 164" aria-hidden="true">
  <defs>
  <linearGradient id="${id}glass"><stop stop-color="#bfffff" stop-opacity=".55"/><stop offset=".19" stop-color="white" stop-opacity=".8"/><stop offset=".28" stop-color="white" stop-opacity=".12"/><stop offset=".76" stop-color="#85b8cc" stop-opacity=".24"/><stop offset="1" stop-color="#dcffff" stop-opacity=".7"/></linearGradient>
  <linearGradient id="${id}fluid"><stop stop-color="#a86417"/><stop offset=".45" stop-color="#ffd774"/><stop offset="1" stop-color="#bd7926"/></linearGradient>
  <linearGradient id="${id}blue" x2=".3" y2="1"><stop stop-color="#9ae3ff"/><stop offset=".5" stop-color="#4197df"/><stop offset="1" stop-color="#16509c"/></linearGradient></defs>
  <ellipse cx="110" cy="155" rx="49" ry="5" fill="#04142488"/>
  <path d="M87 88v42a18 18 0 0 0 36 0V88" fill="url(#${id}fluid)"/><ellipse cx="105" cy="88" rx="18" ry="3" fill="#ffdc86"/>
  <path d="M84 24v106a21 21 0 0 0 42 0V24Z" fill="url(#${id}glass)" stroke="#c3f1ff"/>
  <rect x="80" y="6" width="50" height="25" rx="4" fill="url(#${id}blue)" stroke="#70bbef"/>
  <path d="M85 9v18m5-18v18m5-18v18m5-18v18m5-18v18m5-18v18m5-18v18m5-18v18m5-18v18" stroke="#113b6a" stroke-width="2" opacity=".6"/>
  <rect x="83" y="47" width="44" height="29" rx="3" fill="#fffbea"/><text x="105" y="67" text-anchor="middle" fill="#102340" font-size="15" font-weight="bold">${n?'B17':'A12'}</text>
  <g class="br-point" fill="url(#${id}blue)" stroke="#154e8c"><path d="M1 88L17 69Q23 56 37 56L72 55Q83 60 73 66L49 69Q60 73 55 81Q61 86 54 92Q56 101 47 102Q39 114 24 110L12 121Z"/><path d="M54 81L41 79Q34 71 49 69M54 92L39 89Q32 82 41 79M47 102L36 99Q29 93 39 89" fill="none"/><path d="M2 85L20 117L11 126L0 105" /></g>
  </svg></div>Capped tube · ${n?'B17':'A12'}</button>
  <button type="button"><div class="br-art"></div>${host.id==="br-board"?"Bench equipment":stations[n]}</button></div>`;
  host.querySelectorAll('.br-art')[1].append(device);
  host.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>pick(i));
}
function demo(n){
  all('#br-demo .br-choice').forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
  bench($('br-example'),n,i=>{
    $('br-caption').textContent=i?stations[n]+(n?' has a glass reservoir and wick.':' has a cylindrical electric housing.'):'The tube ID connects the sample to its record. Appearance alone cannot confirm purity.';
  });
  $('br-caption').textContent='Select an object to inspect it.';
}
all('#br-demo .br-choice').forEach((b,i)=>b.onclick=()=>demo(i));
$('br-demo').ontoggle=()=>{if($('br-demo').open)demo(0)};
$('br-go').onclick=()=>{$('br-demo').open=false;start('broth');lab.scrollIntoView()};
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
  next.textContent=round?'Claim your certificate →':'Next round →';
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
$('br-next').onclick=()=>{if(mode!=='broth'||step!==2)return;if(++round===2)finish();else brothRound()};

function start(m){run++;mode=m;round=step=score=errors=review=0;answered=false;busy=false;total=m==='challenge'?9:6;all('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));$('sp-finish').hidden=true;$('sp-review').hidden=m!=='review';$('sp-play').hidden=m==='review';$('br-game').hidden=m!=='broth';
if(m==='broth'){$('sp-play').hidden=true;total=2;brothRound();return}
if(m==='review')drawReview();else{resetSlide();feedback(m==='challenge'?'Choose each action independently. Hints are available.':'Select a tool, then select its work area.');}}
function finish() {
  busy = false;
  const earnedCertificate = mode !== 'review';
  $('sp-play').hidden = true;
  $('sp-review').hidden = true;
  $('sp-finish').hidden = false;
  $('sp-progress').value = $('sp-progress').max;
  $('sp-finish-title').textContent = earnedCertificate ? 'Lab complete. You earned your certificate!' : 'Quality review complete!';
  $('sp-result').textContent = 'Completed ' + total + (mode==='broth' ? ' broth recognition rounds.' : earnedCertificate ? ' virtual slides.' : ' quality questions.') +
    ' Correct actions: ' + score + '. Mistakes: ' + errors + '.';
  $('sp-certificate-form').hidden = !earnedCertificate;
  $('sp-certificate').hidden = true;
  const link = $('sp-finish-link');
  link.href = earnedCertificate ? '/games/microbiology/gram-stain/' : '#practice';
  link.textContent = earnedCertificate ? 'Continue to Gram Quest →' : 'Choose a lab mode to earn your certificate ↑';
  $('sp-finish-title').focus();
}

function printCertificate(event) {
  event.preventDefault();
  const input = $('sp-name');
  const name = input.value.trim();
  if (!name) {
    input.setCustomValidity('Enter the name you want on your certificate.');
    input.reportValidity();
    return;
  }
  const modeLabel = {broth:'Broth Culture Challenge',guided: 'Guided lab', challenge: 'Independent lab', flame: 'Alcohol burner lab'};
  const date = new Intl.DateTimeFormat('en-US', {dateStyle: 'long'}).format(new Date());
  $('sp-certificate-name').textContent = name;
  $('sp-certificate-details').textContent = modeLabel[mode] + ' · ' + total + (mode==='broth'?' rounds · ':' slides · ') + date;
  $('sp-certificate').hidden = false;
  window.print();
}
function clock(label,done){busy=true;clearRevealedHint();$('sp-hint').disabled=true;let token=run;let start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,duration=reduced?0:1800;$('sp-clock').hidden=false;function tick(t){if(token!==run)return;let p=duration?Math.min(1,(t-start)/duration):1;$('sp-clock-text').textContent=label+' · '+Math.floor(p*100)+'% · simulated';$('sp-clock-progress').value=p;if(p<1)requestAnimationFrame(tick);else{$('sp-clock').hidden=true;busy=false;done();}}requestAnimationFrame(tick);}
function advance(){step++;score++;if(step===6){feedback('Excellent! Your virtual smear is complete.');$('sp-next').hidden=false;clearHints();}draw();}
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
  if(step===5){draw();if(selected==='fix'&&!slideHeld)feedback('Clothespin ready. Click the glass slide to pick it up.');}});all('[data-target]').forEach(b=>b.onclick=()=>apply(b.dataset.target));$('sp-hint').onclick=showHint;$('sp-next').onclick=()=>{if(++round>=total)finish();else{resetSlide();feedback('New slide. Practice again.');}};$('sp-review-next').onclick=()=>{if(++round>=total)finish();else drawReview();};$('sp-certificate-form').addEventListener('submit', printCertificate);
$('sp-name').addEventListener('input', event => event.target.setCustomValidity(''));$('sp-demo-flame').onclick=()=>{let d=$('sp-flame-demo');d.hidden=false;d.classList.remove('play');void d.offsetWidth;d.classList.add('play');};})();
