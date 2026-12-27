(() => {
  'use strict';
  const form = document.querySelector('[data-poster-estimator]');
  if (form) {
    const fields = ['width','height','rate','fees'].map(name => form.elements.namedItem(name));
    const total = form.querySelector('[data-total]');
    const detail = form.querySelector('[data-detail]');
    const currency = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
    const calculate = () => {
      const [w,h,r,f] = fields.map(input => input.valueAsNumber);
      if (fields.some(input => !input.validity.valid) || ![w,h,r,f].every(Number.isFinite) || w<=0 || h<=0 || r<0 || f<0) {
        total.textContent = '—'; detail.textContent = 'Enter valid dimensions and nonnegative prices.'; return;
      }
      const area = w*h/144;
      total.textContent = currency.format(area*r+f);
      detail.textContent = area.toLocaleString('en-US',{maximumFractionDigits:2})+' sq ft × '+currency.format(r)+' + '+currency.format(f)+' fees';
    };
    form.addEventListener('submit',e=>e.preventDefault());
    form.addEventListener('input',calculate);
    form.querySelectorAll('[data-size]').forEach(button => button.addEventListener('click',()=>{
      const [w,h] = button.dataset.size.split('x'); fields[0].value=w;fields[1].value=h;calculate();
    }));
    calculate();
  }
  document.querySelectorAll('[data-checklist]').forEach(list=>{
    const checks=[...list.querySelectorAll('input[type=checkbox]')], progress=list.querySelector('progress'), status=list.querySelector('[data-status]');
    const update=()=>{const n=checks.filter(c=>c.checked).length;progress.max=checks.length;progress.value=n;status.textContent=n+' of '+checks.length+' complete';};
    list.addEventListener('change',update);
    list.querySelector('[data-reset]').addEventListener('click',()=>{checks.forEach(c=>c.checked=false);update();});
    update();
  });
})();
