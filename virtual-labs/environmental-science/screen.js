(()=>{
'use strict'
const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
function el(tag,cls,text){const n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;return n}
function button(text,fn){const b=el('button','zl-btn',text);b.type='button';b.onclick=fn;return b}
function read(s){return one(s)?.textContent.trim()||'—'}
// Move real controls temporarily. A placeholder preserves their order and event handlers.
function focusLab(anchor,title,views){
 const target=one(anchor);if(!target)return
 const box=el('dialog','zl-lens'),bar=el('div','zl-bar'),body=el('div','zl-body'),foot=el('div','zl-summary')
 box.setAttribute('aria-label',title)
 const pick=el('select','zl-pick');pick.setAttribute('aria-label','Investigation view')
 views.forEach(([name],i)=>pick.add(new Option(views.length>1?(i+1)+' · '+name:name,i)))
 bar.append(pick,button('Close ×',()=>box.close()))
 box.append(bar,body,foot)
 const home=el('div','zl-home'),open=button('Focus view · '+title,()=>{pick.value=0;box.showModal();show()})
 home.append(open,box);target.before(home)
 let restore=[],timer
 function reset(){clearInterval(timer);restore.forEach(([spot,node])=>spot.replaceWith(node));restore=[];body.replaceChildren()}
 function show(){
  reset()
  const [name,sel,report]=views[pick.selectedIndex];body.dataset.view=name
  const nodes=all(sel)
  for(const node of nodes){
   const spot=document.createComment('lab position');node.before(spot);restore.push([spot,node]);body.append(node)
  }
  const update=()=>{let t=report?report():'';if(foot.textContent!==t)foot.textContent=t;foot.hidden=!t}
  update();if(report)timer=setInterval(update,180)
  body.scrollTop=0
 }
 pick.onchange=show
 body.addEventListener('click',e=>{
 const tool=e.target.closest('[data-tool]')?.dataset.tool
 if(tool){pick.selectedIndex={probe:1,scope:2,toxin:3}[tool]||1;show()}
 })
 box.addEventListener('close',()=>{reset();open.focus({preventScroll:true})})
}
if(one('#cycle-model')){
 const viewport=one('.cycle-diagram-viewport'),hint=one('.cycle-diagram-scroll-hint')
 const toggle=button('Enlarge diagram',()=>{
  const zoom=viewport.classList.toggle('zl-zoom')
  toggle.textContent=zoom?'Fit diagram':'Enlarge diagram';toggle.setAttribute('aria-pressed',zoom)
  if(!zoom){viewport.scrollLeft=0;viewport.scrollTop=0}
 })
 hint.textContent='Tap a pin. Enlarge to read labels and pan. '
 const checks=one('.cycle-layer-checkboxes')
 if(checks){
  const more=el('details','zl-layers')
  more.append(el('summary','','Individual layers'))
  checks.before(more);more.append(checks)
 }
 hint.append(toggle)
 one('#zl-map').addEventListener('click',e=>{if(innerWidth<=760&&e.target.closest('button,input')&&!viewport.classList.contains('zl-zoom'))toggle.click()})
 viewport.setAttribute('aria-label','Cycle diagram with optional magnification')
 const places=all('#cycle-model [data-place-index]')
 if(places.length){
  const menu=el('select','zl-pick');menu.setAttribute('aria-label','Explore a reservoir');menu.add(new Option('Explore a reservoir…',''))
  places.forEach((p,i)=>menu.add(new Option(p.getAttribute('aria-label').replace(/^Learn about /,''),i)))
  menu.onchange=()=>{if(menu.value!==''){places[+menu.value].dispatchEvent(new MouseEvent('click',{bubbles:true}));menu.value=''}}
  hint.append(menu)
 }
}
if(one('.pvl-workbench')){
 const output=()=>all('.pvl-metrics>div').map(m=>m.querySelector('span').textContent+' '+m.querySelector('strong').textContent).join(' · ')
 focusLab('.pvl-workbench','Trial',[
 ['Set conditions & run','.pvl-controls,.pvl-prediction,.pvl-console .pvl-actions,#pvl-run-status',output],
 ['Model & measurements','.pvl-visual'],
 ['Trial instructions','#pvl-trial-heading,#pvl-task,.pvl-trials']
 ])
}
focusLab('.acid-experiment-grid','Seawater',[
 ['Measure pH','.acid-experiment-grid',()=> 'Hydrogen ion activity · '+read('#acid-H-value')+' · Carbonate:bicarbonate ratio '+read('#acid-ratio-value')]
])
const oxygen=()=> 'Day '+read('#eu-day-value')+' · Algae '+read('#eu-algae')+' · Oxygen '+read('#eu-do')
focusLab('.eu-workbench','Estuary',[
 ['Set inputs & run','.eu-controls',oxygen],
 ['Inspect a day','.eu-tank-wrap,label[for="eu-day"],#eu-day',oxygen],
 ['Oxygen & algae','.eu-charts',oxygen]
])
focusLab('.gh-lab-grid','Atmosphere',[
 ['Set gases & run','.gh-console',()=> 'Forcing '+read('#gh-forcing')+' · Imbalance '+read('#gh-imbalance')+' · Temperature '+read('#gh-temp')+' · Target '+read('#gh-target')],
 ['Heat transfer','.gh-scene,.gh-layer-tools,.gh-legend'],
 ['Energy & temperature','.gh-metrics,.gh-balance,.gh-graph:has(#gh-graph)']
])
focusLab('.hab-bench','Sample evidence',[
 ['Choose a sample','.hab-sample-grid',()=>read('#hab-place')+' · '+read('#hab-look')],
 ['Water quality','.hab-instruments,#hab-probe-result',()=>read('#hab-place')],
 ['Microscope','.hab-instruments,#hab-scope-result',()=>read('#hab-place')],
 ['Toxins','.hab-instruments,#hab-toxin-result',()=>read('#hab-place')],
 ['Conclusion','#hab-diagnose']
])
for(const [key,canvas,name] of [['age','pyramid','Population pyramid'],['rate','rates-chart','Vital rates']]){
 focusLab('#'+key+'-results',name,[
 [name,'#'+key+'-results .age-controls label:has(select),#'+canvas],
 ['Figure options','#'+key+'-results .age-controls label:not(:has(select)),#'+key+'-results .age-controls .age-figure-actions']
 ])
}
focusLab('#population-basics .age-growth-workshop','Growth',[['Growth rate','label[for="growth-rate"],#growth-rate,#growth-results,#growth-chart']])
focusLab('#ipat .age-growth-workshop','Consumption', [['Impact factors','.age-grid article:has(#ipat-p),.age-grid article:has(#ipat-a),.age-grid article:has(#ipat-t),#ipat-reset',()=>read('#ipat-calculation')+' · '+read('#ipat-ratio')]])
if(one('#projects')){
 focusLab('#build .panel','Budget',[
 ...['Projects 1–4','Projects 5–8','Project 9'].map(label=>[label,'#tabs,#projects',()=>one('#live').innerText.replaceAll('\n',' · ')]),
 ['Test assumptions','#compare>.duo,#chart']
 ])
}
if(one('#plots')){
 const fields=()=>[0,1,2,3].map(k=>read('#p'+k)).join(' / ')
 focusLab('#simulation .panel','Field plots',[
 ['Initial conditions','#simulation .controls'],
 ['Run & watch','#simulation .actions,#plots',()=>read('#event')],
 ['Compare trends','#results .controls,#results .graphwrap',()=>read('#progress')+' · Pest counts '+fields()]
 ])
}
})()