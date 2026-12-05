(() => {
  const track = document.getElementById('range-track');
  const start = document.getElementById('from');
  const end = document.getElementById('to');
  const resetButton = document.getElementById('reset');
  start.dataset.endpoint = 'start';

  function paintRange() {
    track.style.setProperty('--start', (100 * start.value / start.max) + '%');
    track.style.setProperty('--end', (100 * end.value / end.max) + '%');
    start.style.zIndex = start.value === start.min ? '1' : '';
    end.style.zIndex = end.value === end.max ? '' : '1';
  }
  start.addEventListener('input', paintRange);
  end.addEventListener('input', paintRange);
  resetButton.addEventListener('click', paintRange);
  track.addEventListener('pointerdown', event => {
    if (event.target !== track || event.button !== 0) return;
    const rect = track.getBoundingClientRect();
    const thumbRadius = 0.65 * parseFloat(getComputedStyle(document.documentElement).fontSize);
    const fraction = (event.clientX - rect.left - thumbRadius) / (rect.width - thumbRadius * 2);
    const week = Math.round(Math.max(0, Math.min(1, fraction)) * Number(end.max));
    const handle = week - Number(start.value) < Number(end.value) - week ? start : end;
    handle.value = week;
    handle.focus({preventScroll:true});
    handle.dispatchEvent(new Event('input', {bubbles:true}));
  });
  paintRange();

  const dialog = document.getElementById('measles-expanded');
  const outlet = document.getElementById('expanded-content');
  let expandedPanel, placeholder, opener;
  function resizeFigure() {
    requestAnimationFrame(() => {
      map.invalidateSize({animate:false});
      drawChart();
    });
  }
  for (const button of document.querySelectorAll('[data-expand-panel]')) {
    button.addEventListener('click', () => {
      opener = button;
      expandedPanel = document.getElementById(button.dataset.expandPanel);
      placeholder = document.createElement('div');
      expandedPanel.before(placeholder);
      outlet.append(expandedPanel);
      document.getElementById('expanded-title').textContent = button.textContent === 'Expand map' ? 'U.S. measles · ' + document.getElementById('map-title').textContent : 'Weekly confirmed U.S. measles cases by rash onset';
      dialog.showModal();
      resizeFigure();
    });
  }
  document.getElementById('close-expanded').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    placeholder.replaceWith(expandedPanel);
    resizeFigure();
    opener.focus({preventScroll:true});
  });
})();

(() => {
  function drawMap(ctx) {
    const size = map.getSize();
    const scale = Math.min(1120 / size.x, 470 / size.y);
    const table = annual[displayedYear];
    ctx.save();
    ctx.translate(40+(1120-size.x*scale)/2,102+(470-size.y*scale)/2);
    ctx.scale(scale,scale);
    ctx.beginPath();
    ctx.rect(0,0,size.x,size.y);
    ctx.clip();
    ctx.fillStyle='#e8f3f4';
    ctx.fillRect(0,0,size.x,size.y);
    ctx.strokeStyle='#476a61';
    ctx.lineWidth=1;
    for(const feature of features.features){
      const {type,coordinates}=feature.geometry;
      const polygons=type==='Polygon'?[coordinates]:coordinates;
      ctx.beginPath();
      for(const rings of polygons){
        for(const ring of rings){
          ring.forEach(([lng,lat],i)=>{
            const point=map.latLngToContainerPoint([lat,lng]);
            if(i===0)ctx.moveTo(point.x,point.y);
            else ctx.lineTo(point.x,point.y);
          });
          ctx.closePath();
        }
      }
      ctx.fillStyle=palette(table?.[feature.properties.name]);
      ctx.fill('evenodd');
      ctx.stroke();
    }
    if(table){
      const point=map.latLngToContainerPoint(nyc.getLatLng());
      ctx.beginPath();
      ctx.arc(point.x,point.y,6,0,2*Math.PI);
      ctx.fillStyle='#953e11';
      ctx.fill();
      ctx.strokeStyle='#fff';
      ctx.stroke();
    }
    ctx.restore();
    const keys=[...bins.map((label,i)=>[label,colors[i]]),['No data','#c4cad0']];
    if(table)keys.push(['New York City','#953e11']);
    ctx.font='15px system-ui';
    let x=40;
    for(const [label,color] of keys){
      ctx.fillStyle=color;
      ctx.fillRect(x,595,14,14);
      ctx.strokeStyle='#476a61';
      ctx.strokeRect(x,595,14,14);
      ctx.fillStyle='#16302e';
      ctx.fillText(label,x+21,607);
      x+=ctx.measureText(label).width+38;
    }
  }

  const elById=id=>document.getElementById(id);
  const exportsByType={
    chart:{
      title:()=>elById('measles-chart-title').textContent,
      subtitle:()=>elById('measles-chart-dates').textContent+' · '+elById('chart-detail').textContent,
      dataset:'MeaslesCasesWeekly.json',
      file:'us-weekly-confirmed-measles-cases.png',
      status:'measles-export-status',
      draw(ctx){
        const plot=document.createElement('canvas');
        renderChart(plot,1120,510,2);
        ctx.drawImage(plot,40,102,1120,510);
      }
    },
    trend:{
      title:()=>elById('measles-trend-title').textContent,
      subtitle:()=>'2024–2025 calendar-year totals · 2026 year to date as of December 3, 2026',
      dataset:'MeaslesCasesMap.json',
      file:()=> 'us-measles-trend-'+selectedPlace.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.png',
      status:'measles-trend-status',
      draw(ctx){
        const plot=document.createElement('canvas');
        renderTrend(plot,1120,510,2);
        ctx.drawImage(plot,40,102,1120,510);
      }
    },
    map:{
      title:()=>'Confirmed U.S. measles cases by reporting jurisdiction',
      subtitle:()=>elById('map-title').textContent+' · CDC snapshot dated December 3, 2026',
      dataset:'MeaslesCasesMap.json',
      file:'us-measles-cases-by-jurisdiction.png',
      status:'measles-map-status',
      draw:drawMap
    }
  };

  function renderExport(config){
    const report=document.createElement('canvas');
    report.width=2400;
    report.height=1440;
    const ctx=report.getContext('2d');
    ctx.scale(2,2);
    ctx.fillStyle='#fff';
    ctx.fillRect(0,0,1200,720);
    ctx.fillStyle='#16302e';
    ctx.font='bold 29px system-ui';
    ctx.fillText(config.title(),40,53);
    ctx.font='17px system-ui';
    ctx.fillText(config.subtitle(),40,83);
    config.draw(ctx);

    const pageUrl=document.querySelector('link[rel="canonical"]')?.href || location.origin+location.pathname;
    const accessed=new Date().toLocaleString('en-US',{
      year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',
      second:'2-digit',timeZoneName:'short'
    });
    ctx.fillStyle='#16302e';
    ctx.font='15px system-ui';
    ctx.fillText('Source: https://www.cdc.gov/wcms/vizdata/measles/'+config.dataset,40,640);
    ctx.fillText('Page: '+pageUrl,40,667);
    ctx.fillText('Accessed: '+accessed,40,694);
    return report.toDataURL('image/png');
  }

  for(const [type,config] of Object.entries(exportsByType)){
    elById('save-measles-'+type).addEventListener('click',()=>{
      const link=document.createElement('a');
      link.href=renderExport(config);
      link.download=typeof config.file==='function'?config.file():config.file;
      link.click();
    });
    elById('print-measles-'+type).addEventListener('click',()=>{
      const printWindow=window.open('','_blank','popup');
      if(!printWindow){
        const status=elById(config.status);
        status.hidden=false;
        status.textContent='Allow pop-ups to print the '+type+', or save it as a PNG.';
        return;
      }
      printWindow.opener=null;
      const doc=printWindow.document;
      doc.title=config.title();
      const style=doc.createElement('style');
      style.textContent='@page{size:landscape;margin:12mm}body{margin:0}img{display:block;width:100%;height:auto}';
      doc.head.append(style);
      const image=doc.createElement('img');
      image.alt=doc.title;
      image.addEventListener('load',()=>{
        printWindow.focus();
        printWindow.print();
      },{once:true});
      doc.body.append(image);
      image.src=renderExport(config);
    });
  }
})();
