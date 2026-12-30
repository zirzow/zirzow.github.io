(()=>{
'use strict';
const titles={"bio1-communication-1":"CC.1 Who receives the message?","bio1-communication-2":"CC.2 Choosing a receptor","bio1-communication-3":"CC.3 Relays and second messengers","bio1-communication-4":"CC.4 Amplification, specificity and shutoff","bio1-communication-5":"CC.5 Across a synapse","bio1-communication-6":"CC.6 Reading the response","bio1-01-1":"1.1 What makes something alive?","bio1-01-2":"1.2 Naming and classifying life","bio1-01-3":"1.3 From questions to experiments","bio1-01-4":"1.4 Darwin’s orchid and the limits of evidence","bio1-02-1":"2.1 Elements, atoms and isotopes","bio1-02-2":"2.2 Electrons and chemical bonds","bio1-02-3":"2.3 Why water behaves differently","bio1-02-4":"2.4 Acids, bases and buffers","bio1-02-5":"2.5 The four classes of biomolecules","bio1-02-6":"2.6 Chemistry in action · Ant defenses","bio1-03-1":"3.1 Cell theory, microscopy and size","bio1-03-2":"3.2 Three domains and two cell plans","bio1-03-3":"3.3 The fluid mosaic membrane","bio1-03-4":"3.4 How organelles work together","bio1-03-5":"3.5 The cytoskeleton and movement","bio1-03-6":"3.6 Cell walls and junctions","bio1-03-7":"3.7 Specialized cells and magnetic navigation","bio1-04-1":"4.1 Where does the energy go?","bio1-04-2":"4.2 Following electrons through redox reactions","bio1-04-3":"4.3 How ATP powers cell work","bio1-04-4":"4.4 Enzymes and feedback","bio1-04-5":"4.5 Crossing a cell membrane","bio1-04-6":"4.6 How an electric fish turns up its signal","bio1-05-1":"5.1 Where does a tree get its carbon?","bio1-05-2":"5.2 Why green leaves can use green light","bio1-05-3":"5.3 Inside a chloroplast","bio1-05-4":"5.4 From water to NADPH","bio1-05-5":"5.5 Counting carbon in the Calvin cycle","bio1-05-6":"5.6 Three ways to capture carbon","bio1-06-1":"6.1 Why do we breathe harder?","bio1-06-2":"6.2 Follow the carbon and electrons","bio1-06-3":"6.3 Inside a mitochondrion","bio1-06-4":"6.4 Glycolysis pays back its investment","bio1-06-5":"6.5 The Krebs cycle and electron transport","bio1-06-6":"6.6 How many ATP per glucose?","bio1-06-7":"6.7 Where other fuels enter","bio1-06-8":"6.8 Fermentation and anaerobic respiration","bio1-06-9":"6.9 Plants respire too","bio1-06-10":"6.10 A warm room for a beetle","bio1-07-1":"7.1 What carries inherited information?","bio1-07-2":"7.2 Reading the double helix","bio1-07-3":"7.3 How a gene becomes a product","bio1-07-4":"7.4 Transcription and RNA processing","bio1-07-5":"7.5 Reading codons at the ribosome","bio1-07-6":"7.6 When does a gene switch on?","bio1-07-7":"7.7 What can one DNA change do?","bio1-07-8":"7.8 FOXP2 and the limits of evidence","bio1-08-1":"8.1 Why cells divide","bio1-08-2":"8.2 Copying DNA at the replication fork","bio1-08-3":"8.3 Binary fission","bio1-08-4":"8.4 Packing and counting chromosomes","bio1-08-5":"8.5 The cell cycle and mitosis","bio1-08-6":"8.6 Checkpoints and cancer","bio1-08-7":"8.7 Apoptosis and tissue balance","bio1-08-8":"8.8 Natural selection inside a tumor","bio1-09-1":"9.1 Why reproduce sexually?","bio1-09-2":"9.2 Chromosome sets and karyotypes","bio1-09-3":"9.3 How fertilization restores a set","bio1-09-4":"9.4 One replication, two divisions","bio1-09-5":"9.5 Where genetic variation comes from","bio1-09-6":"9.6 Mitosis and meiosis compared","bio1-09-7":"9.7 When chromosomes separate incorrectly","bio1-09-8":"9.8 From meiosis to gametes and spores","bio1-09-9":"9.9 Worms, parasites and the Red Queen","bio1-10-1":"10.1 What travels from parent to offspring?","bio1-10-2":"10.2 Mendel’s peas and hidden alleles","bio1-10-3":"10.3 Predicting a one-gene cross","bio1-10-4":"10.4 Two genes and the product rule","bio1-10-5":"10.5 Linkage and chromosome maps","bio1-10-6":"10.6 Beyond complete dominance","bio1-10-7":"10.7 Inheritance on the X chromosome","bio1-10-8":"10.8 Reading a pedigree","bio1-10-9":"10.9 Genes, environment and phenotype","bio1-10-10":"10.10 Why resistance can spread","bio1-11-1":"11.1 What can DNA tell us?","bio1-11-2":"11.2 Transgenes and gene expression","bio1-11-3":"11.3 Reading a DNA sequence","bio1-11-4":"11.4 PCR and the meaning of a copy","bio1-11-5":"11.5 DNA profiles and evidence","bio1-11-6":"11.6 Stem cells and cell identity","bio1-11-7":"11.7 Cloning and inheritance","bio1-11-8":"11.8 Genetic tests and uncertainty","bio1-11-9":"11.9 Gene therapy and genome editing","bio1-11-10":"11.10 When a crop trait crosses a field boundary","bio1-12-1":"12.1 Variation and natural selection","bio1-12-2":"12.2 Mechanisms of evolutionary change","bio1-12-3":"12.3 The Hardy–Weinberg baseline","bio1-12-4":"12.4 Evolutionary evidence and shared ancestry"};
const $=id=>document.getElementById(id), S=window.ZLStudent, table='course_section_notes';
const list=$('zn-list'), chapter=location.pathname.match(/chapter-([\w]+)/)?.[1];
const auth='zirzow-student-session-v1';
function account(){try{return JSON.parse(localStorage.getItem(auth))?.user?.id||''}catch{return ''}}
const prefix=id=>'zl:notes:v1:'+(id||'guest')+':';
let blocked=false;
function local(id,key){
 try{return JSON.parse(localStorage.getItem(prefix(id)+key))}catch{blocked=true;return null}
}
const pending=new Map(),jobs=new Map();
function sync(id,key){
 if(!id||account()!==id)return Promise.resolve(false);
 if(jobs.has(key))return jobs.get(key);
 const job=(async()=>{
  try{
   const client=await S.client();
   while(account()===id){
    const row=pending.get(key)||local(id,key);
    if(!row)return true;
    const {error}=await client.from(table).upsert(row,{onConflict:'student_id,section_key'});
    if(error)throw error;
    if(pending.get(key)?.updated_at===row.updated_at)pending.delete(key);
    if(local(id,key)?.updated_at===row.updated_at)localStorage.removeItem(prefix(id)+key);
   }
  }catch{return false}
 })().finally(()=>jobs.delete(key));
 jobs.set(key,job);
 return job;
}
function link(key){
 const [,ch,n]=key.split('-');
 return '/learn/biology-i/chapter-'+ch+'/?notes=1#section-'+n;
}
if(list){
 let seq=0,timer;
 async function render(){
  const token=++seq,id=account(),rows=new Map();
  const status=$('zn-summary');
  let offline=false;
  list.replaceChildren();
  status.textContent='Loading your notes…';
  if(id){
   try{
    const client=await S.client();
    const {data,error}=await client.from(table).select('section_key,body,updated_at').eq('student_id',id);
    if(error)throw error;
    for(const row of data)if(Object.hasOwn(titles,row.section_key))rows.set(row.section_key,row);
   }catch{offline=true}
  }
  if(token!==seq||id!==account())return;
  for(const key of Object.keys(titles)){
   const row=local(id,key);
   if(row)rows.set(key,row);
  }
  const notes=[...rows.values()].filter(r=>r.body?.trim()&&Object.hasOwn(titles,r.section_key)).sort((a,b)=>Date.parse(b.updated_at)-Date.parse(a.updated_at));
  status.textContent=(offline?'Account unavailable. Only local changes are shown. ':blocked?'Browser storage unavailable. ':id?'My account · ':'This browser · ')+(notes.length?notes.length+' saved '+(notes.length===1?'note':'notes'):'Open Notes in a General Biology I section to start writing.');
  for(const row of notes){
   const key=row.section_key,entry=document.createElement('details'),heading=document.createElement('summary'),body=document.createElement('p'),a=document.createElement('a');
   heading.textContent=titles[key]+(id&&local(id,key)?' · Sync pending':'');
   body.textContent=row.body;
   a.href=link(key);a.textContent='Open section and edit note →';
   entry.append(heading,body,a);list.append(entry);
  }
 }
 function refresh(){clearTimeout(timer);timer=setTimeout(render,250)}
 addEventListener('storage',e=>{if(!e.key||e.key===auth)render();else if(e.key.startsWith(prefix(account())))refresh()});
 addEventListener('zl-student-change',refresh);
 addEventListener('online',refresh);
 addEventListener('pageshow',e=>{if(e.persisted)render()});
 render();return;
}
if(!chapter)return;
const id=account(),toggle=document.createElement('button'),panel=document.createElement('aside');
toggle.type='button';toggle.className='zn-toggle';toggle.textContent='✎ Notes';toggle.hidden=true;
toggle.setAttribute('aria-controls','zn-panel');toggle.setAttribute('aria-expanded','false');
panel.id='zn-panel';panel.hidden=true;panel.setAttribute('aria-label','Section notes');
panel.innerHTML='<header><strong>My study notes</strong><button type="button" class="zn-btn zn-close">Close ×</button></header><label for="zn-text"></label><textarea id="zn-text" maxlength="20000" placeholder="What clicked? What would you like to ask in class?"></textarea><small role="status"></small><button class="zn-btn" id="zn-save" type="button">Save note</button><a href="/learn/students/#study-notes" target="_blank" rel="noopener">View all my notes ↗</a>';
document.body.append(toggle,panel);
const field=$('zn-text'),state=panel.querySelector('small'),save=$('zn-save');
let active='',editing='',version=0,timer,auto=new URLSearchParams(location.search).get('notes')==='1';
function changed(){
 if(account()===id)return false;
 field.value='';panel.hidden=true;location.reload();return true;
}
async function flush(key){
 if(!key||!id||changed())return;
 const ok=await sync(id,key);
 if(key===editing&&!changed())state.textContent=ok?'Saved to your account.':blocked?'Unable to save. Copy your note before leaving.':'Saved on this device. Account sync pending.';
}
function capture(){
 if(changed()||!editing||field.disabled)return;
 const row={student_id:id,section_key:editing,body:field.value,updated_at:new Date().toISOString()};
 if(id)pending.set(editing,row);
 try{
  localStorage.setItem(prefix(id)+editing,JSON.stringify(row));
  state.textContent=id?'Saving…':'Saved in this browser. Anyone using this browser can read guest notes.';
 }catch{blocked=true;state.textContent='Browser storage unavailable. Copy your note before leaving.'}
 clearTimeout(timer);
 if(id){const key=editing;timer=setTimeout(()=>flush(key),550)}
}
field.oninput=capture;
save.onclick=()=>{capture();clearTimeout(timer);flush(editing)};
function leave(){
 clearTimeout(timer);const old=editing;editing='';version++;
 if(old&&pending.has(old))flush(old);
}
function close(){
 leave();panel.hidden=true;field.value='';document.body.classList.remove('zn-open');
 toggle.hidden=!active;toggle.setAttribute('aria-expanded','false');
}
async function open(key,focus=true){
 if(!titles[key]||changed())return;
 leave();editing=key;const v=version;
 toggle.hidden=true;toggle.setAttribute('aria-expanded','true');panel.hidden=false;
 document.body.classList.add('zn-open');
 panel.querySelector('label').textContent=titles[key];
 field.value='';field.disabled=save.disabled=true;
 let row=pending.get(key)||local(id,key);
 if(id&&!row){
  state.textContent='Loading your note…';
  try{
   const client=await S.client();
   const {data,error}=await client.from(table).select('body').eq('student_id',id).eq('section_key',key).maybeSingle();
   if(error)throw error;
   row=data;
  }catch{
   if(v===version)state.textContent='Unable to load this note. Reconnect and reopen Notes to retry.';
   return;
  }
 }
 if(v!==version||changed())return;
 field.value=row?.body||'';field.disabled=save.disabled=false;
 state.textContent=id?'Autosaves to your Zirzow Lab account.':blocked?'Browser storage unavailable.':'Autosaves in this browser. Guest notes are visible to anyone using this browser.';
 if(id&&(pending.has(key)||local(id,key)))flush(key);
 if(focus)field.focus({preventScroll:true});
}
toggle.onclick=()=>open(active);
panel.querySelector('button').onclick=()=>{close();toggle.focus({preventScroll:true})};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)panel.querySelector('button').click()});
addEventListener('storage',e=>{if(!e.key||e.key===auth)changed()});
addEventListener('online',()=>{for(const key of Object.keys(titles))if(id&&local(id,key))flush(key)});
addEventListener('pagehide',leave);
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
function update(){
 const sections=[...document.querySelectorAll('section[id^="section-"]')].filter(s=>!s.closest('[hidden]'));
 let section=sections.find(s=>s.hasAttribute('data-reading-now'));
 if(chapter==='12')section=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.4).pop()||sections[0];
 const key=section?'bio1-'+chapter+'-'+section.id.slice(8):'';
 if(active===key)return;
 active=key;
 if(!active){close();return}
 if(!panel.hidden&&chapter!=='12')open(active,false);
 else if(panel.hidden)toggle.hidden=false;
 if(auto&&location.hash==='#'+section.id){auto=false;open(key,false)}
}
new MutationObserver(update).observe($('main-content'),{subtree:true,attributes:true,attributeFilter:['hidden','data-reading-now']});
if(chapter==='12'){
 addEventListener('scroll',update,{passive:true});
 addEventListener('load',update);
}
update();
})();