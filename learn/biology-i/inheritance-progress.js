(async()=>{
const $=id=>document.getElementById(id), first=!!$('worksheet'), key='zl.bio10.v1', zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const nav=document.querySelector('.az-header .az-nav');
if(first&&nav){const toggle=document.createElement('button');toggle.id='menu01';toggle.textContent='Menu';toggle.setAttribute('aria-expanded','false');toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));nav.append(toggle)}
const warn=msg=>{($('gate')?.querySelector('p')||$('bioNotice')).textContent=msg};
let state={steps:0,best:null,due:null,attempts:0}, client, busy=false;
async function sync(action,choices=null){
 if(client){
 const {data,error}=await client.rpc('bio10_step',{action,choices,zone});
 if(error)throw error; state=data;
 }else{
 state=JSON.parse(localStorage.getItem(key)||'null')||state;
 if(action==='answer'&&choices[0]===state.steps+1)state.steps++;
 if(action==='open'&&!state.due&&state.steps===10){let d=new Date();d.setDate(d.getDate()+3);d.setHours(0,0,0,0);state.due=d.toISOString()}
 if(action==='grade'){state.score=choices.reduce((s,v,i)=>s+20*(v===[2,0,1,0,2][i]),0);state.best=Math.max(state.best,state.score);state.attempts++}
 localStorage.setItem(key,JSON.stringify(state))
 }
}
try{
 if(!window.ZLStudent)throw Error();
 const user=await ZLStudent.init();
 if(user)client=await ZLStudent.client();
 else if(localStorage.getItem('zirzow-student-session-v1'))throw Error();
 const prior=client?await client.rpc('bio9_step',{action:'read'}):{data:JSON.parse(localStorage.getItem('zl.bio9.v1')||'{}')};
 if(prior.error)throw prior.error;
 if(!(prior.data?.best>=80)){$('gate').querySelector('p').textContent='Earn 80% on Chapter 9 before continuing.';return}
 await sync('read')
 if(first){$('gate').remove();$('main-content').hidden=false;window.dispatchEvent(new Event('resize'))}
}catch{warn('Progress unavailable. Allow browser storage, check your connection and reload.');return}
const pass=()=>state.best>=80;
if(!first){
 if(pass()){$('gate').remove();$('main-content').hidden=false;window.dispatchEvent(new Event('resize'))}
 else warn('Earn at least 80% on the Chapter 10 quiz to open Chapter 11. Use the same account or guest browser.');
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});return
}
function cross(){const a=[...$('parentA').value],b=[...$('parentB').value],counts={RR:0,Rr:0,rr:0};
$('square').innerHTML='<caption>Gametes and offspring genotypes</caption><thead><tr><th>B ↓ A →</th>'+a.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+b.map(y=>'<tr><th scope="row">'+y+'</th>'+a.map(x=>{const g=[x,y].sort().join('');counts[g]++;return '<td>'+g+'</td>'}).join('')+'</tr>').join('')+'</tbody>';
$('budget').textContent='RR '+counts.RR*25+'% · Rr '+counts.Rr*25+'% · rr '+counts.rr*25+'%. Round '+(4-counts.rr)*25+'% · Wrinkled '+counts.rr*25+'%.'}
$('parentA').onchange=$('parentB').onchange=cross;$('reset10').onclick=()=>{$('parentA').value=$('parentB').value='Rr';cross()};cross();
$('recomb').oninput=()=>{const n=Number($('recomb').value);$('out10').textContent=n+'% recombinant. Parental classes — AB '+(50-n/2)+', ab '+(50-n/2)+'. Recombinant classes — Ab '+n/2+', aB '+n/2+'. '+(n===50?'Equal classes fit independent assortment. They cannot establish physical location.':'Parental combinations are more frequent in this example.')};$('recomb').oninput();
const sections=[1,2,3,4,5,6,7,8,9,10].map(i=>$('section-'+i)).concat($('check')),tabs=[...$('stepNav').children],form=$('grade01');
const checks=[["What does one typical gamete from Rr carry at this locus?",["R or r","Both R and r","Neither allele"],0,"Segregation leaves one copy at this locus in each normal gamete."],["Which pair can have the same round phenotype?",["Rr and rr","RR and Rr","RR and rr"],1,"One R is sufficient for the round phenotype in this model."],["A round plant crossed with rr produces a wrinkled seed. What was the round parent?",["RR","rr","Rr"],2,"The round plant must carry R and must also have supplied r."],["What is the chance of rryy from RrYy × RrYy with independent loci?",["1/16","1/4","1/2"],0,"Each recessive homozygote has probability 1/4. Multiply the independent probabilities."],["Which gamete is recombinant for AB/ab?",["AB","Ab","ab"],1,"Ab places a combination together that was absent from the two starting homologs."],["Which pattern describes the common AB blood type?",["Incomplete dominance","Pleiotropy","Codominance"],2,"Both A and B markers are detectable in the same individual."],["An XY parent contributes which chromosome to an XY child in this model?",["Y","X","Both"],0,"The other parent supplies the X. The XY parent passes the Y in this case."],["Under the simple recessive model, what is the genotype of an unaffected parent of an aa child?",["AA","Aa","aa"],1,"The parent transmitted a but lacks the recessive phenotype, so must also carry A."],["What describes many genes influencing one trait?",["Pleiotropy","Complete dominance","Polygenic inheritance"],2,"Polygenic refers to multiple genes contributing to the same measured trait."],["In the recessive model, which offspring result from SS × ss?",["All susceptible Ss","All resistant ss","Half resistant"],0,"Every offspring receives S and s. The recessive allele persists without being expressed."]];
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
 box.innerHTML='<b>Quick check · Ungraded</b><fieldset class="bio-question"><legend>'+title+'</legend>'+opts.map((v,j)=>'<label><input type="radio" name="step'+i+'" value="'+j+'"> '+v+'</label>').join('')+'</fieldset><p role="status"></p><button class="bio-button">'+(i===9?'Open graded quiz →':'Continue to 10.'+(i+2)+' →')+'</button>';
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
const notes=[[3,"The rr parent always contributes r. The Rr parent contributes r half the time. Earlier outcomes do not change that probability.","A previous run of round seeds does not eliminate the r allele.","One quarter applies to Rr × Rr, where both parents contribute r half the time.",null],[4,"Multiply 3/4 for round by 1/4 for green. Both RR and Rr count as round.",null,"Nine sixteenths requires both dominant phenotypes.","One sixteenth describes two recessive phenotypes."],[5,"Both recombinant classes count. Divide 14 + 14 by all 200 observations to obtain 0.14.","Seven percent counts only one recombinant class.",null,"Twenty-eight is the number of recombinant observations. Divide by the sample size to obtain a fraction."],[6,"The two alleles at the ABO locus produce separately detectable markers in the heterozygote.",null,"An intermediate phenotype would be expected under incomplete dominance.","A and B are alternatives at the same locus."],[7,"The question already limits the group to Y recipients. The other parent supplies Xʰ half the time.","The parent with two X chromosomes can also supply Xᴴ.","One quarter is the probability among all offspring under equal X and Y transmission.",null]];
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
 $('result01').textContent=state.score/20+' of 5 · '+state.score+'%. '+(state.score>=80?'Chapter 11 is unlocked.':pass()?'Your earlier passing score keeps Chapter 11 unlocked.':'You need 4 of 5. Review any section and retry.');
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