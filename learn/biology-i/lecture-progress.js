(async()=>{
const $=id=>document.getElementById(id), first=!!$('worksheet'), key='zl.bio1.v1', zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const nav=document.querySelector('.az-header .az-nav');
if(first&&nav){const toggle=document.createElement('button');toggle.id='menu01';toggle.textContent='Menu';toggle.setAttribute('aria-expanded','false');toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));nav.append(toggle)}
const warn=msg=>{$('bioNotice').textContent=msg};
let state={steps:0,best:null,due:null,attempts:0}, client, busy=false;
async function sync(action,choices=null){
 if(client){
 const {data,error}=await client.rpc('bio1_step',{action,choices,zone});
 if(error)throw error; state=data;
 }else{
 state=JSON.parse(localStorage.getItem(key)||'null')||state;
 if(action==='answer'&&choices[0]===state.steps+1)state.steps++;
 if(action==='open'&&!state.due&&state.steps===4){let d=new Date();d.setDate(d.getDate()+3);d.setHours(0,0,0,0);state.due=d.toISOString()}
 if(action==='grade'){state.score=choices.reduce((s,v,i)=>s+20*(v===[1,0,2,0,1][i]),0);state.best=Math.max(state.best,state.score);state.attempts++}
 localStorage.setItem(key,JSON.stringify(state))
 }
}
try{
 if(!window.ZLStudent)throw Error();
 const user=await ZLStudent.init();
 if(user)client=await ZLStudent.client();
 else if(localStorage.getItem('zirzow-student-session-v1'))throw Error();
 await sync('read')
}catch{warn('Progress unavailable. Allow browser storage, check your connection and reload.');return}
const pass=()=>state.best>=80;
if(!first){
 if(pass()){$('gate').remove();$('main-content').hidden=false;window.dispatchEvent(new Event('resize'))}
 else warn('Earn at least 80% on the Chapter 1 quiz to open Chemistry of Life. Use the same account or guest browser.');
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});return
}
const sections=[1,2,3,4].map(i=>$('section-'+i)).concat($('check')),tabs=[...$('stepNav').children],form=$('grade01');
const checks=[
['Which observation describes a population?',['All species in a pond','All individuals of one frog species in a pond today','Water, light and the organisms in a pond'],1,'A population includes one species at a particular place and time.'],
['In Angraecum sesquipedale, which part names the genus?',['Angraecum','sesquipedale','Both words together'],0,'The first word names the genus. The two words together name the species.'],
['Which result measures the response in our beetle experiment?',['The humidity setting','The side assigned to darkness','The proportion in darkness at the end'],2,'The response is the measured outcome. Light is the factor we change.'],
['Which finding directly supports a role in pollination?',['A moth has a long proboscis','A moth carries pollen between flowers','The orchid has a deep spur'],1,'Pollen transfer is direct evidence of the interaction. Matching structures suggest a candidate.']
];
let current=0;
function update(){
 const n=state.steps+Number(pass());
 $('meter').value=n;$('meterText').textContent=n*20+'% complete';
 tabs.forEach((b,i)=>{b.disabled=i>state.steps;b.setAttribute('aria-current',i===current?'step':'false')});
 $('next02').hidden=!pass();
 $('best01').textContent=state.best==null?'':('Best score '+state.best+'% · '+state.attempts+' attempt'+(state.attempts===1?'':'s'));
 if(state.due){const d=new Date(+new Date(state.due)-1);$('deadline').textContent='Due by the end of '+d.toLocaleString(undefined,{dateStyle:'full',timeStyle:'short'})+' ('+zone+'). '+(Date.now()>=Date.parse(state.due)?'Past due. ':'')+'Late attempts are accepted.'}
}
async function go(i,scroll=true){
 if(busy||i>state.steps)return;
 if(i===4&&!state.due){busy=true;try{await sync('open');if(!state.due)throw Error()}catch{warn('Could not set your due date. Please reconnect and retry.');return}finally{busy=false}}
 document.querySelector('.zirzow-reader-stop:not([hidden])')?.click();$('listen01').textContent='Read section aloud';
 current=i;sections.forEach((s,j)=>{s.hidden=i!==j;s.toggleAttribute('data-reading-now',i===j)});
 update();if(scroll){history.replaceState(null,'','#'+sections[i].id);$('trail').focus({preventScroll:true});$('trail').scrollIntoView({block:'start'})}
}
tabs.forEach((b,i)=>b.onclick=()=>go(i));
checks.forEach(([title,opts,right,why],i)=>{
 const box=document.createElement('div');box.className='quick';
 box.innerHTML='<b>Quick check · Ungraded</b><fieldset class="bio-question"><legend>'+title+'</legend>'+opts.map((v,j)=>'<label><input type="radio" name="step'+i+'" value="'+j+'"> '+v+'</label>').join('')+'</fieldset><p role="status"></p><button class="bio-button">'+(i===3?'Open graded quiz →':'Continue to 1.'+(i+2)+' →')+'</button>';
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
form.onsubmit=async e=>{
 e.preventDefault();if(busy)return;busy=true;
 try{const values=[...new FormData(form).values()].map(Number);if(values.length!==5)throw Error();
 await sync('grade',values);if(state.score==null)throw Error();
 $('result01').textContent=state.score/20+' of 5 · '+state.score+'%. '+(pass()?'Chapter 2 is unlocked.':'You need 4 of 5. Review any section and retry.');
 update();if(pass())window.ZLStudentComplete({score:state.best});$('result01').focus()
 }catch{warn('Score not saved. Check your connection and submit again.')}finally{busy=false}
};
form.onreset=()=>{$('result01').textContent=''};
$('scope01').textContent=client?'Progress linked to your account.':'Guest progress stays in this browser.';
$('trail').hidden=false;warn('');
let requested=sections.findIndex(s=>'#'+s.id===location.hash);
if(location.hash==='#explore')requested=2;
await go(requested>=0&&requested<=state.steps?requested:Math.min(state.steps,3),false);
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();