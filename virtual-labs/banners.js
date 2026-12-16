(() => {
  const hero = document.querySelector('.vl .intro');
  const video = hero.querySelector('video');
  const canvas = hero.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  const particles = Array.from({length: 46}, (_, i) => ({
    x: (i * .618034) % 1, y: (i * .3879) % 1, phase: i * 2.38
  }));
  let width, height, frame, visible = false, time = 0, last = 0;

  function ball(x, y, radius, color) {
    const light = ctx.createRadialGradient(x-radius*.3,y-radius*.4,0,x,y,radius);
    light.addColorStop(0,'#fff');
    light.addColorStop(.45,color);
    light.addColorStop(1,'#12324e');
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(x,y,radius,0,tau);
    ctx.fill();
  }

  function molecule(i, scale) {
    ctx.rotate(time * .22 + i);
    const size = scale * 29;
    for(let k=0;k<4;k++) {
      const a = k*tau/4;
      const x = size*Math.cos(a);
      const y = size*Math.sin(a)*.78;
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.lineTo(x,y);
      ctx.lineWidth=scale*3;
      ctx.strokeStyle='#c7edff';
      ctx.stroke();
      ball(x,y,scale*6,k%2?'#ff8899':'#64e6f7');
    }
    ball(0,0,scale*10,'#89baff');
  }

  function helix(scale) {
    ctx.save();
    ctx.translate(width*.79,height*.48);
    ctx.rotate(.37);
    const radius = 69*scale;
    for(let i=-24;i<=24;i++){
      const y = i*17*scale;
      const angle = i*.28+time*.65;
      const x = Math.sin(angle)*radius;
      const z = Math.cos(angle);
      ctx.globalAlpha=.66;
      ctx.strokeStyle=i%2?'#b6f6ff':'#ffdda6';
      ctx.lineWidth=3*scale;
      ctx.beginPath();
      ctx.moveTo(-x,y);
      ctx.lineTo(x,y);
      ctx.stroke();
      for(const sign of [-1,1]){
        ctx.globalAlpha=.76+sign*z*.24;
        ball(sign*x,y,(8+sign*z*2)*scale,sign===1?'#6beeff':'#ffc16b');
      }
    }
    ctx.restore();
  }

  function paint(){
    const scale = Math.max(.55,Math.min(1.3,width/1140));
    ctx.clearRect(0,0,width,height);
    if(hero.dataset.scene==='dna') helix(scale);
    particles.forEach(({x,y,phase},i)=>{
      ctx.save();
      ctx.translate(width*x+Math.sin(time*.31+phase)*24,
        (y*(height+140)-time*(7+i%8)%(height+140)+height+140)%(height+140)-70);
      ctx.globalAlpha=.44+.23*Math.sin(time+phase);
      if(i%5===1 && hero.dataset.scene==='chemistry'){
        molecule(i,scale*(.7+x*.6));
      } else if(i%3===1 && hero.dataset.scene==='cells'){
        ctx.rotate(phase+time*.14);
        ctx.scale(scale,scale);
        ctx.fillStyle=i%2?'#ce9aff':'#ff92be';
        ctx.strokeStyle='#ffe5ff';
        ctx.beginPath();
        ctx.roundRect(-18,-6,36,12,6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle='#713594';
        for(let j=-10;j<=10;j+=7)ctx.fillRect(j,-1,2,2);
      } else {
        ctx.fillStyle='#bff7ff';
        ctx.shadowBlur=12;
        ctx.shadowColor='#64e7ff';
        ctx.beginPath();
        ctx.arc(0,0,1+i%4,0,tau);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function tick(now){
    time += Math.min(.05,(now-last)/1000);
    last=now;
    paint();
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    const play=visible && !document.hidden && !reduced.matches &&
      !document.documentElement.hasAttribute('data-az-motion-paused');
    if(video){
      if(play) video.play().catch(()=>{});
      else video.pause();
      return;
    }
    cancelAnimationFrame(frame);
    if(play){
      last=performance.now();
      frame=requestAnimationFrame(tick);
    }
  }
  if(ctx) new ResizeObserver(()=>{
    const ratio=Math.min(devicePixelRatio,2);
    width=hero.clientWidth;
    height=hero.clientHeight;
    canvas.width=width*ratio;
    canvas.height=height*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    paint();
  }).observe(hero);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(hero);
  new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-az-motion-paused']});
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
})();