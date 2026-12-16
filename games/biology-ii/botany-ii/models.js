const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const oval=(x,y,a,b,c='url(#leaf)',attr='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'" '+attr+'/>'
const path=(d,c='#c9e786',w=3,f='none',attr='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+f+'" '+attr+'/>'
const txt=(x,y,s)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+s+'</text>'
const group=(a,s)=>'<g '+a+'>'+s+'</g>'
const at=(x,y,s,r=0)=>group('transform="translate('+x+' '+y+') rotate('+r+')"',s)
const grow=s=>group('class="grow"',s)
const fly=(x,y,s,t=0)=>group('class="move" style="--dx:'+x+'px;--dy:'+y+'px;animation-delay:'+t+'s"',s)
const line=(d,c,w)=>path(d,c,w,'none','class="trace" pathLength="1"')
const gold='url(#gold)',green='url(#leaf)',pink='url(#pink)',cream='#ffebbb'
const gradients=[['gold','#fff3a0','#e88c23'],['leaf','#d1ef76','#278551'],['pink','#fff7dd','#fb897c'],['wood','#f5bf79','#723717'],['ink','#7767b9','#221744']].map(([id,a,b])=>'<radialGradient id="'+id+'" cx="32%" cy="25%" r="78%"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></radialGradient>').join('')
function pollen(x,y,r){return at(x,y,oval(0,0,r,r,gold)+many(15,n=>at(0,0,oval(r*.79,0,r*.09,r*.06,'#a56022'),n*24)))}
function pine(s){
 if(s===2)return txt(270,34,'Pine pollen  ·  enlarged')+fly(-155,50,oval(207,164,61,60,'#dddca4')+oval(333,164,61,60,'#dddca4')+pollen(270,132,63))+txt(270,270,'Two air sacs flank the central body')
 if(s===3)return fly(-125,-130,at(278,156,path('M-28 53 Q-100 -87 40 -122 Q84 -60 15 50Z','#f5d392',2,'#e9c483')+many(7,j=>path('M0 48 Q'+(j*11-58)+' -45 '+(j*8-10)+' -97','#ab7847',1))+oval(0,55,26,39,'url(#wood)'),38))+txt(270,276,'Winged seed  ·  embryo inside the coat')
 let cone=(x,y,f)=>at(x,y,path('M0 -79V90','#9c763e',12)+many(7,j=>at(0,j*20-62,[-1,1].map(a=>group('transform="scale('+a+' 1)"',path('M0 15 Q28 10 55 -17 Q49 32 0 30Z','#744127',1,f?'url(#wood)':gold)+oval(18,4,9,6,f?'#c0ec91':'#ffdf65'))).join(''))))
 return group('class="sway"',cone(123,140,false))+cone(415,140,true)+txt(123,266,'Pollen cone')+txt(415,266,'Seed cone')+(s?many(32,j=>fly(-222,30, pollen(325+38*Math.sin(j*7),60+j*5,3),j*.032))+txt(270,30,'Wind pollination'):'')
}
function flower(s){
 if(s===2)return many(11,j=>at(56+j%4*133+(j%2)*14,54+Math.floor(j/4)*85,grow(oval(0,0,40,23,gold)+path('M-31 0Q0 14 31 0','#a9631d',3)+many(12,k=>oval(k*5-28,11*Math.sin(k*3.5),1.6,1.6,'#ac722e'))),j*39))+path('M414 210l32 4 12 23 -24 -4Z','#bbb780',2,'#d8c99a')+txt(270,284,'Lily pollen and anther fragment')
 if(s===3)return grow(oval(270,142,118,118)+oval(270,142,102,102,'#f9ebae')+many(3,j=>at(270,142,path('M0 0V-102','#4b9255',7)+oval(33,-37,17,22)+oval(53,-8,17,21),j*120)))+txt(270,284,'Ovary cross section  ·  three chambers')
 if(s>=4)return path('M247 175 Q268 130 257 65 Q215 60 234 42 H306 Q325 60 283 65 Q272 130 293 175 C430 315 110 315 247 175Z','#87be63',4,'#428c54')+oval(270,222,52,46,cream)+oval(270,220,42,37,'#86bcb2')+oval(255,200,10,10,pink)+oval(285,235,12,12,gold)+fly(-168,-28,pollen(263,36,13))+(s>4?line('M263 42Q285 88 267 137T265 184','#ffcc57',5)+fly(8,-145,oval(255,200,5,5,'white'),1.3)+fly(-22,-180,oval(285,235,5,5,'white'),1.3)+txt(114,197,'Zygote · 2n')+path('M175 192L244 200','white',1)+txt(432,249,'Endosperm · 3n')+path('M355 243L299 235','white',1):txt(270,17,'Pollen on stigma'))
 return path('M270 204V296','#70b266',12)+many(6,j=>at(270,146,grow(path('M0 0Q-78 -67 0 -136 Q78 -67 0 0','#ffccad',1,pink)+path('M0 0L0 -113','#ec8873',2)),j*60+(s?26:0)))+many(6,j=>at(270,149,path('M0 0L0 -66',cream,4)+oval(0,-69,17,7,gold),j*60+14))+oval(270,147,12,12)+txt(87,43,'Six tepals')+txt(450,266,'Six stamens')
}
function leaves(s){
 if(s<2)return [128,408].map((x,j)=>at(x,20,group('class="sway"',path(j?'M0 226Q-176 153 0 0Q176 153 0 226':'M0 226Q-84 121 0 0Q84 121 0 226','#bcd553',2,green)+line('M0 249V10',cream,3)+many(6,k=>[-1,1].map(a=>group('transform="scale('+a+' 1)"',j?line('M0 '+(201-k*27)+'l'+(40+26*Math.sin(k*.66))+' -43m-26 17l2 -19','#e8f3aa',1.5):line('M0 220Q'+(12+k*13)+' 110 0 10','#e8f3aa',1.2))).join('')))+(s?fly(0,-82,path('M-60 70H60V151H-60Z','#fff',2,'#ffffff55')):''))+txt(x,290,j?'Leaf B':'Leaf A')).join('')
 let gap=s===3?18:0
 return many(18,j=>oval(40+j%6*90,55+Math.floor(j/6)*94,53,58,'#7eaf8266','stroke="#a1c794"'))+oval(270,150,108,133,'#123e38')+[-1,1].map(a=>at(270,150,group('transform="scale('+a+' 1)"',fly(s===3?-13:16,0,path('M0 -105 C110 -115 110 115 0 105 Q0 85 '+gap+' 69 Q'+gap*2+' 0 '+gap+' -69Q0 -85 0 -105','#bbdd83',3,green)+many(9,k=>oval(46+15*Math.cos(k*.4-1.6),k*20-80,7,5,'#18623f')))))).join('')+txt(270,27,s===2?'Leaf impression':s===3?'Light · adequate water':'Water deficit')+(s===3?many(6,k=>fly(0,116,oval(269,61+k*19,5,5,'#91eeff'),.16*k)):'')+txt(270,289,'Paired guard cells')
}
function pod(s,n){
 if(s>=3)return [172,362].map((x,j)=>at(x,145,grow(oval(0,0,79,108,green)+oval(0,0,69,97,'#e7dfa0')+(s===4?grow(oval(0,0,69,97,'url(#ink)')):'')+path('M-33 68Q-48 -4 0 -29','#fff3a2',12)+oval(-5,-26,17,10,green)),j?16:-16)).join('')+txt(270,287,s===4?'Blue-black regions contain starch':'Two cotyledons · curved embryonic axis')
 return path('M23 147Q227 17 516 147 Q286 256 23 147Z','#c1e488',3,green)+path('M23 147L6 123','#87ba4b',10)+(s?grow(path('M23 147Q250 33 516 147Q275 -105 23 147','#aacf67',3,green))+many(n,j=>{let x=84+j*367/(n-1),y=134+14*Math.sin(j*3.14/(n-1));return path('M'+x+' '+y+'v-35',cream,4)+(s===2&&j===0?fly(-79,-99,oval(163,233,43,31)+oval(159,208,15,5,cream)+oval(179,212,3,3,'#674e23')):oval(x,y,22,24))}):path('M25 146Q240 106 509 146','#8db958',2))+(s===2?txt(335,239,'Hilum and micropyle'):txt(270,271,s?'Count the attached seeds':'Fruit of a legume'))
}
function sprouts(s){
 return path('M0 159H540V300H0Z','#ac8455',1,'#543b29')+[135,405].map((x,j)=>at(x,158,(s?grow((j?'':many(5,k=>line('M0 '+(27+k*13)+'l'+(k%2?26:-26)+' 23',cream,2)))+many(j?7:1,k=>line('M0 8Q'+(k*18-(j?55:0))+' 45 '+(j?k*26-78:0)+' 114',cream,j?3:6))):'')+(s>1?grow(path('M0 11Q-20 -35 0 -91','#a4d575',7)+[-1,1].map(a=>group('transform="scale('+a+' 1)"',path(j?'M0 -40 Q12 -124 81 -138Q31 -94 0 -40':'M0 -84Q36 -157 83 -101Q50 -62 0 -84','#71ad58',2,green))).join('')):'')+(j?path('M-24 -4Q-12 -33 22 -10L6 28H-12Z','#fcd28c',2,gold)+oval(-10,6,8,17,cream):at(-5,s>1?-49:0,oval(-15,0,21,14,'#d59962')+oval(20,0,20,14,'#e6bf75')))+txt(0,134,j?'Corn':'Bean'))).join('')
}
function scene(i,s,n){
 let svg=[pine,flower,leaves,pod,sprouts][i](s,n)
 return '<svg role="img" aria-label="'+labs[i].steps[s][1]+'" viewBox="0 0 540 300"><defs>'+gradients+'</defs>'+svg+'</svg>'
}
