// Original teaching models. Units are relative to the specimen radius.
// Camera looks toward -Z. Positive Y points down the page.
;(()=>{
const {sin,cos,sqrt,PI,hypot}=Math,T=PI*2,
 add=(a,b,s=1)=>a.map((v,i)=>v+s*b[i]),sub=(a,b)=>add(a,b,-1),
 unit=a=>a.map(v=>v/(hypot(...a)||1)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],
 dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mix=(a,b,t)=>add(a,sub(b,a),t)
function specimen(k,title){
 let vertices=[],faces=[],anchors=[],seed=34,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function grid(m,n,point,col,rough=0){
  const base=vertices.length
  for(let j=0;j<=m;j++)for(let h=0;h<n;h++){
   let u=j/m,v=T*h/n,p=point(u,v),normal=unit(cross(sub(point(u,v+.001),point(u,v-.001)),sub(point(u+.0001,v),point(u-.0001,v))))
   let c=typeof col==='function'?col(u,v,p):col,s=1+rough*(rand()-.5)
   vertices.push([...p,...normal,(c>>16)*s,(c>>8&255)*s,(c&255)*s])
   if(j){let a=base+j*n+h,b=base+j*n+(h+1)%n;faces.push(a-n,b-n,a,b-n,b,a)}
  }
 }
 function ball([x,y,z],a,b,c,color,n=12,noise=0){
  grid(n/2,n,(u,v)=>[x+a*sin(u*PI)*cos(v),y+b*sin(u*PI)*sin(v),z+c*cos(u*PI)],color,noise)
 }
 function tube(path,r,col,n=10){
  let frames=[],axis
  path.forEach((p,j)=>{
   let d=unit(sub(path[Math.min(path.length-1,j+1)],path[Math.max(0,j-1)]))
   if(!axis)axis=Math.abs(d[2])<.95?[0,0,1]:[0,1,0]
   let x=unit(cross(d,axis));axis=cross(x,d)
   frames.push([x,axis])
  })
  let m=path.length-1
  grid(m,n,(u,v)=>{
   let t=u*m,j=Math.max(0,Math.min(m-1,Math.floor(t)))
   function at(i){let a=Array.isArray(r)?r[i]:r
    return add(add(path[i],frames[i][0],a*cos(v)),frames[i][1],a*sin(v))}
   return mix(at(j),at(j+1),t-j)
  },col)
 }
 const series=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i))
 function cord(path,r,c,n=12){
  let pts=[]
  for(let i=0;i<path.length-1;i++){
   let a=path[i-1]||path[i],b=path[i],d=path[i+1],e=path[i+2]||d
   for(let j=0;j<6;j++){let t=j/6;pts.push(b.map((v,l)=>v+.5*t*(d[l]-a[l]+t*(2*a[l]-5*v+4*d[l]-e[l]+t*(3*(v-d[l])+e[l]-a[l])))))}
  }
  pts.push(path.at(-1));tube(pts,r,c,n)
  for(let p of [path[0],path.at(-1)])ball(p,r,r,r,c,n)
 }
 const cream=0xffdf98,ivory=0xffefd0,gold=0xe9a548,brown=0x70422b,ink=0x251820,olive=0x81713c,rose=0xe89b78,
 mottled=(u,v,[x,y,z])=>sin(23*x+sin(30*y))+cos(20*y+4*z)+sin(24*z+4*y)>.8?brown:olive
 const polar=(a,r,w,z)=>[sin(a)*r+cos(a)*w,-cos(a)*r+sin(a)*w,z]
 if([0,4,5].includes(k)){
  let sign=k===5?-1:1
  ball([0,0,0],.31,.31,.176,0xda541e,36,.38)
  for(let j=0;j<5;j++){
   let a=j*T/5,F=(u,v)=>{
    let w=.227*Math.pow(Math.max(.000001,1-u),.62),h=w*.74
    return polar(a,.106+.89*u,w*cos(v),sign*h*sin(v)*(sin(v)<0?1-.54*Math.exp(-30*cos(v)**2):1))}
   grid(50,48,F,(u,v)=>sin(v)<-.87?0x9d4021:sin(v)<0?0xffb95d:u>.89?cream:0xf8661d,.45)
   for(let h=0;h<360;h++){
    let u=.13+rand()*.85,v=rand()*PI,p=F(u,v),r=(.009+rand()*.015)*(1-u*.55)
    ball(p,r,r,r,h%5===0?cream:h%3?0xff872a:0xe44813,6)
   }
   for(let s of [-1,1])for(let h=0;h<23;h++){
    let u=.055+h*.039,p=polar(a,.106+.89*u,s*.044*(1-u*.7),-sign*.127*(1-u*.68))
    ball(p,.017,.017,.058*(1-u*.55),h%2?ivory:gold,8)
   }
   ball(polar(a,.97,0,-sign*.018),.021,.021,.018,0xa92019)
  }
  for(let h=0;h<240;h++){
   let r=.28*sqrt(rand()),p=polar(rand()*T,r,0,sign*.176*sqrt(1-(r/.31)**2))
   ball(p,.014,.014,.015,h%6?0xff7924:cream,6)
  }
  ball([.132,-.154,.141*sign],.051,.051,.029,ivory,24,.28)
  ball([0,0,-sign*.178],.082,.082,.017,0x471617,20)
  anchors=k===0?[[0,0,.19],[0,-.61,.11]]:k===4?[[.132,-.154,.172],[-.038,.038,.18],[0,-.945,.035]]:title==='Oral view'?[polar(T/5,.53,0,.1)]:[[0,0,.19],[0,-.54,.072]]
 }else if(k===1){
  ball([0,0,0],.51,.51,.46,0x521650,48,.6)
  for(let j=0;j<850;j++){
   let z=1-2*(j+.5)/850,a=j*2.399963,r=sqrt(1-z*z),p=polar(a,r,0,z),q=p.map((v,i)=>v*(i===2?.44:.49))
   let end=add(q,p,.14+rand()*.35)
   tube([q,mix(q,end,.24),end],[.024,.02,.001],u=>u>.9?0xff9cce:u>.4?0xaf4287:0x652466,7)
   if(j===300)anchors=[mix(q,end,.8)]
  }
 }else if(k===2){
  ball([0,0,0],.93,.93,.145,0xe8cd98,96,.22)
  for(let j=0;j<5;j++)for(let s of [-1,1]){
   for(let h=0;h<48;h++){
    let t=h/48,r=.04+t*.57,w=s*.118*sin(t*PI)**.72
    for(let b of [0,.026])ball(polar(j*T/5,r,w+s*b,.145*sqrt(1-(r*r+w*w)/.865)),.009,.009,.009,0x825939,6)
   }
   cord([polar(j*T/5,.12,.014*s,-.147),polar(j*T/5,.49,.12*s,-.125),polar(j*T/5,.72,.21*s,-.085)],.009,0xb38955)
  }
  ball([0,0,-.145],.075,.075,.018,brown);anchors=[[.115,-.34,.14]]
 }else if(k===3){
  const F=(t,a)=>{let r=.215*Math.max(.00001,sin(PI*t))**.32;return [-.78+1.67*t,.16-.43*(2*t-1)**2+r*cos(a),r*sin(a)]}
  grid(80,56,F,mottled,.55)
  for(let j=0;j<450;j++){
   let u=.05+.9*rand(),a=rand()*T,p=F(u,a)
   tube([p,add(p,[0,cos(a),sin(a)],.03+rand()*.065)],[.032,.002],j%3?0xc26b3c:gold,6)
  }
  for(let j=0;j<12;j++){
   let a=j*T/12,p=[-.82+.2*cos(a),-.48,.19*sin(a)]
   cord([F(.027,a),p,add(p,[.05*cos(a),-.12,.05*sin(a)])],.019,gold,8)
   for(let s of [-1,1])tube([p,add(p,[s*.089,-.06,.08*sin(a)])],[.018,.002],cream)
  }
  anchors=[[-.82,-.48,.19]]
 }else if(k===6||k===7){
  ball([0,.36,0],.89,.265,.47,0xd95722,64,.45)
  for(let j=-3;j<=3;j++)for(let s of [-1,1]){
   let x=j*.207,z=s*.154,y=.15+x*x*.16,p=[x,y,z],q=[x+.055,-.46+.12*cos(j*3+s),z+.04]
   ball(p,.116,.098,.108,0xff9531)
   if(k===6){
    tube([p,mix(p,q,.25),q],[.098,.069,.003],u=>u>.45?ivory:gold,18)
    for(let b=0;b<6;b++){let a=b*T/6;ball([x+.09*cos(a),y-.096,z+.09*sin(a)],.027,.084,.026,rose,10)}
   }else{
    tube([p,add(p,[.01,-.16,0]),add(q,[-.02,.08,0]),q],[.069,.054,.051,.078],cream,20)
    ball(q,.082,.029,.082,ivory,20)
   }
  }
  anchors=k===6?[[.25,-.205,.21],[-.32,.07,.215]]:[[-.18,-.13,.23],[.262,-.51,.2]]
 }else if(k===8){
  ball([0,.16,0],.53,.67,.48,0xbca65b,56,.28)
  for(let j=0;j<36;j++)cord(series(13,t=>polar(j*T/36,.526*sin(.55+2.29*t),0,0)).map(([x,y],h)=>[x,.16-.67*cos(.55+2.29*h/12),y*.91]),.01,cream,6)
  for(let s of [-1,1]){
   let y=s<0?-.745:-.42,q=[s*.34,y,.214]
   tube([[s*.16,-.12,0],[s*.27,y+.13,.113],q],[.26,.181,.198],gold,36)
   tube([q,[s*.27,y+.11,.135]],[.175,.15],brown,36)
   ball([s*.27,y+.11,.135],.157,.12,.15,ink)
   for(let j=0;j<32;j++)ball(add(q,[.185*cos(j*T/32),.109*sin(j*T/32),.15*sin(j*T/32)]),.026,.026,.026,cream,8)
  }
  anchors=[[-.34,-.74,.22]]
 }else if(k===9){
  ball([-.565,.28,0],.255,.186,.175,0x87c6cb,40,.1)
  for(let s of [-1,1]){ball([-.65,.26,.145*s],.062,.069,.029,gold);ball([-.539,.231,.16*s],.04,.04,.028,ink)}
  let path=series(70,t=>[-.4+1.26*t,.28-.63*t+.074*sin(t*6),0])
  tube(path,path.map((_,j)=>.089*(1-j/70)+.006),0x67b3bd,20)
  for(let s of [-1,1])tube(path.map((p,j)=>add(p,[0,0,s*(.087*(1-j/70)+.005)])),.009,cream)
  anchors=[[.42,-.18,.042]]
 }else if(k===10||k===11){
  let fish=k===11,H=t=>(fish?.305:.132)*Math.max(0,sin(PI*t))**.74*(1.27-t)
  if(fish){
   tube([[-.91,0,0],[-.76,0,0],[-.49,0,0],[-.21,0,0],[.2,0,0],[.64,0,0],[.748,0,0]],[.017,.146,.235,.241,.174,.067,.04],(u,v)=>cos(v)<-.45?0x256072:cos(v)>.3?ivory:0x7cc0be,48)
   for(let s of [-1,1]){
    for(let j=0;j<17;j++){
     let t=j/16
     tube([[.61,0,0],[.826+.135*t,.32*t*s,0]],[.033,.008],j%2?0x528788:0x90b5ac)
     let shift=s>0?.43:0; tube([[-.29+t*.46+shift,s*(s>0?.082:.169),0],[-.12+t*.34+shift,s*(s>0?.278-.212*t:.45-.303*t),0]],[.027,.009],0x527d83)
    }
    ball([-.652,-.041,s*.185],.083,.084,.042,gold,26)
    ball([-.652,-.041,s*.217],.055,.056,.022,ink,24)
    ball([-.67,-.061,s*.237],.014,.014,.009,ivory)
    cord([[-.534,-.156,s*.156],[-.431,.01,s*.237],[-.5,.162,s*.17]],.014,0x375561)
    cord([[-.898,.017,0],[-.81,.035,s*.098],[-.706,.059,s*.151]],.009,ink)
    for(let j=0;j<10;j++)tube([[-.39,.07,s*.232],[-.145,.13+.014*j,s*.31]],[.024,.006],0x719697)
    for(let h=0;h<28;h++)for(let j=-5;j<=5;j++){
     let x=-.37+.035*h,y=j*.039,r=x<-.21?.235:x<.2?.241-(x+.21)*.164:.174-(x-.2)*.244
     if(Math.abs(y)<r*.89 && !(x<-.16&&y>.034))ball([x,y,s*sqrt(r*r-y*y)],.023,.021,.006,j<0?0x5f979f:0xbad2be,6)
    }
   }
   anchors=[[-.578,-.088,.19],[.33,0,.15]]
  }else{
   grid(80,32,(t,v)=>[-.96+1.92*t,H(t)*cos(v),H(t)*.59*sin(v)],0x82c5c9,.13)
   for(let s of [-1,1]){
    let F=(t,y)=>[-.96+1.92*t,H(t)*y,s*H(t)*.59*sqrt(1-y*y)]
    for(let j=0;j<49;j++){let t=.13+j*.016
     tube([F(t,-.73),F(t+(j<14?.006:.024),0),F(t,.73)],.006,j<14?gold:ivory,6)}
    tube(series(64,t=>F(t,-.38)),.01,0xffb869)
    for(let j=0;j<9;j++)tube([F(.114,.72),[-.91+j*.014,.131,.018*s]],[.006,.001],cream)
   }
   anchors=[[-.53,.007,.074],[.536,-.021,.033]]
  }
 }else if([12,13,17].includes(k)){
  const top=k===17,big=k!==12
  function frog(p){let [x,y,z]=p;return top?[z*1.44,(x+.405)*1.43,-y*1.44]:big?[(x+.431)*1.56,y*1.56,z*1.56]:p}
  function oval(p,a,b,c,col,n=32){
   grid(n,n*2,(u,v)=>frog(add(p,[a*sin(PI*u)*cos(v),b*sin(PI*u)*sin(v),c*cos(PI*u)])),col,.36)
  }
  function lump(p,r,c){let q=big?1.52*r:r;ball(frog(p),q,q,q,c,8)}
  if(!big){
   oval([.243,.042,0],.596,.426,.464,mottled)
   for(let j=0;j<470;j++){
    let a=rand()*T,t=rand()*PI
    lump([.243+.592*sin(t)*cos(a),.04+.422*sin(t)*sin(a),.46*cos(t)],.012+rand()*.026,j%4?olive:brown)
   }
  }
  oval([-.437,-.072,0],.502,.299,.424,mottled)
  oval([-.48,.071,0],.45,.191,.407,0xb69a64)
  for(let j=0;j<680;j++){
   let a=rand()*T,t=rand()*PI
   lump([-.437+.5*sin(t)*cos(a),-.072+.298*sin(t)*sin(a),.423*cos(t)],.004+rand()*.012,j%4?olive:0xb19959)
  }
  for(let s of [-1,1]){
   let P=(x,y,z)=>frog([x,y,s*z])
   cord([P(-.932,.004,0),P(-.78,.053,.302),P(-.527,.107,.407),P(-.276,.11,.36)],.012,ink)
   oval([-.838,-.171,s*.197],.034,.024,.043,ink,14)
   oval([-.555,-.295,s*.269],.17,.174,.141,olive)
   oval([-.56,-.306,s*.36],.119,.117,.079,gold)
   oval([-.566,-.305,s*.431],.09,.037,.014,ink)
   lump([-.611,-.343,s*.433],.017,ivory)
   oval([-.276,-.097,s*.408],.089,.092,.019,brown)
   oval([-.276,-.097,s*.421],.067,.071,.012,0xb79154)
   oval([-.107,-.254,s*.294],.19,.092,.112,0xb48a4a)
   for(let j=0;j<70;j++){let a=rand()*T,t=rand()*PI;lump([-.107+.19*sin(t)*cos(a),-.254+.092*sin(t)*sin(a),s*(.294+.112*cos(t))],.012,brown)}
   cord([P(-.67,-.357,.136),P(-.462,-.412,.163),P(-.308,-.397,.167)],big?.045:.032,brown)
   lump([-.308,-.397,s*.167],.054,olive)
   if(!big){
    oval([.525,.169,s*.36],.342,.249,.221,mottled)
    cord([P(.315,.239,.44),P(.705,.34,.51),P(.363,.507,.482)],.087,olive)
    cord([P(-.119,.066,.36),P(.069,.301,.492),P(-.283,.486,.496)],.094,olive)
    for(let j=0;j<5;j++){
     cord([P(.359,.498,.48),P(.159+j*.024,.58,.29+j*.082)],.018,brown,8)
     if(j<4)cord([P(-.272,.481,.49),P(-.48+.042*j,.563,.32+j*.105)],.019,olive,8)
    }
   }
  }
  anchors=top?[frog([-.378,-.418,-.16])]:big?[frog([-.276,-.097,.431]),frog([-.11,-.254,.41])]:[title==='Body profile'?[.219,.073,.465]:[-.838,-.171,.224]]
 }else if(k===14||k===15){
  let count=k===14?4:5
  cord([[.22,-.74,0],[.04,-.36,.02],[0,-.106,0]],.174,olive)
  ball([0,-.07,0],.31,.31,.132,mottled,48,.45)
  for(let j=0;j<count;j++){
   let a=1.25-2.5*j/(count-1),p=[-.2*sin(a),.042,0],q=[-.54*sin(a),.39*cos(a),.01],r=[-.797*sin(a),(.67+.19*(j===3))*cos(a),.074]
   tube([p,q,r],[.096,.048,.026],olive,18)
   ball(q,.054,.054,.055,brown);ball(r,.032,.032,.032,0xaf8a57)
   if(k===15&&j)tube([mix(p,q,.68),[.48*sin(-a-.625),.34*cos(a+.625),0]],[.052,.018],0xab8753)
  }
  anchors=[[0,-.07,.13]]
 }else if(k===16){
  let bone=(a,b,r)=>{tube([a,mix(a,b,.18),mix(a,b,.82),b],[r,r*.6,r*.6,r],ivory);for(let p of [a,b])ball(p,r,r,r,cream)}
  for(let s of [-1,1]){
   const P=(x,y,z=0)=>[s*x,y,z]
   cord([P(0,-.867),P(.13,-.771),P(.227,-.526),P(0,-.509)],.028,cream)
   cord([P(0,-.73),P(.119,-.724),P(.165,-.597),P(0,-.538)],.022,ivory)
   bone(P(0,-.549),P(.052,-.801),.042)
   bone(P(0,-.345),P(.266,-.265),.048)
   bone(P(.266,-.265),P(.52,-.23),.036)
   bone(P(.52,-.23),P(.548,-.476),.03)
   bone(P(.14,.016),P(.027,.369),.031)
   bone(P(.043,.363),P(.401,.18),.045)
   bone(P(.401,.18),P(.207,.702),.038)
   bone(P(.207,.702),P(.451,.63),.026)
   for(let j=0;j<5;j++){
    if(j<4)bone(P(.548,-.476),P(.42+j*.085,-.654+.03*Math.abs(j-1)),.011)
    bone(P(.451,.63),P(.616+j*.053,.339+.088*j),.012)
   }
  }
  for(let j=0;j<9;j++){
   let y=-.471+j*.061,w=j===8?.149:.095
   bone([-w,y,0],[w,y,0],.026);ball([0,y,.019],.053,.04,.046,ivory)
  }
  bone([0,.005,.021],[0,.353,.021],.028)
  anchors=[[0,-.546,.04],[0,-.247,.063],[0,.19,.049]]
 }else{
  const detailed=k===19,red=0x862f26
  if(!detailed){
   ball([0,0,-.12],.436,.655,.244,mottled,48,.29)
   ball([0,-.563,-.07],.359,.23,.206,0xb89861,40,.3)
   for(let s of [-1,1]){
    cord([[s*.31,-.346,-.07],[s*.597,-.34,.011],[s*.65,-.61,0]],.078,olive)
    cord([[s*.209,.399,-.09],[s*.563,.283,0],[s*.334,.715,.01],[s*.662,.621,.013]],.105,olive)
    for(let j=0;j<5;j++){
     if(j<4)cord([[s*.65,-.61,0],[s*(.507+j*.09),-.775,0]],.017,olive,8)
     cord([[s*.662,.621,.013],[s*(.799+j*.024),.411+.084*j,0]],.016,olive,8)
    }
    cord([[0,-.47,.132],[s*.318,-.204,.149],[s*.302,.259,.15],[0,.488,.129]],.039,rose)
   }
   ball([0,-.361,.188],.081,.096,.073,0xb43830)
  }
  let f=detailed?1.94:1
  function organ(p,x,y,z,c){ball(p.map(v=>v*f),x*f,y*f,z*f,c,38,.137)}
  function gut(path,r,c){cord(path.map(p=>p.map(v=>v*f)),r*f,c,24)}
  gut([[.084,-.363,.16],[.209,-.211,.19],[.218,-.029,.19],[.142,.064,.21],[.044,.035,.207]],.066,rose)
  organ([.207,-.084,.205],.095,.161,.074,rose)
  gut([[.044,.035,.207],[-.154,.011,.211],[-.222,.13,.195],[-.099,.174,.212],[-.05,.094,.209],[.107,.163,.211],[.19,.122,.197],[.21,.213,.193],[.042,.241,.214],[-.143,.231,.184],[-.105,.319,.154],[0,.402,.136]],.044,0xffc492)
  organ([-.084,-.112,.245],.048,.071,.041,0x628129)
  organ([-.153,detailed?-.265:-.172,.27],.155,detailed?.113:.185,.071,red)
  organ([.058,detailed?-.307:-.193,.27],.183,.111,.079,0x97392b)
  if(!detailed)organ([-.014,-.094,.304],.097,.124,.069,red)
  anchors=(detailed?[[.208,-.079,.281],[-.084,-.111,.285],[-.036,.096,.254]]:[[-.156,-.171,.34],[.095,.161,.249]]).map(p=>p.map(v=>v*f))
 }
 let radius=0
 for(let p of vertices)radius=Math.max(radius,hypot(p[0],p[1],p[2]))
 return {v:new Float32Array(vertices.flat()),f:new Uint32Array(faces),anchors,radius}
}
// A depth buffer also tells the overlay when a structure rotates out of sight.
function render(canvas,mesh,axes,zoom,size,pan=[0,0]){
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(size,size),bytes=im.data,
 zbuf=new Float32Array(size*size).fill(-Infinity),{v,f,radius}=mesh,xy=new Float32Array(v.length),scale=.464*size*zoom/radius
 const [X,Y,Z]=axes,project=p=>[size*(.5+pan[0])+scale*dot(p,X),size*(.5+pan[1])+scale*dot(p,Y),scale*dot(p,Z)]
 for(let i=0;i<v.length;i+=9){
  for(let j=0;j<3;j++){
   let a=axes[j]
   xy[i+j]=(j===2?0:size*(.5+pan[j]))+scale*(v[i]*a[0]+v[i+1]*a[1]+v[i+2]*a[2])
   xy[i+j+3]=v[i+3]*a[0]+v[i+4]*a[1]+v[i+5]*a[2]
  }
 }
 for(let i=0;i<f.length;i+=3){
  let a=9*f[i],b=9*f[i+1],c=9*f[i+2],x=xy[a],y=xy[a+1],u=xy[b],w=xy[b+1],r=xy[c],s=xy[c+1],
  dx=u-x,dy=w-y,ex=r-x,ey=s-y,det=dx*ey-dy*ex
  if(Math.abs(det)<.0001)continue
  let lo=Math.max(0,Math.ceil(Math.min(x,u,r))),hi=Math.min(size-1,Math.max(x,u,r)),end=Math.min(size-1,Math.max(y,w,s))
  for(let j=Math.max(0,Math.ceil(Math.min(y,w,s)));j<=end;j++)for(let h=lo;h<=hi;h++){
   let l=((h-x)*ey-(j-y)*ex)/det,m=((j-y)*dx-(h-x)*dy)/det,n=1-m-l
   if(l<-.00001||m<-.00001||n<-.00001)continue
   let id=j*size+h,z=n*xy[a+2]+l*xy[b+2]+m*xy[c+2]
   if(z<=zbuf[id])continue
   zbuf[id]=z
   let A=xy[a+3]*n+xy[b+3]*l+xy[c+3]*m,B=xy[a+4]*n+xy[b+4]*l+xy[c+4]*m,C=xy[a+5]*n+xy[b+5]*l+xy[c+5]*m
   let inv=(C<0?-1:1)/sqrt(A*A+B*B+C*C+.00001)
   A*=inv;B*=inv;C*=inv
   let light=.38+.72*Math.max(0,.68*C-.44*A-.585*B)+.09*z/scale,
   shine=52*Math.pow(Math.max(0,.91*C-.22*A-.34*B),24),rim=51*(1-C)**3
   for(let q=0;q<3;q++)bytes[4*id+q]=(n*v[a+6+q]+l*v[b+6+q]+m*v[c+6+q])*light+shine+rim*q
   bytes[4*id+3]=255
  }
 }
 // Contact shading in creases
 let d=Math.ceil(size*.009)
 for(let j=d;j<size-d;j++)for(let h=d;h<size-d;h++){
  let i=j*size+h,z=zbuf[i];if(!isFinite(z))continue
  let count=(zbuf[i-d]>z+d)+(zbuf[i+d]>z+d)+(zbuf[i-size*d]>z+d)+(zbuf[i+size*d]>z+d)
  if(count)for(let q=0;q<3;q++)bytes[4*i+q]*=1-count*.105
 }
 if(canvas.width!==size)canvas.width=canvas.height=size
 ctx.putImageData(im,0,0)
 return mesh.anchors.map(p=>{
  let [x,y,z]=project(p),hidden=zbuf[Math.round(y)*size+Math.round(x)]>z+.087*scale
  return [100*x/size,100*y/size,hidden]
 })
}
const style=document.createElement('style')
style.textContent=`
#desk #plate{background:radial-gradient(ellipse at 46% 25%,#127d80,#064651 50%,#031f30 95%);isolation:isolate}
#orbit,#leaders{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
#orbit:active{cursor:grabbing}
#orbit:focus-visible{outline:3px solid #ffdf92;outline-offset:-5px}
#leaders{pointer-events:none;z-index:1;filter:drop-shadow(0 1px 2px #001)}
#partName{position:absolute;pointer-events:none;z-index:3;background:#fff4cf;color:#123445;font:bold clamp(12px,1vw,15px)/1.25 system-ui;border-radius:7px;padding:7px 9px;max-width:62%;box-shadow:0 4px 14px #02192e55;text-align:center}
#desk #plate .target{width:30px;height:30px;background:#07283ad9;box-shadow:0 0 0 3px #ffdb8c66;animation:none}
#desk #plate .found{background:#086356}
#desk #plate .target[aria-pressed=true]{background:#ffdf98;color:#0b3143;box-shadow:0 0 0 4px #ffffff70}
#desk #viewer .row button{font-size:14px;min-height:38px}
#desk #viewer button[aria-pressed=true]:not(.target){background:#084351;color:white}
#desk #viewer h3{margin-bottom:6px}
#desk #viewer .hint3{font-size:14px;margin:6px 0 10px}
#desk #viewer .switch3{margin:6px 0}
#canopy{width:100%;min-height:clamp(400px,37vw,680px);display:grid;align-items:center}
#canopy .az-wrap{width:100%;box-sizing:border-box}
#canopy h1{text-shadow:0 3px 24px #00253d88}
#canopy .glint{position:absolute;z-index:-1;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 27% 24%,white,transparent 27%,#8befff17 62%,#97f4ff73);animation:rise3 14s linear infinite}
@keyframes rise3{0%{transform:translateY(0);opacity:0}15%,78%{opacity:.7}100%{transform:translate(32px,-730px);opacity:0}}
@media(prefers-reduced-motion:reduce){#canopy .glint{display:none}}
[data-az-motion-paused] #canopy .glint{animation-play-state:paused}
`
document.head.append(style)
for(let n=0;n<39;n++){
 const b=document.createElement('span'),w=3+n%9
 b.className='glint';b.style.cssText='bottom:-12px;left:'+(n*37%100)+'%;width:'+w+'px;height:'+w+'px;animation-delay:-'+n*.917+'s;animation-duration:'+(10+n%11)+'s'
 $('canopy').append(b)
}
const original=view,mark=inspect
let highlight=()=>{}
inspect=function(p){mark(p);highlight(p)}
view=function(j){
 if($('viewer').contains($('readout')))$('viewer').after($('readout'))
 original(j)
 const [k,title,...pins]=L[4][j],plate=$('plate'),photo=$('picture'),nav=plate.nextElementSibling,mag=nav.lastElementChild
 plate.insertAdjacentHTML('beforebegin','<div class="row switch3"><button id="model3" aria-pressed="true">3D model</button><button id="photo3" aria-pressed="false">Illustration</button></div><p class="hint3" id="hint3"></p>')
 plate.insertAdjacentHTML('beforeend','<canvas id="orbit" tabindex="0" aria-label="Rotate '+title+' with the arrow keys or drag"></canvas><svg id="leaders" aria-hidden="true"><path stroke="#fff4be" fill="none" stroke-width="2.4"/></svg><span id="partName" hidden></span>')
 plate.insertAdjacentHTML('afterend','<div class="row" id="tools3"><button id="turn3">Turn over</button><button id="spin3" aria-pressed="false">Auto-rotate</button><button id="reset3">Reset view</button></div>')
 nav.insertAdjacentHTML('afterbegin','<strong>View</strong>')
 const mesh=specimen(k,title),canvas=$('orbit'),name=$('partName'),path=$('leaders').firstChild,spin=$('spin3'),hint=$('hint3'),tools=$('tools3'),reset=$('reset3'),buttons=pins.map((_,n)=>$('pin'+n))
 const home=()=>[[1,0,0],[0,1,0],[0,0,1]]

 plate.after($('readout'))
 let pan=[0,0],axes=home(),zoom=1,selected=-1,photoMode=false,points=[],drag,anim=0,last=0,request=0
 function annotate(){
  const w=plate.clientWidth
  let occupied=[]
  buttons.forEach((b,p)=>{
   let [x,y,blocked]=points[p],X=x*w/100,Y=y*w/100
   b.hidden=!!blocked||X<0||Y<0||X>w||Y>w
   b.setAttribute('aria-pressed',p===selected)
   if(!b.hidden){
    X=Math.max(16,Math.min(w-16,X));Y=Math.max(16,Math.min(w-16,Y))
    if(occupied.some(([a,c])=>hypot(X-a,Y-c)<32))X+=X>w/2?-32:32
    occupied.push([X,Y]);b.style.left=X+'px';b.style.top=Y+'px'
   }
  })
  path.removeAttribute('d');name.hidden=true
  if(selected<0||buttons[selected].hidden)return
  let b=buttons[selected],x=parseFloat(b.style.left),y=parseFloat(b.style.top)
  name.textContent=pins[selected][2];name.hidden=false
  let a=name.offsetWidth,h=name.offsetHeight,X=x>w/2?12:w-a-12,Y=y>w/2?12:w-h-12
  if(occupied.some(([u,v])=>Math.abs(Y+h/2-v)<h/2+17&&u>X-16&&u<X+a+16))Y=y>w/2?w-h-12:12
  name.style.left=X+'px';name.style.top=Y+'px'
  let end=X+a/2
  path.setAttribute('d','M'+x+' '+y+' L'+end+' '+(Y+h/2+(Y>y?-1:1)*(h/2+13))+' V'+(Y+h/2))
 }
 function draw(moving=false){
  points=photoMode?pins.map(([x,y])=>[x,y,false]):render(canvas,mesh,axes,zoom,moving?344:Math.min(900,Math.max(540,plate.clientWidth*1.75|0)),pan)
  annotate()
 }
 function rotate(x,y){
  for(let [j,a] of [[0,x],[1,y]]){
   let v=axes[j],z=axes[2]
   axes[j]=v.map((d,n)=>d*cos(a)+z[n]*sin(a));axes[2]=z.map((d,n)=>d*cos(a)-v[n]*sin(a))
  }
 }
 function stop(){cancelAnimationFrame(anim);anim=0;spin.textContent='Auto-rotate';spin.setAttribute('aria-pressed','false')}
 function frame(t){
  if(!canvas.isConnected||still()){stop();return}
  rotate(Math.min(70,t-last)*.00054,0);last=t;draw(true);anim=requestAnimationFrame(frame)
 }
 spin.onclick=()=>{
  if(anim){stop();draw();return}
  if(still()){hint.textContent='Motion is paused. Drag or use arrow keys to rotate.';return}
  last=performance.now();anim=requestAnimationFrame(frame);spin.textContent='Pause rotation';spin.setAttribute('aria-pressed','true')
 }
 function start(){
  stop();axes=home();pan=[0,0];zoom=1;mag.textContent='Magnify ×2'
  photo.style.transform='';photo.onpointermove=photo.onclick=null
  photo.hidden=!photoMode;canvas.hidden=photoMode;tools.style.display=photoMode?'none':''
  $('model3').setAttribute('aria-pressed',!photoMode);$('photo3').setAttribute('aria-pressed',photoMode)
  hint.textContent=photoMode?'Select a number to identify a structure.':'Drag in any direction or use arrow keys. Reset view restores the numbered points.'
  draw()
 }
 $('model3').onclick=()=>{photoMode=false;start()}
 $('photo3').onclick=()=>{photoMode=true;start()}
 reset.onclick=start
 $('turn3').onclick=()=>{stop();rotate(PI,0);draw()}
 mag.removeAttribute('onclick')
 mag.onclick=()=>{
  stop()
  if(photoMode){name.hidden=true;path.removeAttribute('d');zoomPlate(mag);if(!photo.style.transform)annotate();return}
  pan=[0,0]
  if(zoom===1&&selected>=0)pan=points[selected].slice(0,2).map(v=>Math.min(.48,Math.max(-.48,1-v/50)))
  zoom=zoom===1?2:1;mag.textContent=zoom===1?'Magnify ×2':'Fit model';hint.textContent=zoom===1?'Drag in any direction or use arrow keys. Reset view restores the numbered points.':'Drag to pan. Use arrow keys to rotate or Fit model to resume drag rotation.';draw()
 }
 canvas.onpointerdown=e=>{stop();canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
 canvas.onpointermove=e=>{
  if(!drag)return
  if(zoom>1){pan=pan.map((v,j)=>Math.max(-.5,Math.min(.5,v+([e.clientX,e.clientY][j]-drag[j])/plate.clientWidth)))}
  else {let s=PI/plate.clientWidth;rotate((e.clientX-drag[0])*s,(e.clientY-drag[1])*s)}drag=[e.clientX,e.clientY]
  if(!request)request=requestAnimationFrame(()=>{request=0;if(drag)draw(true)})
 }
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>{if(drag){drag=null;draw()}}
 canvas.onkeydown=e=>{
  let v={ArrowLeft:[-.22,0],ArrowRight:[.22,0],ArrowUp:[0,-.22],ArrowDown:[0,.22]}[e.key]
  if(v){e.preventDefault();stop();rotate(...v);draw()}
 }
 highlight=p=>{stop();selected=p;draw()}
 let observer=new ResizeObserver(()=>{if(!canvas.isConnected)observer.disconnect();else if(!photoMode||!photo.style.transform)annotate()})
 observer.observe(plate)
 start()
}
})()
