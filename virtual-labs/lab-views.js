(()=>{
 'use strict'
 const find=s=>document.querySelector(s),dock=find('#zl-dock'),select=find('#zl-sections'),focus=find('#zl-focus'),intro=find('#zl-context')
 if(!dock||!intro)return
 const groups=dock.dataset.views.split(';').map(row=>row.split('|'))
 const visible=n=>n&&n.isConnected&&n.getClientRects().length&&n.offsetHeight>12&&!n.closest('[hidden],.hidden,[aria-hidden=true]')
 const supports='showPopover' in HTMLElement.prototype
 let current=null,previous=[],cancel,stale=false
 const context=document.createElement('button')
 context.id='zl-exit';context.type='button';context.textContent='Close focus view ×';context.hidden=true;document.body.append(context)
 function collect(){
  if(current)return
  const targets=[]
  for(const [name,selector] of groups){
   const node=Array.from(document.querySelectorAll(selector===".sp-cases"?"#sp-cases,.sp-cases":selector)).find(visible)
   if(node&&!targets.some(x=>x.node===node))targets.push({name,node})
  }
  if(!stale&&previous.length===targets.length&&targets.every((t,i)=>previous[i].node===t.node))return
  stale=false
  const saved=previous[select.selectedIndex]?.node
  previous=targets
  dock.hidden=!targets.length
  select.replaceChildren(...targets.map(({name},i)=>new Option(name,i)))
  select.selectedIndex=Math.max(0,targets.findIndex(t=>t.node===saved))
  focus.textContent=supports?'Focus view':'Go to view'
 }
 function close(){
  if(!current)return
  const n=current;current=null
  clearInterval(cancel)
  if(context.matches(':popover-open'))context.hidePopover()
  context.hidden=true
  if(n.matches(':popover-open'))n.hidePopover()
  n.style.removeProperty('--zl-ink');n.style.removeProperty('--zl-paper')
  n.removeAttribute('popover');n.removeAttribute('data-zl-focus')
  document.documentElement.classList.remove('zl-immersive')
  window.dispatchEvent(new Event('resize'))
  collect()
  if(visible(n))n.scrollIntoView({block:'center',behavior:'instant'})
  focus.focus({preventScroll:true})
 }
 function jump(){previous[select.selectedIndex]?.node.scrollIntoView({block:'center',behavior:'instant'})}
 select.onchange=jump
 focus.onclick=()=>{
  collect()
  const n=previous[select.selectedIndex]?.node
  if(!n)return
  if(!supports||n.hasAttribute('popover')){jump();return}
  current=n
  const style=getComputedStyle(n)
  n.style.setProperty('--zl-ink',style.color)
  let surface=n
  while(surface.parentElement&&getComputedStyle(surface).backgroundColor==='rgba(0, 0, 0, 0)')surface=surface.parentElement
  if(style.backgroundColor==='rgba(0, 0, 0, 0)')n.style.setProperty('--zl-paper',surface.parentElement?getComputedStyle(surface).backgroundColor:'white')
  n.setAttribute('popover','manual');n.dataset.zlFocus=''
  document.documentElement.classList.add('zl-immersive')
  n.showPopover();n.scrollTop=0
  context.hidden=false;context.setAttribute('popover','manual');context.showPopover()
  context.focus({preventScroll:true})
  window.dispatchEvent(new Event('resize'))
  cancel=setInterval(()=>{if(!visible(n)||!n.matches(':popover-open')||!n.children.length)close()},200)
 }
 context.onclick=close
 document.addEventListener('click',e=>{
  if(!current)return
  const link=e.target.closest('a[href^="#"]')
  if(link&&!current.contains(document.getElementById(link.hash.slice(1))))close()
 },true)
 document.addEventListener('keydown',e=>{
  if(!current||find('dialog[open]'))return
  if(e.key==='Escape'){e.preventDefault();close()}
  if(e.key==='Tab'){
   const items=[context,...Array.from(current.querySelectorAll('button:not(:disabled),input:not(:disabled),select,textarea,summary,a[href],[tabindex="0"]')).filter(visible)]
   const i=items.indexOf(document.activeElement)
   if(i===-1||(!e.shiftKey&&i===items.length-1)||(e.shiftKey&&i===0)){e.preventDefault();items[e.shiftKey?items.length-1:0].focus()}
  }
 })
 find('#zl-back').onclick=()=>intro.scrollIntoView({block:'start',behavior:'instant'})
 const menu=find('.az-header .az-nav nav')
 if(menu){
  const btn=document.createElement('button')
  btn.id='zl-menu';btn.type='button';btn.textContent='Menu';btn.setAttribute('aria-expanded','false')
  menu.before(btn);menu.classList.add('zl-nav')
  btn.onclick=()=>btn.setAttribute('aria-expanded',String(menu.classList.toggle('zl-expanded')))
 }
 let pending=false
 const changes=new MutationObserver(list=>{
  if(pending||current||list.every(r=>dock.contains(r.target)||r.target===context))return
  pending=true;setTimeout(()=>{pending=false;collect()},95)
 })
 changes.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']})
 addEventListener('load',collect);addEventListener('resize',collect);collect()
})()