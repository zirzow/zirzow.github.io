(()=>{
'use strict';
const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)];
const sites=['Woodland','Florida flatwoods'];
const pits=[
[['O',4,12,'382617','Organic litter','Leaf fragments, twigs and decomposing material cushion the surface, reduce evaporation and protect mineral soil from splash erosion.'],
['A',24,21,'704630','Topsoil','Fine roots and dark humus mix with mineral grains. Burrowing animals help mix this horizon.'],
['B',65,30,'af582c','Subsoil','Red-brown coatings on soil aggregates suggest clay and iron accumulation. Deep roots can reach water here.'],
['C',104,23,'c4925f','Parent material','Partly weathered fragments resemble the material from which this soil developed. Transported sediment can also form a C horizon.'],
['R',120,14,'655e54','Bedrock','Continuous hard rock underlies this profile. R is a layer designation for rock, not a mineral soil horizon.']],
[['O',3,12,'302318','Pine litter','Needles and decaying plant material supply organic acids. This example has no distinct A horizon.'],
['E',34,24,'d5cbb4','Eluviation','Pale quartz grains remain after water removes organic compounds and some metals. E marks a zone of loss.'],
['Bh',49,17,'40261f','Humus accumulation','A dark band records the arrival of organic matter transported from above. This is illuviation, the accumulation of material in a receiving layer.'],
['Bs',76,22,'a74a1b','Metal accumulation','The s suffix indicates accumulated iron and aluminum compounds with organic matter. Iron oxides contribute the rusty color.'],
['C',120,25,'cfb383','Sandy parent material','Weakly altered mineral sediment lies below the B horizons. This pit ends before reaching hard bedrock.']]];
let site=0,seen=new Set(),solved=new Set(),chemOK=false,quizOK=false,timer;
function update(){
 const tasks=[seen.size===10,solved.size===3,chemOK,quizOK],names=['inspect both profiles','classify all samples','check both calculations','score 5/5'];
 const n=tasks.filter(Boolean).length;$('meter').value=n;$('progress').textContent=n+' of 4 stations complete';
 $('count').textContent=seen.size+' of 10 layers examined · '+[0,1,2,3,4].filter(j=>seen.has(site+'-'+j)).length+' of 5 at this site';
 $('todo').textContent=n===4?'Investigation complete. Enter your name below.':'Remaining tasks · '+names.filter((_,i)=>!tasks[i]).join(' · ');
 $('issue').disabled=n!==4;
 if(n!==4){$('cert').hidden=true;$('msg').textContent=''}
}
function paint(){
 const ctx=$('earth').getContext('2d'),W=840,H=1080;
 let seed=site+23;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const im=ctx.createImageData(W,H),colors=pits[site].map(r=>r[3].match(/../g).map(h=>parseInt(h,16)));
 for(let x=0;x<W;x++){
 let k=0,end=pits[site][0][2]*H/100;
 for(let y=0;y<H;y++){
 let depth=y+8*Math.sin(x/65)+4*Math.sin(x/23+k)+rand()*7;
 if(depth>end&&k<4)end+=pits[site][++k][2]*H/100;
 let idx=(y*W+x)*4,light=.84+.16*Math.sin(x/W*Math.PI)+.07*Math.sin(x/16+y/19)*Math.cos(y/12)+.4*(rand()-.5);
 for(let c=0;c<3;c++)im.data[idx+c]=colors[k][c]*light;im.data[idx+3]=255;
 }}
 ctx.putImageData(im,0,0);
 function line(x,y,X,Y,color,w){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}
 for(let i=0;i<5200;i++){
 let x=rand()*W,y=rand()*H,r=rand()**4*(site?4:9)+1;
 if(y<128){line(x,y,x+rand()*90-45,y+rand()*28-14,rand()>.5?'#d99e5f88':'#0d150fc0',rand()*5+1);continue}
 if(!site&&y>720&&y<922)r*=3;
 ctx.beginPath();ctx.ellipse(x,y,r,r*.61,rand()*3,0,7);ctx.fillStyle=rand()>.5?'#fff2c533':'#1f100937';ctx.fill()
 }
 if(!site)for(let x=0;x<W;x+=125)line(x,936,x+rand()*120-60,H,'#26251c88',4);
 function root(x,y,n,w){for(let i=0;i<n;i++){let X=x+rand()*14-7,Y=y+6;line(x,y,X,Y,'#e0bf8ca8',Math.max(.7,w*(1-i/n)));if(w>2&&rand()<.06)root(X,Y,14,1.4);x=X;y=Y}}
 for(let i=0;i<23;i++)root(rand()*W,rand()*50,18+rand()*(site?43:75),rand()*6+1)
}
function inspect(i,opened=true){
 const r=pits[site][i];if(opened)seen.add(site+'-'+i);
 all('#layers button').forEach((b,j)=>{b.setAttribute('aria-pressed',i===j&&opened);b.firstChild.textContent=pits[site][j][0]+(seen.has(site+'-'+j)?' ✓':'')});
 $('observation').innerHTML='<small>'+sites[site]+' · '+(i?pits[site][i-1][1]:0)+'–'+r[1]+' cm</small><h3>'+r[0]+' · '+r[4]+'</h3>'+r[5];update()
}
function profile(s){
 site=s;paint();$('pit').classList.remove('rain');$('route').textContent='';$('layers').replaceChildren();let top=0;
 all('#sites button').forEach((b,i)=>b.setAttribute('aria-pressed',i===site));
 pits[site].forEach((r,i)=>{let b=document.createElement('button');b.style.top=top+'%';b.style.height=r[2]+'%';top+=r[2];b.innerHTML='<span></span><span>'+(i?pits[site][i-1][1]:0)+'–'+r[1]+' cm</span>';b.onclick=()=>inspect(i);$('layers').append(b)});inspect(0,false);$('observation').innerHTML='<h3>'+sites[site]+'</h3>Select a layer to examine its composition and depth.'
}
all('#sites button').forEach((b,i)=>b.onclick=()=>profile(i));
$('flow').onclick=()=>{clearTimeout(timer);$('pit').classList.remove('rain');void $('pit').offsetWidth;$('pit').classList.add('rain');timer=setTimeout(()=>$('pit').classList.remove('rain'),4000);
$('route').textContent=site?'O → E → Bh → Bs. Some dissolved material leaves E and accumulates in the B horizons. Compare their colors.':'O → A → B → C. Water can carry fine clay downward from the topsoil. Some accumulates in B. This animation shows direction, not flow rate.'};
const classes=['Sand','Loamy sand','Sandy loam','Loam','Silt loam','Silt','Sandy clay loam','Clay loam','Silty clay loam','Sandy clay','Silty clay','Clay'];
function texture(s,c){
 const t=100-s-c;
 if(t+1.5*c<15)return 0;
 if(t+2*c<30)return 1;
 if((c<20&&s>52)||(c<7&&t<50))return 2;
 if(c>=7&&c<27&&t>=28&&t<50&&s<=52)return 3;
 if(t>=50&&c<27)return t>=80&&c<12?5:4;
 if(c>=20&&c<35&&t<28&&s>45)return 6;
 if(c>=27&&c<40&&s>20&&s<=45)return 7;
 if(c>=27&&c<40&&s<=20)return 8;
 if(c>=35&&s>45)return 9;
 if(c>=40&&t>=40)return 10;
 return 11
}
const mixes=[['Flatwoods E',92,3],['Woodland A',40,20],['Woodland B',30,38],['Free mix',60,12]];
let active=0;
const pos=(s,c)=>[390-3.6*s-1.8*c,340-3.12*c];
function triangle(){
 const colors=['#fae4a3','#e9bd71','#d2df9d','#9bcca5','#abdbd0','#9fcfe1','#eab581','#c99d7e','#d9bfcd','#ed967f','#c6aedf','#e0a39c'];
 let svg='<defs><clipPath id="tri"><path d="M30 340L210 28L390 340Z"/></clipPath></defs><g clip-path="url(#tri)">';
 for(let c=0;c<=100;c++){
 let a=0;
 for(let s=1;s<=101-c;s++)if(s===101-c||texture(a,c)!==texture(s,c)){
 let [x,y]=pos(s-1,c);svg+='<rect x="'+(x-2.4)+'" y="'+(y-1.7)+'" width="'+((s-a)*3.6+1)+'" height="3.5" fill="'+colors[texture(a,c)]+'"/>';a=s}
 }
 for(let i=0;i<=100;i+=10)svg+='<path d="M'+pos(0,i)+'L'+pos(100-i,i)+'M'+pos(i,0)+'L'+pos(i,100-i)+'M'+pos(0,100-i)+'L'+pos(100-i,0)+'" stroke="#1b423947" fill="none"/>';
 svg+='</g><path d="M30 340L210 28L390 340Z" stroke="#224338" fill="none"/><g text-anchor="middle" fill="#173533" font-size="13" font-weight="700">';
 [[210,18,'Clay'],[32,363,'Sand'],[389,363,'Silt']].forEach(([x,y,t])=>svg+='<text x="'+x+'" y="'+y+'">'+t+'</text>');
 for(let i=10;i<100;i+=20)svg+='<text x="'+(15+i*1.8)+'" y="'+(344-i*3.12)+'">'+i+'</text><text x="'+(390-i*3.6)+'" y="357">'+i+'</text><text x="'+(225+i*1.8)+'" y="'+(32+i*3.12)+'">'+i+'</text>';
 $('triangle').innerHTML=svg+'</g><path id="guides" fill="none" stroke="#153d38" stroke-width="1.7" stroke-dasharray="4 3"/><circle id="dot" r="7" fill="#193b36" stroke="white" stroke-width="3"/>'
}
function draw(){
 const s=+$('sand').value,c=+$('clay').value,t=100-s-c,[x,y]=pos(s,c);
 $('sandOut').value=s+'%';$('clayOut').value=c+'%';$('silt').textContent='Silt '+t+'% · Total 100%';
 $('bar').style.background='linear-gradient(90deg,#d2a054 '+s+'%,#96b3a5 '+s+'% '+(s+t)+'%,#a05039 '+(s+t)+'%)';
 $('dot').setAttribute('cx',x);$('dot').setAttribute('cy',y);
 $('guides').setAttribute('d','M'+pos(100-c,c)+'L'+[x,y]+'L'+pos(s,0)+'M'+[x,y]+'L'+pos(0,100-t));
 $('result').textContent=active===3?'USDA texture · '+classes[texture(s,c)]:solved.has(active)?'Recorded · '+classes[texture(s,c)]:'Choose a class. Use the reference key below if needed.'
}
$('choice').innerHTML='<option value="">Select a class</option>'+classes.map(n=>'<option>'+n+'</option>').join('');
const key=document.createElement('details');key.innerHTML='<summary>Texture triangle color key</summary>'+classes.map((n,i)=>'<div><span style="display:inline-block;width:1.3em;height:.9em;background:'+['#fae4a3','#e9bd71','#d2df9d','#9bcca5','#abdbd0','#9fcfe1','#eab581','#c99d7e','#d9bfcd','#ed967f','#c6aedf','#e0a39c'][i]+'"></span> '+n+'</div>').join('')+'<p>Clues for these samples: sand has silt + 1.5 × clay below 15%. Loam has 7 to under 27% clay, 28 to under 50% silt and at most 52% sand. Clay loam has 27 to under 40% clay and over 20 to 45% sand.</p>';$('triangle').parentElement.append(key);
function select(i){active=i;let [n,s,c]=mixes[i];$('sample').textContent=n;$('sand').value=s;$('clay').value=c;$('sand').disabled=$('clay').disabled=i!==3;$('guess').hidden=i===3;$('choice').value='';all('#samples button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));draw()}
mixes.forEach(([n],i)=>{let b=document.createElement('button');b.textContent=n;b.onclick=()=>select(i);$('samples').append(b)});
for(let [a,b] of [['sand','clay'],['clay','sand']])$(a).oninput=()=>{$(b).value=Math.min(+$(b).value,100-$(a).value);draw()};
$('test').onclick=()=>{let [n,s,c]=mixes[active],ans=classes[texture(s,c)];if($('choice').value===ans){solved.add(active);all('#samples button')[active].textContent=n+' ✓';$('result').textContent='Correct · '+ans+'. '+solved.size+' of 3 classified.';update()}else $('result').textContent='Try again. '+['Compare silt + 1.5 × clay with 15.','Check which class includes 40% silt and 20% clay.','Look for 27–39% clay and 21–45% sand.'][active]};

const data=[['Flatwoods sand',4,2,.7,.4,.1],['Woodland loam',20,8,2,1.5,.5]];
$('chem').innerHTML=data.map(([name,cap,ca,mg,k,na])=>'<h3>'+name+'</h3><p>CEC '+cap+' · Ca²⁺ '+ca+' · Mg²⁺ '+mg+' · K⁺ '+k+' · Na⁺ '+na+'</p><div class="charge" style="background:linear-gradient(90deg,#267561 '+((ca+mg+k+na)*5)+'%,#c8d7cf 0);width:'+cap*5+'%"></div>').join('')+'<small>Full bar length = capacity. Green = charge held as base cations. Both bars use the same scale.</small>';
$('calc').oninput=()=>{chemOK=false;$('answer').textContent='';update()};
$('calc').onsubmit=e=>{e.preventDefault();chemOK=+$('a').value===80&&+$('b').value===60;$('answer').textContent=chemOK?'Correct. Sand has the higher percentage (3.2 ÷ 4 = 80%), but loam holds more base charge (12 ÷ 20 = 60%).':'Add the four ion values in each row. Divide by that row’s CEC and multiply by 100.';update()};
const questions=[
['A flatwoods soil has a pale E above a dark Bh. What best explains the contrast?',['Material moved out of E and accumulated in Bh.','Bedrock rose through the surface.','The Bh contains only fresh leaf litter.'],0,'Eluviation removes material. Illuviation deposits it deeper.'],
['Which finding describes texture rather than a horizon or order?',['A dark Bh','A Spodosol','A loam containing 40% sand, 40% silt and 20% clay'],2,'Texture describes mineral particle proportions.'],
['Which factor best explains thin soil on a steep slope and deeper soil at its foot?',['Time alone','Topography','Latitude alone'],1,'Gravity and runoff transport soil downhill.'],
['Which sample holds more exchangeable base charge per kilogram?',['Flatwoods sand at 80% of 4','Woodland loam at 60% of 20','Both hold the same amount'],1,'Multiply capacity by the fraction occupied.'],
['After rain, shallow channels cross a bare field. What is happening and what could help?',['Salinization. Add more salt.','Wind erosion. Remove the remaining roots.','Rill erosion. Maintain cover and plant along contours.'],2,'Concentrated runoff cuts rills. Roots and surface cover protect soil.']];
$('quiz').innerHTML=questions.map(([q,opts],i)=>'<fieldset><legend>'+(i+1)+'. '+q+'</legend>'+opts.map((o,j)=>'<label><input type="radio" required name="q'+i+'" value="'+j+'">'+o+'</label>').join('')+'<p id="feedback'+i+'"></p></fieldset>').join('')+'<button>Check answers</button>';
$('quiz').onchange=e=>{quizOK=false;$('score').textContent='';$('feedback'+e.target.name.slice(1)).textContent='';update()};
$('quiz').onsubmit=e=>{e.preventDefault();let form=new FormData(e.target),n=0;questions.forEach((q,i)=>{let right=Number(form.get('q'+i))===q[2];if(right)n++;$('feedback'+i).textContent=(right?'Correct. ':'Review this one. ')+q[3]});quizOK=n===5;$('score').textContent=n+'/5 · '+(quizOK?'Checkpoint complete.':'Revise the missed questions and check again.');update()};
$('student').oninput=()=>{$('cert').hidden=true;$('msg').textContent=''};
$('issue').onclick=()=>{let name=$('student').value.trim();if(!name){$('msg').textContent='Enter your name first.';$('student').focus();return}
 $('who').textContent=name;$('date').textContent=new Date().toLocaleDateString(undefined,{dateStyle:'long'});$('cert').hidden=false;$('cert').scrollIntoView({block:'center'});
 $('msg').textContent='Your certificate is ready. Save a PDF before closing this tab.';
 window.ZLStudentComplete?.({title:'Soil Horizons & Texture',score:100,certificate:true})
};
$('print').onclick=()=>window.print();
$('download').onclick=()=>{let rows=[['Site','Horizon','Top cm','Bottom cm','Observation']];
 pits.forEach((rs,i)=>rs.forEach((r,j)=>{if(seen.has(i+'-'+j))rows.push([sites[i],r[0],j?rs[j-1][1]:0,r[1],r[5]])}));
 rows.push([],['Sample','Sand %','Silt %','Clay %','USDA texture']);solved.forEach(i=>{let [n,s,c]=mixes[i];rows.push([n,s,100-s-c,c,classes[texture(s,c)]])});
 rows.push([],['Sample','CEC','Ca','Mg','K','Na','Base saturation %'],...data.map((r,i)=>[...r,chemOK?[80,60][i]:'']));
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(row=>row.map(x=>JSON.stringify(x)).join(',')).join('\r\n')],{type:'text/csv'}));a.download='soil-observations.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
profile(0);triangle();select(0);
})();
