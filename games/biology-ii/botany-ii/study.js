const labs=[
{title:'Pine cones',lead:'Which cone releases pollen?',intro:'Pines are heterosporous. Microspores develop into male gametophytes in pollen sacs. A surviving megaspore develops into the female gametophyte inside an ovule. Compare both sections before moving on.',figs:[[42,'Section A'],[43,'Section B'],[41,'Pine life cycle']],
steps:[['Compare cones','Compare a cluster of pollen cones with a young receptive cone at a shoot tip. Open sections A and B below to inspect the tissues. The two views use different scales.'],['Release pollen','Watch pollen leave the staminate cones. A grain reaching a receptive ovule can germinate. Pollination and fertilization are separate events.'],['Magnify pollen','Find the central body and both air sacs (sacci). Compare their textures.'],['Free a seed','After fertilization, an ovule develops into a seed on the cone scale. Inspect the coat and wing.']],
checks:[['Section A bears ovules. Identify it.','Ovulate cone','Staminate cone','Ovary','Ovules develop on the upper surfaces of seed scales.'],['What is a pine pollen grain?','Male gametophyte','Sperm cell','Diploid embryo','A microspore divides by mitosis to form the pollen grain. It will produce sperm.']],
notes:['Compare sections A and B. Name both cones and describe the evidence you used.','How do the two sacs affect pollen transport? Contrast their function with the wing and hard coat of a seed.','What does gymnosperm mean? Explain how a seed can have a protective coat yet still be naked.'],draw:['Label both cones, pollen with its air sacs, and a winged seed.']},
{title:'Flowers',lead:'From a lily to two fertilization events',intro:'A lily has two whorls of three petal-like tepals. Inspect the numbered illustration, then follow a pollen grain through the pistil. In this typical flowering plant, a pollen tube delivers two sperm to one embryo sac.',figs:[[62,'Lily · 1–5'],[48,'Flowering plant cycle']],
steps:[['Inspect lily','Count the floral parts. Use the numbered illustration for the five identifications.'],['Remove tepals','Find the slender filaments and the pollen-bearing anthers at their tips.'],['Sample anther','The reconstructed microscope field includes elongated grains and torn tissue fragments. Compare their shapes.'],['Section ovary','Look inside the ovary. Count chambers and locate the ovules.'],['Pollinate','A compatible grain lands on the stigma. The second view shows pollen tubes emerging from grains. In the flower a tube grows through the style toward an ovule.'],['Follow both sperm','The pollen tube enters a synergid. One sperm fertilizes the egg (zygote, 2n). The other fuses with the central cell (primary endosperm nucleus, typically 3n).']],
checks:['Stigma','Style','Anther','Filament','Tepal'].map((v,k)=>['Lily structure '+(k+1),v,...['Stigma','Style','Anther','Filament','Tepal'].filter(a=>a!==v),['The receptive tip captures pollen.','The style connects stigma and ovary.','Pollen develops in anther sacs.','The filament supports the anther.','A petal-like part of the perianth can attract pollinators.'][k]]).concat([['Which structure develops into a seed?','Ovule','Ovary wall','Anther','The ovary typically matures into a fruit and its wall forms the pericarp.']]),
notes:['State the function of each numbered flower part. Which group does this flower fit and what count supports that inference?','Describe pollen color, shape, texture and arrangement. How did you distinguish anther debris?','Describe the ovary section. What happens to the ovules and the ovary after fertilization?'],draw:['Sketch the flower with labels 1–5 and add a magnified pollen grain.']},
{title:'Leaves',lead:'How does a leaf balance water and carbon?',intro:'Veins carry xylem and phloem. A stoma is a pore bordered by guard cells. Compare two conditions in a model of a typical daytime gas-exchanging leaf. A single impression captures just one moment.',figs:[],
steps:[['Compare veins','Trace a vein from the base of each leaf. Look for branching or parallel paths.'],['Apply film','Compare the two undersides. The clear patch on leaf A shows how to lift an impression after the coating dries. Next, examine a broadleaf sample.'],['Lift tape & mount','Lift the dried film with tape and mount it on a slide. This reconstruction adds color to show living guard cells. Compare the next two conditions.'],['Light + water','Compare the open pore with the closed state. A hydrated leaf can maintain guard cell turgor. Water vapor can escape as carbon dioxide enters.'],['Water deficit','Watch the pore narrow as turgor drops. Compare this view with the hydrated leaf.']],
checks:[['Which leaf suggests a monocot?','A · parallel','B · netted','Both are conclusive','Parallel veins are a common monocot trait. Confirm with another feature.'],['What changes the width of a stoma?','Guard cell turgor','Vein number','Pollen production','Water movement changes guard cell pressure and shape.']],
notes:['Describe both vein patterns and infer the plant groups. What do the two vascular tissues transport?','Record the state of the pore in each treatment. Explain the trade-off between carbon gain and water loss and one limit of using an impression.'],draw:['Label both venation patterns, a pore and its guard cells.']},
{title:'Bean pods',lead:'How many seeds did the flower produce?',intro:'A legume is a fruit derived from one carpel. Compare the model string bean with the numbered pea pod illustration. Use your own model count for the statistics. The iodine test models a mature starch-rich pea.',figs:[[64,'Pea pod · 1–3']],
steps:[['Inspect pod','Predict where the developing seeds attach to the fruit.'],['Split pod','Count every seed before removing one. Record the count in the data panel.'],['Detach bean','Inspect the pale hilum where the funiculus detached. The smaller opening nearby is the micropyle.'],['Section pea','Inspect both halves. The cotyledons are part of the embryo. Find the smaller embryonic axis.'],['Apply iodine','Look for the blue-black starch reaction. The colors show a qualitative test, not a measurement of energy.']],
checks:[['What connects an ovule to the placenta?','Funiculus','Hilum','Stigma','The attachment leaves a scar called the hilum.'],['Which tissue stains most strongly in this mature pea?','Cotyledons','Seed coat','Persistent endosperm','In peas, much of the endosperm is absorbed as reserves move into the cotyledons.']],
notes:['Where were the seeds attached? Locate the hilum and micropyle. Explain a role of the micropyle before or during germination.','Trace labels 1–3 on the pea pod to the flower. What do seed number and position suggest about its ovules? Explain one fruit function.','Interpret the mean and sample standard deviation. What can variation in seed count tell you, and what can it not establish?','Where did iodine change color? Describe the embryo, cotyledons and any visible endosperm. How does the seed supply energy during germination?'],draw:['Draw the opened pod, attachment and hilum. Add a labeled section of the stained pea.']},
{title:'Sprouts',lead:'One seed leaf or two?',intro:'Follow a common bean and a corn kernel. The radicle is the first embryonic root. The shoot carries the next generation of leaves. Open the anatomy plate to compare storage tissues before germination.',figs:[[47,'Seed anatomy']],
steps:[['Compare seeds','Examine the two cotyledons in bean and the single scutellum in corn. Corn retains a large endosperm.'],['Add water','Follow the emerging roots. The model compresses several days of root development.'],['Grow shoots','The bean lifts its cotyledons. In corn, the scutellum remains in the kernel as the shoot emerges.']],
checks:[['Which plant is a monocot?','Corn','Bean','Both','Corn has one cotyledon, while bean has two.'],['Which stage is the new seedling?','Diploid sporophyte','Haploid gametophyte','Triploid endosperm','The seedling develops by mitosis from a diploid zygote.']],
notes:['List similarities and differences between the two sprouts. Support each classification with two traits.','Explain why assigning one ploidy to a whole seed is misleading. Compare embryo, maternal seed coat and typical angiosperm endosperm. Which generation is growing?'],draw:['Bean sprout · label root, shoot and cotyledons.','Corn sprout · label roots, shoot and kernel.']},
{title:'Review',lead:'Reconstruct the transition to seeds',intro:'Compare representative organisms. Use Ulva with its alternating multicellular generations for the green alga, a moss, a typical fern, a pine and a lily. Living algae illustrate variation among relatives of land plants.',steps:[],figs:[[41,'Pine life cycle'],[48,'Flowering plant cycle']],
checks:[['Which innovation is shared by pines and lilies but absent from ferns?','Seeds and pollen','Vascular tissue','Flowers','Ferns have vascular tissue but disperse by spores.'],['What is the typical second product of double fertilization besides a zygote?','Triploid endosperm','Diploid seed coat','Haploid embryo','One sperm joins a central cell with two haploid polar nuclei.']],
notes:['Trace pollen and seed formation to their source structures and generations. How do both innovations help on dry land?','Why do pines lack fruit? Identify adaptations that help angiosperms succeed in different ecosystems.','Describe both fusions in double fertilization. Include chromosome sets and the role of each product.','Give one animal–flowering plant interaction. Classify it and explain the costs or benefits to each organism.','Contrast monocots and eudicots using cotyledons, floral parts, veins, vascular bundle arrangement, roots and pollen apertures.'],draw:[]}]
const rows=['Ulva','Moss','Fern','Pine','Lily'],traits=['Dominant stage','Spore types','Sperm','Vascular tissue','Seeds','Flowers / fruit']
const choices=[['Both similar','Gametophyte','Sporophyte'],['One type','Two types'],['Swimming','Nonmotile'],['Yes','No'],['Yes','No'],['Yes','No']]
const matrix=[[0,0,0,1,1,1],[1,0,0,1,1,1],[2,0,0,0,1,1],[2,1,1,0,0,1],[2,1,1,0,0,0]]
const $=s=>document.querySelector(s),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key='zirzow.seedplants.1',fresh=()=>({pod:6,parts:labs.map(()=>({step:0}))})
let data=fresh()
try{data=JSON.parse(localStorage.getItem(key))||data}catch{}
// New specimen contains six seeds. Preserve an earlier recorded count and its calculations.
if(!data.parts[3].count&&!data.parts[3].done)data.pod=6
let i=data.page||0,D,L
const motion=()=>!matchMedia('(prefers-reduced-motion:reduce)').matches&&!document.documentElement.hasAttribute('data-az-motion-paused')
for(let j=0;j<54;j++)$('#canopy').insertAdjacentHTML('beforeend','<i style="width:'+(2+j%5)+'px;aspect-ratio:1;left:'+Math.random()*100+'%;top:'+Math.random()*115+'%;animation-delay:-'+Math.random()*9+'s"></i>')
function celebrate(){
 if(!motion())return
 for(let j=0;j<155;j++){
 let e=document.createElement('span'),a=Math.random()*6.283,r=15+Math.random()*68
 e.textContent=['★','✺','✦','❀'][j%4];e.setAttribute('aria-hidden','true')
 e.style.cssText='position:fixed;pointer-events:none;top:50%;left:50%;z-index:99999;text-shadow:0 0 9px #7bff9a;color:'+['#98ff44','#ffcf4c','#42ed99'][j%3]+';font-size:'+(14+Math.random()*23)+'px'
 document.body.append(e)
 let x=r*Math.cos(a),y=r*Math.sin(a)
 e.animate([{transform:'scale(.2)'},{offset:.65,transform:'translate('+x+'vw,'+y+'vh) rotate(220deg)'},{opacity:0,transform:'translate('+x*1.12+'vw,'+(y*1.1+17)+'vh) rotate(360deg)'}],1250+Math.random()*950).onfinish=()=>e.remove()
 }}
function stats(d){
 let raw=d.source==='class'?(d.classdata||'').trim():'5 8 7 6 8 9 6 7 5'
 let arr=raw.split(/[,;\s]+/)
 if(!raw||arr.length>100||arr.some(t=>!/^\d{1,3}$/.test(t))||!/^\d{1,3}$/.test(d.count))return null
 let a=[+d.count,...arr.map(Number)],mean=a.reduce((a,b)=>a+b)/a.length,sd=Math.sqrt(a.reduce((v,x)=>v+(x-mean)**2,0)/(a.length-1))
 return {a,mean,sd,summary:(d.source==='class'?'Entered class counts':'Simulated classmates')+' + model pod · n = '+a.length+' · Mean '+mean.toFixed(2)+' · Sample SD '+sd.toFixed(2)+' seeds'}
}
function missing(j){
 let l=labs[j],d=data.parts[j],errors=[]
 if(l.steps.length&&d.step<l.steps.length-1)errors.push('View each specimen in order.')
 if(j===3){
 let z=stats(d)
 if(+d.count!==data.pod&&+d.count!==6)errors.push('Recount the seeds in the split pod.')
 if(!z)errors.push('Enter valid counts for your dataset.')
 else if(!['mean','sd'].every(k=>d[k]?.trim()&&Math.abs(Number(d[k])-z[k])<.0051))errors.push('Check both statistics to two decimals.')
 }
 if(j===5&&matrix.some((r,y)=>r.some((v,x)=>d['m'+y+x]!==choices[x][v])))errors.push('Check all cells in the comparison table.')
 if(l.checks.some((c,k)=>d['c'+k]!==c[1]))errors.push('Correct the identification checks.')
 if(l.notes.some((q,k)=>!d['q'+k]?.trim()))errors.push('Answer every field note.')
 if(l.draw.some((q,k)=>!d['p'+k]?.length&&!d['alt'+k]?.trim()))errors.push('Complete each sketch or its text alternative.')
 return errors
}
const done=j=>!!data.parts[j].done&&!missing(j).length,points=[16,20,14,22,14,14],score=()=>labs.reduce((n,l,j)=>n+(done(j)?points[j]:0),0)
function save(){
 data.page=i
 try{localStorage.setItem(key,JSON.stringify(data));$('#saved').textContent='Saved on this device'}catch{$('#saved').textContent='Storage unavailable · download before leaving'}
 $('#total').textContent=score()+' / 100 completion points'
 document.querySelectorAll('#trail button').forEach((b,j)=>{b.className=(j===i?'active ':'')+(j<6&&done(j)?'done':'');b.textContent=j===6?'Report':(done(j)?'✓ ':data.parts[j].skip?'↷ ':'')+(j+1)+' · '+labs[j].title;b.setAttribute('aria-current',j===i?'step':'false')})
}
function go(j,scroll=true){
 for(let k=0;k<j;k++)if(!done(k))data.parts[k].skip=true
 i=j;D=data.parts[i];L=labs[i];save()
 if(i===6)report()
 else render()
 if(scroll)$('#desk').scrollIntoView()
}
$('#trail').innerHTML=many(7,j=>'<button onclick="go('+j+')"></button>')
for(let id of ['student','course']){
 let el=$('#'+id);el.value=data[id]||'';el.oninput=()=>{data[id]=el.value;save();if(i===6)report()}
}
$('#reset').onclick=()=>{$('#one').hidden=i===6;$('#clear').returnValue='cancel';$('#clear').showModal()}
$('#clear').onclose=()=>{let v=$('#clear').returnValue;if(v==='all'){data=fresh();$('#student').value=$('#course').value='';go(0)}else if(v==='one'&&i<6){data.parts[i]={step:0};if(i===3)data.pod=6;delete data.date;go(i)}}
// Original paintings in two 2 x 2 sheets. Coordinates refer to the visible square.
const herbarium = {
 41:['The life of a pine',
 ['forest0','A mature pine','The tree is a diploid sporophyte (2n). It bears two kinds of cones. Follow a grain of pollen to the beginning of the next tree.'],
 ['cuts1','Pollen forms','In pollen sacs, meiosis produces haploid microspores. Each develops into a pollen grain, the male gametophyte (n).'],
 ['wind','Wind carries pollen','A pollen grain reaches an ovule on a receptive scale. This is pollination. Fertilization comes later.'],
 ['cuts0','Inside the ovule','A surviving megaspore grows into the female gametophyte (n). A pollen tube delivers sperm to an egg. Their nuclei unite to form a zygote (2n).'],
 ['mature','A cone matures','The embryo grows inside a seed on the cone scale. A seed coat protects it, but no ovary encloses it.'],
 ['wing','A new beginning','A papery wing slows the fall. In suitable conditions the embryo resumes growth, roots emerge and a new sporophyte begins its independent life.']],
 48:['The life of a lily',
 ['forest1','A lily in bloom','The leafy flowering plant is a diploid sporophyte (2n). Inside each flower, look for the organs that produce spores.'],
 ['forest2','Two kinds of spores','Meiosis in the anther produces microspores that develop into pollen. In an ovule, a surviving megaspore develops into the embryo sac.'],
 ['stigma','Pollen arrives','Pollination brings a pollen grain to the stigma. Compatible pollen can germinate here.'],
 ['tubes','A tube grows','A pollen tube grows through the style toward an ovule and delivers two sperm. This close-up isolates the tubes for study.'],
 ['embryo','Two fusions','One sperm fuses with the egg to form a zygote (2n). The other joins the central cell with its two polar nuclei, typically forming a triploid endosperm nucleus (3n).'],
 ['ovary','From ovary to fruit','Look inside this young ovary. Fertilized ovules develop into seeds. The ovary matures into a dry capsule that opens to release them. A germinating embryo grows into another lily.']],
 42:['Section A','cuts0','A lengthwise cut through a young cone.','Look for pale oval bodies close to the central axis. Which surface of each scale supports them?',[[15,21,45,30],[86,62,59,56]]],
 43:['Section B','cuts1','A lengthwise cut through a slender cone.','Follow the central axis upward. Compare the granular chambers tucked beneath the scales with the smooth structures in section A.',[[18,20,43,26],[82,57,56,53]]],
 62:['Inside a lily','forest2','Match the five flower parts','Follow each gold line to its tip. Compare the two long stalks. Which one leads to the sticky tip and which supports a pollen-bearing structure?',[[87,9,74,7],[92,28,64,21],[51,6,43,19],[32,32,42,41],[79,79,69,63]]],
 64:['Inside a pea pod','forest3','Trace the flower’s legacy','1 · Seed from an ovule.  2 · Short attachment stalk (funiculus).  3 · Pod wall from the ovary wall. Look for the empty attachment points farther along the seam.',[[28,24,30,47],[54,19,54,39],[76,79,70,59]]],
 47:['Seed anatomy',
 ['cuts2','Bean · two cotyledons','One fleshy cotyledon fills most of this half. The small folded shoot and curved embryonic root lie near the notch. The outer red rim is the maternal seed coat.',[[21,35,37,47],[85,19,66,29],[87,63,66,61]],'1  Cotyledon   ·   2  Shoot   ·   3  Radicle'],
 ['cuts3','Corn · one cotyledon','A corn kernel is a fruit with the fruit wall fused to the seed coat. Most of the interior is starchy endosperm. The scutellum transfers nutrients to the growing embryonic axis.',[[74,18,60,33],[12,43,38,52],[15,75,38,66]],'1  Endosperm   ·   2  Scutellum   ·   3  Embryonic axis']]
}
function artTile(k){
 const m=k.match(/^(cuts|forest)([0-3])$/)
 return m?'url('+m[1]+'.webp) '+(m[2]%2?'99.6%':'0.4%')+' '+(+m[2]>1?'99.6%':'0.4%')+'/202% 202%':'url('+photo(k)+') center/cover'
}
function figs(){return L.figs.length?'<div class="row">'+L.figs.map(([n,t])=>'<button class="thumb" onclick="openPlate('+n+')"><span class="miniArt" style="background:'+artTile(n===41||n===47||n===48?herbarium[n][1][0]:herbarium[n][1])+'"></span>'+t+' ↗</button>').join('')+'</div>':''}
function openPlate(n,j=0){
 const [title,...pages]=herbarium[n],multi=Array.isArray(pages[0]),[k,h,p,marks=[],keyText='']=multi?pages[j]:pages
 const dialog=$('#folio'),total=multi?pages.length:1
 const lines=marks.map(([a,b,x,y],i)=>'<path d="M'+a+' '+b+' L'+x+' '+y+'"/><circle cx="'+x+'" cy="'+y+'" r=".75" fill="#ffdf8a"/><circle cx="'+a+'" cy="'+b+'" r="4.1" fill="#092a24"/><text x="'+a+'" y="'+(b+1.5)+'">'+(i+1)+'</text>').join('')
 const art='<div class="painting" role="img" aria-label="'+h+'" style="background:'+artTile(k)+'">'+many(16,i=>'<i style="left:'+((i*41+3)%98)+'%;top:'+((i*31+15)%97)+'%;animation-delay:-'+i*.49+'s"></i>')+'<svg viewBox="0 0 100 100">'+lines+'</svg></div>'
 const nav=multi?'<nav aria-label="Illustration steps">'+many(total,i=>'<button aria-label="'+pages[i][1]+'" aria-pressed="'+(i===j)+'" onclick="openPlate('+n+','+i+')">'+(i+1)+'</button>')+'</nav><button class="turnArt" onclick="openPlate('+n+','+((j+1)%total)+')">'+(j===total-1?'↻ Start again':pages[j+1][1]+' →')+'</button>':''
 dialog.querySelector('section').innerHTML=art+'<div class="legendArt"><small>BOTANY II &nbsp; / &nbsp; '+(multi?(j+1)+' OF '+total:'FIELD PLATE')+'</small><h2 id="folioTitle">'+title+'</h2><div aria-live="polite"><h3>'+h+'</h3><p>'+p+'</p><b>'+keyText+'</b></div>'+nav+'</div>'
 if(!dialog.open)dialog.showModal()
 else dialog.querySelector('.turnArt')?.focus({preventScroll:true})
 dialog.scrollTop=0
}
function show(s){
 D.step=Math.max(D.step,s);D.view=s;save()
 $('#bench').innerHTML='<div class="eyebrow">Specimen study · '+(s+1)+' / '+L.steps.length+'</div><h3>'+L.steps[s][0]+'</h3><div id="scene">'+scene(i,s,data.pod)+'</div><div class="row">'+(s<L.steps.length-1?'<button class="action" onclick="show('+(s+1)+')">'+L.steps[s+1][0]+' →</button>':'<strong>✓ Study complete</strong>')+'<button onclick="show('+s+')">Replay</button></div><div aria-live="polite">'+L.steps[s][1]+'</div><div class="row steps">'+many(L.steps.length,j=>'<button title="'+L.steps[j][0]+'" aria-label="'+L.steps[j][0]+'" class="'+(j===s?'active':'')+'" '+(j>D.step?'disabled':'')+' onclick="show('+j+')">'+(j+1)+'</button>')+'</div>'+figs()
}
function field(id,q,short=false){return '<label>'+q+(short?'<input data-field="'+id+'" value="'+esc(D[id])+'">':'<textarea rows="3" data-field="'+id+'">'+esc(D[id])+'</textarea>')+'</label>'}
function choose(id,c,correct,label){return '<select aria-label="'+esc(label)+'" data-field="'+id+'"><option value="">Choose…</option>'+c.map(v=>'<option value="'+esc(v)+'" '+(D[id]===v?'selected':'')+'>'+v+'</option>').join('')+'</select><span class="answer" aria-live="polite">'+feedback(id,D[id],correct)+'</span>'}
function feedback(id,v,answer){return !v?'':v===answer?'✓ '+(id.startsWith('c')?L.checks[+id[1]].at(-1):'Correct'):'Try again'}
function table(d,out=false){return '<div style="overflow:auto"><table><tr><th>Example</th>'+traits.map(t=>'<th>'+t+'</th>').join('')+'</tr>'+rows.map((r,y)=>'<tr><th>'+r+'</th>'+traits.map((t,x)=>'<td>'+(out?esc(d['m'+y+x]||'—'):choose('m'+y+x,choices[x],choices[x][matrix[y][x]],r+' '+t))+'</td>').join('')+'</tr>').join('')+'</table></div>'}
function dataset(){
 return '<h3>Class data · seeds per pod</h3>'+(data.pod!==6?'<p class="warn">Previous specimen count retained. Enter the current count to switch specimens, then recalculate both statistics.</p>':'')+field('count','Your model pod count',true)+'<label>Comparison group<select data-field="source"><option value="sim">9 simulated classmates</option><option value="class" '+(D.source==='class'?'selected':'')+'>Enter class counts</option></select></label><div id="custom">'+field('classdata','Other pods only · separate counts with commas',true)+'</div><div id="bars"></div><p class="tip">Include your pod once. Divide the sum by n for the mean. For sample SD, sum squared deviations from the unrounded mean, divide by n − 1 and take the square root.</p>'+field('mean','Mean · two decimals',true)+field('sd','Sample SD · two decimals',true)+'<button onclick="verify()">Check statistics</button><p id="math" role="status"></p>'
}
function bars(d){
 let z=stats(d);if(!z)return 'Enter whole numbers from 0 to 999 for your pod and 1–100 other pods.'
 return '<p>'+ (d.source==='class'?'Entered class data':'Simulated comparison')+' · n = '+z.a.length+' · first bar is yours</p><div style="display:flex;align-items:end;height:125px;gap:5px;overflow:auto">'+z.a.map((v,j)=>'<div style="text-align:center;min-width:25px;flex:1">'+v+'<div style="border-radius:5px 5px 0 0;background:'+(j?'#42a28a':'#edaa36')+';height:'+90*v/Math.max(1,...z.a)+'px"></div></div>').join('')+'</div>'
}
function verify(){let z=stats(D);$('#math').textContent=!z?'Enter valid counts first.':['mean','sd'].map(k=>k.toUpperCase()+(D[k]?.trim()&&Math.abs(Number(D[k])-z[k])<.0051?' ✓':' · recalculate')).join(' / ')}
function render(){
 let review=i===5
 $('#station').innerHTML='<div class="eyebrow">'+(review?'Synthesis':'Activity 0'+(i+1))+' · '+L.title+' · '+points[i]+' points</div><h2>'+L.lead+'</h2><p>'+L.intro+'</p><div class="cue">'+(review?'Complete the comparison table, then explain your findings.':'Explore each specimen, check your identifications and complete the field notes and sketch.')+'</div>'+(review?'<div class="panel"><h3>Plant comparison · typical traits</h3>'+table(D)+figs()+'</div><br>':'')+'<div class="cols">'+(review?'':'<div class="panel" id="bench"></div>')+'<div class="panel">'+(i===3?dataset():'')+'<h3>Identification checks</h3>'+L.checks.map(([q,ans,...rest],k)=>{rest.pop();rest.splice((i+k+1)%(rest.length+1),0,ans);return '<label>'+q+choose('c'+k,rest,ans,q)+'</label>'}).join('')+(review?'</div><div class="panel">':'')+'<div class="eyebrow">Field notes · included in your report</div><br>'+L.notes.map((q,k)=>field('q'+k,q)).join('')+L.draw.map((q,k)=>'<h3>Specimen sketch '+(k+1)+'</h3>'+q+'<div class="row ink"><button onclick="undo('+k+')">Undo</button><input aria-label="Label for sketch '+(k+1)+'" placeholder="Type a label" maxlength="30" id="label'+k+'"><small>Tap to place a typed label, or draw freehand.</small></div><canvas class="sketch" id="pad'+k+'" width="840" height="480"></canvas><details><summary>Text alternative to drawing</summary>'+field('alt'+k,'Describe the structures and their relative positions.')+'</details>').join('')+'<p id="message" role="status"></p><div class="row"><button class="action" onclick="finish()">Complete '+(review?'review':'activity')+' →</button><button onclick="go(i+1)">Skip ahead</button></div></div></div>'
 if(!review)show(D.view??D.step)
 if(i===3){$('#custom').hidden=D.source!=='class';$('#bars').innerHTML=bars(D)}
 L.draw.forEach((_,k)=>pad(k))
}
$('#station').oninput=e=>{
 let el=e.target,k=el.dataset.field
 if(!k||!D)return
 D[k]=el.value
 if(i===3&&k==='count'&&+el.value===6)data.pod=6
 if((k.startsWith('m')&&k!=='mean')||/^c\d/.test(k))el.nextElementSibling.textContent=feedback(k,el.value,k[0]==='m'?choices[k[2]][matrix[k[1]][k[2]]]:L.checks[k[1]][1])
 if(i===3){$('#custom').hidden=D.source!=='class';$('#bars').innerHTML=bars(D);$('#math').textContent=''}
 if(missing(i).length){delete D.done;delete data.date}
 $('#message').textContent='';save()
}
function paint(c,strokes=[]){
 let x=c.getContext('2d');x.fillStyle='#fcfbf1';x.fillRect(0,0,840,480);x.lineCap='round';x.lineJoin='round';x.strokeStyle=x.fillStyle='#154f41';x.lineWidth=4;x.font='bold 26px sans-serif'
 for(let a of strokes){if(a.text){x.fillText(a.text,Math.min(a.x,835-x.measureText(a.text).width),Math.max(30,a.y));continue}x.beginPath();a.forEach(([u,v])=>x.lineTo(u,v));x.stroke()}
}
function pad(k){
 let c=$('#pad'+k),strokes=D['p'+k]??=[],input=$('#label'+k),stroke
 paint(c,strokes)
 let pt=e=>[Math.round(e.offsetX*840/c.clientWidth),Math.round(e.offsetY*480/c.clientHeight)]
 c.onpointerdown=e=>{if(!e.isPrimary)return;let [x,y]=pt(e);if(input.value.trim()){strokes.push({x,y,text:input.value});input.value='';paint(c,strokes);save();return}c.setPointerCapture(e.pointerId);stroke=[[x,y]]}
 c.onpointermove=e=>{if(!stroke||!e.isPrimary)return;stroke.push(pt(e));paint(c,[...strokes,stroke])}
 c.onlostpointercapture=()=>{if(stroke?.length>1)strokes.push(stroke);stroke=null;save()}
}
function undo(k){D['p'+k].pop();paint($('#pad'+k),D['p'+k]);if(missing(i).length){delete D.done;delete data.date}save()}
function finish(){
 let errors=missing(i)
 if(errors.length){$('#message').className='warn';$('#message').textContent=errors.join(' ');return}
 D.done=true;delete D.skip;if(score()===100){data.date??=new Date().toLocaleDateString();window.ZLStudentComplete?.({certificate:true,score:100});}go(score()===100?6:i+1);celebrate()
}
