'use strict';
const A=window.AgeLab,$=id=>document.getElementById(id),fmt=n=>n.toLocaleString('en-US'),pct=n=>n.toFixed(1)+'%',esc=A.escapeCSV;
let datasets=[...A.cities],vitals=A.rates(A.demoRateCSV),ageDone=false,rateDone=false,currentReport=null,currentRateReport=null;
const readableDate=s=>s?new Date(s+'T12:00:00').toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}):'';
function rateFigureNumber(){return Math.max(1,Math.min(999,Math.trunc(Number($('rate-figure-number').value)||2)))}
function figureNumber(){return Math.max(1,Math.min(999,Math.trunc(Number($('figure-number').value)||1)))}
const palette={ink:'#153c43',muted:'#526c70',male:'#197d89',female:'#c8793a',grid:'#d4e4e3',birth:'#187d89',death:'#be6b39'};
function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function choose(id,items,previous,fallback){const s=$(id);s.replaceChildren();items.forEach(([v,t])=>{let o=el('option',t);o.value=v;s.append(o)});s.value=items.some(x=>x[0]===previous)?previous:fallback??items[0]?.[0]??''}
function fillCities(){const items=datasets.map((d,i)=>[String(i),d.name+' · '+d.period]);choose('city-a',items,$('city-a').value,'0');choose('city-b',[['','Single dataset — no comparison'],...items],$('city-b').options.length?$('city-b').value:'1','1')}
function selectedCities(){return [$('city-a').value,$('city-b').value].filter(s=>s!=='').map(s=>datasets[Number(s)])}
function fillRates(){const ns=[...new Set(vitals.map(d=>d.name))],items=ns.map(n=>[n,n]);choose('rate-a',items,$('rate-a').value,ns[0]);choose('rate-b',[['','Single dataset — no comparison'],...items],$('rate-b').options.length?$('rate-b').value:ns[1],ns[1])}
function ctx(id){let c=$(id),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);return [c,x]}
function t(x,s,px,py,size=22,color=palette.ink,align='left',bold=false){x.fillStyle=color;x.font=(bold?'700 ':'')+size+'px system-ui, sans-serif';x.textAlign=align;x.textBaseline='middle';x.fillText(String(s),px,py)}
function wrapped(x,s,px,py,max,size=18,color=palette.muted,align='left'){x.font=size+'px system-ui';let lines=[],line='';for(let word of String(s).split(/\s+/)){let test=line?line+' '+word:word;if(x.measureText(test).width>max&&line){lines.push(line);line=word}else line=test}if(line)lines.push(line);lines.slice(0,3).forEach((l,i)=>t(x,l,px,py+i*(size+6),size,color,align));return lines.length}
function line(x,x1,y1,x2,y2,color=palette.grid,width=1){x.strokeStyle=color;x.lineWidth=width;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke()}
function tickMax(n){if(n<=0)return 1;let p=10**Math.floor(Math.log10(n));return Math.ceil(n/p*2)/2*p}
function table(target,headers,rows){let tb=el('table'),head=el('thead'),tr=el('tr');headers.forEach(v=>{let th=el('th',v);th.scope='col';tr.append(th)});head.append(tr);tb.append(head);let body=el('tbody');rows.forEach(r=>{let tr=el('tr');r.forEach(v=>tr.append(el('td',v)));body.append(tr)});tb.append(body);$(target).replaceChildren(tb)}
function renderPyramid(){
 if($('city-b').value===$('city-a').value)$('city-b').value='';
 const ds=selectedCities(),isPct=$('unit').value==='percent', [c,x]=ctx('pyramid'), value=(d,n)=>isPct?100*n/d.total:n;
 const report=A.figureReport(ds,isPct,figureNumber(),new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}),readableDate($('data-access-date').value));
 const max=tickMax(Math.max(...ds.flatMap(d=>[...d.m,...d.f].map(n=>value(d,n))))),pw=c.width/ds.length,top=178,bottom=910,row=(bottom-top)/18;
 t(x,'Figure '+figureNumber()+'. Population age structure'+(ds.length===2?' comparison':''),c.width/2,43,36,palette.ink,'center',true);t(x,(isPct?(ds.length===1?'Percent of total population':'Percent of total population in each city'):'Residents')+(ds.length===2?' · shared scale':''),c.width/2,90,22,palette.muted,'center');
 ds.forEach((d,j)=>{let mid=pw*(j+.5),gap=43,half=pw/2-100,maxW=half-gap;
 const panel=(ds.length===2?'('+String.fromCharCode(65+j)+') ':'')+d.name;let nameSize=24;x.font='700 '+nameSize+'px system-ui';while(x.measureText(panel).width>pw-40&&nameSize>14){nameSize--;x.font='700 '+nameSize+'px system-ui'}t(x,panel,mid,127,nameSize,palette.ink,'center',true);
 t(x,'Age (years)',mid,top-14,14,palette.muted,'center');
 t(x,'Male',mid-gap-maxW/2,top-8,20,palette.male,'center',true);t(x,'Female',mid+gap+maxW/2,top-8,20,palette.female,'center',true);
 for(let k=0;k<=4;k++){let v=max*k/4,dx=maxW*k/4;for(let sign of [-1,1]){let xx=mid+sign*(gap+dx);line(x,xx,top,xx,bottom,palette.grid);t(x,isPct?v.toFixed(1)+'%':fmt(Math.round(v)),xx,bottom+24,15,palette.muted,'center')}}
 for(let i=0;i<18;i++){let y=top+(17-i)*row;let mw=maxW*value(d,d.m[i])/max,fw=maxW*value(d,d.f[i])/max;x.fillStyle=palette.male;x.fillRect(mid-gap-mw,y+5,mw,row-10);x.fillStyle=palette.female;x.fillRect(mid+gap,y+5,fw,row-10);t(x,A.ages[i],mid,y+row/2,17,palette.ink,'center',true)}
 t(x,d.period+' · total '+fmt(d.total),mid,bottom+65,20,palette.ink,'center',true);
 wrapped(x,d.source,mid,bottom+100,pw-40,16,palette.muted,'center')});
 t(x,'ZirzowLab · Age structure data lab · estimates; uncertainty not shown',c.width/2,c.height-27,17,palette.muted,'center');
 c.setAttribute('aria-label',ds.length===1?'Population pyramid for '+ds[0].name:'Population pyramids comparing '+ds.map(d=>d.name).join(' and ')+' on a shared horizontal scale');
 renderFigureReport(report);
 $('age-observation-prompt').textContent=ds.length===1?'Record your observation: Describe the shape of this population. What share is aged 65+, and what might the age structure mean for future services?':'Record your observation: Which population has a higher share aged 65+? What might that mean for future services?';
 $('age-metrics').style.gridTemplateColumns=ds.length===1?'minmax(0, 1fr)':'';
 $('age-status').textContent=ds.map(d=>d.name+' — '+d.period+' · '+d.source).join(' | ')+(ds.length===2&&ds[0].period!==ds[1].period?' · Different survey periods: interpret carefully.':'');
 $('age-metrics').replaceChildren(...ds.map(d=>{let m=A.metrics(d),a=el('article');a.append(el('h3',d.name),el('p','Population: '+fmt(d.total)),el('p','Ages 0–14: '+pct(m.y)+' · Ages 15–64: '+pct(m.w)+' · Ages 65+: '+pct(m.o)),el('p','Age dependency ratio: '+(m.dep===null?'undefined':m.dep.toFixed(1)+' per 100 working-age residents')));return a}));
 table('age-table',['Geography','Period','Age','Male count','Female count','Male % total','Female % total'],ds.flatMap(d=>A.ages.map((a,i)=>[d.name,d.period,a,fmt(d.m[i]),fmt(d.f[i]),pct(value(d,d.m[i])* (isPct?1:100/d.total)),pct(value(d,d.f[i])*(isPct?1:100/d.total))])));
}

function renderFigureReport(r){
 currentReport=r;
 $('age-figure-title').textContent=r.title;
 $('age-figure-caption').textContent=r.caption;
 $('age-interpretations').style.gridTemplateColumns=r.observations.length===1?'minmax(0, 1fr)':'';
 $('age-interpretations').replaceChildren(...r.observations.map(o=>{
  let a=el('article');a.append(el('h4',(o.panel?'('+o.panel+') ':'')+o.d.name+' — '+o.type),el('p',o.evidence),el('p',o.explanation),el('p','Ages 65+ account for '+o.m.o.toFixed(1)+'%; ages 15–64 account for '+o.m.w.toFixed(1)+'%. This figure alone does not establish population growth or decline.'));return a;
 }));
 $('age-comparison-note').hidden=!r.comparison;$('age-comparison-note').textContent=r.comparison;
 $('age-shape-method').textContent=r.method;
 let refs=el('ol');
 r.refs.forEach(ref=>{let li=el('li',ref.text);if(ref.url){let a=el('a',' Open data table ↗');a.href=ref.url;a.target='_blank';a.rel='noopener noreferrer';li.append(a)}refs.append(li)});
 const tool=el('li',r.toolRef);refs.append(tool);
 $('age-references').replaceChildren(refs);
}
function reportText(r){
 return [r.title,r.caption,'INTERPRETATION',...r.observations.map(o=>(o.panel?'('+o.panel+') ':'')+o.d.name+' — '+o.type+'\n'+o.evidence+'\n'+o.explanation),r.comparison,'METHOD AND LIMITATIONS',r.method,'REFERENCES',...r.refs.map(ref=>ref.text),r.toolRef].filter(Boolean).join('\n\n');
}
function saveAnnotatedPyramid(){saveAnnotatedFigure('pyramid',currentReport,figureNumber())}
function saveAnnotatedFigure(id,r,number){
 if(!r)return;
 let original=$(id),out=el('canvas'),width=original.width,padding=70,size=21,lineHeight=30,max=width-padding*2;
 let x=out.getContext('2d');x.font=size+'px system-ui';
 const chunks=[{text:r.title,bold:true},{text:r.caption},{text:'Interpretation',bold:true},...r.observations.map(o=>({text:(o.panel?'('+o.panel+') ':'')+o.d.name+' — '+o.type+'. '+o.evidence+' '+o.explanation})),...(r.comparison?[{text:r.comparison}]:[]),{text:'Method and limitations',bold:true},{text:r.method},{text:'References',bold:true},...r.refs.map(ref=>({text:ref.text})),{text:r.toolRef}];
 // Wrap long words and URLs as well as ordinary prose; no truncation.
 const lines=chunks.map(chunk=>{x.font=(chunk.bold?'700 ':'')+size+'px system-ui';let result=[],line='';for(let word of chunk.text.split(/\s+/)){let test=line?line+' '+word:word;if(x.measureText(test).width>max&&line){result.push(line);line=''}if(x.measureText(word).width>max){let part='';for(let char of word){if(x.measureText(part+char).width>max&&part){result.push(part);part=''}part+=char}line=part}else line=line?line+' '+word:word}if(line)result.push(line);return {bold:chunk.bold,lines:result}});
 const height=original.height+padding*2+lines.reduce((sum,l)=>sum+l.lines.length*lineHeight+16,0);if(height>16000){alert('This report is too long for one PNG. Save the labeled figure and download the full figure report separately.');return}out.width=width;out.height=height;x=out.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,out.width,out.height);x.drawImage(original,0,0);line(x,padding,original.height,width-padding,original.height,palette.grid,2);
 let y=original.height+padding;for(let para of lines){for(let s of para.lines){t(x,s,padding,y,size,palette.ink,'left',para.bold);y+=lineHeight}y+=16}
 out.toBlob(b=>{if(b)download(b,'ZirzowLab-figure-'+number+'-with-caption.png');else alert('Could not save the annotated figure.')},'image/png');
}

function graph(id,panels,stage=false){let [c,x]=ctx(id),pw=c.width/panels.length,top=stage?112:142,bot=c.height-(stage?160:190),max=tickMax(Math.max(1,...panels.flatMap(p=>p.rows.flatMap(r=>[r.cbr,r.cdr]))));t(x,stage?'Demographic transition model':'Figure '+rateFigureNumber()+'. Annual crude birth and death rates',c.width/2,35,32,palette.ink,'center',true);t(x,'Events per 1,000 residents per year'+(panels.length>1?' · shared scale':''),c.width/2,75,20,palette.muted,'center');
 const years=panels.flatMap(p=>p.rows.map(r=>r.year)),xmin=Math.min(...years),xmax=Math.max(...years),span=xmax-xmin||1;
 panels.forEach((p,j)=>{let l=pw*j+77,r=pw*(j+1)-34,xx=y=>xmin===xmax?(l+r)/2:l+(y-xmin)/span*(r-l),yy=v=>bot-v/max*(bot-top);let panelName=(!stage&&panels.length>1?'('+String.fromCharCode(65+j)+') ':'')+p.name;let nameSize=21;x.font='700 '+nameSize+'px system-ui';while(x.measureText(panelName).width>r-l&&nameSize>13){nameSize--;x.font='700 '+nameSize+'px system-ui'}t(x,panelName,(l+r)/2,top-15,nameSize,palette.ink,'center',true);
 for(let k=0;k<=5;k++){let v=max*k/5,y=yy(v);line(x,l,y,r,y);t(x,v.toFixed(v%1?1:0),l-12,y,17,palette.muted,'right')}
 let step=Math.max(1,Math.ceil(span/7));for(let y=xmin;y<=xmax;y+=step){let pos=xx(y);t(x,stage?'Stage '+y:String(y),pos,bot+24,16,palette.muted,'center')}
 if(xmax!==xmin&&(xmax-xmin)%step)t(x,String(xmax),xx(xmax),bot+24,16,palette.muted,'center');
 const sorted=[...p.rows].sort((a,b)=>a.year-b.year);
 for(const [key,color] of [['cbr',palette.birth],['cdr',palette.death]]){let last=null;for(const q of sorted){let px=xx(q.year),py=yy(q[key]);if(last&&q.year===last.year+1)line(x,xx(last.year),yy(last[key]),px,py,color,4);x.beginPath();x.arc(px,py,6,0,Math.PI*2);x.fillStyle=color;x.fill();last=q}}
 if(stage)wrapped(x,'Illustrative conceptual rates',(l+r)/2,bot+55,r-l,16,palette.muted,'center');else{t(x,'Year',(l+r)/2,bot+55,18,palette.ink,'center',true);wrapped(x,Array.from(new Set(p.rows.map(r=>r.source))).join('; '),(l+r)/2,bot+85,r-l,15,palette.muted,'center')}});
 let y=c.height-(stage?36:44);line(x,c.width/2-260,y,c.width/2-215,y,palette.birth,5);t(x,'Birth rate',c.width/2-200,y,20,palette.ink);line(x,c.width/2+25,y,c.width/2+70,y,palette.death,5);t(x,'Death rate',c.width/2+85,y,20,palette.ink)}
function selectedRates(){return [$('rate-a').value,$('rate-b').value].filter(Boolean).map(name=>({name,rows:vitals.filter(v=>v.name===name)}))}
function renderRates(){
 if($('rate-a').value===$('rate-b').value)$('rate-b').value='';
 let panels=selectedRates();graph('rates-chart',panels);
 let r=A.rateFigureReport(panels,rateFigureNumber(),new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}));currentRateReport=r;
 $('rate-figure-title').textContent=r.title;$('rate-figure-caption').textContent=r.caption;$('rates-chart').setAttribute('aria-label',r.title);
 $('rate-status').textContent=panels.map(p=>p.name+': '+[...new Set(p.rows.map(d=>d.source))].join(', ')).join(' | ');
 $('rate-interpretations').style.gridTemplateColumns=r.observations.length===1?'minmax(0, 1fr)':'';
 $('rate-interpretations').replaceChildren(...r.observations.map(o=>{let a=el('article');a.append(el('h4',(o.panel?'('+o.panel+') ':'')+o.d.name+' — '+o.type),el('p',o.evidence),el('p',o.explanation));return a}));
 $('rate-comparison-note').hidden=!r.comparison;$('rate-comparison-note').textContent=r.comparison;$('rate-shape-method').textContent=r.method;
 let refs=el('ol');r.refs.forEach(ref=>refs.append(el('li',ref.text)));refs.append(el('li',r.toolRef));$('rate-references').replaceChildren(refs);
 table('rate-table',['Geography','Year','Births','Deaths','Midyear population','CBR / 1,000','CDR / 1,000','Natural increase %'],panels.flatMap(p=>p.rows.sort((a,b)=>a.year-b.year).map(r=>[r.name,r.year,fmt(r.b),fmt(r.d),fmt(r.p),r.cbr.toFixed(2),r.cdr.toFixed(2),r.ni.toFixed(2)])));
}
function shapes(){let defs=[['Expansive','Wide base, narrow top. Often a young population with potential for growth if births remain high and survival improves.',[9,14,21,31,40,50,61,72,83,95]],['Stationary / column','Similar widths across many younger and middle age groups, tapering at older ages. May be consistent with slower growth or stability.',[12,24,44,64,72,76,79,80,78,79]],['Constrictive / inverted','Narrower base than middle or older working ages. Can indicate recent low fertility, youth out-migration or population ageing.',[19,36,53,68,85,95,93,76,62,49]]];$('shape-cards').replaceChildren(...defs.map(([name,desc,values])=>{let a=el('article'),g=el('div',undefined,'age-shape');g.setAttribute('aria-hidden','true');values.forEach(v=>{let r=el('div',undefined,'age-shape-row');for(let k=0;k<2;k++){let b=el('span');b.style.width=(v*.47)+'%';r.append(b)}g.append(r)});a.append(el('h3',name),g,el('p',desc),el('small','Illustrative shape, not measured data'));return a}))}
function download(blob,name){let url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function png(id,name){$(id).toBlob(b=>{if(b)download(b,name);else alert('Figure could not be saved. Try again.')},'image/png')}
function csvDownload(s,name){download(new Blob([s],{type:'text/csv;charset=utf-8'}),name)}
async function inputCSV(file,paste){let f=$(file).files[0];if(f){if(f.size>5e6)throw Error('CSV must be under 5 MB.');return await f.text()}let s=$(paste).value;if(!s.trim())throw Error('Choose a CSV or paste data first.');if(s.length>5e6)throw Error('CSV must be under 5 MB.');return s}
$('age-file').addEventListener('change',()=>{let f=$('age-file').files[0];if(!f)return;let match=f.name.match(/ACSDT(5|1)Y(\d{4})\.B01001/i);if(match){let year=Number(match[2]),period=match[1]==='5'?(year-4)+'–'+year:String(year);$('period').value=period;$('period').dataset.auto='true';$('period-hint').textContent=match[1]==='5'?'Detected '+period+' from ACSDT5Y'+year+' in your filename. These estimates combine five years of survey responses, ending in '+year+'. The download timestamp is not the survey year.':'Detected '+year+' from ACSDT1Y'+year+' in your filename. This is a one-year ACS estimate, not the download date.';if(!$('age-source').value.trim()||$('age-source').dataset.auto==='true'){$('age-source').value='U.S. Census Bureau, ACS '+match[1]+'-year B01001 · '+period;$('age-source').dataset.auto='true'}}else{if($('period').dataset.auto==='true'){$('period').value='';$('period').dataset.auto='false'}if($('age-source').dataset.auto==='true'){$('age-source').value='';$('age-source').dataset.auto='false'}$('period-hint').textContent='No ACS survey year could be detected from this filename. Enter the period shown in the original Census table, or use a standardized CSV with its own period column.'}$('age-import-status').textContent='File selected. Select Import and plot to generate your diagrams.'});
$('period').addEventListener('input',()=>{$('period').dataset.auto='false';if($('age-source').dataset.auto==='true'){$('age-source').value='';$('age-source').dataset.auto='false'}$('period-hint').textContent='Using the period you entered. Confirm it matches the original data source, not the date of download.'});
$('age-source').addEventListener('input',()=>{$('age-source').dataset.auto='false'});
$('import-age').onclick=async()=>{try{let data=A.parseAge(await inputCSV('age-file','age-paste'),$('period').value.trim(),$('age-source').value.trim());if(!data.length||data.length>100)throw Error('Import 1–100 geographies per file.');let first=datasets.length;datasets.push(...data);fillCities();$('city-a').value=String(first);$('city-b').value=data.length>1?String(first+1):'';renderPyramid();let message='Imported '+data.length+' dataset'+(data.length===1?'':'s')+'. '+(data.length===1?'Your single-city population pyramid is ready.':'Your population pyramids are ready.');$('age-import-status').textContent=message;$('age-result-message').textContent=message;$('age-result-message').hidden=false;$('age-import-panel').open=false;$('age-results').focus({preventScroll:true});$('age-results').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}catch(e){$('age-import-status').textContent='Import failed: '+e.message}}
$('import-rates').onclick=async()=>{try{let data=A.rates(await inputCSV('rate-file','rate-paste'),$('rate-source').value.trim(),{birthsSource:$('rate-births-source').value.trim(),deathsSource:$('rate-deaths-source').value.trim(),populationSource:$('rate-pop-source').value.trim(),accessDate:$('rate-access-date').value});if(data.length>3000)throw Error('Import at most 3,000 annual records.');let lookup=new Map(vitals.map(r=>[JSON.stringify([r.name,r.year]),r]));data.forEach(r=>lookup.set(JSON.stringify([r.name,r.year]),r));vitals=[...lookup.values()];fillRates();$('rate-a').value=data[0].name;$('rate-b').value=[...new Set(data.map(r=>r.name))][1]||'';renderRates();let message='Imported '+data.length+' annual record'+(data.length===1?'':'s')+'. Your birth and death rate figure is ready.';$('rate-import-status').textContent=message;$('rate-result-message').textContent=message;$('rate-result-message').hidden=false;$('rate-import-panel').open=false;$('rate-results').focus({preventScroll:true});$('rate-results').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}catch(e){$('rate-import-status').textContent='Import failed: '+e.message}}
for(let id of ['city-a','city-b','unit','figure-number','data-access-date'])$(id).addEventListener('change',renderPyramid);for(let id of ['rate-a','rate-b','rate-figure-number'])$(id).addEventListener('change',renderRates);
$('save-pyramid').onclick=()=>png('pyramid','ZirzowLab-figure-'+figureNumber()+'-population-pyramid.png');$('save-annotated-pyramid').onclick=saveAnnotatedPyramid;$('save-figure-report').onclick=()=>{if(currentReport)download(new Blob([reportText(currentReport)],{type:'text/plain;charset=utf-8'}),'ZirzowLab-figure-'+figureNumber()+'-report.txt')};$('copy-figure-report').onclick=async()=>{if(!currentReport)return;try{await navigator.clipboard.writeText(reportText(currentReport));$('figure-report-status').textContent='Copied caption, interpretation and references.'}catch(e){$('figure-report-status').textContent='Clipboard unavailable. Use Download figure report to save the text.'}};$('save-rates').onclick=()=>png('rates-chart','ZirzowLab-figure-'+rateFigureNumber()+'-birth-death-rates.png');$('save-annotated-rates').onclick=()=>saveAnnotatedFigure('rates-chart',currentRateReport,rateFigureNumber());$('save-rate-report').onclick=()=>{if(currentRateReport)download(new Blob([reportText(currentRateReport)],{type:'text/plain;charset=utf-8'}),'ZirzowLab-figure-'+rateFigureNumber()+'-rate-report.txt')};$('copy-rate-report').onclick=async()=>{if(!currentRateReport)return;try{await navigator.clipboard.writeText(reportText(currentRateReport));$('rate-report-status').textContent='Copied caption, interpretation and references.'}catch(e){$('rate-report-status').textContent='Clipboard unavailable. Use Download figure report to save the text.'}};
$('save-age-csv').onclick=()=>csvDownload(A.ageCSV(selectedCities()),'ZirzowLab-age-structure.csv');$('age-template').onclick=()=>csvDownload(A.ageCSV(A.cities),'ZirzowLab-age-structure-template.csv');$('rate-template').onclick=()=>csvDownload(A.demoRateCSV,'ZirzowLab-vital-statistics-example.csv');
$('save-rate-csv').onclick=()=>csvDownload('geography,year,births,deaths,population,source,births_source,deaths_source,population_source,access_date,cbr_per_1000,cdr_per_1000,natural_increase_pct\n'+selectedRates().flatMap(p=>p.rows.map(r=>[r.name,r.year,r.b,r.d,r.p,r.source,r.birthsSource||'',r.deathsSource||'',r.populationSource||'',r.accessDate||'',r.cbr.toFixed(4),r.cdr.toFixed(4),r.ni.toFixed(4)].map(esc).join(','))).join('\n'),'ZirzowLab-vital-rates.csv');
$('record-age').onclick=()=>{if(selectedCities().length<1||$('age-observation').value.trim().length<8){$('age-record-status').textContent='Choose at least one dataset and write an observation first.';return}ageDone=true;$('age-record-status').textContent='Age investigation recorded.';progress()};
$('record-rates').onclick=()=>{if($('rate-observation').value.trim().length<8){$('rate-record-status').textContent='Write your observation first.';return}rateDone=true;$('rate-record-status').textContent='Vital statistics investigation recorded.';progress()};
const qs=[
['Which historical theory warns that unchecked human population growth could outpace available food and other resources?',['Cornucopian theory','Malthusian theory','Demographic transition theory','Stationary population theory'],1,'Malthusian theory is associated with Thomas Malthus (1798), who argued that population could grow faster than its resource base. Technology, resource distribution and changes in fertility complicate this prediction.'],
['According to the UN World Population Prospects 2024 medium projection, approximately how many billion people live on Earth at mid-2026? Round to the nearest tenth (enter only the number).',null,8.3,'The UN projected approximately 8.30 billion at mid-2026, or 8.3 billion to the nearest tenth. This dated projection is an estimate, not an exact live count.'],
['Which measure estimates the number of children born per woman over her reproductive lifetime under current age-specific fertility rates?',['Crude birth rate','Population growth rate','Total fertility rate','Life expectancy','Replacement-level fertility'],2,'Total fertility rate (TFR) is measured in births per woman. Replacement-level fertility is the TFR needed to replace a generation under given survival conditions in the absence of migration.'],
['A population grows by 2% each year. What does the Rule of 70 estimate, and what is the result?',['Crude birth rate; 35 per 1,000','Doubling time; approximately 35 years','Annual death rate; 0.35%','Doubling time; approximately 140 years'],1,'Divide 70 by the positive annual percentage growth rate: 70 ÷ 2 = 35 years. The rule assumes constant proportional growth and is an approximation.'],
['Which pyramid shape is often associated with ageing, low-fertility populations such as Italy and Germany?',['A broad triangular base with progressively narrower cohorts','A narrow base and broader adult cohorts (constrictive, urn- or diamond-like)','A perfectly rectangular distribution at every age','An upside-down triangle with a continuously widening top'],1,'Low fertility can produce smaller young cohorts and a broader adult middle. The oldest age bands usually taper because of mortality; migration and historical births also affect the shape.'],
['In the classic demographic transition model, which combination characterizes Stage 1, the high-mortality pre-industrial stage?',['High birth rate and high death rate','High birth rate and low death rate','Low birth rate and low death rate','Low birth rate and high death rate'],0,'In Stage 1, births and deaths are both high and natural increase is often small. In Stage 2, death rates decline before birth rates, which creates more rapid growth.'],

['Which age structure typically shows a broad base and a relatively small older population?',['Expansive','Stationary','Constrictive'],0,'An expansive pyramid indicates a relatively youthful age distribution.'],
['Why might a growing city with a large 0–14 cohort need different investments?',['It must reduce elder care','It may need more schools and childcare','Age structure determines exact future water demand'],1,'Age structure helps plan services but does not predict exact demand.'],
['A city records 1,500 births with a midyear population of 100,000. What is its crude birth rate?',['1.5 per 1,000','15 per 1,000','150 per 1,000'],1,'1,500 ÷ 100,000 × 1,000 = 15 births per 1,000 per year.'],
['CBR is 12 and CDR is 9 per 1,000. What is natural increase?',['0.3%','3%','−0.3%'],0,'(12 − 9) ÷ 10 = 0.3% per year, before migration.'],
['In the demographic transition, which pattern is typical of stage 2?',['Both rates suddenly become zero','Birth rate falls first','Death rate falls while birth rate remains high'],2,'The gap between births and deaths widens, increasing natural growth.'],
['Can a city’s age pyramid alone tell you its exact annual births, deaths or TFR?',['Yes, from the base','No; use separate fertility and vital statistics data','Yes, if it has 18 age bands'],1,'A pyramid is a snapshot. Rates require separate event data and denominators.']
,
["Using UNFPA's 2024 categories, what percentage of people lived in less developed regions? Round to a whole number (no percent sign).",null,84,"UNFPA reported 6.842 billion of 8.119 billion people in less developed regions: 6.842 ÷ 8.119 × 100 ≈ 84.3%, which rounds to 84. The figure depends on the year and definition."],
["Which country was traditionally used as a youthful, broad-based age-structure example relative to Italy, Germany, Russia and Japan?",["India","Italy","Germany","Russia","Japan"],0,"India historically had a younger age structure. Its pyramid has changed as fertility declined, so current age data must be examined rather than assuming a fixed shape."],
["A roughly column-shaped age structure under low mortality and little migration is commonly associated with TFR near which value?",["1.5 births per woman","2.1 births per woman","3.4 births per woman","5.0 births per woman"],1,"Around 2.1 births per woman is approximate replacement-level fertility in a low-mortality population. A column shape alone does not establish actual TFR."],
["What primarily determines environmental carrying capacity?",["Birth rate alone","Death rate alone","Availability of limiting resources and ecosystem conditions","Infant mortality alone","Replacement-level fertility alone"],2,"Carrying capacity depends on limiting resources and environmental conditions. Human capacity also varies with consumption, technology and resource distribution."],
["A village starts with 500 residents. There are 50 births, 40 deaths, 40 immigrants and no emigrants. What is its annual percentage change? Enter a whole number without the percent sign.",null,10,"Net change = 50 − 40 + 40 − 0 = 50 people. Divide by the starting population and multiply by 100: 50 ÷ 500 × 100 = 10%."],
["A village grows at a constant rate of 7% per year. Using the Rule of 70, how many years will it take to double? Enter a whole number.",null,10,"Approximate doubling time = 70 ÷ 7 = 10 years, assuming a constant positive growth rate."],
["In a classroom example, CBR = 21 and CDR = 11 per 1,000 people per year. With zero net migration, what is annual population growth as a whole percent? Enter only the number.",null,1,"Natural increase is (21 − 11) ÷ 10 = 1% per year. With zero net migration, that is also the total growth rate."],
["What is a likely tendency of a broad-based expansive age pyramid if fertility and survival patterns remain favorable to growth?",["No population growth","Potential for rapid population increase","Guaranteed permanent stability","Guaranteed immediate decline"],1,"Large young cohorts can produce population momentum as they reach reproductive ages. Rapid growth is possible, but future fertility, mortality and migration also matter."],
["All else equal, which type of consumption tends to produce a higher per-person environmental footprint?",["Higher material and energy consumption","Lower material and energy consumption","Country income never matters","All people have identical environmental impacts"],0,"Higher consumption usually increases impact when technology and other factors are held constant. High-consumption residents often have higher footprints, but averages do not describe every individual."],
["The number of live births per 1,000 residents per year is called the:",["Total fertility rate","Natural increase rate","Infant mortality rate","Crude birth rate","Total population growth rate"],3,"CBR expresses annual live births divided by midyear population × 1,000. TFR is births per woman, while natural increase incorporates both births and deaths."],
["Which TWO characteristics are often associated with the later, low-rate stage of demographic transition?",["High birth rates and very short doubling time","Ageing population","Actual fertility near or below replacement","Guaranteed high unemployment","Always high age-specific mortality"],[1,2],"Later-stage populations commonly have ageing age structures and actual TFR near or below replacement. Birth and death rates are typically low, but age structure can affect crude death rates."],
["Which THREE input factors appear in the IPAT equation?",["Population","Pollution","Technology (impact intensity)","Affluence (consumption per person)","Infant mortality","Political power"],[0,2,3],"I = P × A × T: environmental impact equals population × affluence × technology (impact per unit of consumption). Pollution may be an impact indicator, not an independent input in IPAT."],
["According to the UN World Population Prospects 2024 medium projection, which range contains the projected global population in 2100?",["5–8 billion","8–11 billion","11–14 billion","14–17 billion","17–20 billion"],1,"The UN medium projection is about 10.2 billion in 2100 after a projected peak of around 10.3 billion in the mid-2080s. This is a projection, not a certainty."],
["Fill in one word: Holding population and environmental impact intensity constant, increased consumption per person generally produces a(n) ______ in environmental impact.",null,"increase","Under IPAT, if P and T stay fixed, increasing affluence A increases I. Actual total degradation may behave differently when cleaner technology or policy changes."]
];const mastered=new Set;
function progress(){let n=mastered.size;$('mastery').textContent=n+' of '+qs.length+' concepts mastered.';if(ageDone&&rateDone&&n===qs.length){window.ZLStudentComplete?.({certificate:true,score:100});}let ready=ageDone&&rateDone&&n===qs.length&&$('student-name').value.trim();$('cert-btn').disabled=!ready;$('cert-print').disabled=!ready;$('cert-status').textContent=ready?'Ready to generate your certificate.':'Complete both recorded investigations, all '+qs.length+' questions, and enter your name.'}
function assessQuizAnswer(correct,answer){
 if(Array.isArray(correct))return Array.isArray(answer)&&answer.length===correct.length&&correct.every(v=>answer.includes(v));
 if(typeof correct==='number')return typeof answer==='number'&&Number.isFinite(answer)&&Math.abs(answer-correct)<1e-8;
 return String(answer).trim().toLowerCase()===String(correct).trim().toLowerCase();
}
function setupQuiz(){
 $('quiz-question-count').textContent=qs.length;$('cert-question-count').textContent=qs.length;
 qs.forEach(([q,options,correct,feedback],i)=>{
  let a=el('article',undefined,'age-question'),field=el('fieldset'),legend=el('legend',(i+1)+'. '+q);
  field.append(legend);let response;
  if(options){
   const multiple=Array.isArray(correct);
   if(multiple)field.append(el('p','Choose '+correct.length+' answers.','age-small'));
   options.forEach((op,j)=>{let l=el('label'),input=el('input');input.type=multiple?'checkbox':'radio';input.name='q'+i;input.value=j;l.append(input,document.createTextNode(op));field.append(l)})
  }else{
   let l=el('label','Your answer'),input=el('input');input.type=typeof correct==='number'?'number':'text';input.id='answer-'+i;input.name='q'+i;
   if(typeof correct==='number'){input.step=Number.isInteger(correct)?'1':'0.1';input.inputMode=Number.isInteger(correct)?'numeric':'decimal';input.placeholder=Number.isInteger(correct)?'Whole number':'Number to the nearest tenth'}else{input.autocomplete='off';input.placeholder='One word'}
   l.htmlFor=input.id;l.append(input);field.append(l);response=input;
  }
  let b=el('button','Check answer','age-btn'),f=el('p',undefined,'age-feedback');b.type='button';f.setAttribute('role','status');
  b.onclick=()=>{
   let answer;
   if(response){let raw=response.value.trim();if(!raw){f.textContent='Enter an answer first.';return}answer=typeof correct==='number'?Number(raw):raw}
   else{let checked=[...field.querySelectorAll('input:checked')].map(x=>Number(x.value));if(!checked.length){f.textContent='Select an answer.';return}if(Array.isArray(correct)&&checked.length!==correct.length){f.textContent='Choose exactly '+correct.length+' answers.';return}answer=Array.isArray(correct)?checked:checked[0]}
   let good=assessQuizAnswer(correct,answer);f.textContent=(good?'Correct! ':'Try again. ')+feedback;f.className='age-feedback '+(good?'good':'bad');
   if(good){mastered.add(i);field.disabled=true;b.disabled=true}progress()
  };
  if(response)response.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();b.click()}});
  a.append(field,b,f);$('questions').append(a)
 });
}
function certificate(){let c=$('certificate-canvas');c.hidden=false;let x=c.getContext('2d');x.fillStyle='#f6fbfa';x.fillRect(0,0,c.width,c.height);x.strokeStyle='#1b6a71';x.lineWidth=12;x.strokeRect(33,33,c.width-66,c.height-66);x.strokeStyle='#c6a569';x.lineWidth=3;x.strokeRect(55,55,c.width-110,c.height-110);t(x,'ZIRZOWLAB.',750,135,44,palette.ink,'center',true);t(x,'CERTIFICATE OF COMPLETION',750,245,40,palette.ink,'center',true);t(x,'Presented to',750,345,29,palette.muted,'center');let name=$('student-name').value.trim(),size=65;while(size>26){x.font='700 '+size+'px system-ui';if(x.measureText(name).width<1320)break;size--}t(x,name,750,438,size,palette.ink,'center',true);line(x,220,498,1280,498,'#c6a569',3);t(x,'for completing the virtual laboratory',750,556,29,palette.muted,'center');t(x,'Age Structure & Population Data',750,640,47,palette.ink,'center',true);t(x,'Two investigations · '+qs.length+' concepts mastered',750,718,26,palette.muted,'center');t(x,new Date().toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'}),750,815,25,palette.ink,'center');t(x,'Introduction to Environmental Science · Self-directed educational activity',750,900,19,palette.muted,'center')}
$('student-name').addEventListener('input',progress);$('cert-btn').onclick=()=>{certificate();png('certificate-canvas','ZirzowLab-age-structure-certificate.png')};$('cert-print').onclick=()=>{certificate();window.print()};

function updateGrowth(){
 const r=Number($('growth-rate').value),factor=1+r/100,initial=100000,years=40,final=initial*Math.pow(factor,years);
 $('growth-value').textContent=(r>0?'+':'')+r.toFixed(1)+'%';
 $('growth-double').textContent=r>0?(70/r).toFixed(1)+' years':'No doubling';
 $('growth-exact').textContent=r>0?(Math.log(2)/Math.log(factor)).toFixed(1)+' years':'No doubling';
 $('growth-projected').textContent=fmt(Math.round(final));
 let [c,x]=ctx('growth-chart'),l=125,rr=c.width-50,top=78,bot=c.height-70,max=tickMax(Math.max(initial,final)*1.08),xx=t=>l+t/years*(rr-l),yy=n=>bot-n/max*(bot-top);
 t(x,'Population under a constant annual growth rate',c.width/2,38,26,palette.ink,'center',true);
 for(let i=0;i<=4;i++){let n=max*i/4,y=yy(n);line(x,l,y,rr,y,palette.grid);t(x,fmt(Math.round(n)),l-12,y,16,palette.muted,'right')}
 for(let i=0;i<=4;i++){let year=i*10,px=xx(year);line(x,px,top,px,bot,palette.grid);t(x,year,px,bot+25,17,palette.muted,'center')}
 t(x,'Years from start',c.width/2,c.height-18,17,palette.ink,'center');t(x,'Residents',l-10,top-20,16,palette.muted,'right');
 x.beginPath();x.moveTo(xx(0),yy(initial));for(let y=1;y<=years;y++)x.lineTo(xx(y),yy(initial*Math.pow(factor,y)));x.strokeStyle=palette.male;x.lineWidth=5;x.stroke();x.fillStyle=palette.male;x.beginPath();x.arc(xx(years),yy(final),7,0,Math.PI*2);x.fill();
 c.setAttribute('aria-label','Hypothetical population at '+r.toFixed(1)+' percent annual growth: 100,000 initially, '+fmt(Math.round(final))+' after 40 years.');
}
$('growth-rate').addEventListener('input',updateGrowth);updateGrowth();


function updateIPAT(){
 let p=Number($('ipat-p').value),a=Number($('ipat-a').value),t=Number($('ipat-t').value),impact=p*a*t,baseline=20000,ratio=100*impact/baseline;
 $('ipat-p-value').textContent=fmt(p);$('ipat-a-value').textContent=fmt(a);$('ipat-t-value').textContent=t.toFixed(1);
 $('ipat-calculation').textContent=fmt(p)+' × '+a+' × '+t.toFixed(1)+' = '+fmt(Math.round(impact))+' kg CO₂e/year';
 $('ipat-comparison').textContent=Math.abs(ratio-100)<0.01?'Matches the '+fmt(baseline)+' kg baseline.':(ratio>100?'Above':'Below')+' baseline by '+Math.abs(ratio-100).toFixed(1)+'%.';
 $('ipat-ratio').textContent=ratio.toFixed(1)+'% of baseline';
 const scale=Math.max(100,ratio);$('ipat-bar').style.width=100*ratio/scale+'%';$('ipat-baseline-bar').style.width=10000/scale+'%';
}
for(const id of ['ipat-p','ipat-a','ipat-t'])$(id).addEventListener('input',updateIPAT);
$('ipat-reset').onclick=()=>{$('ipat-p').value='1000';$('ipat-a').value='10';$('ipat-t').value='2';updateIPAT()};updateIPAT();

shapes();graph('transition-chart',[{name:'Conceptual model',rows:[{year:1,cbr:35,cdr:34},{year:2,cbr:35,cdr:12},{year:3,cbr:20,cdr:9},{year:4,cbr:10,cdr:10}]}],true);fillCities();renderPyramid();fillRates();renderRates();setupQuiz();progress();
