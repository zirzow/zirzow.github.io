(() => {
'use strict';
const $ = id => document.getElementById(id);
const categories = ['All','Courses','Virtual labs & games','Educators','Tutorials & study','Utilities','Research','Journal','Art & other'];
const records = new Map();
let ready=false, partial=false, limit=18, selected='All';
const clean = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const aliases = {
 'labs':'lab','laboratories':'lab','worksheets':'worksheet','professors':'educator','teachers':'educator','teaching':'educator','instructors':'educator','instructor':'educator','educators':'educator','biology':'biology','cells':'cell','colonies':'colony','bacteria':'bacteria','presentations':'presentation','slides':'presentation','maps':'map','graphs':'graph','charts':'graph','cycles':'cycle','shells':'shell','microscopes':'microscopy','assignments':'assignment','keys':'key','answers':'answer','agua':'water','calidad':'quality','biologia':'biology','laboratorio':'lab','laboratorios':'lab','profesores':'educator','profesor':'educator','maestros':'educator','docentes':'educator','microscopio':'microscopy','genetica':'genetics','celula':'cell','celulas':'cell','quimica':'chemistry','herramientas':'utilities','datos':'data','ciencia':'science','cursos':'course','curso':'course','microbiologia':'microbiology','ambiente':'environment','conchas':'shell'
};
const tokens = s => clean(s).split(' ').filter(Boolean).map(t=>aliases[t]||t);
const category = p => /^\/learn\/educators\//.test(p)?'Educators':/^\/(?:games(?:\/|\.html)|virtual-labs\/)/.test(p)?'Virtual labs & games':/^\/learn\/(?:biology-i{1,2}|microbiology|environmental-science|courses)(?:\/|$)/.test(p)?'Courses':/^\/(?:learn|biology-i|biology-ii|microbiology)/.test(p)?'Tutorials & study':/^\/utilities\//.test(p)?'Utilities':/journal|blog|studio-notes|posts|field-notes/.test(p)?'Journal':/water|shell|research|seagrass|drone|science\.html|nature\.html/.test(p)?'Research':'Art & other';
const titleFor = p => (p.replace(/\.html$/,'').split('/').filter(Boolean).at(-1)||'Zirzow Lab').replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const excluded = p => ['/cwk-water-map.html','/water-map-annotated.html','/win-water-map.html','/gift-guide.html','/utilities/science-explorer.html'].includes(p) || /^\/(?:_|\.|backend\/|comment-system\/|downloads\/|data\/|assets\/|images\/|tools\/|research-private\/)/i.test(p) || /(?:^|\/)(?:footer\.html|newsletter\.html|legacy-home\.html|water-nav\.html|search\.html|saved-posts\.html|[^/]*(?:responsive-check|index-v\d+|\d{4}-\d{2}-\d{2}_index|science-traveler-vote)[^/]*\.html)$/i.test(p) || /(?:answer[-_ ]?keys?|assessment[-_ ]?banks?|protected|private|admin)(?:\/|\.html|\.json)/i.test(p);
function add(row,priority){
 try {
  const url=new URL(row.url,location.origin);
  if(url.origin!==location.origin||excluded(url.pathname)||url.search||url.hash)return;
  const p=url.pathname.replace(/\/index\.html$/,'/'); const prev=records.get(p);
  if(prev&&prev.priority>priority)return;
  const c=categories.includes(row.category)?row.category:category(p);
  const title=String(row.title||titleFor(p)).slice(0,170);
  const description=String(row.description||prev?.description||'').slice(0,320);
  const keywords=String(row.keywords||prev?.keywords||'').slice(0,1200);
  records.set(p,{url:p,title,description,keywords,category:c,priority,
    titleTokens:tokens(title), allTokens:[...new Set(tokens([title,description,keywords,c,p].join(' ')))], normalizedTitle:clean(title)});
 }catch{}
}
const fetchJSON=async path=>{const r=await fetch(path);if(!r.ok)throw Error('Index unavailable');return r.json()};
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
function near(a,b){
 if(a.length<5||b.length<4||Math.abs(a.length-b.length)>1)return false;
 if(a===b)return true;
 if(a.length===b.length){let d=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])d.push(i);return d.length===1||(d.length===2&&d[1]===d[0]+1&&a[d[0]]===b[d[1]]&&a[d[1]]===b[d[0]])}
 let i=0,j=0,miss=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++}else{if(++miss>1)return false;if(a.length>b.length)i++;else j++}}return true;
}
function score(r,query,ts,allowNear){
 if(!ts.length)return r.url==='/'?100:r.category==='Art & other'?0:5;
 let score=r.normalizedTitle===clean(query)?160:r.normalizedTitle.includes(clean(query))?60:0;
 for(const t of ts){const title=r.titleTokens,all=r.allTokens;
  if(title.includes(t))score+=25;
  else if(title.some(w=>w.startsWith(t)&&t.length>=3))score+=15;
  else if(all.includes(t))score+=9;
  else if(all.some(w=>w.startsWith(t)&&t.length>=3))score+=4;
  else if(allowNear&&title.some(w=>near(t,w)))score+=3;
  else if(allowNear&&all.some(w=>near(t,w)))score+=1;
  else return -1;
 }return score;
}
function render(){
 if(!ready)return;const query=$('zs-q').value.trim(), ts=tokens(query);
 let hits=[...records.values()].map(r=>({r,s:score(r,query,ts,false)})).filter(x=>x.s>=0);
 let fuzzy=false;if(ts.length&&!hits.length){hits=[...records.values()].map(r=>({r,s:score(r,query,ts,true)})).filter(x=>x.s>=0);fuzzy=hits.length>0}
 const cats=$('zs-categories');cats.replaceChildren();
 for(const c of categories){let count=c==='All'?hits.length:hits.filter(x=>x.r.category===c).length;const button=make('button',c+' ('+count+')','zs-chip');button.type='button';button.setAttribute('aria-pressed',String(selected===c));button.addEventListener('click',()=>{selected=c;limit=18;updateURL();render();[...cats.children].find(x=>x.textContent.startsWith(c+' ('))?.focus()});cats.append(button)}
 const visible=hits.filter(x=>selected==='All'||x.r.category===selected).sort((a,b)=>b.s-a.s||a.r.title.localeCompare(b.r.title));
 const host=$('zs-results');host.replaceChildren();host.setAttribute('aria-busy','false');
 $('zs-status').textContent=visible.length+' '+(visible.length===1?'result':'results')+(query?' for “'+query+'”':'')+(fuzzy?' · possible spelling matches':'')+(partial?' · some sources unavailable':'');
 $('zs-clear').hidden=!query&&selected==='All';
 for(const {r} of visible.slice(0,limit)){const article=make('article',null,'zs-result'),h=make('h2'),a=make('a',r.title);a.href=r.url;h.append(a);article.append(make('span',r.category,'zs-tag'),h);if(r.description)article.append(make('p',r.description));article.append(make('span',r.url==='/'?'Zirzow Lab home':r.url.replace(/\/$/,'').split('/').filter(Boolean).map(s=>s.replace(/\.html$/,'').replace(/-/g,' ')).join(' › '),'zs-path'));host.append(article)}
 if(!visible.length){const empty=make('div',null,'zs-empty');empty.append(make('h2','No matches yet'),make('p',records.size?'Try a shorter term, a different spelling, or select All categories.':'Search is temporarily unavailable. Please use the main navigation.'));host.append(empty)}
 $('zs-more').hidden=visible.length<=limit;
}
function updateURL(){const u=new URL(location.href),q=$('zs-q').value.trim();q?u.searchParams.set('q',q):u.searchParams.delete('q');selected==='All'?u.searchParams.delete('category'):u.searchParams.set('category',selected);history.replaceState(null,'',u);}
function search(){limit=18;updateURL();render()}
const params=new URLSearchParams(location.search);$('zs-q').value=(params.get('q')||'').slice(0,160);if(categories.includes(params.get('category')))selected=params.get('category');
$('zs-form').addEventListener('submit',e=>{e.preventDefault();search()});
$('zs-q').addEventListener('input',()=>{selected='All';search()});
$('zs-clear').addEventListener('click',()=>{$('zs-q').value='';selected='All';search();$('zs-q').focus()});
$('zs-more').addEventListener('click',()=>{const before=limit;limit+=18;render();$('zs-results').children[before]?.querySelector('a')?.focus()});
document.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{$('zs-q').value=b.dataset.q;selected='All';search()}));
Promise.allSettled([fetchJSON('/site-search-index.json?v=3').then(rows=>rows.forEach(r=>add(r,3))),fetchJSON('/site-post-search.json').then(rows=>rows.forEach(r=>add(r,2))),fetchJSON('/site-page-search.json').then(rows=>rows.forEach(r=>add(r,1)))]).then(outcomes=>{partial=outcomes.some(x=>x.status==='rejected');ready=true;render()});
})();
