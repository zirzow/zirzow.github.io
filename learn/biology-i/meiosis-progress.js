(async()=>{
const $=id=>document.getElementById(id), first=!!$('worksheet'), key='zl.bio9.v1', zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const nav=document.querySelector('.az-header .az-nav');
if(first&&nav){const toggle=document.createElement('button');toggle.id='menu01';toggle.textContent='Menu';toggle.setAttribute('aria-expanded','false');toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));nav.append(toggle)}
const warn=msg=>{($('gate')?.querySelector('p')||$('bioNotice')).textContent=msg};
let state={steps:0,best:null,due:null,attempts:0}, client, busy=false;
async function sync(action,choices=null){
 if(client){
 const {data,error}=await client.rpc('bio9_step',{action,choices,zone});
 if(error)throw error; state=data;
 }else{
 state=JSON.parse(localStorage.getItem(key)||'null')||state;
 if(action==='answer'&&choices[0]===state.steps+1)state.steps++;
 if(action==='open'&&!state.due&&state.steps===9){let d=new Date();d.setDate(d.getDate()+3);d.setHours(0,0,0,0);state.due=d.toISOString()}
 if(action==='grade'){state.score=choices.reduce((s,v,i)=>s+20*(v===[1,2,0,1,2][i]),0);state.best=Math.max(state.best,state.score);state.attempts++}
 localStorage.setItem(key,JSON.stringify(state))
 }
}
try{
 if(!window.ZLStudent)throw Error();
 const user=await ZLStudent.init();
 if(user)client=await ZLStudent.client();
 else if(localStorage.getItem('zirzow-student-session-v1'))throw Error();
 const prior=client?await client.rpc('bio8_step',{action:'read'}):{data:JSON.parse(localStorage.getItem('zl.bio8.v1')||'{}')};
 if(prior.error)throw prior.error;
 if(!(prior.data?.best>=80)){$('gate').querySelector('p').textContent='Earn 80% on Chapter 8 before continuing.';return}
 await sync('read')
 if(first){$('gate').remove();$('main-content').hidden=false;window.dispatchEvent(new Event('resize'))}
}catch{warn('Progress unavailable. Allow browser storage, check your connection and reload.');return}
const pass=()=>state.best>=80;
if(!first){
 if(pass()){$('gate').remove();$('main-content').hidden=false;window.dispatchEvent(new Event('resize'))}
 else warn('Earn at least 80% on the Chapter 9 quiz to open Chapter 10. Use the same account or guest browser.');
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});return
}
let phase=0;const stages=['Before S phase','After S phase','After meiosis I','After meiosis II'];
function countDNA(){const n=Number($('batch').value),c=phase<2?n:n/2,d=phase===1?2*n:phase===3?n/2:n;$('budget').textContent=stages[phase]+' · '+[1,1,2,4][phase]+' '+(phase<2?'cell':'products')+' · '+(phase<2?'diploid':'haploid')+' · '+c+' chromosomes and '+d+' DNA molecules per cell. '+['Each chromosome has one DNA molecule.','Each homolog has two sisters.','Homologs have separated. Sisters are still together.','Sisters have separated. No new S phase was needed.'][phase];$('advance').disabled=phase===3}
$('batch').onchange=countDNA;$('advance').onclick=()=>{if(phase<3)phase++;countDNA()};$('reset9').onclick=()=>{phase=0;countDNA()};countDNA();
$('error9').onchange=()=>{$('out9').textContent=['3 · 3 · 3 · 3 — All four products have one complete set.','4 · 4 · 2 · 2 — Both homologs went to one pole. Neither first-division cell had the expected count.','3 · 3 · 4 · 2 — One first-division cell divided normally. The other sent both sisters to one pole.'][$('error9').selectedIndex]};$('error9').onchange();
const sections=[1,2,3,4,5,6,7,8,9].map(i=>$('section-'+i)).concat($('check')),tabs=[...$('stepNav').children],form=$('grade01');
const checks=[["What makes reproduction sexual in the examples here?",["Fusion of gametes","Exactly two parents","Identical offspring"],0,"Gametes can come from the same individual or different individuals."],["What are the two copies made by replicating one chromosome?",["Two gametes","Sister chromatids","Two homologous pairs"],1,"Sisters arise by copying one chromosome. The two homologs have separate parental origins."],["A typical zygote has 40 chromosomes. How many did each normal gamete contribute?",["80","40","20"],2,"Each gamete supplies a single set. Two sets restore 40."],["When does each product first have one set?",["After meiosis I","After S phase","Only after meiosis II"],0,"Homologs have separated by the end of division I, even though sisters remain joined."],["Which event exchanges corresponding DNA segments?",["Fertilization","Crossing over","Cytokinesis"],1,"Crossing over occurs between nonsister chromatids in prophase I."],["Which division usually separates homologs?",["Mitosis","Meiosis II","Meiosis I"],2,"The other two divisions separate sisters."],["For n = 3, which counts fit one meiosis II error?",["3, 3, 4, 2","4, 4, 2, 2","3, 3, 3, 3"],0,"One cell divides normally and supplies two products with three chromosomes."],["Which cells are the direct products of meiosis in plants?",["Sperm only","Spores","Zygotes"],1,"Spores develop into gametophytes that produce gametes by mitosis."],["What distinguishes outcrossing from selfing?",["Only outcrossing uses DNA","Only outcrossing uses meiosis","Gametes come from different individuals"],2,"The worm can use gametes from one individual or from two."]];
let current=0;
function update(){
 const n=state.steps+Number(pass());
 $('meter').value=n;$('meterText').textContent=Math.round(n*100/10)+'% complete';
 tabs.forEach((b,i)=>{b.disabled=i>state.steps;b.setAttribute('aria-current',i===current?'step':'false')});
 $('next02').hidden=!pass();
 $('best01').textContent=state.best==null?'':('Best score '+state.best+'% · '+state.attempts+' attempt'+(state.attempts===1?'':'s'));
 if(state.due){const d=new Date(+new Date(state.due)-1);$('deadline').textContent='Due by the end of '+d.toLocaleString(undefined,{dateStyle:'full',timeStyle:'short'})+' ('+zone+'). '+(Date.now()>=Date.parse(state.due)?'Past due. ':'')+'Late attempts are accepted.'}
}
async function go(i,scroll=true){
 if(busy||i>state.steps)return;
 if(i===9&&!state.due){busy=true;try{await sync('open');if(!state.due)throw Error()}catch{warn('Could not set your due date. Please reconnect and retry.');return}finally{busy=false}}
 document.querySelector('.zirzow-reader-stop:not([hidden])')?.click();$('listen01').textContent='Read section aloud';
 current=i;sections.forEach((s,j)=>{s.hidden=i!==j;s.toggleAttribute('data-reading-now',i===j)});
 update();if(scroll){history.replaceState(null,'','#'+sections[i].id);$('trail').focus({preventScroll:true});$('trail').scrollIntoView({block:'start'})}
}
tabs.forEach((b,i)=>b.onclick=()=>go(i));
checks.forEach(([title,opts,right,why],i)=>{
 const box=document.createElement('div');box.className='quick';
 box.innerHTML='<b>Quick check · Ungraded</b><fieldset class="bio-question"><legend>'+title+'</legend>'+opts.map((v,j)=>'<label><input type="radio" name="step'+i+'" value="'+j+'"> '+v+'</label>').join('')+'</fieldset><p role="status"></p><button class="bio-button">'+(i===8?'Open graded quiz →':'Continue to 9.'+(i+2)+' →')+'</button>';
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
const notes=[[4,"Each product has one homolog from each of six pairs. Each homolog still consists of two chromatids.","This keeps the diploid count after homologs have separated.",null,"This describes a product after the second division."],[5,"Four pairs can each face either way. Multiplying two choices for each pair gives 2⁴ = 16.","Four is the number of pairs and also the usual number of products in the model.","Eight counts the starting chromosomes. Each pair independently doubles the possibilities.",null],[7,"Both first-division products had the wrong count. The second division passed that imbalance to all four products.",null,"One unaffected cell would have produced two normal products.","A reciprocal exchange of matching segments preserves chromosome count."],[8,"Polar bodies receive chromosomes and little cytoplasm. The larger product retains most cellular material.","The first division produces the secondary oocyte and a polar body.",null,"DNA replication occurs before meiosis I."],[9,"Selfing uses gametes from one individual. The parent count alone does not distinguish sexual and asexual reproduction.","Fusion of gametes distinguishes this case from cloning.","Outcrossing involves gametes from different individuals.",null]];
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
 $('result01').textContent=state.score/20+' of 5 · '+state.score+'%. '+(state.score>=80?'Chapter 10 is unlocked.':pass()?'Your earlier passing score keeps Chapter 10 unlocked.':'You need 4 of 5. Review any section and retry.');
 form.inert=false;explain(values);update();if(pass())window.ZLStudentComplete?.({score:state.best});$('result01').focus()
 }catch{warn('Score not saved. Check your connection and submit again.')}finally{form.inert=false;busy=false}
};
form.onreset=()=>{review.replaceChildren();$('result01').textContent=''};
$('scope01').textContent=client?'Progress linked to your account.':'Guest progress stays in this browser.';
$('trail').hidden=false;warn('');
let requested=sections.findIndex(s=>'#'+s.id===location.hash);
if(location.hash==='#explore')requested=3;
await go(requested>=0&&requested<=state.steps?requested:Math.min(state.steps,8),false);
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();