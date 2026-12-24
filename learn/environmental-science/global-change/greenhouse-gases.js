(() => {
'use strict';
const twenty={1:1,25.3:74.7,28.1:77.4,267:267,1470:3990,6000:8010,7110:5100,12000:12300,23500:17500};
const number=n=>n.toLocaleString('en-US',{maximumFractionDigits:3});
function equivalent(gwp,mass,horizon){if(!Number.isFinite(mass)||mass<0||mass>1e9)return null;const factor=horizon==='20'?twenty[gwp]:gwp;return Number.isFinite(factor)?mass*factor:null;}
if(typeof module!=='undefined'&&module.exports){module.exports={equivalent,twenty};return;}
document.querySelectorAll('[data-gwp-calculator]').forEach(box=>{
 const gas=box.querySelector('[data-gwp-gas]'),mass=box.querySelector('[data-gwp-mass]'),horizon=box.querySelector('[data-gwp-horizon]'),out=box.querySelector('[data-gwp-result]'),detail=box.querySelector('[data-gwp-detail]');
 function update(){const v=Number(gas.value),m=mass.value===''?NaN:Number(mass.value),h=horizon.value,r=equivalent(v,m,h);if(r===null){out.textContent='—';detail.textContent=!Number.isFinite(m)||m<0||m>1e9?'Enter a mass between 0 and 1 billion kg.':'The 20-year value for this gas is not included in this teaching calculator. Select 100 years or another gas.';return;}out.textContent=number(r)+' kg CO₂e';detail.textContent='Equivalent integrated forcing over '+h+' years to '+number(r/1000)+' metric tonnes of CO₂. GWP = '+number(h==='20'?twenty[v]:v)+'.';}
 [gas,mass,horizon].forEach(el=>{el.addEventListener('input',update);el.addEventListener('change',update);});update();
});
/* Make in-page references visible when linked inside the collapsed bibliography. */
document.querySelectorAll('.gwp-cite').forEach(a=>a.addEventListener('click',()=>{const target=document.getElementById(a.hash.slice(1));const details=target?.closest('details');if(details)details.open=true;}));
})();