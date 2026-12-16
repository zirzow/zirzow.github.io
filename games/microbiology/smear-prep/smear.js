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
function start(m){run++;mode=m;round=step=score=errors=review=0;answered=false;busy=false;total=m==='challenge'?9:6;all('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));$('sp-finish').hidden=true;$('sp-review').hidden=m!=='review';$('sp-play').hidden=m==='review';if(m==='review')drawReview();else{resetSlide();feedback(m==='challenge'?'Choose each action independently. Hints are available.':'Select a tool, then select its work area.');}}
function finish() {
  busy = false;
  const earnedCertificate = mode !== 'review';
  $('sp-play').hidden = true;
  $('sp-review').hidden = true;
  $('sp-finish').hidden = false;
  $('sp-progress').value = $('sp-progress').max;
  $('sp-finish-title').textContent = earnedCertificate ? 'Lab complete. You earned your certificate!' : 'Quality review complete!';
  $('sp-result').textContent = 'Completed ' + total + (earnedCertificate ? ' virtual slides.' : ' quality questions.') +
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
  const modeLabel = {guided: 'Guided lab', challenge: 'Independent lab', flame: 'Alcohol burner lab'};
  const date = new Intl.DateTimeFormat('en-US', {dateStyle: 'long'}).format(new Date());
  $('sp-certificate-name').textContent = name;
  $('sp-certificate-details').textContent = modeLabel[mode] + ' · ' + total + ' slides · ' + date;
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