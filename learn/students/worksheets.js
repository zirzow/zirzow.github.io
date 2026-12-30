(()=>{
 const sheets=[["01","The Science of Biology",9],["02","Chemistry of Life",10],["03","Cell Structure and Function",10],["04","The Energy of Life",10],["05","Photosynthesis",10],["cc","Cell Communication",10],["06","Cellular Respiration",10],["07","DNA Structure and Gene Function",10],["08","DNA Replication and Mitosis",10],["09","Meiosis",10],["10","Patterns of Inheritance",10],["11","DNA Technology",10],["12","Evolution and Population Genetics",10]];
 const root=document.querySelector('#saved-sheets'),summary=document.querySelector('#sheet-counts');
 const S=window.ZLStudent,base='zl:biology:worksheet:v1:';
 let generation=0,timer,owner;
 function element(tag,value,style){
   const node=document.createElement(tag);
   node.textContent=value;
   if(style)node.className=style;
   return node;
 }
 async function refresh(){
   const version=++generation,id=S?.user?.id;
   if(owner!==id){
     owner=id;
     root.replaceChildren();
     summary.textContent='Checking saved worksheets…';
   }
   if(!id){
     try{
       if(localStorage.getItem('zirzow-student-session-v1')){
         root.replaceChildren();
         summary.textContent='Waiting for your account. If you are offline, reconnect and refresh to see saved worksheets.';
         return;
       }
     }catch{}
   }
   const remote=new Map();
   let offline=false,blocked=false;
   if(id){
     try{
       const client=await S.client();
       const {data,error}=await client.from('biology_worksheet_drafts').select('sheet,responses').eq('student_id',id);
       if(error)throw error;
       data.forEach(r=>remote.set(r.sheet,r.responses));
     }catch{offline=true}
   }
   if(version!==generation||S?.user?.id!==id)return;
   const cards=[];
   for(const [sheet,title,total] of sheets){
     const answers={...remote.get(sheet)};
     let pending=false;
     try{
       for(const k of ['name','date',...Array.from({length:total},(_,n)=>'q'+(n+1))]){
         const value=localStorage.getItem(base+(id||'guest')+':'+sheet+':'+k);
         if(value!==null){answers[k]=value;pending=!!id}
       }
     }catch{blocked=true}
     const filled=v=>typeof v==='string'&&v.trim().length>0;
     if(!Object.values(answers).some(filled)&&!pending)continue;
     let count=0,next=0;
     for(let i=1;i<=total;i++){
       if(filled(answers['q'+i]))count++;
       else if(!next)next=i;
     }
     const done=count===total;
     const link=element('a','','sheet-link');
     link.href='/learn/biology-i/worksheets/biology-i-'+sheet+'.html'+(next&&!offline?'#q'+next:'');
     const heading=element('span',sheet==='cc'?'Supplement':'Chapter '+Number(sheet),'sheet-heading');
     heading.append(element('span',done?'Completed':offline?'Sync pending':'In progress','sp-pill'+(done?'':' sheet-active')));
     const bar=element('progress','');
     bar.max=total;bar.value=count;bar.setAttribute('aria-label','Questions answered');
     link.append(heading,element('strong',title),bar,element('span',count+' of '+total+' answered'+(pending?' · Pending sync':'')),
       element('b',done?'Review worksheet →':offline?'Reopen worksheet →':'Resume at question '+next+' →'));
     cards.push({done,link});
   }
   const completed=cards.filter(c=>c.done).length;
   summary.textContent=(offline?'Account unavailable. Showing only changes waiting on this device. ':blocked?'Browser drafts unavailable. ':id?'My account · ':'This browser · ')+
     (cards.length?(offline?'':(cards.length-completed)+' in progress · '+completed+' completed'):'');
   const nodes=cards.sort((a,b)=>a.done-b.done).map(c=>c.link);
   if(!nodes.length&&!offline&&!blocked){
     summary.textContent=id?'My account':'This browser';
     const a=element('a','Explore General Biology I →');
     a.href='/learn/biology-i/';
     nodes.push(element('span','No worksheets saved yet. Start typing in an optional worksheet to see it here.'),a);
   }
   const focused=document.activeElement;
   if(root.contains(focused)){
     const replacement=nodes.find(n=>n.pathname===focused.pathname);
     root.replaceChildren(...nodes);
     replacement?.focus({preventScroll:true});
   }else root.replaceChildren(...nodes);
 }
 function request(){
   clearTimeout(timer);
   timer=setTimeout(refresh,200);
 }
 addEventListener('zl-student-change',()=>{if(owner!==S?.user?.id)refresh();else request()});
 addEventListener('storage',e=>{if(!e.key||e.key.startsWith(base))request()});
 addEventListener('online',request);
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)request()});
 refresh();
})();