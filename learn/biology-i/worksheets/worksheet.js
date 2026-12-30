const fields=[...document.querySelectorAll('input,textarea')];
function prepare(){for(const field of fields)field.nextElementSibling.textContent=field.value}
addEventListener('beforeprint',prepare);
document.querySelector('#print').onclick=()=>{prepare();window.print()};
document.querySelector('#save').onclick=()=>{
 const rows=fields.map(field=>field.labels[0].firstChild.textContent+'\n'+field.value);
 const url=URL.createObjectURL(new Blob([[document.title,...rows].join('\n\n')],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=location.pathname.split('/').pop().replace('.html','-answers.txt');a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
};