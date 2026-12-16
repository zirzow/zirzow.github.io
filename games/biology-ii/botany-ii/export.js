function state(j){return done(j)?'Complete':data.parts[j].skip?'Skipped or unfinished':'Incomplete'}
function drawing(d,k){let c=document.createElement('canvas');c.width=840;c.height=480;paint(c,d['p'+k]);return c}
function entries(j){
 let l=labs[j],d=data.parts[j],items=[]
 if(l.steps.length)items.push(['Model observations viewed',l.steps.slice(0,d.step+1).map(a=>a[0]).join('  →  ')])
 if(j===3){
 let z=stats(d)
 items.push(['Model count recorded',d.count],['Other counts · '+(d.source==='class'?'entered class data':'simulation'),d.source==='class'?d.classdata:'5, 8, 7, 6, 8, 9, 6, 7, 5'],['Student calculations','Mean '+(d.mean||'—')+'    /    Sample SD '+(d.sd||'—')])
 if(z)items.push(['Seed counts · first bar is the student model',z.summary,'graph'])
 }
 l.checks.forEach(([q,a],k)=>items.push([q,(d['c'+k]||'No response')+(d['c'+k]===a?'  ✓':'')]))
 l.notes.forEach((q,k)=>items.push([q,d['q'+k]]))
 l.draw.forEach((q,k)=>{if(d['p'+k]?.length)items.push([q,k,'drawing']);if(d['alt'+k]||!d['p'+k]?.length)items.push([q,d['alt'+k]])})
 return items
}
function report(){
 let all=score()===100,can=all&&data.student?.trim()
 $('#station').innerHTML='<div class="panel"><div class="eyebrow">Botany II · Submission desk</div><h2>'+(all?'Your field study is complete':'Review your field notebook')+'</h2><p>'+esc(data.student||'Enter your name above')+' · '+esc(data.course||'Biology II')+' · '+score()+'/100 completion points</p><p>Download both PDFs to submit to your instructor. Written work and sketches are reviewed separately. '+(can?'':all?'Enter your name to unlock the certificate.':'Return to unfinished sections to unlock your certificate.')+'</p><div class="row"><button class="action" onclick="exportPDF(false)">Download lab report · PDF</button><button class="action" onclick="exportPDF(true)" '+(can?'':'disabled')+'>Download certificate · PDF</button></div><p id="downloadStatus" role="status"></p>'+labs.map((l,j)=>'<details open><summary>'+(j+1)+' · '+l.title+' — '+state(j)+' · '+(done(j)?points[j]:0)+'/'+points[j]+'</summary><button onclick="go('+j+')">Review station</button>'+(j===5?table(data.parts[j],true):'')+entries(j).map(([q,a,type])=>'<p><b>'+esc(q)+'</b></p><div class="entry">'+(type==='drawing'?'<img alt="Student sketch" src="'+drawing(data.parts[j],a).toDataURL()+'">':type==='graph'?bars(data.parts[j])+esc(a):esc(a||'No response'))+'</div>').join('')+'</details>').join('')+'</div>'
}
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
 const ctx=c.getContext('2d'),pages=[],forest='#103e34',dark='#172e2b',bronze='#885619',name=data.student?.trim()||'Unnamed student',course=data.course||'General Biology II',date=data.date||new Date().toLocaleDateString()
 let y=0,section=''
 function box(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function write(s,x,y,font='23px Arial',color=dark,width=w-144,align='left'){ctx.textAlign=align;ctx.font=font;ctx.fillStyle=color;ctx.fillText(String(s),x,y,width)}
 function flush(){let bin=atob(c.toDataURL('image/jpeg',.94).split(',')[1]);pages.push(Uint8Array.from(bin,t=>t.charCodeAt(0)))}
 function page(){
 if(y)flush()
 box(0,0,w,h,'#fffef8');box(0,0,w,18,forest)
 write('Z I R Z O W L A B     /     B O T A N Y   I I',72,73,'bold 21px Arial',forest)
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
 }y+=7
 }
 if(cert){
 box(0,0,w,h,forest);ctx.drawImage(im,0,0,w,528);box(52,310,w-104,860,'#fffdf2')
 ctx.strokeStyle='#bb8d45';ctx.lineWidth=3;ctx.strokeRect(72,330,w-144,820)
 const center=(s,y,size,col=forest,font='Georgia')=>write(s,w/2,y,size+'px '+font,col,w-245,'center')
 center('Z I R Z O W L A B     •     G E N E R A L   B I O L O G Y   I I',411,22,bronze,'Arial')
 center('Certificate of Completion',535,88);center('Presented to',602,30);center(name,708,78)
 box(295,742,w-590,2,'#b38a50');center('for completing five investigations and the synthesis review in',802,31)
 center('Botany II · Kingdom Plantae',892,62);center('Gymnosperms & Angiosperms',955,46)
 center(course+'   •   '+date+'   •   '+score()+'/100 completion points',1050,28,bronze,'Arial')
 center('zirzowlab.org   /   Virtual laboratory',1110,22)
 }else{
 page();ctx.drawImage(im,72,130,1080,360);box(72,130,1080,360,'rgba(0,31,28,.29)')
 write('Botany II',110,290,'bold 83px Georgia','#fff');write('Kingdom Plantae',110,352,'32px Arial','#f9e8be')
 y=565;write('Gymnosperms & Angiosperms',72,y,'bold 49px Georgia',forest);y+=64
 lines(name+'   ·   '+course,true);lines('Completion points earned    '+score()+' / 100',true)
 lines('Points reflect model exploration, checks and submitted work. The instructor evaluates the content of written answers and drawings.');y+=15
 labs.forEach((l,j)=>{box(72,y,1080,66,j%2?'#edf4ed':'#dfecdf');write((j+1)+'    '+l.title,95,y+42,'bold 25px Arial');write(state(j),555,y+42,'24px Arial',done(j)?forest:bronze);write((done(j)?points[j]:0)+' / '+points[j],1120,y+42,'bold 24px Arial',forest,190,'right');y+=68})
 y+=58;lines('General Biology II · Seed Plants handout and virtual models. All observations are simulated except any class counts entered by the student.')
 labs.forEach((l,j)=>{
 section='0'+(j+1)+'   /   '+l.title+'     ·     '+state(j)+'     ·     '+(done(j)?points[j]:0)+'/'+points[j];page()
 let d=data.parts[j]
 if(j===5){
 let widths=[206,190,160,168,120,96,140]
 ;[['Example','Dominance','Spores','Sperm','Vascular','Seeds','Flower/fruit'],...rows.map((r,k)=>[r,...traits.map((_,m)=>d['m'+k+m]||'—')])].forEach((r,k)=>{let x=72;box(x,y,1080,54,k?'#e2eee4':forest);r.forEach((v,t)=>{write(v,x+6,y+34,'bold 20px Arial',k?dark:'white',widths[t]-12);x+=widths[t]});y+=56});y+=45
 }
 entries(j).forEach(([q,a,type])=>{
 room(type==='drawing'?540:type==='graph'?400:145);lines(q,true)
 if(type==='drawing'){room(415);ctx.drawImage(drawing(d,a),72,y,700,400);y+=420}
 else{
 lines(a)
 if(type==='graph'){
 room(250);let {a:values}=stats(d),dx=1060/values.length,max=Math.max(1,...values)
 values.forEach((v,k)=>{let tall=v/max*165;box(72+dx*k,y+206-tall,dx*.82,tall,k?'#297b6b':'#d59731');if(dx>27)write(v,72+dx*k,y+196-tall,'20px Arial',dark,dx*.9)})
 box(72,y+207,1060,2,forest);y+=245
 }}y+=16
 })
 })
 }
 flush();return pdfFile(pages,w/2,h/2)
}
async function exportPDF(cert){
 if(cert&&(!data.student?.trim()||score()!==100))return
 let status=$('#downloadStatus');status.textContent='Preparing PDF…'
 try{
 let im=new Image();im.src='woodland.webp';await im.decode()
 let pdf=build(cert,im),a=document.createElement('a');a.href=URL.createObjectURL(pdf);a.download='Botany-II-'+(cert?'certificate':'report')+'-'+(data.student?.trim()||'student').replace(/[^a-z0-9_-]+/gi,'-')+'.pdf'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);status.textContent='PDF created. Check your downloads.';if(cert)celebrate()
 }catch(e){status.textContent='The PDF could not be created. Reload with an internet connection and try again.';console.error(e)}
}
go(i,false)
