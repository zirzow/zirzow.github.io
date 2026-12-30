(async()=>{
const $=id=>document.getElementById(id), first=!!$('worksheet'), key='zl.bio11.v1', zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const nav=document.querySelector('.az-header .az-nav');
if(first&&nav){const toggle=document.createElement('button');toggle.id='menu01';toggle.textContent='Menu';toggle.setAttribute('aria-expanded','false');toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));nav.append(toggle)}
const warn=msg=>{($('gate')?.querySelector('p')||$('bioNotice')).textContent=msg};
let state={steps:0,best:null,due:null,attempts:0}, client, busy=false;
async function sync(action,choices=null){
 if(client){
 const {data,error}=await client.rpc('bio11_step',{action,choices,zone});
 if(error)throw error; state=data;
 }else{
 state=JSON.parse(localStorage.getItem(key)||'null')||state;
 if(action==='answer'&&choices[0]===state.steps+1)state.steps++;
 if(action==='open'&&!state.due&&state.steps===10){let d=new Date();d.setDate(d.getDate()+3);d.setHours(0,0,0,0);state.due=d.toISOString()}
 if(action==='grade'){state.score=choices.reduce((s,v,i)=>s+20*(v===[1,0,2,0,2][i]),0);state.best=Math.max(state.best,state.score);state.attempts++}
 localStorage.setItem(key,JSON.stringify(state))
 }
}
try{
 if(!window.ZLStudent)throw Error();
 const user=await ZLStudent.init();
 if(user)client=await ZLStudent.client();
 else if(localStorage.getItem('zirzow-student-session-v1'))throw Error();
 const prior=client?await client.rpc('bio10_step',{action:'read'}):{data:JSON.parse(localStorage.getItem('zl.bio10.v1')||'{}')};
 if(prior.error)throw prior.error;
 if(!(prior.data?.best>=80)){$('gate').querySelector('p').textContent='Earn 80% on Chapter 10 before continuing.';return}
 await sync('read')
 if(first){$('gate').remove();$('main-content').hidden=false;window.dispatchEvent(new Event('resize'))}
}catch{warn('Progress unavailable. Allow browser storage, check your connection and reload.');return}
const pass=()=>state.best>=80;
if(!first){
 if(pass()){$('gate').remove();$('main-content').hidden=false;window.dispatchEvent(new Event('resize'))}
 else warn('Earn at least 80% on the Chapter 11 quiz to open Chapter 12. Use the same account or guest browser.');
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});return
}
function bindEvidence(id,result,notes){const el=$(id);el.onchange=()=>{$(result).textContent=notes[el.selectedIndex]};el.onchange()}
bindEvidence('trace11','traceResult',['All six positions agree. This says nothing about positions outside this short reading.','Position 3 has C where the reference has G. Both readings have six bases. The effect of the difference is unknown.','Position 3 is unresolved. The other five positions agree. A missing call cannot be counted as a confirmed change.']);
bindEvidence('source11','sourceResult',['The adult mammary cell supplied the nucleus and its chromosomes.','The egg supplied the mitochondrial DNA detected in Dolly. This is a separate genome.','The ewe carrying the pregnancy supplied the prenatal environment. Gestation and nuclear inheritance are distinct contributions.']);
const sections=[1,2,3,4,5,6,7,8,9,10].map(i=>$('section-'+i)).concat($('check')),tabs=[...$('stepNav').children],form=$('grade01');
const checks=[["What produces the light in the GFP example?",["A fluorescent protein","The sugar in DNA","Every chromosome"],0,"The gene carries information for the protein. The fluorescent product gives the visible signal."],["Two tissues carry the same gene. Why might only one glow?",["DNA always glows","Gene expression differs","All tissues have identical protein levels"],1,"A gene can be present in both tissues while the abundance of its product differs."],["What does a question mark in the reading represent?",["A known deletion","A confirmed substitution","Insufficient evidence for a base call"],2,"An unresolved measurement leaves the base identity uncertain."],["Which quantity changes directly in amplification?",["Copy number","Number of genes in the organism","Order of the entire genome"],0,"Amplification increases copies of a selected region."],["Two profiles share one STR allele. What is established?",["Identical genomes","Agreement at that allele","Time of contact"],1,"One shared marker provides limited evidence. It cannot date a deposit."],["Which term describes a typical embryonic stem cell line?",["Totipotent","Restricted to one lineage","Pluripotent"],2,"These cells can produce derivatives of all three embryonic germ layers."],["Which contribution did the sheep mitochondrial study trace to the egg?",["Mitochondrial DNA","All nuclear chromosomes","Every adult behavior"],0,"The mitochondrial markers had a different source from the adult nuclear genome."],["What should you check first after reading “no variant detected”?",["The length of the report","Which regions the test covered","Whether all future risk is zero"],1,"An unexamined region cannot be evaluated from that result."],["A genetic change is confined to blood-forming cells. Who might inherit it?",["Every future child","All other tissues","Descendant blood cells"],2,"Body-cell lineages can pass changes to daughter cells without altering reproductive cells."],["Which observation most directly concerns reproductive output in rice?",["Number of seeds produced","Leaf color alone","Distance to the field gate"],0,"Seed production is a component of reproductive success. Survival of descendants matters too."]];
let current=0;
function update(){
 const n=state.steps+Number(pass());
 $('meter').value=n;$('meterText').textContent=Math.round(n*100/11)+'% complete';
 tabs.forEach((b,i)=>{b.disabled=i>state.steps;b.setAttribute('aria-current',i===current?'step':'false')});
 $('next02').hidden=!pass();
 $('best01').textContent=state.best==null?'':('Best score '+state.best+'% · '+state.attempts+' attempt'+(state.attempts===1?'':'s'));
 if(state.due){const d=new Date(+new Date(state.due)-1);$('deadline').textContent='Due by the end of '+d.toLocaleString(undefined,{dateStyle:'full',timeStyle:'short'})+' ('+zone+'). '+(Date.now()>=Date.parse(state.due)?'Past due. ':'')+'Late attempts are accepted.'}
}
async function go(i,scroll=true){
 if(busy||i>state.steps)return;
 if(i===10&&!state.due){busy=true;try{await sync('open');if(!state.due)throw Error()}catch{warn('Could not set your due date. Please reconnect and retry.');return}finally{busy=false}}
 document.querySelector('.zirzow-reader-stop:not([hidden])')?.click();$('listen01').textContent='Read section aloud';
 current=i;sections.forEach((s,j)=>{s.hidden=i!==j;s.toggleAttribute('data-reading-now',i===j)});
 update();if(scroll){history.replaceState(null,'','#'+sections[i].id);$('trail').focus({preventScroll:true});$('trail').scrollIntoView({block:'start'})}
}
tabs.forEach((b,i)=>b.onclick=()=>go(i));
checks.forEach(([title,opts,right,why],i)=>{
 const box=document.createElement('div');box.className='quick';
 box.innerHTML='<b>Quick check · Ungraded</b><fieldset class="bio-question"><legend>'+title+'</legend>'+opts.map((v,j)=>'<label><input type="radio" name="step'+i+'" value="'+j+'"> '+v+'</label>').join('')+'</fieldset><p role="status"></p><button class="bio-button">'+(i===9?'Open graded quiz →':'Continue to 11.'+(i+2)+' →')+'</button>';
 const next=box.querySelector('button'),feedback=box.querySelector('p');
 next.disabled=state.steps<=i;next.onclick=()=>go(i+1);
 feedback.textContent=next.disabled?'Choose an answer to continue.':'Completed · Try again for practice.';
 box.onchange=async e=>{
 const response=(+e.target.value===right?'Correct. ':'Take another look. ')+why;
 feedback.textContent=response;
 if(state.steps===i&&!busy){busy=true;try{await sync('answer',[i+1,+e.target.value]);next.disabled=state.steps<=i;update()}catch{feedback.textContent+=' Save failed. Reconnect and choose again.'}finally{busy=false}}
 };sections[i].append(box)
});
$('listen01').onclick=()=>{const b=document.querySelector('.zirzow-reader-start');if(b){b.click();if(!b.dataset.linked)new MutationObserver(()=>$('listen01').textContent=b.textContent==='Read aloud'?'Read section aloud':b.textContent).observe(b,{childList:true,subtree:true,characterData:true});b.dataset.linked='1';$('listen01').textContent=b.textContent;}else warn('Read aloud unavailable. Try your device’s screen reader.')};
const notes=[[2,"Detection of a gene and detection of its product answer separate questions. Protein levels can also fall below the detection limit.","The region was detected in both tissues.",null,"A missing protein signal cannot establish that a cell lacks DNA."],[3,"Sequencing identifies the bases in order, so corresponding positions can be compared.",null,"Copy number describes abundance, not the order of bases.","A substitution can leave the length unchanged."],[5,"Profile compatibility concerns genetic markers. Timing and transfer require other evidence.","The comparison is given in the question.","The reported compatibility already addresses the markers studied.",null],[6,"Pluripotency includes the broad range of embryonic cell types described.",null,"Totipotency requires developmental potential beyond the evidence given.","A single blood lineage cannot account for derivatives of all three layers."],[9,"Mitosis can preserve a change within a cell lineage. Transmission to a child would require a reproductive contribution.","The evidence concerns only a blood lineage.","Persistence within one person does not demonstrate a germline change.",null]];
const review=document.createElement('div');
$('result01').after(review);
const fields=[...form.querySelectorAll('fieldset')];
const style=document.createElement('style');
style.textContent='#result01{scroll-margin-top:100px;font-weight:700}.attempt-card{border:1px solid var(--az-edge,#ccdbe2);border-left:5px solid #148578;border-radius:12px;padding:16px;margin:14px 0;overflow-wrap:anywhere}.attempt-card.missed{border-left-color:#ce592b}.attempt-card p{margin:.55rem 0}.attempt-card button{min-height:44px;cursor:pointer;font:inherit;font-weight:bold;padding:6px 12px;border-radius:12px;background:#075c56;color:white;border:none}';
document.head.append(style);
function explain(values){
 review.replaceChildren();
 const missed=[];
 const cards=fields.map((field,i)=>{
  const [section,why,...errors]=notes[i];
  const correct=errors.indexOf(null),wrong=values[i]!==correct;
  if(wrong)missed.push(i+1);
  const card=document.createElement('article');
  card.className='attempt-card'+(wrong?' missed':'');
  const add=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;card.append(el);return el};
  const labels=[...field.querySelectorAll('label')].map(l=>l.textContent.trim());
  add('strong','Question '+(i+1)+(wrong?' · Incorrect':' · Correct'));
  add('p',field.querySelector('legend').textContent.replace(/^\d+\.\s*/,''));
  add('p','Your answer — '+labels[values[i]]);
  if(wrong){
   add('p',errors[values[i]]);
   add('b','Correct answer — '+labels[correct]);
  }
  add('p',why);
  if(wrong){
   const link=add('button','Review section '+sections[section-1].querySelector('.bio-sec').textContent);
   link.type='button';link.onclick=()=>go(section-1);
  }
  return {wrong,card};
 });
 $('result01').append(' '+(missed.length?'Missed '+(missed.length===1?'question ':'questions ')+missed.join(', ')+'.':'All five answers are correct.'));
 review.append(...cards.sort((a,b)=>Number(b.wrong)-Number(a.wrong)).map(x=>x.card));
}
form.addEventListener('change',()=>{review.replaceChildren();$('result01').textContent='Submit again to check your updated answers.'});
form.onsubmit=async e=>{
 e.preventDefault();if(busy)return;busy=true;
 try{const values=[...new FormData(form).values()].map(Number);if(values.length!==5)throw Error();
 form.inert=true;await sync('grade',values);if(state.score==null)throw Error();
 $('result01').textContent=state.score/20+' of 5 · '+state.score+'%. '+(state.score>=80?'Chapter 12 is unlocked.':pass()?'Your earlier passing score keeps Chapter 12 unlocked.':'You need 4 of 5. Review any section and retry.');
 form.inert=false;explain(values);update();if(pass())window.ZLStudentComplete?.({score:state.best});$('result01').focus()
 }catch{warn('Score not saved. Check your connection and submit again.')}finally{form.inert=false;busy=false}
};
form.onreset=()=>{review.replaceChildren();$('result01').textContent=''};
$('scope01').textContent=client?'Progress linked to your account.':'Guest progress stays in this browser.';
$('trail').hidden=false;warn('');
let requested=sections.findIndex(s=>'#'+s.id===location.hash);
if(location.hash==='#explore')requested=2;
await go(requested>=0&&requested<=state.steps?requested:Math.min(state.steps,9),false);
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();