const fields=[...document.querySelectorAll('input,textarea')];
function prepare(){for(const field of fields)field.nextElementSibling.textContent=field.value}
addEventListener('beforeprint',prepare);
document.querySelector('#print').onclick=()=>{prepare();window.print()};
document.querySelector('#save').onclick=()=>{
 const rows=fields.map(field=>field.labels[0].firstChild.textContent+'\n'+field.value);
 const url=URL.createObjectURL(new Blob([[document.title,...rows].join('\n\n')],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=location.pathname.split('/').pop().replace('.html','-answers.txt');a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
};
(()=>{
 const sheet=location.pathname.match(/biology-i-(\d\d|cc)\.html$/)[1];
 const auth='zirzow-student-session-v1',status=document.getElementById('draft');
 const names=fields.map((f,i)=>f.id||['name','date'][i]);
 const say=text=>status.textContent=text;
 function session(){try{return JSON.parse(localStorage.getItem(auth))?.user?.id||''}catch{return ''}}
 const id=session(),prefix='zl:biology:worksheet:v1:'+(id||'guest')+':'+sheet+':';
 let pending={},timer,busy=false,loaded=false,stale=false,stored=true;
 function valid(){
   if(!stale&&id===session())return true;
   if(!stale){
     stale=true;clearTimeout(timer);
     fields.forEach(f=>{f.value='';f.disabled=true});prepare();
     location.reload();
   }
   return false;
 }
 function restore(values){
   fields.forEach((field,i)=>{
     const k=names[i];
     const value=pending[k]??values[k]??'';
     if(field.value!==value)field.value=value;
   });
 }
 function schedule(delay){clearTimeout(timer);timer=setTimeout(sync,delay)}
 async function sync(){
   if(!id||!valid()||busy)return;
   const changes={...pending},writing=Object.keys(changes).length>0;
   if(!writing&&loaded)return;
   busy=true;
   try{
     const client=await ZLStudent.client();
     if(!valid()||(await client.auth.getSession()).data.session?.user?.id!==id)throw Error();
     const result=writing?
       await client.rpc('save_biology_worksheet',{p_student:id,p_sheet:sheet,p_changes:changes}):
       await client.from('biology_worksheet_drafts').select('responses').eq('student_id',id).eq('sheet',sheet).maybeSingle();
     if(result.error)throw result.error;
     if(!valid())return;
     for(const [k,value] of Object.entries(changes)){
       if(pending[k]===value)delete pending[k];
       try{if(localStorage.getItem(prefix+k)===value)localStorage.removeItem(prefix+k)}catch{}
     }
     const values=writing?result.data:result.data?.responses;
     if(!loaded)restore(values||{});
     loaded=true;
     if(Object.keys(pending).length)schedule(200);
     else say(values?'Saved to your Zirzow Lab account.':'Your answers will save to your Zirzow Lab account.');
   }catch{
     if(!valid())return;
     say(!stored?'Unable to save. Download your answers before leaving.':
       Object.keys(pending).length?'Changes saved on this device. Account sync pending. Reconnect or reopen here to retry.':
       'Account draft unavailable. Reconnect to load previous answers.');
     schedule(12000);
   }finally{busy=false}
 }
 fields.forEach((f,i)=>{
   const k=names[i];f.autocomplete='off';
   try{const v=localStorage.getItem(prefix+k);if(v!==null)pending[k]=v}catch{stored=false}
   f.addEventListener('input',()=>{
     if(!valid())return;
     pending[k]=f.value;
     try{localStorage.setItem(prefix+k,f.value)}catch{stored=false}
     if(!stored)say('Browser storage unavailable. Download answers before leaving unless account sync completes.');
     else say(id?'Saving to your account…':'Guest draft saved in this browser.');
     if(id)schedule(450);
   });
 });
 restore({});
 addEventListener('storage',e=>{
   if(!valid())return;
   if(!id&&e.key?.startsWith(prefix)){
     const i=names.indexOf(e.key.slice(prefix.length));
     if(i>=0)fields[i].value=e.newValue??'';
   }
 });
 addEventListener('pageshow',e=>{if(e.persisted&&valid())location.reload()});
 addEventListener('online',sync);
 document.addEventListener('visibilitychange',()=>{if(valid())sync()});
 addEventListener('pagehide',sync);
 if(id)sync();
 else say(!stored?'Browser storage unavailable. Download your answers before leaving.':
 Object.keys(pending).length?'Guest draft restored. Changes save in this browser.':'Guest mode · Answers save automatically in this browser.');
})();
