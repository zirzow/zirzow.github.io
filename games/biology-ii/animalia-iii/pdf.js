const pdfFile=(pages,W,H)=>{
 let bytes=[],size=0,offset=[0]
 function put(s){let a=typeof s==='string'?new TextEncoder().encode(s):s;bytes.push(a);size+=a.length}
 function obj(id,s){offset[id]=size;put(id+' 0 obj\n'+s+'\nendobj\n')}
 put('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,k)=>(3+k*3)+' 0 R').join(' ')+'] >>')
 pages.forEach((jpeg,k)=>{
 let id=3+k*3,stream='q '+W+' 0 0 '+H+' 0 0 cm /Art Do Q\n'
 obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Art '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>')
 obj(id+1,'<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream')
 offset[id+2]=size;put((id+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+W*2+' /Height '+H*2+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n');put(jpeg);put('\nendstream\nendobj\n')
 })
 let start=size;put('xref\n0 '+offset.length+'\n0000000000 65535 f \n');offset.slice(1).forEach(n=>put((''+n).padStart(10,'0')+' 00000 n \n'));put('trailer\n<< /Size '+offset.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF')
 return new Blob(bytes,{type:'application/pdf'})
}
function build(cert,im){
 const w=cert?1584:1224,h=cert?1224:1584,c=document.createElement('canvas');c.width=w;c.height=h
 const ctx=c.getContext('2d'),pages=[],forest='#08374a',dark='#172e2b',bronze='#885619',name=label.trim()||'Anonymous',course='BSC 1011L · General Biology II',date=store.date||new Date().toLocaleDateString()
 let y=0,section=''
 function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function write(s,x,y,font='23px Arial',color=dark,width=w-144,align='left'){ctx.textAlign=align;ctx.font=font;ctx.fillStyle=color;ctx.fillText(String(s),x,y,width)}
 function flush(){let bin=atob(c.toDataURL('image/jpeg',.94).split(',')[1]);pages.push(Uint8Array.from(bin,t=>t.charCodeAt(0)))}
 function page(){
 if(y)flush()
 box(0,0,w,h,'#fffef8');box(0,0,w,18,forest)
 write('Z I R Z O W L A B     /     A N I M A L I A   I I I',72,73,'bold 21px Arial',forest)
 write(name,w-72,73,'bold 23px Arial',forest,540,'right')
 box(72,102,w-144,2,'#a9bfad');box(72,h-85,w-144,2,'#a9bfad')
 write(course+'   ·   '+date,72,h-42,'20px Arial',forest,840)
 write('Field report    /    '+(pages.length+1),w-72,h-42,'20px Arial',forest,260,'right')
 y=158;if(section){write(section,72,y,'bold 34px Georgia',forest);y+=54}
 }
 function room(n){if(y+n>h-100)page()}
 function lines(s,bold=false){
 let font=bold?'bold 24px Arial':'24px Arial';ctx.font=font
 for(let p of String(s||'No response').split('\n')){
 let line=''
 function next(){room(34);write(line,72,y,font,bold?forest:dark);y+=34;ctx.font=font;line=''}
 for(let word of p.split(/\s+/)){if(ctx.measureText(line+word).width>w-150&&line)next()
 for(let ch of word){if(ctx.measureText(line+ch).width>w-150)next();line+=ch}line+=' '}
 next()
 }y+=3
 }
 if(cert){
 box(0,0,w,h,forest);ctx.drawImage(im,0,0,w,528);box(52,310,w-104,860,'#fffdf2')
 ctx.strokeStyle='#bb8d45';ctx.lineWidth=3;ctx.strokeRect(72,330,w-144,820)
 const center=(s,y,size,col=forest,font='Georgia')=>write(s,w/2,y,size+'px '+font,col,w-245,'center')
 center('Z I R Z O W L A B     •     G E N E R A L   B I O L O G Y   I I',411,22,bronze,'Arial')
 center('Certificate of Completion',535,88);center(label.trim()?'Presented to':'General Biology II',602,30);center(label.trim()||'Field study complete',708,74)
 box(295,742,w-590,2,'#b38a50');center('for completing eight virtual stations in',802,31)
 center('Animalia III',892,62);center('Echinoderms & Chordates',955,46)
 center(course+'   •   '+date+'   •   '+score()+'/100 completion points',1050,28,bronze,'Arial')
 center('zirzowlab.org   /   Virtual laboratory',1110,22)
 }else{
 page();ctx.drawImage(im,72,130,1080,360);box(72,130,1080,360,'rgba(0,31,28,.29)')
 write('Animalia III',110,290,'bold 83px Georgia','#fff');write('Kingdom Animalia',110,352,'32px Arial','#f9e8be')
 y=565;write('Echinoderms & Chordates',72,y,'bold 49px Georgia',forest);y+=64
 lines(name+'   ·   '+course,true);lines('Completion points earned    '+score()+' / 100',true)
 labs.forEach((l,j)=>{lines((j+1)+'   '+l[0]+'     /     '+statusOf(j)+'     ·     '+(store.parts[j].done?pts[j]:0)+' of '+pts[j])})
 lines('These completion points reflect guided work. Specimens are AI illustrations. Motion models are simplified.')
 labs.forEach((l,j)=>{
 let d=store.parts[j];section=(j+1)+'   /   '+l[0]+'     ·     '+statusOf(j);page()
 lines(l[2],true)
 if(!d.done)lines('No credit for this station. Only work recorded so far is shown.')
 let col=0
 for(let [k,t,...ps] of l[4]){
 if(!ps.some((_,p)=>d.seen[k+'-'+p]))continue
 if(col===3){y+=354;col=0}
 room(390)
 let [a,b,e]=tiles(k),src=photos[a],w0=src.width/2,h0=src.height/2,x=72+col*360
 ctx.drawImage(src,b*w0+2,e*h0+2,w0-4,h0-4,x,y,310,310)
 ps.forEach(([u,v],p)=>{if(!d.seen[k+'-'+p])return
 let xx=x+u*3.1,yy=y+v*3.1
 ctx.beginPath();ctx.arc(xx,yy,14,0,7);ctx.fillStyle=forest;ctx.fill();ctx.strokeStyle='#ffdc91';ctx.lineWidth=2;ctx.stroke()
 write(p+1,xx,yy+6,'bold 18px Arial','white',25,'center')})
 write(t,x,y+338,'bold 20px Arial',forest,330);col++
 }
 if(col)y+=351
 l[4].forEach(([k,t,...ps])=>{let tags=ps.map((p,n)=>d.seen[k+'-'+n]?(n+1)+' '+p[2]:'').filter(Boolean);if(tags.length)lines(t+'   /   '+tags.join('   ·   '))})
 if(d.model)lines('Motion study   /   '+actions[j][0]+'   ·   '+d.model+' of 3 stages viewed')
 if(d.captured)lines('Labeled illustrations saved as the specimen record.')
 l[5].forEach((q,n)=>{room(86);lines(q[0],true);lines((d.answers[n]||'No response')+(d.answers[n]&&d.answers[n]!==q[1]?'  (review needed)':''))})
 if(d.lines.length){room(500);lines('Student sketch',true);let pad=document.createElement('canvas');pad.width=840;pad.height=410;strokes(pad,d.lines);ctx.drawImage(pad,72,y);y+=450}
 })
 }
 if(!cert){
 section='Human and toad comparison   /   '+statusOf(7);page()
 review.forEach((q,n)=>{if(n===10){section='Body plan review';page()}let a=store.parts[7].means[n];room(110);lines(q[0],true);lines((a||'No response')+(a&&a!==q[1]?' · Review needed':''))})
 lines('Motion observations',true)
 labs.forEach((l,j)=>{if([2,5,7].includes(j)&&store.parts[j].model===3)lines(l[0]+' · '+actions[j].slice(1).join(' '))})
 }
 flush();return pdfFile(pages,w/2,h/2)
}
let photos=[]
function statusOf(j){let d=store.parts[j];return d.done?'Complete':d.skip?'Skipped or unfinished':'Incomplete'}
function report(){
 $('station').innerHTML='<div class="panel"><div class="eyebrow">Field notebook · '+score()+' / 100</div><h2>'+(score()===100?'Your survey is complete':'Review your work')+'</h2><label>Name or initials for downloads (optional)<input maxlength="55" autocomplete="off" value="'+esc(label)+'" oninput="label=this.value"></label><p>Leave blank for anonymous downloads. This label clears on reload. Download your work before resetting the lab.</p><div class="row"><button class="action" onclick="downloadPDF(false)">Download lab report · PDF</button><button class="action" onclick="downloadPDF(true)" '+(score()<100?'disabled':'')+'>Download certificate · PDF</button></div><p role="status" id="pdfMsg">'+(score()<100?'Complete all eight stations to unlock the certificate.':'Submit both files to your instructor.')+'</p>'+labs.map((l,j)=>'<details open><summary>'+(j+1)+' · '+l[0]+' · '+statusOf(j)+' · '+(store.parts[j].done?pts[j]:0)+' / '+pts[j]+'</summary>'+l[4].map(([k,t,...ps])=>ps.some((_,n)=>store.parts[j].seen[k+"-"+n])?'<span class="snap" role="img" aria-label="'+t+'" style="background:'+art(k)+'"></span>':'').join('')+l[5].map((q,n)=>'<p><b>'+q[0]+'</b><br>'+esc(store.parts[j].answers[n]||'No response')+'</p>').join('')+'<button onclick="go('+j+')">Review station →</button></details>').join('')+'</div>'
}
async function downloadPDF(cert){
 if(cert&&score()<100)return
 let msg=$('pdfMsg');msg.textContent='Preparing your PDF…'
 try{photos=await Promise.all([0,1,2,3,4,5].map(async n=>{let im=new Image();im.src=n+'.webp';await im.decode();return im}))
 let blob=build(cert,photos[4]),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Animalia-III-'+(cert?'certificate':'lab-report')+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);msg.textContent='PDF ready. Check your downloads.';if(cert)celebrate()
 }catch(e){msg.textContent='Could not create the PDF. Check your connection and retry.';console.error(e)}
}
go(store.page,false)

