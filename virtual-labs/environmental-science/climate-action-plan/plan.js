(()=>{
'use strict';
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],num=x=>Number(x.toFixed(2)).toLocaleString('en-US'),money=x=>'$'+num(x*1000);
const K='zl.estuary.plan.v1',items=[
['Building efficiency',650,'Cut building electricity demand by 20% through controls and equipment upgrades.','Facilities · Meter kWh monthly and compare similar weather.'],
['Rooftop solar',1250,'Supply 35% of building electricity remaining after efficiency measures.','Energy office · Verify annual on-site generation and retained attributes.'],
['Fleet electrification',500,'Replace half of fleet fuel with 600,000 kWh of annual charging.','Fleet manager · Log liters and metered charging separately.'],
['Evening transit and carpooling',350,'Cut solo commuting vehicle-km by 30% at full participation.','Mobility office · Survey by shift and check displaced car trips.'],
['Prevent food waste',150,'Reduce landfilled food by 50% through purchasing and portion changes.','Dining services · Weigh discarded food per meal and annual totals.'],
['Shade the bus corridor',300,'Heat · Add canopies and native trees along the student transit route.','Grounds · Aim for 70% shade on the route at 3 p.m. in September by 2035.'],
['Extended cooling access',200,'Heat · Keep a cooled study space available after evening classes.','Student services · Aim for access until 10 p.m. on every class day.'],
['Store stormwater uphill',400,'Flood · Add a detention area and planted swales above the accessible route.','Facilities · Aim to halve closure hours during comparable storms. Check overflow downstream.'],
['Elevate essential controls',550,'Flood · Relocate vulnerable electrical controls above a surveyed design elevation.','Utilities · Aim for no flood-related control outages during design events. Track access separately.']];
const sectors=[['Purchased electricity','15,000,000 kWh','0.40 kg/kWh','Scope 2 · 6,000 t CO₂e'],['Campus fleet','400,000 L of fuel','2.50 kg/L','Scope 1'],['Commuting','12,000,000 vehicle-km','0.20 kg/vehicle-km','Selected Scope 3'],['Landfilled food','1,200 tonnes','500 kg/tonne','Selected Scope 3']];
$('inventory').innerHTML=sectors.map(([a,b,c,d])=>'<div><strong>'+a+'</strong><p>'+b+' × '+c+'</p><small>'+d+'</small></div>').join('');
const prompts=[
['case','Defend your recommendation. Compare costs and annual emissions for both plans. Did your prediction hold?'],
['risk','Name a hazard, who is exposed and why. Explain one risk that remains after your plan.'],
['fair','Whose access could improve or worsen? How will you involve that group and prevent an unintended harm?'],
['deliver','Specify a responsible office, funding source, a first milestone by 2028 and a later milestone by 2035. Who pays for upkeep?'],
['measure','Define one emissions indicator and one protection indicator. Give units, a baseline or how to obtain it, a target and a monitoring schedule.'],
['revise','Use your stress-test numbers. How much of the change is external? Give a trigger for revising the plan and one concrete response.']];
$('fields').innerHTML=prompts.map(([id,q])=>'<label>'+q+'<textarea id="'+id+'" data-note maxlength="2000"></textarea></label>').join('');
const questions=[
['A college shuts a gas boiler and buys electricity for a heat pump. What should the inventory show?',['Only the drop in purchased electricity','The change in both direct fuel and purchased electricity','Zero emissions from heating regardless of the grid'],1,'Count the fuel displaced and the electricity added.'],
['A retrofit saves 20% and solar supplies 35% of remaining demand. What fraction of original demand still comes from the grid?',['52%','45%','65%'],0,'Multiply the remaining fractions, 0.80 × 0.65.'],
['Total emissions rise while emissions per student fall. Which target could still be met?',['An absolute emissions cut','Net zero','A per-student reduction'],2,'Enrollment can grow faster than total emissions.'],
['What is the best outcome measure for a flood project intended to protect access?',['Number of drainage plans issued','Hours the route closes during comparable storms','Number of plants installed'],1,'Measure the service students actually need.'],
['A utility cleans its grid while a campus reduces electricity demand. How can you isolate the campus contribution?',['Compare with no campus action at the same new grid factor','Credit the full drop to the campus','Remove electricity from both inventories'],0,'Hold external conditions constant when comparing alternatives.']];
$('quiz').innerHTML=questions.map(([q,opts],i)=>'<fieldset><legend>'+(i+1)+'. '+q+'</legend>'+opts.map((o,j)=>'<label><input required type="radio" name="q'+i+'" value="'+j+'">'+o+'</label>').join('')+'<p id="fb'+i+'"></p></fieldset>').join('')+'<button>Check answers</button>';
$('projects').innerHTML=items.map(([title,cost,desc,measure],i)=>'<label><input type="checkbox" value="'+i+'"><strong>'+title+'</strong><b>'+money(cost)+'</b>'+desc+'<small>'+measure+'</small></label>').join('');
let draft={plans:[[],[]],tab:0,grid:false,uptake:false,base:false,passed:false,values:{}};
let canSave=true;
try{const d=JSON.parse(localStorage.getItem(K));if(d&&Array.isArray(d.plans)&&d.plans.length===2&&d.plans.every(a=>Array.isArray(a)&&a.every(n=>Number.isInteger(n)&&items[n])))draft=d}catch{canSave=false}
const controls=all('[data-note],#grid,#uptake,#base,#limit,#pick,#source'),boxes=all('#projects input');
controls.forEach(el=>{if(draft.values[el.id]!==undefined)el.value=draft.values[el.id]});
function save(){
 controls.forEach(el=>draft.values[el.id]=el.value);
 try{localStorage.setItem(K,JSON.stringify(draft));canSave=true}catch{canSave=false}
 $('save').textContent=canSave?'You can return to this draft in the same browser. On a shared device, clear it after printing. Your name and individual quiz choices are excluded.':'Storage unavailable. Keep this tab open and print your plan before leaving.'
}
function run(a,g=.4,u=1){
 const has=i=>a.includes(i),building=15000000*(has(0) ? 0.8 : 1)*(has(1) ? 0.65 : 1),charge=has(2)?600000:0;
 const t=[(building+charge)*g/1000,has(2)?500:1000,2400*(has(3)?1-.3*u:1),600*(has(4)?1-.5*u:1)];
 const total=t.reduce((x,y)=>x+y),cost=a.reduce((x,i)=>x+items[i][1],0),heat=has(5)||has(6),flood=has(7)||has(8);
 return {building,charge,t,total,cost,heat,flood,ok:total<=6500.00001&&cost<=3400&&heat&&flood}
}
const ref=()=>draft.plans.map(a=>run(a)),stress=()=>[[],...draft.plans].map(a=>run(a,+$('grid').value/100,+$('uptake').value/100)),chosen=()=>['A','B'].indexOf($('pick').value);
function gap(v){return v>6500?num(v-6500)+' t over target':num(6500-v)+' t below limit'}
function protections(r){return (r.heat?'Heat funded':'Heat missing')+' · '+(r.flood?'Flood funded':'Flood missing')}
function render(){
 const t=draft.tab,rs=ref(),r=rs[t],s=stress(),a=draft.plans[t];
 boxes.forEach((e,i)=>e.checked=a.includes(i));
 all('#tabs button').slice(0,2).forEach((e,i)=>e.setAttribute('aria-pressed',i===t));
 $('live').innerHTML='Plan '+('AB'[t])+' · '+money(r.cost)+' · '+(r.cost<=3400?money(3400-r.cost)+' left':money(r.cost-3400)+' over budget')+'<br>'+num(r.total)+' t CO₂e/yr · '+num((10000-r.total)/100)+'% cut · '+protections(r);
 $('audit').textContent='Plan '+('AB'[t])+' · '+num(r.building)+' building kWh + '+num(r.charge)+' fleet kWh. Reference emissions in t CO₂e/year: '+sectors.map((e,i)=>e[0]+' '+num(r.t[i])).join(' · ')+'.';
 $('gout').value=(+$('grid').value/100).toFixed(2);$('uout').value=$('uptake').value+'%';
 const labels=['2025 baseline','A · reference','B · reference','No action · stress','A · stress','B · stress'];
 $('chart').innerHTML='<h3>Annual emissions · t CO₂e</h3><p>Dashed line = 6,500 tonnes, the 2035 limit.</p>'+[10000,...rs.map(x=>x.total),...s.map(x=>x.total)].map((x,i)=>'<div class="barline"><span>'+labels[i]+'</span><b>'+num(x)+'</b></div><div class="track"><i style="width:'+x/132.5+'%;background:'+['#537173','#117369','#285994','#537173','#117369','#285994'][i]+'"></i></div>').join('');
 $('comparisons').innerHTML='<div class="duo">'+rs.map((v,i)=>'<div class="plan"><h3>Plan '+('AB'[i])+'</h3><b class="'+(v.ok?'good':'warn')+'">'+(v.ok?'Meets the brief':'Revise or explain shortfall')+'</b><p>'+money(v.cost)+' · '+num((10000-v.total)/100)+'% reference cut<br>'+gap(v.total)+'<br>'+protections(v)+'</p><p><b>Under stress</b><br>'+gap(s[i+1].total)+'<br>'+num(s[0].total-s[i+1].total)+' t saved vs. no action</p></div>').join('')+'</div>';
 $('stress').textContent='Grid change alone '+(s[0].total>10000?'adds ':'avoids ')+num(Math.abs(10000-s[0].total))+' t CO₂e/year compared with 2025. '+(!draft.grid||!draft.uptake?'Adjust both sliders to test uncertainty.':'Both sliders tested.');
 $('selected').textContent=chosen()<0?'':rs[chosen()].ok?'Your reference plan meets the board’s criteria.':'This proposal falls short. Revise the selected projects or choose the other plan.';
 check();save()
}
function check(){
 const a=draft.plans,idx=chosen();
 const steps=[[draft.base,'Verify the baseline and target.'],[$('hyp').value.trim().length>=20,'Write a prediction of at least 20 characters.'],[a.every(x=>x.length)&&a[0].join()!=a[1].join(),'Build two different nonempty plans.'],[idx>=0&&ref()[idx].ok,'Choose a plan within budget that meets the target and addresses both hazards.'],[draft.grid&&draft.uptake&&+$('grid').value!==40&&+$('uptake').value<100,'Leave both stress settings different from reference.'],[all('#memo [data-note]').every(e=>e.value.trim().length>=40)&&$('source').value!=='','Select a source and complete each memo response (40 characters minimum).'],[draft.passed,'Earn 5/5 on the knowledge check.']];
 $('todo').innerHTML=steps.map(([ok,txt])=>'<li class="'+(ok?'good':'warn')+'">'+(ok?'✓ ':'○ ')+txt+'</li>').join('');
 $('earn').disabled=!steps.every(v=>v[0]);$('cert').hidden=true;$('message').textContent=''
}
function inventory(){
 draft.base=+$('base').value===10000&&+$('limit').value===6500;
 $('baseResult').textContent=draft.base?'Correct. Electricity 6,000 + fleet 1,000 + commuting 2,400 + waste 600 = 10,000 t CO₂e. The remaining 65% is 6,500 t.':'Check your units. Divide kilograms by 1,000, sum the four rows and multiply the total by 0.65 for the limit.';
 check();save()
}
$('baseline').onsubmit=e=>{e.preventDefault();inventory()};
$('baseline').oninput=()=>{draft.base=false;$('baseResult').textContent='';check();save()};
all('#tabs button').slice(0,2).forEach((e,i)=>e.onclick=()=>{draft.tab=i;render()});
$('copy').onclick=()=>{if(draft.plans[1].length&&!confirm('Replace Plan B with a copy of A?'))return;draft.plans[1]=[...draft.plans[0]];draft.tab=1;render()};
$('projects').onchange=()=>{draft.plans[draft.tab]=boxes.filter(b=>b.checked).map(b=>+b.value);render()};
for(const id of ['grid','uptake'])$(id).oninput=()=>{draft[id]=true;render()};
$('pick').onchange=render;
all('[data-note],#source,#name').forEach(el=>el.oninput=()=>{check();save()});
$('quiz').onchange=e=>{draft.passed=false;$('score').textContent='';$('fb'+e.target.name.slice(1)).textContent='';check();save()};
$('quiz').onsubmit=e=>{e.preventDefault();let n=0;const form=new FormData(e.target);questions.forEach((q,i)=>{let ok=+form.get('q'+i)===q[2];if(ok)n++;$('fb'+i).textContent=(ok?'Correct. ':'Review. ')+q[3]});draft.passed=n===5;$('score').textContent=n+'/5 · '+(draft.passed?'Complete.':'Revise the missed questions and try again.');check();save()};
$('clear').onclick=()=>{if(confirm('Erase this lab draft on this browser? Print any work you need first.')){try{localStorage.removeItem(K)}catch{}location.reload()}};
const date=()=>new Date().toLocaleDateString(undefined,{dateStyle:'long'});
$('earn').onclick=()=>{const name=$('name').value.trim();if(!name){$('message').textContent='Enter a name to create your certificate.';$('name').focus();return}
 $('person').textContent=name;$('date').textContent=date();$('cert').hidden=false;$('cert').scrollIntoView({block:'center'});window.ZLStudentComplete?.({title:'Climate Action Plan',score:100,certificate:true})
};
function print(mode){document.body.dataset.cap=mode;window.print()}
window.addEventListener('afterprint',()=>delete document.body.dataset.cap);
$('print').onclick=()=>print('certificate');
$('report').onclick=()=>{
 const paper=$('paper');paper.replaceChildren();
 function add(tag,text){let el=document.createElement(tag);el.textContent=text;paper.append(el)}
 const rs=ref(),ss=stress();
 add('h2','Climate Action Plan · Estuary College');add('p',($('name').value.trim()||'Unnamed draft')+' · '+date()+' · Zirzow Lab'+($('earn').disabled?' · Draft':' · Complete'));
 add('p','Simulated 2025 inventory (t CO₂e/year) · Electricity 6,000 · Fleet 1,000 · Commuting 2,400 · Landfilled food 600. Total 10,000. 2035 limit 6,500. Budget $3,400,000.\nReference grid 0.40 kg/kWh with full delivery. Stress grid '+$('gout').value+' kg/kWh at '+$('uout').value+' delivery. Stress no-action emissions '+num(ss[0].total)+' t/year.');
 add('h3','Initial prediction');add('p',$('hyp').value);
 rs.forEach((r,i)=>{add('h3','Plan '+'AB'[i]+(chosen()===i?' · Recommended':''));add('p',money(r.cost)+' · '+protections(r)+'\nReference '+num(r.total)+' t/year · '+num((10000-r.total)/100)+'% cut · '+gap(r.total)+'\nStress '+num(ss[i+1].total)+' t/year · '+gap(ss[i+1].total)+' · '+num(ss[0].total-ss[i+1].total)+' t saved against no action.');draft.plans[i].forEach(j=>add('p',items[j][0]+' · '+money(items[j][1])+' · '+items[j][3]))});
 prompts.forEach(([id,q])=>{add('h3',q);add('p',$(id).value)});add('h3','Evidence and limitations');let link=all('#sources a')[+$('source').value];if($('source').value!=='')add('p',link.textContent+'\n'+link.href);add('p',$('evidence').value);add('p','Knowledge check · '+(draft.passed?'5/5':'Incomplete')+'\nModel and references · '+location.origin+location.pathname);print('report')
};
$('csv').onclick=()=>{
 const rows=[['Case','Capital USD','Grid kg CO2e per kWh','Program delivery %','Electricity t','Fleet fuel t','Commuting t','Food disposal t','Annual t CO2e','Heat funded','Flood funded','Projects']];
 [run([]),...ref(),...stress()].forEach((r,i)=>rows.push([['Baseline','A reference','B reference','No action stress','A stress','B stress'][i],1000*r.cost,i<3 ? 0.4 : $('gout').value,i<3?100:$('uptake').value,...r.t.map(v=>+v.toFixed(2)),+r.total.toFixed(2),r.heat,r.flood,i%3?draft.plans[i%3-1].map(j=>items[j][0]).join(' | '):'None']));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));a.download='estuary-climate-plans.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
};
if(draft.base)inventory();if(draft.passed)$('score').textContent='5/5 · Completed in this draft.';render()
})();
