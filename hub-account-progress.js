/* Private art journal and endurance progress. Shared Zirzow Lab login; no guest data is uploaded without consent. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const art=!!$('zl-sketch-subject'), activity=!!$('zl-log-form');
  if(!art&&!activity)return;
  const S=window.ZLStudent, AUTH='zirzow-student-session-v1', NOTE='zl-sketch-notes-v1', LOG='zl-training-log-v1';
  const prompts={shell:'Start with the outer outline. Mark the opening and growth lines, then add a scale bar if you measured the specimen.',bird:'Observe the bill, wing outline and foot position. Sketch the overall posture before adding feather patterns. Observe from a distance.',leaf:'Sketch the outline and midrib. Record the vein pattern, edge shape and any asymmetry. Add a measured scale bar if possible.'};
  const subjects=Object.keys(prompts), types=['Run','Ride','Swim','Walk'];
  const set=(id,value)=>{if($(id))$(id).textContent=value;};
  const status=(message)=>set(art?'zl-note-status':'zl-log-status',message);
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
  const hasSession=()=>{try{return !!localStorage.getItem(AUTH)}catch{return false}};
  const uuid=()=>crypto.randomUUID();
  const validId=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
  let notes={}, entries=[], client=null, userId=null, mode='loading', busy=false, loaded=false, generation=0;
  let localNotes=guestNotes(), localEntries=guestEntries(), pendingActivity=null;
  function guestNotes(){const value=read(NOTE,{});const clean={};if(value&&typeof value==='object')for(const key of subjects)if(typeof value[key]==='string')clean[key]=value[key].slice(0,20000);return clean;}
  function guestEntries(){const value=read(LOG,[]);if(!Array.isArray(value))return [];const clean=value.filter(e=>e&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&types.includes(e.type)&&Number.isFinite(e.km)&&e.km>=0&&e.km<=10000&&Number.isFinite(e.min)&&e.min>=0.1&&e.min<=100000).map(e=>({...e,id:validId(e.id)?e.id:uuid()}));if(JSON.stringify(clean)!==JSON.stringify(value))write(LOG,clean);return clean;}
  function controls(){
    const disabled=busy||!loaded;
    for(const id of ['zl-sketch-subject','zl-sketch-notes','zl-save-notes','zl-delete-note','zl-log-date','zl-log-type','zl-log-km','zl-log-min'])if($(id))$(id).disabled=disabled;
    if(activity)$('zl-log-form').querySelector('button[type="submit"]').disabled=disabled;
    if($('zl-log-export'))$('zl-log-export').disabled=disabled||!entries.length;
    document.querySelectorAll('.zl-log-entry button').forEach(b=>b.disabled=disabled);
    $('zl-account-import').hidden=mode!=='account'||!loaded||(art?!Object.keys(localNotes).some(key=>localNotes[key]):!localEntries.length);
    $('zl-account-import').disabled=disabled;
    $('zl-account-retry').hidden=mode!=='error';
    $('zl-account-retry').disabled=busy;
    $('zl-account-link').textContent=userId?'My Zirzow Lab account':'Sign in / create free account';
  }
  function accountMessage(){
    if(mode==='account'){set('zl-account-mode','Account · private cloud sync');set('zl-account-status','Saved records are available across signed-in devices. Guest records can be imported separately.');}
    else if(mode==='guest'){set('zl-account-mode','Guest · on this device');set('zl-account-status','Sign in to save across devices. Guest progress is never uploaded automatically.');}
    else if(mode==='error'){set('zl-account-mode','Account connection unavailable');set('zl-account-status','Your account records have not been loaded. Retry or sign in again.');}
    else{set('zl-account-mode','Checking your account…');set('zl-account-status','Opening your private workspace.');}
    controls();
  }
  function renderNote(){const subject=$('zl-sketch-subject').value;set('zl-sketch-prompt',prompts[subject]);$('zl-sketch-notes').value=notes[subject]||'';}
  function renderLog(){
    set('zl-log-count',entries.length);set('zl-log-distance',entries.reduce((a,e)=>a+e.km,0).toFixed(2));set('zl-log-time',entries.reduce((a,e)=>a+e.min,0).toFixed(1));
    const list=$('zl-log-list');list.replaceChildren();
    if(!entries.length){const p=document.createElement('p');p.textContent=loaded?'No activities yet.':'Loading activities…';list.append(p);}
    for(const e of entries){const row=document.createElement('div');row.className='zl-log-entry';const left=document.createElement('div');const name=document.createElement('strong');name.textContent=e.type+' · '+e.km+' km';const date=document.createElement('small');date.textContent=e.date+' · '+e.min+' min';left.append(name,date);const b=document.createElement('button');b.type='button';b.textContent='Remove';b.setAttribute('aria-label','Remove '+e.type+' on '+e.date);b.addEventListener('click',()=>removeActivity(e.id));row.append(left,b);list.append(row);}
    controls();
  }
  const render=()=>art?renderNote():renderLog();
  async function getCloud(id){
    if(art){const {data,error}=await client.from('art_journal_notes').select('subject,note').eq('user_id',id);if(error)throw error;return Object.fromEntries((data||[]).map(r=>[r.subject,r.note]));}
    const records=[];for(let offset=0;;offset+=500){const {data,error}=await client.from('endurance_activities').select('activity_id,activity_date,activity_type,distance_km,duration_min').eq('user_id',id).order('activity_date',{ascending:false}).order('created_at',{ascending:false}).order('activity_id',{ascending:false}).range(offset,offset+499);if(error)throw error;records.push(...(data||[]));if((data||[]).length<500)break;}return records.map(r=>({id:r.activity_id,date:r.activity_date,type:r.activity_type,km:Number(r.distance_km),min:Number(r.duration_min)}));
  }
  async function checkAccount(force=false){
    const g=++generation;
    loaded=false;busy=false;mode='loading';notes={};entries=[];status('');render();accountMessage();
    try{
      if(!S){if(hasSession())throw Error('Account helper unavailable');}
      let u=await S?.init();
      if(S&&(u||hasSession()||force)){client=await S.client();const {data,error}=await client.auth.getSession();if(error)throw error;u=data.session?.user||null;}
      if(g!==generation)return;
      if(!u&&hasSession())throw Error('Reconnect to account');
      const nextId=u?.id||null;if(userId!==nextId){pendingActivity=null;if(activity){$('zl-log-km').value='';$('zl-log-min').value='';}}userId=nextId;
      if(userId){const data=await getCloud(userId);if(g!==generation)return;if(S.user?.id!==userId){checkAccount(true);return;}mode='account';art?notes=data:entries=data;}
      else{mode='guest';notes={...localNotes};entries=[...localEntries];}
      loaded=true;render();accountMessage();
    }catch{if(g!==generation)return;userId=null;mode='error';loaded=false;render();accountMessage();}
  }
  async function mutation(action,success){
    if(!loaded||busy)return false;
    const g=generation,id=userId;busy=true;controls();status('Saving…');
    try{await action(id,g);if(g!==generation||id!==userId)return false;status(success);return true;}
    catch{if(g===generation)status('Could not save. Your changes were not confirmed. Check your connection and retry.');return false;}
    finally{if(g===generation){busy=false;controls();}}
  }
  function assertAccount(id){if(!id||S?.user?.id!==id)throw Error('Account changed');}
  async function saveNote(){
    const subject=$('zl-sketch-subject').value,note=$('zl-sketch-notes').value;
    await mutation(async(id,g)=>{
      if(id){assertAccount(id);const{error}=await client.from('art_journal_notes').upsert({user_id:id,subject,note,updated_at:new Date().toISOString()},{onConflict:'user_id,subject'});if(error)throw error;if(g!==generation)return;notes[subject]=note;}
      else{const next={...notes,[subject]:note};if(!write(NOTE,next))throw Error('Local storage failed');notes=next;localNotes={...next};}
    },userId?'Journal note saved to your account.':'Journal note saved on this device.');
  }
  async function deleteNote(){
    const subject=$('zl-sketch-subject').value;if(!confirm('Delete this saved journal note?'))return;
    await mutation(async(id,g)=>{
      if(id){assertAccount(id);const{error}=await client.from('art_journal_notes').delete().eq('user_id',id).eq('subject',subject);if(error)throw error;if(g!==generation)return;}
      const next={...notes};delete next[subject];if(!id){if(!write(NOTE,next))throw Error('Local storage failed');localNotes={...next};}notes=next;renderNote();
    },'Saved note deleted.');
  }
  const row=(e,id)=>({user_id:id,activity_id:e.id,activity_date:e.date,activity_type:e.type,distance_km:e.km,duration_min:e.min});
  async function addActivity(event){
    event.preventDefault();if(!event.target.checkValidity()||busy||!loaded)return;
    const fields={date:$('zl-log-date').value,type:$('zl-log-type').value,km:Number($('zl-log-km').value),min:Number($('zl-log-min').value)};const signature=JSON.stringify(fields);if(pendingActivity?.signature!==signature)pendingActivity={signature,id:uuid()};const e={id:pendingActivity.id,...fields};
    if(!types.includes(e.type)||!Number.isFinite(e.km)||!Number.isFinite(e.min)||e.km<0||e.km>10000||e.min<0.1||e.min>100000)return;
    const done=await mutation(async(id,g)=>{if(id){assertAccount(id);const {error}=await client.from('endurance_activities').upsert(row(e,id),{onConflict:'user_id,activity_id',ignoreDuplicates:true});if(error)throw error;if(g!==generation)return;}const next=[e,...entries.filter(x=>x.id!==e.id)];if(!id){if(!write(LOG,next))throw Error('Local storage failed');localEntries=[...next];}entries=next;renderLog();},userId?'Activity saved to your account.':'Activity saved on this device.');
    if(done){pendingActivity=null;$('zl-log-km').value='';$('zl-log-min').value='';}
  }
  async function removeActivity(activityId){
    await mutation(async(id,g)=>{if(id){assertAccount(id);const{error}=await client.from('endurance_activities').delete().eq('user_id',id).eq('activity_id',activityId);if(error)throw error;if(g!==generation)return;}const next=entries.filter(e=>e.id!==activityId);if(!id){if(!write(LOG,next))throw Error('Local storage failed');localEntries=[...next];}entries=next;renderLog();},'Activity removed.');
  }
  async function importGuest(){
    if(!userId||mode!=='account'||!loaded||busy)return;
    if(!confirm('Import only guest records that belong to you? Existing account notes and activities will not be overwritten. Guest records will remain on this browser.'))return;
    await mutation(async(id,g)=>{
      assertAccount(id);
      if(art){
        const upload=Object.entries(localNotes).filter(([subject,note])=>note&&!Object.hasOwn(notes,subject)).map(([subject,note])=>({user_id:id,subject,note}));
        if(upload.length){const {error}=await client.from('art_journal_notes').upsert(upload,{onConflict:'user_id,subject',ignoreDuplicates:true});if(error)throw error;}
      }else{
        const existing=new Set(entries.map(e=>e.id));const upload=localEntries.filter(e=>!existing.has(e.id)).map(e=>row(e,id));
        for(let i=0;i<upload.length;i+=100){const{error}=await client.from('endurance_activities').upsert(upload.slice(i,i+100),{onConflict:'user_id,activity_id',ignoreDuplicates:true});if(error)throw error;}
      }
      const data=await getCloud(id);if(g!==generation)return;art?notes=data:entries=data;render();
    },'Import complete. Existing account records were preserved; guest records remain on this browser.');
  }
  function exportLog(){
    const csv=['Date,Activity,Distance (km),Duration (min)',...entries.map(e=>[e.date,e.type,e.km,e.min].join(','))].join('\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='zirzow-endurance-log.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  if(art){
    $('zl-sketch-subject').addEventListener('change',()=>{renderNote();status('');});
    $('zl-save-notes').addEventListener('click',saveNote);$('zl-delete-note').addEventListener('click',deleteNote);
  }else{
    const today=new Date();$('zl-log-date').value=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
    $('zl-log-form').addEventListener('submit',addActivity);$('zl-log-export').addEventListener('click',exportLog);
  }
  $('zl-account-import').addEventListener('click',importGuest);
  $('zl-account-retry').addEventListener('click',()=>checkAccount(true));
  // A sign-out/account switch immediately removes private content from the page.
  window.addEventListener('zl-student-change',()=>{if(loaded&&((S?.user?.id||null)!==userId))checkAccount(true);});
  window.addEventListener('storage',event=>{if(event.key===AUTH&&(!event.newValue||!event.oldValue)){checkAccount(true);}});
  checkAccount();
})();