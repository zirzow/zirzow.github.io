const $=s=>document.querySelector(s), R=Math.random,key='az-botany-v1'
let d={},saved=true
try{d=JSON.parse(localStorage.getItem(key))||{}}catch{}
let i=d.page||0
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
for(let n=0;n<65;n++)$('#forest').insertAdjacentHTML('beforeend','<i style="width:'+ (2+5*R())+'px;aspect-ratio:1;left:'+100*R()+'%;top:'+130*R()+'%;animation-delay:-'+10*R()+'s"></i>')
function burst(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.hasAttribute('data-az-motion-paused'))return
 for(let j=0;j<180;j++){
 let p=document.createElement('b'),a=R()*6.28,r=15+R()*70
 p.style.cssText='position:fixed;pointer-events:none;z-index:2147483646;left:50%;top:50%;color:'+['#58f986','#c7ff4e','#00db89'][j%3]+';font-size:'+(10+R()*30)+'px;text-shadow:0 0 9px #37eb78'
 p.textContent=j%2?'★':'✺';document.body.append(p)
 p.animate([{transform:'scale(.2)'},{transform:'translate('+r*Math.cos(a)+'vw,'+r*Math.sin(a)+'vh) rotate(270deg)',offset:.68},{transform:'translate('+r*1.14*Math.cos(a)+'vw,'+(r*1.14*Math.sin(a)+16)+'vh) rotate(360deg)',opacity:0}],1200+R()*900).onfinish=()=>p.remove()
 }}
const titles=['Moss','Moss life cycle','Club moss','Fern','Compare','Report']
const intro=[
'Look closely at the moss along the waterline. Zoom in on the green cushion and the stalks above it. Mosses absorb water across their surfaces. Rhizoids anchor them, and they lack true xylem and phloem.',
'Trace the arrows from the capsule. Meiosis halves chromosome number. A spore grows by mitosis into a gametophyte, which makes gametes by mitosis. Fertilization restores two sets of chromosomes.',
'Lycopodium is a vascular plant despite its common name. Compare two virtual dips. Watch what clings to the probe as it comes out of the water.',
'Inspect the fern on the trunk. Switch to the diagram to follow a frond down to its rhizome and roots. Look under the frond for sori, clusters of sporangia. Trace a spore to the heart-shaped prothallus.',
'Compare a green alga with four land plant groups. Use a specific example for each group. Green algae have diverse life cycles, so describe your chosen example.']
const qs=[
['Which structures resemble leaves and stems? How does the color support your conclusion about food production?','What covers the capsule and what does it release? Explain the role of the stalk and where the sporophyte gets nutrients.','Why does moss grow close to the ground? Which generation forms the green carpet?'],
['Compare the antheridium and archegonium. Label your sketch in words and describe where the embryo is protected.','Why is water needed for sexual reproduction? Trace the change from egg to sporophyte.'],
['Compare the probe after both dips. What property of the spore surface explains the difference?','In the instructor demonstration a brief flash appears above the water. What burns, and why can fine particles burn quickly?','What do spores grow into? How might their small size and surface properties affect dispersal?'],
['Describe the roots, stem and fronds. Does growing on a tree mean the fern consumes its host or decaying material? Explain.','Describe the distribution of sori and the shape of spores in the diagram. How are spores formed?','Where are rhizoids, antheridia and archegonia on the prothallus? Describe its generation and how it gives rise to the next one.','Where does fertilization occur? Explain how the narrow neck protects the egg and what happens if it dries out.'],
['What advantage might alternating generations offer? Which generation is haploid? Do all land plants produce spores, gametes and seeds?','Compare mosses and ferns on land. Which limitation persists? Why are swimming sperm smaller than eggs?','Define archegonium, antheridium, rhizoid, xylem and phloem in your own words.']]
const checks=[
[['Leafy moss','Gametophyte (n)','Sporophyte (2n)'],['Leaf-like structures','Haploid','Diploid'],['Stalk and capsule','Sporophyte (2n)','Gametophyte (n)'],['Capsule lid','Operculum (2n)','Rhizoid (n)'],['Capsule','Sporangium (2n)','Antheridium (n)'],['Released particles','Spores (n)','Seeds (2n)']],
[['Inside the capsule, spores form by','Meiosis','Fertilization','Mitosis'],['The sperm-producing organ is the','Antheridium','Archegonium'],['The zygote grows by','Mitosis','Meiosis']],
[['Unlike true mosses, club mosses have','Vascular tissue','Seeds','Flowers']],
[['The large frond belongs to the','Sporophyte (2n)','Gametophyte (n)'],['The prothallus grows directly from a','Spore','Zygote'],['Sperm reach the egg through','A film of water','Wind','Pollen']],
[['Which innovation first separates ferns from mosses here?','Vascular tissue','Seeds','Fruit'],['Which group encloses seeds in fruit?','Angiosperms','Gymnosperms','Lycophytes']]]
const groups=['Green algae','Bryophytes','Ferns & lycophytes','Gymnosperms','Angiosperms'],traits=['Example','Dominant stage','Spores','Sperm type','Vascular tissue','Seeds','Flowers / fruit']
const cells=groups.flatMap((g,j)=>traits.map((t,k)=>'4t'+j+k))
function ready(j){return qs[j].every((_,k)=>d[j+'q'+k]?.trim())&&checks[j].every((c,k)=>d[j+'c'+k]===c[1])&&[d['0cycle'],d['1draw'],d['2plain']&&d['2powder'],d['3cycle'],cells.every(k=>d[k]?.trim())][j]}
const done=j=>!!(d[j+'done']&&ready(j)),count=()=>qs.filter((_,j)=>done(j)).length
function save(){
 d.page=i
 try{localStorage.setItem(key,JSON.stringify(d));saved=true}catch{saved=false}
 $('#status').textContent=count()+' of 5 complete · '+(saved?'Saved on this device':'Storage unavailable — download before leaving')
 $('progress').value=count()
 $('#tabs').innerHTML=titles.map((t,j)=>'<button class="'+(i===j?'on':'')+'" onclick="go('+j+')">'+(j<5?(done(j)?'✓ ':'')+(j+1)+' · ':'')+t+'</button>').join('')
}
function go(j){for(let k=0;k<j;k++)if(!done(k))d[k+'skip']=true;i=j;render();$('#lab').scrollIntoView()}
$('#student').value=d.name||''
$('#student').oninput=e=>{d.name=e.target.value;save();if(i===5)report()}
$('#reset').onclick=()=>{let a=prompt('Type SECTION to clear this station or ALL to clear the entire lab including your name.');if(a==='ALL'){d={};i=0;$('#student').value=''}else if(a==='SECTION'&&i<5){for(let k in d)if(k.startsWith(i))delete d[k]}else return;render()}
function photo(src,alt){return '<img src="'+src+'.webp" alt="'+alt+'" tabindex="0" role="button" onclick="zoom(this)" onkeydown="if(event.key===\'Enter\')zoom(this)"><small>Select image to enlarge · '+alt+'</small>'}
function zoom(el){$('dialog img').src=el.src;$('dialog img').alt=el.alt;$('dialog').showModal()}
function table(out=false){return '<div style="overflow:auto"><table><tr><th>Group</th>'+traits.map(t=>'<th>'+t+'</th>').join('')+'</tr>'+groups.map((g,j)=>'<tr><th>'+g+'</th>'+traits.map((t,k)=>{let id='4t'+j+k;return '<td>'+(out?esc(d[id]||'—'):'<input aria-label="'+g+' '+t+'" data-id="'+id+'" value="'+esc(d[id])+'">')+'</td>'}).join('')+'</tr>').join('')+'</table></div>'}
function specimen(){
 if(i===4)return '<div class="panel">'+table()+'</div>'
 if(i===2)return '<svg viewBox="0 0 400 270" style="background:#103a3a"><path d="M90 80V245H310V80" stroke="white" fill="none" stroke-width="4"/><path fill="#53c9ee88" d="M92 149H308V243H92Z"/><g id="pow"></g><g id="probe"><rect x="184" y="-30" width="32" height="150" rx="15" fill="#ffe0bd"/><g id="coat"></g></g></svg><div class="row"><button onclick="dip(false)">Dip in water</button><button onclick="dip(true)">Dip through spores</button></div><p id="result" aria-live="polite">'+(d['2plain']?'Water alone leaves droplets. ':'')+(d['2powder']?'A dry spore layer covers the probe.':'')+'</p><div class="note">Instructor observation · A cloud of dry spores flashes briefly while the water remains liquid. Each tiny particle exposes a large surface relative to its volume.</div>'
 if(i===1)return photo('mcycle','Moss reproductive structures')+'<h3>Sketch the two reproductive organs</h3>Use your finger or mouse. Add your key in the notebook.<canvas id="pad" width="800" height="400"></canvas><button onclick="delete d[\'1draw\'];delete d[\'1done\'];render()">Clear drawing</button>'
 let f=i===3
 return '<div id="pic">'+photo(f?'fern':'moss',f?'Fern on bark':'Moss beside water')+'</div><div class="row"><button onclick="view(false)">Field photo</button><button class="go" onclick="view(true)">Inspect '+(f?'sori':'capsule')+' & cycle →</button></div><div id="guide" class="note">'+(f?'Look for the mature frond and the coiled fiddlehead.':'Inspect the stalk tip. The operculum is a lid over the capsule opening. A fringe of teeth called the peristome helps regulate spore release in many mosses.')+'</div>'
}
function view(c){let f=i===3;$('#pic').innerHTML=photo((f?'f':'m')+(c?'cycle':f?'ern':'oss'),c?'Life cycle diagram':'Field photo');if(c){d[i+'cycle']=true;save();if(f)$('#guide').textContent='On the underside of a typical prothallus, archegonia lie near the notch and antheridia near the rhizoids. Rhizoids anchor it without true roots.'}}
function dip(b){
 $('#pow').innerHTML=b?Array.from({length:165},(_,n)=>'<circle cx="'+(94+n%54*4)+'" cy="'+(147-R()*6)+'" r="2" fill="#ffdc63"/>').join(''):''
 $('#coat').innerHTML=''
 let a=$('#probe').animate([{transform:'translateY(0)'},{transform:'translateY(96px)'},{transform:'translateY(0)'}],matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.hasAttribute('data-az-motion-paused')?1:1400)
 let res=$('#result');res.textContent='Testing…'
 let buttons=[...$('#work').querySelectorAll('svg + div button')];buttons.forEach(x=>x.disabled=true)
 a.onfinish=()=>{if(!res.isConnected)return;buttons.forEach(x=>x.disabled=false);$('#coat').innerHTML=b?Array.from({length:120},()=>'<circle cx="'+(186+28*R())+'" cy="'+(58+58*R())+'" r="2" fill="#e5ae22"/>').join(''):'<circle cx="198" cy="119" r="7" fill="#54c9ff"/><circle cx="211" cy="100" r="5" fill="#54c9ff"/>'
 d[b?'2powder':'2plain']=true;res.textContent=(b?'Spores cling to the probe. The surface underneath stays dry.':'Water droplets cling to the probe.')+' '+(+!!d['2plain']+ +!!d['2powder'])+'/2 tests';save()}
}
function sketch(){
 let c=$('#pad'),x=c.getContext('2d');x.strokeStyle='#16563e';x.lineWidth=4;x.lineCap='round'
 if(d['1draw']){let im=new Image();im.onload=()=>x.drawImage(im,0,0);im.src=d['1draw']}
 function point(e){return [e.offsetX*800/c.clientWidth,e.offsetY*400/c.clientHeight]}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...point(e))}
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId)){x.lineTo(...point(e));x.stroke();c.changed=true}}
 c.onlostpointercapture=()=>{if(c.changed){d['1draw']=c.toDataURL();save()}}
}
function render(){
 save();if(i===5)return report()
 let s=specimen()
 $('#work').innerHTML='<section class="panel"><span class="tag">Station 0'+(i+1)+' / 05</span><h2>'+['Find the two generations','From spore to sporophyte','Will the probe get wet?','Under the frond','Trace the move onto land'][i]+'</h2>'+intro[i]+'</section><br>'+(i===4?s+'<br>':'')+'<div class="grid"><div class="panel">'+(i===4?'':s)+'<h3>Check your identifications</h3>'+checks[i].map(([q,...opts],k)=>{
 let id=i+'c'+k;if((k+i)%2===0)opts.reverse()
 return '<label>'+q+'<select data-id="'+id+'"><option value="">Choose…</option>'+opts.map(o=>'<option '+(d[id]===o?'selected':'')+'>'+o+'</option>').join('')+'</select></label><span aria-live="polite">'+(d[id]===checks[i][k][1]?'✓ Correct':'')+'</span>'}).join('')+'</div><div class="panel"><span class="tag">Your lab report</span><h2>Field notes</h2>'+qs[i].map((q,k)=>'<label>'+q+'<textarea rows="3" data-id="'+i+'q'+k+'">'+esc(d[i+'q'+k])+'</textarea></label>').join('')+'<div class="note" id="msg" role="status">'+(done(i)?'✓ Complete':'Finish the activity and all responses to earn 20 points.')+'</div><button class="go" onclick="finish()">Complete station →</button> <button onclick="go(i+1)">Next</button></div></div>'
 if(i===1)sketch()
}
$('#work').oninput=e=>{
 let id=e.target.dataset.id;if(!id)return
 d[id]=e.target.value
 if(e.target.tagName==='SELECT')e.target.parentElement.nextElementSibling.textContent=checks[i][+id.slice(-1)][1]===d[id]?'✓ Correct':'Try again · Review the evidence above.'
 if(!ready(i)){delete d[i+'done'];$('#msg').textContent='Complete all activities and notes.'}save()
}
function finish(){
 if(!ready(i)){$('#msg').textContent='Check your identifications and fill every response. '+['Open the capsule diagram.','Draw both organs.','Run both dips.','Open the sori diagram.','Fill all table cells.'][i];return}
 d[i+'done']=true;if(count()===5){d.date=new Date().toLocaleDateString();window.ZLStudentComplete?.({certificate:true,score:100});}go(i+1);burst()
}
function body(){
 return '<h1>Botany I · Bryophytes &amp; Ferns</h1><p>'+esc(d.name||'Unnamed student')+' · '+esc(d.date||new Date().toLocaleDateString())+' · '+count()*20+'/100 completion points</p>'+qs.map((list,j)=>'<section><h2>'+(j+1)+' · '+titles[j]+' — '+(done(j)?'Complete · 20/20':d[j+'skip']?'Skipped · 0/20':'Incomplete · 0/20')+'</h2>'+(j===4?table(true):j===1&&d['1draw']?'<img style="width:360px;max-width:100%" src="'+d['1draw']+'">':j===2?'<p>Water dip '+(d['2plain']?'observed':'missing')+' · Spore dip '+(d['2powder']?'observed':'missing')+'</p>':'')+checks[j].map(([q],k)=>'<div>'+q+' — '+esc(d[j+'c'+k]||'—')+'</div>').join('')+list.map((q,k)=>'<p><b>'+q+'</b><br><span style="white-space:pre-wrap">'+esc(d[j+'q'+k]||'No response')+'</span></p>').join('')+'</section>').join('')
}
function report(){
 $('#work').innerHTML='<div class="panel" style="overflow-wrap:anywhere"><span class="tag">Submission desk</span><h2>'+ (count()===5?'Your field study is complete!':'Review your work')+'</h2><p>Identification checks and participation earn points. Your instructor reviews written responses. Complete all five stations and enter your name to unlock the certificate.</p><div class="row"><button class="go" onclick="downloadReport()">Download report · HTML</button><button onclick="certificate()" '+(count()===5&&d.name?.trim()?'':'disabled')+'>Download certificate · PNG</button></div><p>Open the downloaded report in a browser to print or save as PDF.</p>'+body()+'</div>'
}
function download(blob,file){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function downloadReport(){download(new Blob(['<!doctype html><meta charset=utf-8><title>Botany I field report</title><style>body{max-width:950px;margin:5%;font:16px/1.5 system-ui;color:#183f36;overflow-wrap:anywhere}h2{border-top:2px solid;padding-top:14px;break-after:avoid}table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:12px}td,th{border:1px solid;padding:4px}p,tr{break-inside:avoid}</style><b>ZIRZOWLAB · GENERAL BIOLOGY II</b>'+body()],{type:'text/html'}),'Botany-I-report.html')}
async function certificate(){
 if(count()!==5||!d.name?.trim())return
 let c=document.createElement('canvas');c.width=1800;c.height=1200;let x=c.getContext('2d'),im=new Image();im.src='fern.webp';await im.decode();x.drawImage(im,0,0,1800,1200);x.fillStyle='#f7fff3f5';x.fillRect(100,100,1600,1000);x.strokeStyle='#598653';x.lineWidth=4;x.strokeRect(125,125,1550,950);x.textAlign='center';x.fillStyle='#124635'
 function line(t,y,size){x.font=size+'px Georgia';x.fillText(t,900,y,1430)}
 line('Z I R Z O W L A B    ✦    GENERAL BIOLOGY II',245,38);line('Certificate of Completion',405,106);line(d.name,600,94);line('completed all five stations in',700,46);line('Botany I · Kingdom Plantae',805,65);line('Bryophytes & Ferns',880,58);line(d.date+'    •    100 / 100 completion points',994,42)
 c.toBlob(b=>download(b,'Botany-I-certificate.png'));burst()
}
render()
