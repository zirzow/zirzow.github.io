(async()=>{
const $=id=>document.getElementById(id), first=!!$('worksheet'), key='zl.bio3.v1', zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const nav=document.querySelector('.az-header .az-nav');
if(first&&nav){const toggle=document.createElement('button');toggle.id='menu01';toggle.textContent='Menu';toggle.setAttribute('aria-expanded','false');toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));nav.append(toggle)}
const warn=msg=>{($('gate')?.querySelector('p')||$('bioNotice')).textContent=msg};
let state={steps:0,best:null,due:null,attempts:0}, client, busy=false;
async function sync(action,choices=null){
 if(client){
 const {data,error}=await client.rpc('bio3_step',{action,choices,zone});
 if(error)throw error; state=data;
 }else{
 state=JSON.parse(localStorage.getItem(key)||'null')||state;
 if(action==='answer'&&choices[0]===state.steps+1)state.steps++;
 if(action==='open'&&!state.due&&state.steps===7){let d=new Date();d.setDate(d.getDate()+3);d.setHours(0,0,0,0);state.due=d.toISOString()}
 if(action==='grade'){state.score=choices.reduce((s,v,i)=>s+20*(v===[1,2,0,1,2][i]),0);state.best=Math.max(state.best,state.score);state.attempts++}
 localStorage.setItem(key,JSON.stringify(state))
 }
}
try{
 if(!window.ZLStudent)throw Error();
 const user=await ZLStudent.init();
 if(user)client=await ZLStudent.client();
 else if(localStorage.getItem('zirzow-student-session-v1'))throw Error();
 const prior=client?await client.rpc('bio2_step',{action:'read'}):{data:JSON.parse(localStorage.getItem('zl.bio2.v1')||'{}')};
 if(prior.error)throw prior.error;
 if(!(prior.data?.best>=80)){$('gate').querySelector('p').textContent='Earn 80% on Chapter 2 before continuing.';return}
 await sync('read')
 if(first){$('gate').remove();$('main-content').hidden=false;window.dispatchEvent(new Event('resize'))}
}catch{warn('Progress unavailable. Allow browser storage, check your connection and reload.');return}
const pass=()=>state.best>=80;
if(!first){
 if(pass()){$('gate').remove();$('main-content').hidden=false;window.dispatchEvent(new Event('resize'))}
 else warn('Earn at least 80% on the Chapter 3 quiz to open Membranes and Transport. Use the same account or guest browser.');
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});return
}
function geometry(){const x=Number($('edge').value);$('edgeVal').textContent=x+' µm';$('geometry').textContent='Area '+6*x*x+' µm² · Volume '+x**3+' µm³ · Area per volume '+Number((6/x).toFixed(3))+' µm⁻¹'}
$('edge').oninput=geometry;geometry();
const sections=[1,2,3,4,5,6,7].map(i=>$('section-'+i)).concat($('check')),tabs=[...$('stepNav').children],form=$('grade01');
const checks=[["Which instrument best reveals internal membrane folds in a thin section?",["SEM","TEM","A hand lens"],1,"TEM transmits electrons through a thin specimen to resolve internal detail."],["Which structure is shared by the three cells in the explorer?",["Ribosomes","Nuclear envelope","Chloroplasts"],0,"All three models contain the machinery for translating RNA into protein."],["Which parts face the water on both sides of a bilayer?",["Fatty acid tails","Steroid rings","Polar heads"],2,"Polar heads interact with water. Nonpolar tails cluster in the interior."],["Which organelle sorts proteins arriving from the rough ER?",["Golgi apparatus","Mitochondrion","Nucleolus"],0,"The Golgi receives cargo, modifies it and sorts it for delivery."],["Which structure serves as a track for kinesin?",["Cellulose wall","Microtubule","Nuclear pore"],1,"Kinesin motors can move cargo along microtubules."],["Which junction directly connects the cytoplasm of adjacent animal cells?",["Desmosome","Tight junction","Gap junction"],2,"Gap junction channels let ions and small molecules pass between animal cells."],["What do magnetosome chains help a bacterium do?",["Align with a magnetic field","Translate an RNA sequence","Make sugar using light"],0,"A chain of magnetic crystals can orient the cell. Flagella drive swimming."]];
let current=0;
function update(){
 const n=state.steps+Number(pass());
 $('meter').value=n;$('meterText').textContent=Math.round(n*100/8)+'% complete';
 tabs.forEach((b,i)=>{b.disabled=i>state.steps;b.setAttribute('aria-current',i===current?'step':'false')});
 $('next02').hidden=!pass();
 $('best01').textContent=state.best==null?'':('Best score '+state.best+'% · '+state.attempts+' attempt'+(state.attempts===1?'':'s'));
 if(state.due){const d=new Date(+new Date(state.due)-1);$('deadline').textContent='Due by the end of '+d.toLocaleString(undefined,{dateStyle:'full',timeStyle:'short'})+' ('+zone+'). '+(Date.now()>=Date.parse(state.due)?'Past due. ':'')+'Late attempts are accepted.'}
}
async function go(i,scroll=true){
 if(busy||i>state.steps)return;
 if(i===7&&!state.due){busy=true;try{await sync('open');if(!state.due)throw Error()}catch{warn('Could not set your due date. Please reconnect and retry.');return}finally{busy=false}}
 document.querySelector('.zirzow-reader-stop:not([hidden])')?.click();$('listen01').textContent='Read section aloud';
 current=i;sections.forEach((s,j)=>{s.hidden=i!==j;s.toggleAttribute('data-reading-now',i===j)});
 update();if(scroll){history.replaceState(null,'','#'+sections[i].id);$('trail').focus({preventScroll:true});$('trail').scrollIntoView({block:'start'})}
}
tabs.forEach((b,i)=>b.onclick=()=>go(i));
checks.forEach(([title,opts,right,why],i)=>{
 const box=document.createElement('div');box.className='quick';
 box.innerHTML='<b>Quick check · Ungraded</b><fieldset class="bio-question"><legend>'+title+'</legend>'+opts.map((v,j)=>'<label><input type="radio" name="step'+i+'" value="'+j+'"> '+v+'</label>').join('')+'</fieldset><p role="status"></p><button class="bio-button">'+(i===6?'Open graded quiz →':'Continue to 3.'+(i+2)+' →')+'</button>';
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
const notes=[[1,"For side length s, surface area divided by volume is 6s²/s³ = 6/s. Doubling s gives 3/s. The cube has half as much surface for each unit of volume.","Surface area grows fourfold, but volume grows eightfold. The denominator grows faster.",null,"The ratio would stay constant only if area and volume grew by the same factor."],[2,"A nuclear envelope separates nuclear chromosomes from the cytoplasm in eukaryotes. Bacterial DNA occupies a region called the nucleoid without that envelope.","Many bacteria have walls, as do plants and fungi. A wall alone cannot distinguish these groups.","Both cell types need ribosomes to make proteins. Their presence alone cannot identify the cell type.",null],[3,"An ion interacts favorably with polar water molecules. Moving a charge into the fatty acid tails costs energy, which explains why ion channels provide a polar path across the membrane.",null,"Water orients around charged particles and stabilizes them. The difficulty arises when an ion leaves that environment.","Surface carbohydrates can help cells recognize one another. The ion still faces the hydrophobic core even where carbohydrates are absent."],[4,"A typical secreted protein enters the rough ER as it is made. Transport vesicles carry it to the Golgi for processing and sorting. A secretory vesicle then fuses with the cell membrane.","The Golgi receives cargo from the ER. Sending it through the nucleus and mitochondria would not deliver it to the cell surface.",null,"Lysosomes digest material and chloroplasts perform photosynthesis. Neither provides the usual starting point for secretion."],[6,"Desmosomes connect intermediate filaments across neighboring cells through adhesion proteins. They distribute pulling forces, so a defect can weaken a tissue even when ion transport works.","Ribosomes make many proteins. The specific clue is that cells lose their mechanical attachment under tension.","Gap junctions let ions and small molecules pass between cells. Look for the junction specialized for resisting a pulling force.",null]];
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
 $('result01').textContent=state.score/20+' of 5 · '+state.score+'%. '+(state.score>=80?'Chapter 4 is unlocked.':pass()?'Your earlier passing score keeps Chapter 4 unlocked.':'You need 4 of 5. Review any section and retry.');
 form.inert=false;explain(values);update();if(pass())window.ZLStudentComplete({score:state.best});$('result01').focus()
 }catch{warn('Score not saved. Check your connection and submit again.')}finally{form.inert=false;busy=false}
};
form.onreset=()=>{review.replaceChildren();$('result01').textContent=''};
$('scope01').textContent=client?'Progress linked to your account.':'Guest progress stays in this browser.';
$('trail').hidden=false;warn('');
let requested=sections.findIndex(s=>'#'+s.id===location.hash);
if(location.hash==='#explore')requested=1;
await go(requested>=0&&requested<=state.steps?requested:Math.min(state.steps,6),false);
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();