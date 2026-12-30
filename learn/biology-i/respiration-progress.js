(async()=>{
const $=id=>document.getElementById(id), first=!!$('worksheet'), key='zl.bio6.v1', zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const nav=document.querySelector('.az-header .az-nav');
if(first&&nav){const toggle=document.createElement('button');toggle.id='menu01';toggle.textContent='Menu';toggle.setAttribute('aria-expanded','false');toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));nav.append(toggle)}
const warn=msg=>{($('gate')?.querySelector('p')||$('bioNotice')).textContent=msg};
let state={steps:0,best:null,due:null,attempts:0}, client, busy=false;
async function sync(action,choices=null){
 if(client){
 const {data,error}=await client.rpc('bio6_step',{action,choices,zone});
 if(error)throw error; state=data;
 }else{
 state=JSON.parse(localStorage.getItem(key)||'null')||state;
 if(action==='answer'&&choices[0]===state.steps+1)state.steps++;
 if(action==='open'&&!state.due&&state.steps===10){let d=new Date();d.setDate(d.getDate()+3);d.setHours(0,0,0,0);state.due=d.toISOString()}
 if(action==='grade'){state.score=choices.reduce((s,v,i)=>s+20*(v===[1,2,0,1,2][i]),0);state.best=Math.max(state.best,state.score);state.attempts++}
 localStorage.setItem(key,JSON.stringify(state))
 }
}
try{
 if(!window.ZLStudent)throw Error();
 const user=await ZLStudent.init();
 if(user)client=await ZLStudent.client();
 else if(localStorage.getItem('zirzow-student-session-v1'))throw Error();
 const prior=client?await client.rpc('biocc_step',{action:'read'}):{data:JSON.parse(localStorage.getItem('zl.biocc.v1')||'{}')};
 if(prior.error)throw prior.error;
 if(!(prior.data?.best>=80)){$('gate').querySelector('p').textContent='Earn 80% on Cell Communication before continuing.';return}
 await sync('read')
 if(first){$('gate').remove();$('main-content').hidden=false;window.dispatchEvent(new Event('resize'))}
}catch{warn('Progress unavailable. Allow browser storage, check your connection and reload.');return}
const pass=()=>state.best>=80;
if(!first){
 if(pass()){$('gate').remove();$('main-content').hidden=false;window.dispatchEvent(new Event('resize'))}
 else warn('Earn at least 80% on the Chapter 6 quiz to open Chapter 7. Use the same account or guest browser.');
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});return
}
const batch=$('batch');batch.onchange=()=>{$('budget').textContent=['4 direct + 10 × 2.5 + 2 × 1.5 = 32 ATP equivalents. Both cytosolic pairs enter at complex I via matrix NADH.','4 direct + 8 × 2.5 + 4 × 1.5 = 30 ATP equivalents. Two cytosolic pairs now skip complex I, reducing the estimate by two.','4 direct + 10 × 3 + 2 × 2 − 2 = 36 ATP equivalents. Historical accounting assumes higher yields and subtracts two for transport.'][batch.selectedIndex]};batch.onchange();
const sections=[1,2,3,4,5,6,7,8,9,10].map(i=>$('section-'+i)).concat($('check')),tabs=[...$('stepNav').children],form=$('grade01');
const checks=[["What accepts electrons at the end of the aerobic chain?",["CO₂","Oxygen","Glucose"],1,"Oxygen accepts electrons and protons to form water."],["How many glucose carbons remain in two pyruvates?",["Two","Four","Six"],2,"Each pyruvate holds three carbons. Glycolysis releases no CO₂."],["Where would you find a respiratory complex in a muscle cell?",["Inner mitochondrial membrane","Cytosol","Outer mitochondrial membrane"],0,"The inner membrane separates the two sides of the proton gradient."],["Four ATP form after two are spent. What is the net gain?",["Four","Two","Six"],1,"Subtract the two invested from the four produced."],["Which direction through ATP synthase supports ATP production?",["Matrix to intermembrane space","Matrix to cytosol","Intermembrane side to matrix"],2,"The respiratory chain pumps outward. The return flow powers ATP synthesis."],["Why does entry at ubiquinone yield less ATP in the model?",["It skips complex I","It requires extra glucose","It stops complex IV"],0,"Bypassing one pump reduces the proton movement available per electron pair."],["Which product links fatty acid breakdown with the cycle?",["Lactate","Acetyl-CoA","Ethanol"],1,"Beta oxidation supplies acetyl groups carried by coenzyme A."],["What does reducing pyruvate to lactate replenish?",["Oxygen","Glucose","NAD⁺"],2,"NADH donates electrons, restoring the carrier required for glycolysis."],["A leaf takes up 9 units and releases 4. What is the net change in surrounding CO₂?",["Falls by 5","Rises by 4","Falls by 9"],0,"Uptake and release occur together. Subtract 4 from 9 to get net uptake."],["What happens when electrons bypass two proton pumps?",["More ATP per pair","Less proton pumping per pair","Oxygen is no longer used"],1,"Alternative oxidase still reduces oxygen but bypasses two sites of proton pumping."]];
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
 box.innerHTML='<b>Quick check · Ungraded</b><fieldset class="bio-question"><legend>'+title+'</legend>'+opts.map((v,j)=>'<label><input type="radio" name="step'+i+'" value="'+j+'"> '+v+'</label>').join('')+'</fieldset><p role="status"></p><button class="bio-button">'+(i===9?'Open graded quiz →':'Continue to 6.'+(i+2)+' →')+'</button>';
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
const notes=[[2,"Each three-carbon pyruvate loses one carbon as CO₂ in the transition to a two-carbon acetyl group.","Glycolysis keeps all six carbons in two pyruvates.",null,"Complex IV reduces oxygen to water. It does not remove carbon from fuel."],[5,"Protons that return without passing through ATP synthase dissipate part of the gradient.","Extra proton flow through a leak cannot turn the ATP synthase rotor.","Glycolytic ATP comes from direct phosphate transfer in the cytosol.",null],[6,"Each of two electron pairs yields one fewer ATP equivalent. Subtract two from 32.",null,"One ATP is lost for each of two pairs, not for just one.","Only two pairs change route. Each loses one equivalent."],[8,"NADH reduces pyruvate and becomes NAD⁺. Glycolysis can then continue to make ATP by substrate-level phosphorylation.","The lactate reaction itself produces no ATP.",null,"Neither pyruvate reduction nor NAD⁺ recycling releases oxygen."],[9,"A net reading gives the difference between opposing flows. Respiration can continue while photosynthesis removes more CO₂.","A smaller outward flux can be hidden by a larger inward one.","Living leaf cells still need ATP for transport and other work.",null]];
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
 $('result01').textContent=state.score/20+' of 5 · '+state.score+'%. '+(state.score>=80?'Chapter 7 is unlocked.':pass()?'Your earlier passing score keeps Chapter 7 unlocked.':'You need 4 of 5. Review any section and retry.');
 form.inert=false;explain(values);update();if(pass())window.ZLStudentComplete?.({score:state.best});$('result01').focus()
 }catch{warn('Score not saved. Check your connection and submit again.')}finally{form.inert=false;busy=false}
};
form.onreset=()=>{review.replaceChildren();$('result01').textContent=''};
$('scope01').textContent=client?'Progress linked to your account.':'Guest progress stays in this browser.';
$('trail').hidden=false;warn('');
let requested=sections.findIndex(s=>'#'+s.id===location.hash);
if(location.hash==='#explore')requested=5;
await go(requested>=0&&requested<=state.steps?requested:Math.min(state.steps,9),false);
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();