/* Original interactive teaching models. No network calls or user-data collection. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const model=document.querySelector('[data-model]');
const text=(id,value)=>{const el=$(id);if(el)el.textContent=value;};
const press=(container,attr,value)=>container.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset[attr]===value)));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function ellipse(ctx,x,y,rx,ry,fill,stroke='#285068',width=2){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
function label(ctx,x,y,s,color='#153447',size=18,align='left'){ctx.fillStyle=color;ctx.font='600 '+size+'px system-ui,sans-serif';ctx.textAlign=align;ctx.fillText(s,x,y);ctx.textAlign='left';}
function line(ctx,x1,y1,x2,y2,c='#264d64',w=2){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function arrow(ctx,x1,y1,x2,y2,color='#066a9c'){line(ctx,x1,y1,x2,y2,color,5);const a=Math.atan2(y2-y1,x2-x1);ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-15*Math.cos(a-.53),y2-15*Math.sin(a-.53));ctx.lineTo(x2-15*Math.cos(a+.53),y2-15*Math.sin(a+.53));ctx.closePath();ctx.fillStyle=color;ctx.fill();}
function rounded(ctx,x,y,w,h,r,fill,stroke='#285068',width=2){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
function clear(canvas){const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#eaf4f5';ctx.fillRect(0,0,canvas.width,canvas.height);return ctx;}
function experiment(){
 const drawDots=(id,n)=>{const el=$(id);el.replaceChildren();const fragment=document.createDocumentFragment();for(let i=0;i<n;i++){const span=document.createElement('span');span.className='bio-dot';span.setAttribute('aria-hidden','true');fragment.append(span);}el.append(fragment);};
 const run=()=>{const n=Number($('beetle-n').value),design=$('beetle-design').value,p={controlled:.70,confounded:.85,null:.50}[design],dark=Array.from({length:n},()=>Math.random()<p?1:0).reduce((a,b)=>a+b,0),pct=dark/n*100;
 text('dark-count',dark);text('light-count',n-dark);drawDots('dark-dots',dark);drawDots('light-dots',n-dark);$('beetle-bar').style.width=pct+'%';$('beetle-bar').parentElement.setAttribute('aria-label',pct.toFixed(1)+' percent chose darkness');
 const context=design==='confounded'?'Light and moisture changed together, so this result cannot isolate the effect of light.':design==='null'?'The null model predicts equal long-run preferences; sampling variation can still create a difference.':'Humidity was controlled in this model. Compare repeated independent trials and use an appropriate statistical test before concluding that a preference exists.';
 text('beetle-result',dark+' of '+n+' beetles chose darkness ('+pct.toFixed(1)+'%). '+context);};
 $('beetle-run').addEventListener('click',run);run();
}
function chemistry(){
 const slider=$('ph-slider'),fmt=n=>n>=.001&&n<10000?Number(n.toPrecision(3)).toLocaleString('en-US'):n.toExponential(2).replace('e',' × 10^');
 const ph=()=>{const v=Number(slider.value),h=Math.pow(10,-v),factor=Math.pow(10,7-v);text('ph-val',v.toFixed(1));text('ph-h',fmt(h)+' mol/L');text('ph-relative',fmt(factor)+'×');$('ph-marker').style.left=(v/14*100)+'%';text('ph-state',v<7?'Acidic relative to neutral water at 25°C. Higher hydrogen ion activity than pH 7.':v>7?'Basic relative to neutral water at 25°C. Lower hydrogen ion activity than pH 7.':'Near neutral at 25°C; approximately 10⁻⁷ mol/L hydrogen ions in the dilute-solution approximation.');};
 slider.addEventListener('input',ph);ph();
 const canvas=$('molecule-canvas'),buttons=$('molecule-buttons');
 const hex=(ctx,x,y,r)=>{ctx.beginPath();for(let i=0;i<6;i++){const a=Math.PI/3*i-Math.PI/6;const px=x+r*Math.cos(a),py=y+r*Math.sin(a);i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fillStyle='#f1ba64';ctx.fill();ctx.strokeStyle='#865c23';ctx.lineWidth=3;ctx.stroke();};
 const structures={carb:'Carbohydrates: sugar units linked by glycosidic bonds. Glucose is a monosaccharide; linked glucose units can make starch, glycogen or cellulose. The type of linkage changes structure and function.',lipid:'Phospholipid: a polar phosphate-containing head and nonpolar fatty acid tails. This amphipathic design favors bilayer formation in water. Other lipids, such as triglycerides, have different structures.',protein:'Protein: amino acids joined into a polypeptide by peptide bonds. Side chains differ in charge and polarity; interactions help the chain fold into a functional three-dimensional structure.',dna:'DNA: nucleotides contain a sugar, phosphate and nitrogenous base. Two antiparallel strands are connected through complementary base pairing: A–T and G–C. The sugar-phosphate backbone is covalently linked.'};
 const draw=type=>{press(buttons,'molecule',type);const c=clear(canvas);label(c,24,32,{carb:'Linked sugar units',lipid:'Amphipathic phospholipid',protein:'Polypeptide chain',dna:'DNA double-stranded segment'}[type],'#153447',21);
 if(type==='carb'){for(let i=0;i<3;i++){let x=165+i*195;hex(c,x,132,51);label(c,x,139,'Sugar','#563b1b',18,'center');if(i<2){line(c,x+47,132,x+148,132,'#815e2a',4);label(c,x+97,117,'O','#153447',18,'center');}}label(c,360,245,'Glycosidic links between monosaccharides','#153447',19,'center');}
 if(type==='lipid'){ellipse(c,360,76,47,34,'#76c9e0','#286b88',3);label(c,360,83,'Head','#153447',17,'center');line(c,340,108,325,150,'#8c6b2e',5);line(c,380,108,400,150,'#8c6b2e',5);for(const [x,d] of [[325,-1],[400,1]]){c.strokeStyle='#b68533';c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(x,150);c.lineTo(x+13*d,185);c.lineTo(x-10*d,220);c.lineTo(x+12*d,260);c.stroke();c.lineCap='butt';}label(c,54,75,'Hydrophilic head');line(c,230,72,309,72);label(c,450,224,'Hydrophobic tails');line(c,448,214,417,214);}
 if(type==='protein'){const colors=['#83c5d6','#f3c16c','#c5b2dc','#83bf99','#f3c16c','#83c5d6'];const points=[[82,146],[185,119],[290,161],[395,112],[500,156],[620,116]];points.forEach(([x,y],i)=>{if(i)line(c,points[i-1][0],points[i-1][1],x,y,'#536578',4);ellipse(c,x,y,32,27,colors[i]);label(c,x,y+5,'AA'+(i+1),'#153447',15,'center');line(c,x,y+27,x,y+55,'#536578',2);ellipse(c,x,y+63,13,10,colors[i]);});label(c,360,258,'Amino acid sequence and variable side chains','#153447',19,'center');}
 if(type==='dna'){const bases=[['A','T'],['G','C'],['T','A'],['C','G'],['A','T']];for(let i=0;i<bases.length;i++){const x=125+i*117;rounded(c,x-25,80,50,30,8,'#96c7e1');rounded(c,x-25,210,50,30,8,'#96c7e1');if(i){line(c,x-92,95,x-25,95,'#356789',5);line(c,x-92,225,x-25,225,'#356789',5);}line(c,x,110,x,210,'#7595a1',2);rounded(c,x-19,117,38,34,8,'#edc47a');rounded(c,x-19,169,38,34,8,'#9dcba7');label(c,x,140,bases[i][0],'#153447',18,'center');label(c,x,192,bases[i][1],'#153447',18,'center');}label(c,24,68,"5′");label(c,665,68,"3′");label(c,24,258,"3′");label(c,665,258,"5′");label(c,360,280,'Complementary base pairs · antiparallel backbones','#153447',17,'center');}
 text('molecule-info',structures[type]);};
 buttons.addEventListener('click',e=>{const b=e.target.closest('[data-molecule]');if(b)draw(b.dataset.molecule);});draw('carb');
}
function cell(){
 const canvas=$('cell-canvas'),types=$('cell-types'),orgs=$('organelle-buttons');let type='animal',active='nucleus',parts=[];
 const structures={membrane:['Plasma membrane','Selectively regulates exchange with the environment; present in all cells.'],cytoplasm:['Cytoplasm','Cell contents inside the membrane; the cytosol is the aqueous portion where many metabolic reactions occur.'],nucleus:['Nucleus','A double-membrane compartment containing most eukaryotic DNA; site of transcription.'],ribosome:['Ribosomes','Translate messenger RNA into polypeptides. Present in eukaryotes and prokaryotes.'],mito:['Mitochondrion','Aerobic cellular respiration generates ATP; inner membrane folds increase surface area.'],er:['Rough ER','Ribosome-studded membranes synthesize and process many secretory and membrane proteins.'],golgi:['Golgi apparatus','Modifies, sorts and packages a variety of proteins and lipids.'],vesicle:['Vesicle','Membrane-bound carrier or storage compartment.'],wall:['Cell wall','Provides structural support. Plant walls contain cellulose; bacterial wall chemistry differs.'],vacuole:['Central vacuole','Water and solute storage, recycling, and maintenance of turgor in many plant cells.'],chloroplast:['Chloroplast','Photosynthesis converts light energy into chemical energy; internal thylakoid membranes house light reactions.'],nucleoid:['Nucleoid','DNA-containing region lacking a membrane-bound nucleus.'],flagellum:['Flagellum','Rotating appendage used for motility in some bacteria.'],plasmid:['Plasmid','Small, often circular DNA molecule that can carry accessory genes; not present in every bacterium.']};
 function add(k,x,y,rx,ry,shape){parts.push({k,x,y,rx,ry});const c=canvas.getContext('2d');if(k===active){ellipse(c,x,y,rx+7,ry+7,'#ffe7a0','#bc7b06',4);}shape(c);}
 function organelle(k,x,y,rx,ry,color,inner){add(k,x,y,rx,ry,c=>{ellipse(c,x,y,rx,ry,color);if(inner)inner(c,x,y,rx,ry);});}
 const mito=(c,x,y)=>{for(let i=-2;i<3;i++){c.strokeStyle='#8e4c36';c.lineWidth=2;c.beginPath();c.moveTo(x+i*12,y-13);c.quadraticCurveTo(x+i*12+9,y,x+i*12,y+13);c.stroke();}};
 const nuc=(c,x,y)=>ellipse(c,x+10,y-7,16,15,'#8f72bd','#573f87');
 const er=(c,x,y)=>{for(let i=0;i<4;i++){c.strokeStyle='#5379b2';c.lineWidth=7;c.beginPath();c.moveTo(x-39,y-27+i*16);c.bezierCurveTo(x-8,y-43+i*16,x+7,y-7+i*16,x+39,y-27+i*16);c.stroke();for(let j=0;j<5;j++)ellipse(c,x-33+j*15,y-31+i*16,2.2,2.2,'#263a63','#263a63',1);}};
 const golgi=(c,x,y)=>{for(let i=0;i<5;i++){c.strokeStyle='#b96751';c.lineWidth=6;c.beginPath();c.moveTo(x-34+i*3,y-28+i*13);c.quadraticCurveTo(x,y-2+i*13,x+34-i*3,y-28+i*13);c.stroke();}};
 const chloro=(c,x,y)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)rounded(c,x+i*25-9,y+j*8-3,18,6,3,'#3d8e60','#236143',1);};
 const dots=(c,x,y)=>{for(let i=0;i<7;i++)ellipse(c,x-25+(i*17)%50,y-18+(i*11)%35,4,4,'#355e91','#204772',1);};
 function draw(){const c=clear(canvas);parts=[];label(c,24,30,{animal:'Animal cell',plant:'Photosynthetic plant cell',bacteria:'Generic bacterium'}[type],'#183f51',22);
 if(type==='animal'){ellipse(c,360,235,280,177,'#cde7e2',active==='membrane'?'#d89419':'#277b80',active==='membrane'?8:4);parts.push({k:'membrane',x:360,y:235,rx:280,ry:177},{k:'cytoplasm',x:360,y:235,rx:263,ry:160});organelle('nucleus',285,190,70,59,'#c9b7e8',nuc);organelle('mito',496,144,49,24,'#f0b28f',mito);organelle('mito',213,312,49,24,'#f0b28f',mito);add('er',405,243,61,48,ctx=>er(ctx,405,243));add('golgi',493,302,42,41,ctx=>golgi(ctx,493,302));organelle('vesicle',559,244,15,15,'#f5d788');add('ribosome',160,213,37,28,ctx=>dots(ctx,160,213));}
 else if(type==='plant'){rounded(c,79,55,562,353,44,'#a8d399',active==='wall'?'#d89419':'#428553',active==='wall'?9:5);rounded(c,94,70,532,323,39,'#d4e8ba',active==='membrane'?'#d89419':'#46917d',active==='membrane'?7:3);parts.push({k:'wall',x:360,y:231,rx:282,ry:177},{k:'membrane',x:360,y:231,rx:265,ry:161},{k:'cytoplasm',x:360,y:231,rx:255,ry:153});organelle('vacuole',370,232,126,105,'#b7e4f1');organelle('nucleus',177,183,48,43,'#c9b7e8',nuc);organelle('chloroplast',530,129,52,27,'#8bcc8a',chloro);organelle('chloroplast',530,323,52,27,'#8bcc8a',chloro);organelle('mito',184,323,44,21,'#efb28e',mito);add('er',189,255,43,29,ctx=>er(ctx,189,255));add('golgi',534,235,40,38,ctx=>golgi(ctx,534,235));add('ribosome',398,91,39,20,ctx=>dots(ctx,398,91));}
 else {rounded(c,100,108,505,233,115,'#e0b87b',active==='wall'?'#d89419':'#8b6c37',active==='wall'?9:4);rounded(c,115,123,475,203,100,'#f8e5ac',active==='membrane'?'#d89419':'#5b9a91',active==='membrane'?7:4);parts.push({k:'wall',x:352,y:224,rx:250,ry:118},{k:'membrane',x:352,y:224,rx:233,ry:101},{k:'cytoplasm',x:352,y:224,rx:223,ry:92});add('nucleoid',340,219,106,62,ctx=>{ctx.beginPath();ctx.strokeStyle='#8756ad';ctx.lineWidth=6;ctx.moveTo(244,211);ctx.bezierCurveTo(295,105,318,325,380,195);ctx.bezierCurveTo(450,125,437,290,350,265);ctx.bezierCurveTo(260,300,294,170,244,211);ctx.stroke();});organelle('plasmid',500,211,22,19,'#f8e5ac',(ctx,x,y)=>{ctx.strokeStyle='#ac65a0';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x,y,15,12,0,0,Math.PI*2);ctx.stroke();});add('ribosome',186,228,36,28,ctx=>dots(ctx,186,228));add('flagellum',652,238,56,45,ctx=>{ctx.strokeStyle='#9c7755';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(600,224);ctx.bezierCurveTo(620,180,660,290,705,220);ctx.stroke();});}
 const item=parts.find(x=>x.k===active);if(item){const x=clamp(item.x,110,610),y=clamp(item.y+item.ry+24,62,414);line(c,item.x,item.y+Math.min(item.ry,50),x,y-17,'#a86d06',2);const name=structures[active][0];const width=Math.min(270,c.measureText(name).width+38);rounded(c,x-width/2,y-18,width,33,9,'#fff4d2','#c18723');label(c,x,y+5,name,'#573e12',17,'center');}
 press(orgs,'organelle',active);const info=structures[active];text('organelle-info',info[0]+': '+info[1]);}
 function setType(t){type=t;active=t==='bacteria'?'nucleoid':'nucleus';press(types,'cell',t);draw();orgs.replaceChildren();const keys=[...new Set(parts.map(p=>p.k))];keys.forEach(k=>{let b=document.createElement('button');b.type='button';b.textContent=structures[k][0];b.dataset.organelle=k;orgs.append(b);});draw();}
 types.addEventListener('click',e=>{let b=e.target.closest('[data-cell]');if(b)setType(b.dataset.cell);});orgs.addEventListener('click',e=>{let b=e.target.closest('[data-organelle]');if(b){active=b.dataset.organelle;draw();}});
 canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;let hit=[...parts].reverse().find(p=>((x-p.x)/p.rx)**2+((y-p.y)/p.ry)**2<=1);if(hit){active=hit.k;draw();}});
 const size=()=>{const l=Number($('cell-size').value);text('size-val',l+' µm');text('cell-sa',6*l*l+' µm²');text('cell-v',l**3+' µm³');text('cell-ratio',(6/l).toFixed(2)+' µm⁻¹');};$('cell-size').addEventListener('input',size);size();setType('animal');
}
function osmosis(){
 const canvas=$('osm-canvas'),slider=$('osm-slider'),types=$('osm-types');let type='animal';
 function update(){let v=Number(slider.value),ton=v<300?'Hypotonic':v>300?'Hypertonic':'Isotonic',direction=v<300?'Into cell':v>300?'Out of cell':'No net movement';press(types,'osm',type);text('osm-val',v+' mOsm/L');text('osm-tonicity',ton);text('osm-direction',direction);
 const info=v===300?(type==='plant'?'No net movement under the simplified initial conditions. The plant cell may be flaccid without a pressure difference.':'No sustained net movement; the cell maintains approximately its starting volume.'):v<300?(type==='plant'?'Water enters; the cell wall resists expansion and turgor pressure can develop.':'Net water enters and the cell tends to swell. Strong hypotonic conditions may cause lysis.'):(type==='plant'?'Water leaves; reduced turgor can lead to plasmolysis as the membrane pulls away from the wall.':'Net water leaves and the cell tends to shrink.');text('osm-info',info);
 const c=clear(canvas);label(c,25,32,'External solution: '+v+' mOsm/L','#24475c',20);let r=clamp(100+((300-v)/300)*42,62,130);
 if(type==='plant'){rounded(c,185,75,350,274,24,'#a9d18b','#38754c',6);let w=v>300?Math.max(185,314-(v-300)*.32):326,h=v>300?Math.max(150,235-(v-300)*.24):250;rounded(c,360-w/2,212-h/2,w,h,18,'#c9e7ee','#367b8e',4);rounded(c,360-w*.34,212-h*.34,w*.68,h*.68,18,'#96d2e9','#5f95ac',2);}
 else{ellipse(c,360,210,r,r,'#acdada','#2c8a9a',5);ellipse(c,360,210,r*.35,r*.32,'#a7a1d8','#645b9e',3);}
 // Deterministic particle locations illustrate relative external solute density.
 for(let i=0;i<Math.round(v/14);i++){let x=25+((i*137+19)%670),y=55+((i*83+37)%330);if(x>167&&x<553&&y>60&&y<360)continue;ellipse(c,x,y,4,4,'#b68045','#78522c',1);}
 for(let i=0;i<17;i++){let a=i*2.4,x=360+Math.cos(a)*r*.65,y=210+Math.sin(a)*r*.64;ellipse(c,x,y,3.6,3.6,'#7c608c','#5b426b',1);}
 if(v<300){arrow(c,70,180,202,180);arrow(c,650,240,518,240);label(c,79,163,'H₂O','#066a9c');label(c,596,223,'H₂O','#066a9c');}
 else if(v>300){arrow(c,204,180,70,180);arrow(c,518,240,650,240);label(c,82,163,'H₂O','#066a9c');label(c,598,223,'H₂O','#066a9c');}
 else {arrow(c,90,166,183,166,'#54809a');arrow(c,183,192,90,192,'#54809a');arrow(c,538,222,630,222,'#54809a');arrow(c,630,248,538,248,'#54809a');}
 label(c,360,395,direction==='No net movement'?'Dynamic equilibrium (schematic)':'Initial net H₂O movement: '+direction,'#153447',21,'center');canvas.setAttribute('aria-label',type+' cell in '+ton.toLowerCase()+' solution. '+direction+'. '+info);}
 slider.addEventListener('input',update);types.addEventListener('click',e=>{let b=e.target.closest('[data-osm]');if(b){type=b.dataset.osm;update();}});
 for(const [id,value] of [['osm-hypo',150],['osm-iso',300],['osm-hyper',500]])$(id).addEventListener('click',()=>{slider.value=value;update();});update();
}
function kinetics(){
 const canvas=$('kin-canvas'),buttons=$('kin-inhibitors');let inhibitor='none';
 function update(){
  const s=Number($('kin-s').value),e=Number($('kin-e').value),base=10*e,km=inhibitor==='competitive'?9:3,vmax=inhibitor==='noncompetitive'?base*.5:base,rate=vmax*s/(km+s);
  press(buttons,'inhibitor',inhibitor);text('kin-s-val',s.toFixed(1)+' mM');text('kin-e-val',e.toFixed(1)+'×');text('kin-rate',rate.toFixed(2)+' a.u.');text('kin-km',km+' mM');text('kin-vmax',vmax.toFixed(1)+' a.u.');
  const c=clear(canvas),x0=78,y0=340,w=590,h=270,maxY=20,X=x=>x0+x/20*w,Y=y=>y0-y/maxY*h;
  label(c,25,30,'Reaction rate vs. substrate concentration','#153447',20);
  for(let y=0;y<=20;y+=5){line(c,x0,Y(y),x0+w,Y(y),'#c7dadd',1);label(c,x0-12,Y(y)+5,String(y),'#355567',15,'right');}
  for(let x=0;x<=20;x+=5){line(c,X(x),y0,X(x),y0+6,'#355567',2);label(c,X(x),y0+25,String(x),'#355567',15,'center');}
  line(c,x0,y0,x0+w,y0,'#264d64',2);line(c,x0,y0,x0,y0-h,'#264d64',2);label(c,370,399,'Substrate concentration (mM)','#153447',17,'center');
  c.save();c.translate(22,205);c.rotate(-Math.PI/2);label(c,0,0,'Rate (a.u.)','#153447',16,'center');c.restore();
  const curve=(vm,k,color,dashed)=>{c.strokeStyle=color;c.lineWidth=3;c.setLineDash(dashed?[8,6]:[]);c.beginPath();for(let i=0;i<=160;i++){const x=20*i/160,y=vm*x/(k+x);i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y));}c.stroke();c.setLineDash([]);};
  curve(base,3,'#6b8795',true);curve(vmax,km,'#087d8a',false);ellipse(c,X(s),Y(rate),6,6,'#edb450','#784b10',2);label(c,444,55,'Dashed: no inhibitor','#466777',14);label(c,444,76,'Solid: selected model','#087d8a',14);
  const info=inhibitor==='competitive'?'Competitive inhibition raises apparent Kₘ; the curve approaches the same Vₘₐₓ at very high substrate concentration.':inhibitor==='noncompetitive'?'Pure noncompetitive inhibition lowers Vₘₐₓ while Kₘ stays unchanged in this idealized model.':'As substrate increases, enzyme active sites approach saturation and the reaction rate approaches Vₘₐₓ.';
  text('kin-info',info);canvas.setAttribute('aria-label','Rate '+rate.toFixed(2)+' arbitrary units at '+s+' mM substrate; '+info);
 }
 buttons.addEventListener('click',e=>{let b=e.target.closest('[data-inhibitor]');if(b){inhibitor=b.dataset.inhibitor;update();}});$('kin-s').addEventListener('input',update);$('kin-e').addEventListener('input',update);update();
}
function energy(){
 const pathways={
 respiration:[
 {name:'Glycolysis',location:'Cytosol',steps:['Glucose · 6 C','Two pyruvate · 3 C each'],metrics:[['Net ATP','2'],['NADH','2'],['CO₂ released','0']],info:'Glycolysis splits glucose into two pyruvate. Two ATP are invested and four produced. NAD⁺ accepts electrons, yielding two NADH.'},
 {name:'Pyruvate oxidation',location:'Mitochondrial matrix (eukaryotes)',steps:['2 pyruvate · 6 C total','2 acetyl-CoA · 4 C total','2 CO₂'],metrics:[['ATP directly','0'],['NADH','2'],['CO₂ released','2']],info:'Two pyruvates are oxidized, releasing CO₂ and reducing NAD⁺. The remaining two-carbon acetyl groups join coenzyme A.'},
 {name:'Citric acid cycle',location:'Mitochondrial matrix',steps:['2 acetyl-CoA','Cycle intermediates regenerate','4 CO₂'],metrics:[['ATP equivalents','2'],['NADH / FADH₂','6 / 2'],['CO₂ released','4']],info:'Two cycles oxidize acetyl groups. NADH and FADH₂ carry electrons to oxidative phosphorylation; the four carbons entering as acetyl groups are not necessarily the same carbon atoms released in the first turns.'},
 {name:'Oxidative phosphorylation',location:'Inner mitochondrial membrane',steps:['NADH + FADH₂ + O₂','Electron transport → H⁺ gradient','ATP synthase → ATP + H₂O'],metrics:[['ATP estimate','~26–28'],['Final acceptor','O₂'],['CO₂ released','0']],info:'Electron transport generates a proton electrochemical gradient, and ATP synthase uses it. Total glucose oxidation typically yields roughly 30–32 ATP in eukaryotic cells, depending on conditions.'},
 {name:'Fermentation',location:'Cytosol',steps:['Glycolysis → pyruvate + NADH','Organic acceptor reduced','NAD⁺ regenerated'],metrics:[['Additional ATP','0'],['Net from glycolysis','2 ATP'],['NAD⁺','Recycled']],info:'Fermentation regenerates NAD⁺ so glycolysis can continue. The organic end products vary: lactate, or ethanol and CO₂, for example.'}
 ],
 photosynthesis:[
 {name:'Light reactions',location:'Thylakoid membrane',steps:['Photons + H₂O','PSII → electron transfer → PSI','ATP + NADPH + O₂'],metrics:[['Electron source','H₂O'],['Products','ATP, NADPH'],['O₂','From water']],info:'Light drives water oxidation, electron flow, NADPH production and proton-gradient formation. ATP synthase couples proton flow back to the stroma with ATP formation.'},
 {name:'Calvin cycle',location:'Chloroplast stroma',steps:['3 CO₂ + RuBP','Carbon fixation and reduction','1 net G3P + regenerated RuBP'],metrics:[['CO₂ fixed','3'],['ATP used','9'],['NADPH used','6']],info:'Rubisco catalyzes carbon fixation. ATP and NADPH help reduce intermediates and regenerate RuBP. The net product, G3P, can contribute to carbohydrate synthesis.'}
 ]};
 let type='respiration',i=0; const types=$('energy-types'),stages=$('energy-stages');
 function render(){const p=pathways[type][i];press(types,'energy',type);stages.replaceChildren();pathways[type].forEach((stage,j)=>{const b=document.createElement('button');b.type='button';b.dataset.stage=String(j);b.textContent=stage.name;b.setAttribute('aria-pressed',String(j===i));stages.append(b);});
  const flow=$('energy-flow');flow.replaceChildren();const location=document.createElement('p');location.className='bio-note';location.textContent=p.location;flow.append(location);const row=document.createElement('div');row.className='bio-pathway-row';p.steps.forEach((value,j)=>{if(j){const arr=document.createElement('span');arr.className='bio-pathway-arrow';arr.textContent='→';arr.setAttribute('aria-hidden','true');row.append(arr);}const box=document.createElement('div');box.className='bio-pathway-node';box.textContent=value;row.append(box);});flow.append(row);metrics('energy-metrics',p.metrics);text('energy-info',p.info);}
 function metrics(id,pairs){const container=$(id);container.replaceChildren();pairs.forEach(([a,b])=>{let box=document.createElement('div'),l=document.createElement('span'),v=document.createElement('strong');l.textContent=a;v.textContent=b;box.append(l,v);container.append(box);});}
 types.addEventListener('click',e=>{const b=e.target.closest('[data-energy]');if(b){type=b.dataset.energy;i=0;render();}});stages.addEventListener('click',e=>{const b=e.target.closest('[data-stage]');if(b){i=Number(b.dataset.stage);render();}});render();
 const cv=$('photo-canvas'),rate=(light,co2)=>Math.min(light/(light+25),co2/(co2+30))*100;
 function photo(){const l=Number($('photo-light').value),co=Number($('photo-co2').value),r=rate(l,co),a=l/(l+25),b=co/(co+30);text('photo-light-val',l+'%');text('photo-co2-val',co+'%');text('photo-rate',r.toFixed(0)+'% of model maximum');text('photo-limit',Math.abs(a-b)<.025?'Similar limitation':a<b?'Light':'CO₂');const c=clear(cv),X=x=>73+x/100*594,Y=y=>265-y/100*200;
  label(c,24,28,'Conceptual light-response curve','#153447',20);for(let v=0;v<=100;v+=25){line(c,X(0),Y(v),X(100),Y(v),'#cbdde0',1);label(c,62,Y(v)+5,String(v),'#355567',14,'right');label(c,X(v),290,String(v),'#355567',14,'center');}
  c.beginPath();for(let x=0;x<=100;x++){if(x===0)c.moveTo(X(x),Y(rate(x,co)));else c.lineTo(X(x),Y(rate(x,co)));}c.strokeStyle='#21815d';c.lineWidth=4;c.stroke();line(c,X(0),Y(0),X(100),Y(0),'#264d64',2);line(c,X(0),Y(0),X(0),Y(100),'#264d64',2);ellipse(c,X(l),Y(r),6,6,'#eab259','#8e6017');label(c,370,318,'Relative light intensity (%)','#153447',16,'center');c.save();c.translate(18,170);c.rotate(-Math.PI/2);label(c,0,0,'Relative rate (%)','#153447',15,'center');c.restore();cv.setAttribute('aria-label','Model relative photosynthetic rate '+r.toFixed(0)+' percent at '+l+' percent light and '+co+' percent carbon dioxide availability.');}
 $('photo-light').addEventListener('input',photo);$('photo-co2').addEventListener('input',photo);photo();
}
function division(){
 const cv=$('division-canvas'),types=$('division-types'),slider=$('division-step');let type='mitosis',step=0;
 const m=[
 ['G₁',1,4,4,'Four unreplicated chromosomes: two long homologs and two short homologs. DNA content is 2C.'],
 ['After S phase / G₂',1,4,8,'Each chromosome has replicated into two sister chromatids. DNA content is 4C, but chromosome count remains four.'],
 ['Metaphase',1,4,8,'Replicated chromosomes have condensed and align at the metaphase plate. Spindle attachment is monitored before separation.'],
 ['Anaphase',1,8,8,'Sister chromatids separate and become independent chromosomes. There are eight chromosomes in the undivided cell, four heading toward each pole.'],
 ['Telophase / cytokinesis',2,4,4,'Two daughter cells form. Each has four unreplicated chromosomes and the same diploid chromosome set.']
 ];
 const me=[
 ['G₁',1,4,4,'The parent diploid cell contains two homologous pairs.'],
 ['After S phase',1,4,8,'Each chromosome consists of two sister chromatids following replication.'],
 ['Prophase I / metaphase I',1,4,8,'Homologous chromosomes pair. Exchange between nonsister chromatids can produce recombinants; homolog pairs align.'],
 ['Anaphase I',1,4,8,'Homologs separate, but sister chromatids stay attached. Each pole receives two replicated chromosomes (four DNA molecules).'],
 ['After meiosis I',2,2,4,'Each haploid cell has two replicated chromosomes. No second DNA replication occurs.'],
 ['Metaphase II',2,2,4,'Replicated chromosomes align independently in each haploid cell.'],
 ['Anaphase II',2,4,4,'Sister chromatids separate: four chromosomes in each undivided cell, two at each future pole.'],
 ['After meiosis II',4,2,2,'Four haploid products each contain two unreplicated chromosomes. Recombinant chromatids and assortment contribute variation.']
 ];
 const palette=['#347db8','#d66b58','#347db8','#d66b58'];
 const chrom=(c,x,y,k,rep,scale=1,recomb=false)=>{const length=(k<2?39:23)*scale,thick=7*scale,col=palette[k];c.lineCap='round';if(rep){line(c,x-10*scale,y-length,x+10*scale,y+length,col,thick);line(c,x+10*scale,y-length,x-10*scale,y+length,col,thick);if(recomb){const other=palette[k%2===0?k+1:k-1];line(c,x+4*scale,y+length*.4,x+10*scale,y+length,other,thick);}ellipse(c,x,y,4*scale,4*scale,'#fef5dc','#824c39',1);}else{line(c,x,y-length,x,y+length,col,thick);if(recomb){line(c,x,y+length*.45,x,y+length,palette[k%2===0?k+1:k-1],thick);}ellipse(c,x,y,3*scale,3*scale,'#fef5dc','#824c39',1);}c.lineCap='butt';};
 const region=(c,x,y,rx,ry)=>ellipse(c,x,y,rx,ry,'#d7ecea','#3d8791',3);
 function draw(){const stages=type==='mitosis'?m:me,st=stages[step],c=clear(cv);press(types,'division',type);slider.max=String(stages.length-1);slider.value=String(step);text('division-stage',st[0]);text('division-cells',st[1]);text('division-chr',st[2]);text('division-dna',st[3]);text('division-info',st[4]);$('division-prev').disabled=step===0;$('division-next').disabled=step===stages.length-1;label(c,25,30,st[0],'#153447',20);
  if(type==='mitosis'){
   if(step<=2){region(c,360,230,260,166);for(let k=0;k<4;k++){const x=step===2?360:180+k*120,y=step===2?110+k*76:200+(k%2)*60;chrom(c,x,y,k,step>0,step===2?.68:1);}if(step===2){c.setLineDash([7,7]);line(c,360,70,360,390,'#9ab8b7',1);c.setLineDash([]);}}
   else if(step===3){region(c,360,230,270,165);for(let p=0;p<2;p++)for(let k=0;k<4;k++){chrom(c,p?490+(k%2)*45:185+(k%2)*45,170+Math.floor(k/2)*115,k,false,.95);}arrow(c,325,230,260,230,'#7d9ca8');arrow(c,395,230,460,230,'#7d9ca8');}
   else {for(let p=0;p<2;p++){let x=190+p*340;region(c,x,230,145,145);for(let k=0;k<4;k++)chrom(c,x-43+(k%2)*86,175+Math.floor(k/2)*110,k,false,.85);}}
  }else{
   if(step<=1){region(c,360,230,260,166);for(let k=0;k<4;k++)chrom(c,180+k*120,200+(k%2)*60,k,step===1,1);}
   else if(step===2){region(c,360,230,265,166);chrom(c,326,156,0,true,.95,true);chrom(c,394,156,1,true,.95,true);chrom(c,326,286,2,true,1,false);chrom(c,394,286,3,true,1,false);label(c,360,96,'Long homologs','#153447',15,'center');label(c,360,346,'Short homologs','#153447',15,'center');}
   else if(step===3){region(c,360,230,270,165);for(let p=0;p<2;p++){let x=p?505:215;chrom(c,x,165,p,true,1,true);chrom(c,x,290,p+2,true,1,false);}arrow(c,340,230,270,230,'#769eab');arrow(c,380,230,450,230,'#769eab');}
   else if(step===4||step===5){for(let p=0;p<2;p++){let x=190+p*340;region(c,x,230,143,145);chrom(c,x-46,230,p,true,1,true);chrom(c,x+46,230,p+2,true,1,false);}}
   else if(step===6){for(let p=0;p<2;p++){let x=190+p*340;region(c,x,230,143,145);for(let side=0;side<2;side++){chrom(c,x-67+side*134,170,p,false,.8,side===1);chrom(c,x-67+side*134,285,p+2,false,.8,false);}}}
   else {for(let p=0;p<4;p++){const x=105+(p%2)*510,y=132+Math.floor(p/2)*185,k=p%2;region(c,x+(p%2?-105:105),y,146,82);chrom(c,x+(p%2?-143:67),y,k,false,.82,p>1);chrom(c,x+(p%2?-67:143),y,k+2,false,.82,false);}}
  }cv.setAttribute('aria-label',st[0]+': '+st[1]+' cell(s), '+st[2]+' chromosomes and '+st[3]+' DNA molecules per cell. '+st[4]);}
 types.addEventListener('click',e=>{const b=e.target.closest('[data-division]');if(b){type=b.dataset.division;step=0;draw();}});slider.addEventListener('input',()=>{step=Number(slider.value);draw();});$('division-prev').addEventListener('click',()=>{if(step>0){step--;draw();}});$('division-next').addEventListener('click',()=>{if(step<(type==='mitosis'?m:me).length-1){step++;draw();}});draw();
}
function inheritance(){
 const p1=$('inherit-p1'),p2=$('inherit-p2'),mode=$('inherit-mode'),keys=['AA','Aa','aa'];let outcomes=[];
 const genotype=(a,b)=>[a,b].sort().join(''),phenotype=g=>mode.value==='complete'?(g==='aa'?'Recessive':'Dominant'):mode.value==='incomplete'?(g==='AA'?'A phenotype':g==='aa'?'a phenotype':'Intermediate'):(g==='AA'?'A phenotype':g==='aa'?'a phenotype':'Both expressed');
 function metrics(id,items){let box=$(id);box.replaceChildren();items.forEach(([a,b])=>{let v=document.createElement('div'),label=document.createElement('span'),strong=document.createElement('strong');label.textContent=a;strong.textContent=b;v.append(label,strong);box.append(v);});}
 function render(){outcomes=[];const square=$('inherit-square');square.replaceChildren();const a=[...p1.value],b=[...p2.value];
 const cell=(v,cls)=>{let el=document.createElement('div');el.className=cls;el.textContent=v;square.append(el);};
 cell('Gametes','bio-punnett-header');b.forEach(x=>cell(x,'bio-punnett-header'));a.forEach(x=>{cell(x,'bio-punnett-header');b.forEach(y=>{let g=genotype(x,y);outcomes.push(g);cell(g,'bio-punnett-cell genotype-'+g);});});
 const counts=Object.fromEntries(keys.map(k=>[k,outcomes.filter(x=>x===k).length]));metrics('inherit-ratios',keys.map(k=>[k+' genotype',(counts[k]*25)+'%']));
 const phen={};outcomes.forEach(g=>{let p=phenotype(g);phen[p]=(phen[p]||0)+25;});text('inherit-info','Expected phenotypes: '+Object.entries(phen).map(([k,v])=>k+' '+v+'%').join(' · ')+'. Each box represents one equally likely gamete combination.');
 $('inherit-sample').replaceChildren();}
 [p1,p2,mode,$('inherit-n')].forEach(e=>e.addEventListener('change',render));
 $('inherit-run').addEventListener('click',()=>{let n=Number($('inherit-n').value),count={AA:0,Aa:0,aa:0};for(let i=0;i<n;i++)count[outcomes[Math.floor(Math.random()*4)]]++;metrics('inherit-sample',keys.map(k=>[k+' simulated',count[k]+' / '+n+' ('+(100*count[k]/n).toFixed(1)+'%)']));});render();
}
function gene(){
 const input=$('gene-seq'),frame=$('gene-frame'),presets=$('gene-presets'),baseOrder=['U','C','A','G'],aaRows=['FFLL','SSSS','YY**','CC*W','LLLL','PPPP','HHQQ','RRRR','IIIM','TTTT','NNKK','SSRR','VVVV','AAAA','DDEE','GGGG'],shortNames={F:'Phe',L:'Leu',S:'Ser',Y:'Tyr','*':'Stop',C:'Cys',W:'Trp',P:'Pro',H:'His',Q:'Gln',R:'Arg',I:'Ile',M:'Met',T:'Thr',N:'Asn',K:'Lys',V:'Val',A:'Ala',D:'Asp',E:'Glu',G:'Gly'},code={};
 for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++)code[baseOrder[a]+baseOrder[b]+baseOrder[c]]=aaRows[a*4+b][c];
 const comp={A:'T',T:'A',C:'G',G:'C'};
 function drawRow(id,groups){const el=$(id);el.replaceChildren();groups.forEach(g=>{const span=document.createElement('span');span.className='bio-codon'+(g.status?' '+g.status:'');span.textContent=g.text;el.append(span);});}
 function update(){let raw=input.value.toUpperCase().replace(/\s+/g,''),offset=Number(frame.value)-1;text('gene-frame-val',String(offset+1));if(!raw||/[^ATGC]/.test(raw)){['gene-coding','gene-template','gene-rna','gene-protein'].forEach(id=>$(id).replaceChildren());text('gene-info','Enter a DNA sequence containing only A, T, G and C (spaces are allowed).');return;}
 const coding=[],template=[],rna=[],protein=[];let started=false,stopped=false,count=0,stopAt=0,startAt=0,partial=0;
 if(offset&&raw.length){let prefix=raw.slice(0,offset);coding.push({text:prefix,status:'bio-muted-codon'});template.push({text:[...prefix].map(x=>comp[x]).join(''),status:'bio-muted-codon'});rna.push({text:prefix.replace(/T/g,'U'),status:'bio-muted-codon'});protein.push({text:'—',status:'bio-muted-codon'});}
 for(let i=offset;i<raw.length;i+=3){let cod=raw.slice(i,i+3),rc=cod.replace(/T/g,'U'),amino='—',status='';if(cod.length<3){status='bio-muted-codon';partial=cod.length;}else if(stopped){status='bio-muted-codon';}else if(!started&&rc!=='AUG'){status='bio-muted-codon';}else{if(!started){started=true;startAt=i+1;status='bio-start-codon';}let aa=code[rc];amino=shortNames[aa];if(aa==='*'){stopped=true;stopAt=i+1;status='bio-stop-codon';}else count++;}
 coding.push({text:cod,status});template.push({text:[...cod].map(x=>comp[x]).join(''),status});rna.push({text:rc,status});protein.push({text:amino,status});}
 drawRow('gene-coding',coding);drawRow('gene-template',template);drawRow('gene-rna',rna);drawRow('gene-protein',protein);
 const summary=!started?'No AUG start codon appears in the chosen reading frame; no polypeptide is shown.':'Started at coding DNA base '+startAt+'; '+count+' amino acid'+(count===1?'':'s')+' represented'+(stopped?'; stop at base '+stopAt+'.':'; no in-frame stop is present in the provided fragment.');
 text('gene-info',summary+(partial?' The last '+partial+' base(s) do not form a complete codon.':''));
 }
 input.addEventListener('input',update);frame.addEventListener('input',update);presets.addEventListener('click',e=>{const b=e.target.closest('[data-seq]');if(b){input.value=b.dataset.seq;frame.value='1';update();}});update();
}
if(model){const handlers={experiment,chemistry,cell,osmosis,kinetics,energy,division,inheritance,gene};try{handlers[model.dataset.model]?.();}catch(error){console.error('Biology model:',error);}}
document.querySelectorAll('.bio-quiz').forEach(form=>{
 form.addEventListener('submit',e=>{e.preventDefault();let score=0;const questions=[...form.querySelectorAll('.bio-question')];questions.forEach(q=>{const answer=q.querySelector('input:checked'),correct=answer?.value===q.dataset.correct;if(correct)score++;q.dataset.result=correct?'correct':'incorrect';const feedback=q.querySelector('.bio-feedback');feedback.hidden=false;feedback.textContent=(correct?'Correct. ':'Review: ')+q.dataset.explain;});form.querySelector('.bio-score').textContent=score+' / '+questions.length+' correct. '+(score===questions.length?'Excellent work!':'Read the feedback and try again.');});
 form.addEventListener('reset',()=>{form.querySelectorAll('.bio-question').forEach(q=>{delete q.dataset.result;q.querySelector('.bio-feedback').hidden=true;});form.querySelector('.bio-score').textContent='Answer all four questions to check your understanding.';});
});
})();

