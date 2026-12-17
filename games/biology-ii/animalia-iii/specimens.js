// Original teaching models. Units are relative to the specimen radius.
// Camera looks toward -Z. Positive Y points down the page.
;(()=>{
const {sin,cos,sqrt,PI,hypot}=Math,T=PI*2,
 add=(a,b,s=1)=>a.map((v,i)=>v+s*b[i]),sub=(a,b)=>add(a,b,-1),
 unit=a=>a.map(v=>v/(hypot(...a)||1)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],
 dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mix=(a,b,t)=>add(a,sub(b,a),t)
// Build atlas tiles from the same illustrations used in the field notebook.
const atlases=new Map(),maps=new Map(),N=627
function loadTile(id){
 if(maps.has(id))return Promise.resolve()
 const [sheet,x,y]=tiles(id)
 if(!atlases.has(sheet)){
  const img=new Image()
  img.src=typeof assets==='undefined'?sheet+'.webp':assets[sheet]
  atlases.set(sheet,img.decode().then(()=>img))
 }
 return atlases.get(sheet).then(img=>{
  const c=document.createElement('canvas');c.width=c.height=N
  const g=c.getContext('2d'),w=img.width/2,h=img.height/2
  g.drawImage(img,x*w,y*h,w,h,0,0,N,N)
  maps.set(id,g.getImageData(0,0,N,N).data)
 })
}
// Extract a closed, variable-thickness mesh. Distance to the silhouette controls
// the radius of the sections through fins, individual digits and bones.
function shell(k){
 const tex=maps.get(k),W=k===16?335:243,D=new Float32Array(W*W),sum=new Float32Array(W*W)
 let m=0
 for(let j=2;j<W-2;j++)for(let i=2;i<W-2;i++){
  let id=j*W+i,p=4*(Math.floor(j*N/W)*N+Math.floor(i*N/W)),r=tex[p],g=tex[p+1],b=tex[p+2]
  let on=r>41&&r>.60*g&&r>.57*b
  if(k===10||k===11||k===9)on=(r>12&&g>39||g>80&&b>84&&b>g&&j>W*.18)&&j>W*.12&&j<W*.8
  if(k===16)on=r>28&&r>.67*g
  if(k===14||k===15)on=r>17&&r>.49*g
  if(k===9)on=(r>8&&b>46||b>70&&b>g+1)&&j>W*.18
  if(on)D[id]=1e3
 }
 for(let t=0;t<(k===16?1:3);t++){
  let c=D.slice()
  for(let i=W;i<c.length-W;i++)if(!D[i]&&((c[i-1]&&c[i+1])||(c[i-W]&&c[i+W])||(c[i-W+1]&&c[i+W-1])||(c[i-W-1]&&c[i+W+1])))D[i]=1e3
 }
 if(k!==16){
  let out=new Uint8Array(D.length),q=[0];out[0]=1
  for(let h=0;h<q.length;h++)for(let a of [1,-1,W,-W]){
   let n=q[h]+a;if(n>=0&&n<D.length&&!D[n]&&!out[n]){q.push(n);out[n]=1}
  }
  for(let i=0;i<D.length;i++)if(!out[i])D[i]=1e3
 }
 // Retain only connected tissue, excluding isolated reflections in the water.
 let marked=new Uint8Array(D.length)
 for(let i=0;i<D.length;i++)if(D[i]&&!marked[i]){
  let group=[i];marked[i]=1
  for(let t=0;t<group.length;t++)for(let b of [-1,1,-W,W,W+1,W-1,1-W,-1-W]){
   let j=group[t]+b;if(D[j]&&!marked[j]){marked[j]=1;group.push(j)}
  }
  if(group.length<(k===16?9:110))for(let j of group)D[j]=0
 }
 for(let step of [1,-1])for(let h=0;h<D.length;h++){
  let i=step===1?h:D.length-1-h
  if(D[i])D[i]=Math.min(D[i],1+D[i-step],1+D[i-step*W],1.414+D[i-step*(W+1)],1.414+D[i-step*(W-1)])
 }
 let off=k===11||k===10?.451:k===9?.465:.5,v=[],f=[],map=new Int32Array(D.length).fill(-1)
 for(let i=0;i<D.length;i++)if(D[i]){
  let x=i%W/W,y=Math.floor(i/W)/W,d=D[i],b=k===11?.113:k===10?.062:k===9?.146:k===16?.049:.114
  if(k===11&&x>.815)b=.012
  if(k===11&&((y<.332&&x>.37)||(y>.565&&x>.36)))b=.013
  if(k===16&&y<.24)b=.098
  let z=b*sqrt(Math.min(1,d/(b*W*.74))*(2-Math.min(1,d/(b*W*.74))))
  if(k===11&&x<.82)z*=.45+.55*sin(PI*(x+.07))
  if(k===9&&x>.38)z*=.39
  sum[i]=z
 }
 for(let pass=0;pass<5;pass++){
  let a=sum.slice()
  for(let i=0;i<D.length;i++)if(D[i])sum[i]=(4*a[i]+a[i-1]+a[i+1]+a[i-W]+a[i+W])/8
 }
 for(let i=0;i<D.length;i++)if(D[i]){
  let x=i%W/W,y=Math.floor(i/W)/W,z=sum[i],p=4*(Math.floor(y*N)*N+Math.floor(x*N))
  map[i]=v.length/9
  for(let s of [1,-1]){
   let n=unit([(sum[i-1]-sum[i+1])*W/4,(sum[i-W]-sum[i+W])*W/4,s])
   v.push(2*x-1,2*(y-off),s*z,...n,tex[p],tex[p+1],tex[p+2])
  }
 }
 for(let i=0;i<D.length;i++)if(D[i]){
  let a=map[i],b=map[i+1],c=map[i+W],d=map[i+W+1]
  for(let s of [0,1]){
   if(b>=0&&c>=0)f.push(a+s,b+s,c+s)
   if(b>=0&&c>=0&&d>=0)f.push(c+s,b+s,d+s)
  }
  for(let [l,t] of [[1,W],[W,1]])if(D[i+l]&&(!D[i+t]||!D[i-t]||!D[i+l+t]||!D[i+l-t])){
   let j=map[i+l];f.push(a,j,a+1,j,j+1,a+1)
  }
 }
 const coords={9:[[.664,.48]],10:[[.247,.442],[.719,.46]],11:[[.178,.439],[.607,.455]],14:[[.498,.386]],15:[[.518,.455]],16:[[.5,.16],[.5,.367],[.5,.579]]}
 let anchors=coords[k].map(([x,y])=>{
  let best=1,p
  for(let i=0;i<v.length;i+=18){
   let d=(v[i]-2*x+1)**2+(v[i+1]-2*y+2*off)**2
   if(d<best){best=d;p=v.slice(i,i+3)}
  }
  return p
 })
 return {k,v:new Float32Array(v),f:new Uint32Array(f),anchors,radius:k===16?1.1:k===14||k===15?1.23:1,off}
}

function specimen(k,title){
 if([9,10,11,14,15,16].includes(k)&&maps.has(k))return shell(k)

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
    let u=.13+rand()*.85,v=rand()*PI,p=F(u,v),r=(.007+rand()**2*.019)*(1-u*.55)
    ball(p,r,r,r,h%7===0?ivory:h%3?0xff872a:0xe44813,6)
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
   let z=1-2*(j+.5)/850,a=j*2.399963+.054*rand(),r=sqrt(1-z*z),p=polar(a,r,0,z),q=p.map((v,i)=>v*(i===2?.44:.49))
   let end=add(q,p,.115+rand()*.39)
   end[0]+=.135*(rand()-.5);end[1]+=.135*(rand()-.5)
   let pigment=j%4?0x822a6f:j%3?0x4c1859:0xb15c99
   tube([q,mix(q,end,.24),end],[.022,.016,.0007],u=>u>.9?0xffacd7:u>.4?pigment:0x441540,7)
   if(j===300)anchors=[mix(q,end,.8)]
  }
 }else if(k===2){
  if(maps.has(2)){
   const holes=[[-.703,-.305,.112,.037,0],[.67,-.31,.10,.036,0],[-.505,.525,.144,.036,-.89],[.475,.525,.144,.036,.89],[0,.524,.184,.033,PI/2]]
   const testH=(x,y)=>.145*sqrt(Math.max(0,1-(x*x+y*y)/.8649))
   const hole=(x,y)=>holes.some(([a,b,r,w,t])=>(((x-a)*cos(t)+(y-b)*sin(t))/r)**2+(((x-a)*sin(t)-(y-b)*cos(t))/w)**2<1)
   ball([0,0,0],.93,.93,.145,0xe8cd98,240,.12)
   let kept=[]
   for(let j=0;j<faces.length;j+=3){
    let a=vertices[faces[j]],b=vertices[faces[j+1]],c=vertices[faces[j+2]]
    if(!hole((a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3))kept.push(faces[j],faces[j+1],faces[j+2])
   }
   faces=kept
   for(let [a,b,r,w,t] of holes)grid(4,48,(u,v)=>{
    let x=a+r*cos(v)*cos(t)-w*sin(v)*sin(t),y=b+r*cos(v)*sin(t)+w*sin(v)*cos(t)
    return [x,y,(2*u-1)*testH(x,y)]
   },0xb79057)
  }else ball([0,0,0],.93,.93,.145,0xe8cd98,96,.22)
  for(let j=0;j<5;j++)for(let s of [-1,1]){
   for(let h=0;h<(maps.has(2)?0:48);h++){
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
   for(let s of [-1,1])for(let f=0;f<5;f++){
    let r=add(p,[.013*f*cos(a),-.024*f,.013*f*sin(a)]),e=add(r,[s*(.05+rand()*.05),-.075,.053*sin(a)])
    tube([r,e],[.011,.003],cream)
    tube([mix(r,e,.52),add(e,[-.025*s,-.02,.012])],[.007,.001],cream)
   }
  }
  anchors=[[-.82,-.48,.19]]
 }else if(k===6||k===7){
  ball([0,.36,0],.89,.265,.47,0xd95722,64,.45)
  for(let j=-3;j<=3;j++)for(let s of [-1,1]){
   let x=j*.207,z=s*.154,y=.15+x*x*.16,p=[x,y,z],q=[x+.055+.08*sin(3*j+s),-.42+.153*cos(j*3+s),z+.07*sin(j+s)]
   if(s===1&&Math.abs(j)===1)q=[x+.055,-.46+.12*cos(j*3+s),z+.04]
   ball(p,.116,.098,.108,0xff9531)
   if(k===6){
    tube([p,mix(p,q,.25),q],[.098,.069,.003],u=>u>.45?ivory:gold,18)
    for(let b=0;b<12;b++){let a=b*T/12;ball([x+.088*cos(a),y-.096,z+.085*sin(a)],.017,.064+rand()*.112,.016,rose,10)}
   }else{
    tube([p,add(p,[.01,-.16,0]),add(q,[-.02,.08,0]),q],[.069,.054,.051,.078],cream,20)
    ball(q,.082,.024,.082,gold,20)
    grid(12,32,(u,v)=>add(q,[(.071+.012*cos(T*u))*cos(v),.013*sin(T*u)-.015,(.071+.012*cos(T*u))*sin(v)]),ivory)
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
 return {k,v:new Float32Array(vertices.flat()),f:new Uint32Array(faces),anchors,radius}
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
 // Reconstruct object-space coordinates for texture sampling. This remains
 // fixed to the tissue through every rotation, including the reverse side.
 const k=mesh.k,texture=maps.get(k)
 if(texture){
  const fold=t=>Math.abs(t-2*Math.floor((t+1)*.5))
  const sx=size*(.5+pan[0]),sy=size*(.5+pan[1])
  for(let id=0;id<zbuf.length;id++){
   if(zbuf[id]===-Infinity)continue
   const u=(id%size-sx)/scale,v=((id/size|0)-sy)/scale,d=zbuf[id]/scale,
    x=u*X[0]+v*Y[0]+d*Z[0],y=u*X[1]+v*Y[1]+d*Z[1],z=u*X[2]+v*Y[2]+d*Z[2],o=id*4
   let img=texture,a=.5+x*.5,b=.5+y*.5,blend=.76,gain=1,red=bytes[o],green=bytes[o+1],blue=bytes[o+2]
   let g=fold(2.56*x+1.38*z+.08*sin(17*y)),h=fold(2.45*y-1.58*z+.067*sin(14*x))
   if(mesh.off!==undefined){
    b=mesh.off+y*.5;blend=.79
    if(z<0&&(k===14||k===15)){img=maps.get(17);a=.33+.33*g;b=.58+.29*h;blend=.59;gain=1.25}
   }else if(k===0||k===4||k===5){
    let dorsal=k===5?z<0:z>=0
    img=maps.get(dorsal?(k===0?0:4):5)
    a=.5+x*.455;b=(dorsal?.486:.474)+y*.45
    if(!dorsal&&Math.abs(z)>.1&&green>red*.79)blend=.32
    else blend=dorsal?.68:.75
    if(dorsal&&((x-.132)**2+(y+.154)**2<.00265)){
     img=maps.get(4);a=.591+(x-.132)*.48;b=.389+(y+.154)*.48;blend=.65;gain=1.2
    }
   }else if(k===1){
    // Varied violet and wine pigment along the shafts.
    a=.27+g*.4;b=.27+h*.4;blend=.3;gain=1.15
   }else if(k===2){
    a=.51+.446*x;b=.436+.43*y;blend=.86
    if(z<0){a=.198+g*.1;b=.43+h*.13;blend=.52}
   }else if(k===3){
    a=.366+.239*g;b=.45+.115*h;blend=.68;gain=1.18
    if(y<-.2&&x<-.52){a=.14+.108*g;b=.225+.092*h;blend=.42}
   }else if(k===6||k===7){
    img=maps.get(6)||texture
    a=.11+.34*g;b=.13+.34*h;blend=y<.045?.2:.85
    if(k===7&&y<.1){a=.37+.08*g;b=.25+.12*h;blend=.34}
   }else if(k===8){
    a=.46+.38*x;b=.458+.362*y;blend=.84
    if(y<-.32||Math.abs(x)>.422){a=.36+.23*g;b=.26+.22*h;blend=red>green*1.08?.28:.58}
   }else if(k===12||k===13||k===17){
    let Xf=k===17?y/1.43-.405:k===13?x/1.56-.431:x,Yf=k===17?-z/1.44:k===13?y/1.56:y,Zf=Math.abs(k===17?x/1.44:k===13?z/1.56:z)
    img=maps.get(17);a=.304+.385*fold(1.15*Xf+.42*Zf+.49);b=.556+.369*fold(1.34*Yf-.76*Zf+.76);gain=1.16;blend=.75
    if(Xf>-.05&&Yf<.18){img=maps.get(12);a=.454+.256*fold(Xf*1.75+.53*Zf);b=.352+.162*fold(Yf*2.74-.87*Zf);gain=1.17;blend=.72}
    if(k===17&&z>.16){img=maps.get(17);a=.501+x*.398;b=.423+y*.48;blend=.88;gain=1.24}
    if(Yf>.061&&Zf<.416&&Xf<.316){img=maps.get(13);a=.406+.162*fold(Xf*1.6+Zf);b=.727+.076*fold(2.8*Yf-Zf);gain=1.21}
    if(Xf<-.215&&Yf<.066&&Zf>.317){
     img=maps.get(13);a=.37+(Xf+.56)*.86;b=.346+(Yf+.306)*.87
     if(a<.16||b<.18||b>.585){a=.12+.15*g;b=.364+.13*h}
    }
    if((Xf+.56)**2+(Yf+.306)**2<.0145&&Zf>.365){
     img=maps.get(13);a=.37+(Xf+.56)*.89;b=.351+(Yf+.306)*.91;blend=.94;gain=1.13
    }else if((Xf+.276)**2+(Yf+.097)**2<.0085&&Zf>.406){
     img=maps.get(13);a=.588+(Xf+.276)*.892;b=.504+(Yf+.097)*.887;blend=.79
    }else if(red<52&&green<43&&blue<42){blend=.25}
   }else if(k===18||k===19){
    img=maps.get(19)
    if(k===18&& (z<.094||Math.abs(x)>.343||y<-.475||y>.426)){
     img=maps.get(17);a=.31+.376*g;b=.552+.343*h;blend=.68
    }else if(red>green*1.83){a=.178+.209*fold(x*.98+.58*z);b=.099+.156*fold(y*1.34-.39*z);blend=.78;gain=1.21}
    else if(green>red){a=.369+.065*g;b=.331+.044*h;blend=.4}
    else if(x>.09&&y<.095){a=.724+.111*g;b=.26+.158*h;blend=.68}
    else{a=.336+.213*fold(x*1.19+.5*z);b=.61+.128*fold(y*1.28-.72*z);blend=.55}
   }
   if(!img)continue
   let p=4*((Math.min(626,Math.max(0,b*N))|0)*N+(Math.min(626,Math.max(0,a*N))|0))
   if(mesh.off===undefined&&img[p]<img[p+1]*.4&&k!==1){
    if(k===0||k===4||k===5){img=maps.get(6);p=4*((120+198*h|0)*N+(150+210*g|0));blend=.48}
    else blend=.12
   }
   let lum=(red*.32+green*.56+blue*.12)
   gain*=Math.min(1.19,.59+lum*.00355)
   for(let ch=0;ch<3;ch++)bytes[o+ch]=bytes[o+ch]*(1-blend)+img[p+ch]*blend*gain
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
const seaStar=['Sand sea star · Astropecten scoparius','0a9e1faf6a024323991cdcd3f04ed1c6','cc0-sand-sea-star-astropecten-scoparius']
const toad=['Southern toad · Anaxyrus terrestris · UF Herp 8849','b43cdd6bda094cbd9f748cfd6f83992d','southern-toad-uf-herp-8849','Florida Museum of Natural History · Digital Imaging Division']
const comparisons={14:toad,15:toad,0:seaStar,4:seaStar,5:seaStar,3:['Japanese spiky sea cucumber','6f011a5c78cf4a1296d537156bd2769b','cc0-japanese-spiky-sea-cucumber'],11:['Flathead mullet · Mugil cephalus','5d24b4f1b10c432693d7848aa82766cc','cc0-flathead-mullet-mugil-cephalus'],12:toad,13:toad,17:toad}
// One Sketchfab instance per active specimen. World coordinates are measured
// on the source scans, in each creator's original scene units.
let sdkPromise
function viewerSDK(){
 if(window.Sketchfab)return Promise.resolve(window.Sketchfab)
 if(!sdkPromise)sdkPromise=new Promise((resolve,reject)=>{
  const s=document.createElement('script')
  s.src='https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js'
  s.onload=()=>window.Sketchfab?resolve(window.Sketchfab):reject()
  s.onerror=reject;document.head.append(s)
 }).catch(err=>{sdkPromise=null;throw err})
 return sdkPromise
}
const disc=[.0224353,.1327728,.1903327],starTarget=[.1796762,.1876102,.1935503],
 dorsal=[-1.16,-23.8,43],oral=[1.53,23.8,-43],
 frogTarget=[.00151726,.002389053,.01999751],side=[-4.64,1.15,1.47]
const landmarks={
 'Sea star':[dorsal,starTarget,disc,[.1684318,2.205612,.07928334]],
 'Aboral surface':[dorsal,starTarget,[-.002773204,-.5765253,.2091956],disc,[.2126943,3.422735,.1330734]],
 'Oral surface':[oral,starTarget,[.03980516,.005434375,-.02280239],[.03133098,1.441892,-.1996022]],
 'Oral view':[oral,starTarget,[-1.197495,.6977656,-.1369363]],
 'Sea cucumber':[[-20,-117,-11],[.182326,.057588,.178757],[.7603699,-1.784079,.07208356]],
 'Bony fish':[[-15,-86,3],[.244783,-.007739,-.092259],[-7.418976,-1.152222,.7960584],[1.658737,-.834941,.3218584]],
 'Southern toad':[[-2.78,2.82,2.9],frogTarget,[.003297386,.03523258,.03788594]],
 'Body profile':[side,frogTarget,[-.01638502,.001498584,.02120684]],
 'Head in profile':[[-2.22,.35,.41],[-.005,.021,.033],[-.006230897,.0233897,.03490024],[-.006954624,.01495675,.03595711]],
 'Head from above':[[-.15,1.06,2.41],[.001,.022,.035],[.001307597,.02396866,.04084356]],
 'Forefoot':[[.45,-.84,-1.48],[-.011,.012,.006],[-.01122965,.01223968,.006291273]],
 'Hind foot':[[.6,-1.18,-1.78],[.025,-.024,.005],[.02523964,-.02385524,.005442333]]
}
const style=document.createElement('style')
style.textContent=`
#desk #orbit{background:transparent;filter:drop-shadow(2px 12px 12px #0019278c)}
#desk #scanFrame{position:absolute;inset:0;width:100%;height:100%;border:0;background:#071e25;z-index:0}
#desk #plate .target{z-index:4}
#desk #byline{margin:8px 0 12px;font-size:14px;line-height:1.45}
#desk #byline a{text-decoration:underline}
#desk #scanTools{margin:8px 0}
#desk #viewer [hidden]{display:none!important}
#desk #plate:before{content:'';position:absolute;inset:0;background:linear-gradient(#00293933,#001e2bcc),var(--sea) left top/420% 2700%;opacity:.47;pointer-events:none}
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
 let mesh=specimen(k,title);const canvas=$('orbit'),name=$('partName'),path=$('leaders').firstChild,spin=$('spin3'),hint=$('hint3'),tools=$('tools3'),reset=$('reset3'),buttons=pins.map((_,n)=>$('pin'+n))
 const home=()=>[[1,0,0],[0,1,0],[0,0,1]]

 if(plate.style.setProperty)plate.style.setProperty('--sea','url('+(typeof assets==='undefined'?'0.webp':assets[0])+')')
 plate.after($('readout'))
 let live=false,pan=[0,0],axes=home(),zoom=1,selected=-1,photoMode=false,points=[],drag,anim=0,last=0,request=0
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
  name.textContent=part(selected)[0];name.hidden=false
  let a=name.offsetWidth,h=name.offsetHeight,X=x>w/2?12:w-a-12,Y=y>w/2?12:w-h-12
  if(occupied.some(([u,v])=>Math.abs(Y+h/2-v)<h/2+17&&u>X-16&&u<X+a+16))Y=y>w/2?w-h-12:12
  if(live&&Y>w/2&&X<60)Y=Math.max(12,w-h-59)
  name.style.left=X+'px';name.style.top=Y+'px'
  let end=X+a/2
  path.setAttribute('d','M'+points[selected][0]*w/100+' '+points[selected][1]*w/100+' L'+x+' '+y+' L'+end+' '+(Y+h/2+(Y>y?-1:1)*(h/2+13))+' V'+(Y+h/2))
 }
 function draw(moving=false){
  if(live)return
  points=photoMode?pins.map(([x,y])=>[x,y,false]):render(canvas,mesh,axes,zoom,moving?304:Math.min(900,Math.max(540,plate.clientWidth*1.75|0)),pan)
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
 function part(p){
  if(live&&k===3)return ['Body-wall papilla','This projection rises from the flexible body wall. Feeding tentacles surround the mouth and are modified tube feet. Switch to Illustration to see them extended.']
  if(live&&k===4&&p===0)return ['Madreporite region','The madreporite lies between two rays on the aboral surface. Its pores admit water to the water vascular system. The plate is difficult to distinguish on this scan. See Illustration for a clearer view.']
  if(live&&title==='Oral view')return ['Ray','Digestive glands and gonads lie inside the ray. Only the outer surface is visible on this scan.']
  return pins[p].slice(2)
 }
 function explain(){
  if(selected<0)return
  const [term,info]=part(selected)
  $('readout').innerHTML='<strong>'+term+'</strong> · '+info
 }
 highlight=p=>{stop();selected=p;explain();if(live)annotate();else draw()}
 let observer=new ResizeObserver(()=>{if(!canvas.isConnected)observer.disconnect();else if(!live&&(!photoMode||!photo.style.transform))annotate()})
 observer.observe(plate)

 if(typeof Image!=='undefined'){
  let ids=[k]
  if([0,4,5].includes(k))ids=[0,4,5,6];if(k===7)ids=[6,7]
  if([12,13,14,15,17,18].includes(k))ids=[k,12,13,17,19]
  Promise.all(ids.map(loadTile)).then(()=>{
   if(!canvas.isConnected)return
   if([2,9,10,11,14,15,16].includes(k))mesh=specimen(k,title)
   if(!photoMode)draw()
  }).catch(()=>{})
 }
 start()
 function attachScan(){
  const source=comparisons[k],setup=landmarks[title]
  if(!source||!setup||typeof window==='undefined')return
  const [label,uid,slug,credit]=source,[eye,center,...marks]=setup
  if(marks.length!==buttons.length)return
  const bar=$('model3').parentElement
  bar.insertAdjacentHTML('afterbegin','<button id="scanMode" aria-pressed="false">Sketchfab</button>')
  const mode=$('scanMode'),local=$('model3'),artwork=$('photo3')
  local.textContent='Lab model'
  plate.insertAdjacentHTML('beforebegin','<div id="byline" translate="no" class="notranslate"><strong>'+label+'</strong><br>3D model by '+(credit||'ffish.asia / floraZia.com · CC0')+' · <a target="_blank" rel="noopener noreferrer" href="https://sketchfab.com/3d-models/'+slug+'-'+uid+'">Sketchfab ↗</a></div>')
  tools.insertAdjacentHTML('afterend','<div id="scanTools" class="row"><button id="homeScan">Reset view</button><button id="invertScan">Turn over</button><button id="nearScan">Zoom in</button><button id="farScan">Zoom out</button></div>')
  let api,frame,timer,tick,version=0,watch
  function leave(){
   version++;live=false;clearTimeout(timer);clearTimeout(tick);watch?.disconnect()
   frame?.remove();frame=null;api=null;mode.setAttribute('aria-pressed','false')
   $('scanTools').style.display='none';$('byline').hidden=true;mag.hidden=false
  }
  const toModel=local.onclick,toArt=artwork.onclick
  local.onclick=()=>{leave();toModel();explain()}
  artwork.onclick=()=>{leave();toArt();explain()}
  function open(){
   if(live)return
   let ticket=++version
   const active=()=>live&&version===ticket&&plate.isConnected
   function fallback(){
    if(!active())return
    local.onclick()
    hint.textContent='Sketchfab could not load. Continue with the lab model or select Sketchfab to retry.'
   }
   live=true;explain();stop();photoMode=false;canvas.hidden=photo.hidden=true;tools.style.display='none';mag.hidden=true
   mode.setAttribute('aria-pressed','true');local.setAttribute('aria-pressed','false');artwork.setAttribute('aria-pressed','false')
   $('scanTools').style.display='none';$('byline').hidden=false
   hint.textContent='Loading the Sketchfab specimen… You can switch to the lab model at any time.'
   name.hidden=true;path.removeAttribute('d');buttons.forEach(b=>b.hidden=true)
   frame=document.createElement('iframe');frame.id='scanFrame';frame.title=label;frame.allow='autoplay; fullscreen; xr-spatial-tracking'
   plate.prepend(frame)
   timer=setTimeout(fallback,35000)
   function fly(pos,target){if(active()&&api)api.setCameraLookAt(pos,target,still()?0:.35)}
   function change(factor){
    api?.getCameraLookAt((err,c)=>{
     if(!err&&active())fly(add(c.target,sub(c.position,c.target),factor),c.target)
    })
   }
   $('homeScan').onclick=()=>fly(eye,center)
   $('nearScan').onclick=()=>change(.75)
   $('farScan').onclick=()=>change(1.33)
   $('invertScan').onclick=()=>change(-1)
   viewerSDK().then(SDK=>{
    if(!active())return
    const client=new SDK('1.12.1',frame)
    client.init(uid,{autostart:1,autospin:0,camera:0,ui_infos:0,ui_controls:0,ui_hint:0,ui_stop:0,ui_annotations:0,ui_watermark:1,
     error:fallback,success(instance){
      if(!active())return
      api=instance
      api.addEventListener('viewerready',()=>{
       if(!active())return
       api.setCameraLookAt(eye,center,0,()=>{
        if(!active())return
        let visible=true,first=true,last=''
        watch=new IntersectionObserver(entries=>{if(!plate.isConnected){watch.disconnect();return}visible=entries[0].isIntersecting})
        watch.observe(plate)
        function refresh(){
         if(!active()){if(!plate.isConnected)watch?.disconnect();return}
         if(!visible||document.hidden){tick=setTimeout(refresh,250);return}
         api.getCameraLookAt((err,c)=>{
          if(!active())return
          const w=frame.clientWidth,h=frame.clientHeight
          const key=JSON.stringify([c,w,h])
          if(err||!w||key===last){tick=setTimeout(refresh,55);return}
          last=key
          const next=[];let pending=marks.length
          marks.forEach((p,i)=>api.getWorldToScreenCoordinates(p,coord=>{
           if(!active())return
           const x=coord.canvasCoord[0],y=coord.canvasCoord[1]
           const away=dot(unit(sub(c.position,p)),unit(sub(eye,p)))<.06
           next[i]=[100*x/w,100*y/h,away||!Number.isFinite(x+y)]
           if(--pending)return
           points=next;annotate()
           if(first){
            first=false;clearTimeout(timer)
            $('scanTools').style.display='flex'
            hint.textContent='Drag to rotate. Select a numbered point to identify it. Reset view brings the points back.'
           }
           tick=setTimeout(refresh,20)
          }))
         })
        }
        refresh()
       })
      })
      api.start()
     }})
   }).catch(fallback)
  }
  mode.onclick=open
  if(navigator.onLine===false){leave();return}
  open()
 }
 attachScan()

}
})()

