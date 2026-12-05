(() => {
 const host=document.querySelector('[data-journal-community]'), list=document.querySelector('[data-saved-posts]');
 const key='zirzowlab-saved-posts-v1';
 const read=()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return {}}};
 const write=v=>{try{localStorage.setItem(key,JSON.stringify(v));return true}catch{return false}};
 if(list){
  const saved=read();list.replaceChildren();
  for(const [path,title] of Object.entries(saved)){
   if(!/^\/(?:[a-z0-9-]+\.html|(?:journal|studio-notes|field-notes|posts|blog|collaborations)\/[a-z0-9/_-]+(?:\.html)?\/?)$/i.test(path))continue;
   const li=document.createElement('li'),a=document.createElement('a'),b=document.createElement('button');
   a.href=path;a.textContent=title;b.type='button';b.textContent='Remove';b.onclick=()=>{const next=read();delete next[path];if(write(next)){li.remove();if(!list.children.length)list.textContent='No saved posts yet.'}};
   li.append(a,' ',b);list.append(li);
  }
  if(!list.children.length)list.textContent='No saved posts yet.';
 }
 if(!host)return;
 const path=location.pathname,title=host.dataset.title||document.title;
 const save=host.querySelector('[data-save-post]'),status=host.querySelector('[data-community-status]');
 const sync=()=>{const yes=Object.hasOwn(read(),path);save.textContent=yes?'✓ Saved':'♡ Save post';save.setAttribute('aria-pressed',String(yes))};
 save.onclick=()=>{const next=read();if(Object.hasOwn(next,path))delete next[path];else next[path]=title;if(write(next)){sync();status.textContent='Saved posts are private to this browser.'}else status.textContent='Browser storage is unavailable.'};sync();
 window.addEventListener('storage',sync);
 const reply=host.querySelector('[data-reply-post]'), frameHost=host.querySelector('[data-comment-frame]');
 (async()=>{try{
  const res=await fetch('/comments-config.json',{cache:'no-store'});if(!res.ok)throw Error('config');
  const config=await res.json();if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(config.endpoint||''))throw Error('not deployed');
  const iframe=document.createElement('iframe');iframe.title='Moderated comments and reactions';iframe.loading='lazy';iframe.style.cssText='width:100%;height:800px;border:0;';
  const url=new URL(config.endpoint);const commentPath=/^\/(?:collaborations|studio-notes)\//.test(path)?'/journal'+path:path;url.searchParams.set('page',commentPath);url.searchParams.set('theme',document.documentElement.dataset.azTheme==='light'?'light':'dark');
  iframe.src=url.href;frameHost.append(iframe);reply.disabled=false;reply.onclick=()=>{frameHost.scrollIntoView({behavior:'smooth',block:'start'});iframe.focus()};
  status.textContent='All comments and replies require approval before publication.';
 }catch{status.textContent='Community comments and reactions are not yet available. You can still save this post.'}})();
})();