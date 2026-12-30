(() => {
  'use strict';
  const root = document.documentElement;
  const path = location.pathname;
  const isSupport = path === '/support.html';
  const catalogPaths = ['/virtual-labs/biology-i/','/virtual-labs/biology-ii/','/virtual-labs/microbiology/','/virtual-labs/environmental-science/'];
  const readHTML = async url => {
    const response = await fetch(url, {cache:'no-cache'});
    if (!response.ok) throw Error('Catalog not available');
    return new DOMParser().parseFromString(await response.text(),'text/html');
  };
  if(document.querySelector('[data-zl-count]')) {
    Promise.all([...catalogPaths.map(readHTML),readHTML('/utilities/')]).then(docs => {
      const labDocs = docs.slice(0,-1);
      const labs = new Set(labDocs.flatMap(doc => [...doc.querySelectorAll('a.az-button[href]')].map(a=>a.getAttribute('href')).filter(h=>/^\/(?:games\/|virtual-labs\/[^/]+\/[^/]+\/)/.test(h))));
      const tools = new Set([...docs.at(-1).querySelectorAll('main a[href]')].map(a=>a.getAttribute('href')).filter(h=>/^\/utilities\/[^/]+\.html$/.test(h)));
      if (!labs.size || !tools.size) throw Error('Catalog incomplete');
      const counts = {labs:labs.size,courses:labDocs.length,tools:tools.size};
      document.querySelectorAll('[data-zl-count]').forEach(el=>el.textContent=counts[el.dataset.zlCount]);
      document.querySelectorAll('[data-zl-count-note]').forEach(el=>el.textContent='Updated from the current learning and utilities catalogs. Counts describe resources, not visitor activity.');
    }).catch(()=>{});
  }
  const money = num => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2,minimumFractionDigits:0}).format(num);
  function node(tag, text, className) { const element=document.createElement(tag); if(text)element.textContent=text;if(className)element.className=className;return element; }
  if(isSupport) fetch('/community-support.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{
    const goal=data.goalUSD, monthly=data.monthly;
    const validGoal=Number.isFinite(goal)&&goal>0;
    if(validGoal)document.querySelector('[data-zl-goal]').textContent=money(goal);
    const month=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit'}).formatToParts(new Date());
    const current=month.find(p=>p.type==='year').value+'-'+month.find(p=>p.type==='month').value;
    if(validGoal&&monthly?.month===current&&Number.isFinite(monthly.verifiedUSD)&&monthly.verifiedUSD>=0&&monthly.verifiedAt&&monthly.source){
      const host=document.querySelector('[data-zl-funding]');const progress=node('progress');progress.max=goal;progress.value=Math.min(goal,monthly.verifiedUSD);progress.setAttribute('aria-label','Verified monthly support raised');
      host.replaceChildren(node('strong',money(monthly.verifiedUSD)+' of '+money(goal)+' this month'),progress,node('p','Verified '+monthly.verifiedAt+' · '+monthly.source,'zl-small'));
    }
    const recognition=document.querySelector('[data-zl-recognition]');
    if(Array.isArray(data.recognition)){const names=data.recognition.filter(x=>x?.consent===true&&typeof x.displayName==='string'&&x.displayName.trim()).map(x=>x.displayName.trim());if(names.length){const ul=node('ul');names.forEach(name=>ul.append(node('li',name)));recognition.append(ul)}}
    if(Array.isArray(data.updates)&&data.updates.length){const host=document.querySelector('[data-zl-updates]');host.replaceChildren(...data.updates.filter(x=>typeof x.text==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)).map(x=>{const p=node('p');const t=node('time',x.date);t.dateTime=x.date;p.append(t,' — '+x.text);return p}))}
  }).catch(()=>{});
  const vote=document.getElementById('zl-roadmap-vote');if(vote)vote.addEventListener('submit',e=>{
    e.preventDefault();const topic=document.getElementById('zl-topic').value;if(!topic)return;
    location.href='/subscribe.html?interest=friends&topic='+encodeURIComponent(topic);
  });
  async function share(status,url='https://zirzowlab.org/'){
    if(navigator.share){try{await navigator.share({title:'Zirzow Lab',text:'Free science learning and research tools',url});return}catch(e){if(e.name==='AbortError')return}}
    try{await navigator.clipboard.writeText(url);status.textContent=' Link copied.';}catch(e){status.textContent=' Share this link: '+url;}
  }
  document.querySelectorAll('[data-zl-share]').forEach(button=>button.addEventListener('click',()=>share(document.querySelector('[data-zl-share-status]'))));
  // Quiet inline invitations only; no overlays, interruptions, tracking or certificate changes.
  const isLab=/^\/(?:games\/.+|virtual-labs\/[^/]+\/[^/]+)(?:\/|\.html)?$/.test(path);
  const isTool=/^\/utilities\/[^/]+\.html$/.test(path);
  const isArticle=/^\/(?:journal|posts|field-notes|studio-notes|blog)\/.+/.test(path);
  if(!isLab&&!isTool&&!isArticle)return;
  const main=document.querySelector('main');if(!main)return;
  const aside=node('aside',null,'zl-context');aside.setAttribute('aria-label','Help keep science accessible');
  const text=isLab?'Keep discovering. Share this free activity with another learner.':isTool?'Found this tool helpful? Share it with another curious mind.':'Enjoyed this story? Share it with someone who loves science.';
  aside.append(node('p',text));
  const link=node('a','Tip Amanda on Ko-fi ↗');link.href='https://ko-fi.com/zirzow';link.target='_blank';link.rel='noopener noreferrer';
  const dismiss=node('button','Not now');dismiss.type='button';dismiss.setAttribute('aria-label','Dismiss this optional support invitation');
  dismiss.addEventListener('click',()=>{aside.remove();try{sessionStorage.setItem('zl-context-dismissed','1')}catch(e){}});
  const shareBtn=node('button','Share this page');shareBtn.type='button';const notice=node('span','');notice.style.overflowWrap='anywhere';notice.setAttribute('role','status');shareBtn.addEventListener('click',()=>share(notice,location.origin+location.pathname));aside.append(link,shareBtn,dismiss,notice);
  try{if(sessionStorage.getItem('zl-context-dismissed'))return}catch(e){}
  // End of content, never inside a canvas, dialog, form, or printed certificate.
  main.after(aside);
  if(isLab){
    document.addEventListener('click',e=>{
      const button=e.target.closest?.('button,a');
      if(!button)return;
      const label=(button.textContent+' '+button.id+' '+(button.getAttribute('aria-label')||'')).toLowerCase();
      if(/(?:print|save|download|generate).{0,45}certificate|certificate.{0,45}(?:print|save|download|generate)|^\s*print\s*print\s*$/.test(label)){
        aside.querySelector('p').textContent='Congratulations on your progress! Help another student discover this free lab by sharing it.';
      }
    },true);
  }
  if(isTool){
    document.addEventListener('click',e=>{
      const b=e.target.closest?.('button,a');if(!b)return;
      if(/export|download|save results|calculate|analy[sz]e/i.test(b.textContent||''))aside.querySelector('p').textContent='If this resource helped you explore your data, consider sharing it with a colleague or student.';
    },true);
  }
})();