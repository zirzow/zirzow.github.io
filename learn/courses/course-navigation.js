/* Narrow screens use an initially collapsed native disclosure. */
(() => {
  const menu = document.querySelector('.zl-course-menu');
  if (!menu) return;
  const small = window.matchMedia('(max-width: 850px)');
  const apply = () => { menu.open = !small.matches; };
  apply();
  if (small.addEventListener) small.addEventListener('change', apply);
  else if (small.addListener) small.addListener(apply);
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const current = () => {
    const target = location.hash || '#overview';
    for (const link of links) {
      if (link.getAttribute('href') === target) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    const overview = menu.querySelector('a[href$="#overview"]');
    if (overview) {
      if (target === '#overview' || target === '#catalog') overview.setAttribute('aria-current','location');
      else overview.removeAttribute('aria-current');
    }
  };
  menu.addEventListener('click', event => {
    if (small.matches && event.target.closest && event.target.closest('a')) menu.open = false;
  });
  if (links.length) { current(); window.addEventListener('hashchange', current); }
})();

/* General Biology I chapter outlines. Keep chapter links separate from disclosure controls. */
(() => {
 if (!location.pathname.startsWith('/learn/biology-i/')) return;
 const menu=document.querySelector('.zl-course-menu');
 if (!menu) return;
 const outlines=[["What makes something alive?","Naming and classifying life","From questions to experiments","Darwin’s orchid and the limits of evidence"],["Elements, atoms and isotopes","Electrons and chemical bonds","Why water behaves differently","Acids, bases and buffers","The four classes of biomolecules","Chemistry in action · Ant defenses"],["Cell theory, microscopy and size","Three domains and two cell plans","The fluid mosaic membrane","How organelles work together","The cytoskeleton and movement","Cell walls and junctions","Specialized cells and magnetic navigation"],["Where does the energy go?","Following electrons through redox reactions","How ATP powers cell work","Enzymes and feedback","Crossing a cell membrane","How an electric fish turns up its signal"],["Where does a tree get its carbon?","Why green leaves can use green light","Inside a chloroplast","From water to NADPH","Counting carbon in the Calvin cycle","Three ways to capture carbon"],["Why do we breathe harder?","Follow the carbon and electrons","Inside a mitochondrion","Glycolysis pays back its investment","The Krebs cycle and electron transport","How many ATP per glucose?","Where other fuels enter","Fermentation and anaerobic respiration","Plants respire too","A warm room for a beetle"],["What carries inherited information?","Reading the double helix","How a gene becomes a product","Transcription and RNA processing","Reading codons at the ribosome","When does a gene switch on?","What can one DNA change do?","FOXP2 and the limits of evidence"],["Why cells divide","Copying DNA at the replication fork","Binary fission","Packing and counting chromosomes","The cell cycle and mitosis","Checkpoints and cancer","Apoptosis and tissue balance","Natural selection inside a tumor"],["Why reproduce sexually?","Chromosome sets and karyotypes","How fertilization restores a set","One replication, two divisions","Where genetic variation comes from","Mitosis and meiosis compared","When chromosomes separate incorrectly","From meiosis to gametes and spores","Worms, parasites and the Red Queen"],["What travels from parent to offspring?","Mendel’s peas and hidden alleles","Predicting a one-gene cross","Two genes and the product rule","Linkage and chromosome maps","Beyond complete dominance","Inheritance on the X chromosome","Reading a pedigree","Genes, environment and phenotype","Why resistance can spread"],["What can DNA tell us?","Transgenes and gene expression","Reading a DNA sequence","PCR and the meaning of a copy","DNA profiles and evidence","Stem cells and cell identity","Cloning and inheritance","Genetic tests and uncertainty","Gene therapy and genome editing","When a crop trait crosses a field boundary"],["Variation and natural selection","Mechanisms of evolutionary change","The Hardy–Weinberg baseline","Evolutionary evidence and shared ancestry"]];
 const css=document.createElement('style');
 css.textContent=`
 .zl-course-menu .bio-row{display:grid;grid-template-columns:minmax(0,1fr) 36px;align-items:center}
 .zl-course-menu .bio-row:has([aria-current=page]){background:var(--az-soft);border-radius:8px}
 .bio-row button{display:grid;place-items:center;min-height:42px;border:0;background:transparent;color:var(--az-accent);cursor:pointer;border-radius:8px}
 .bio-row button:hover{background:var(--az-soft)}
 .bio-row button:after{content:"";width:7px;height:7px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(-45deg)}
 .bio-row button[aria-expanded=true]:after{transform:rotate(45deg)}
 .zl-course-menu nav .bio-outline{margin:3px 0 9px 17px;border-left:2px solid var(--az-edge);padding-left:5px}
 .zl-course-menu nav .bio-outline[hidden]{display:none!important}
 .zl-course-menu nav .bio-outline a{align-items:baseline;font-size:.82rem;gap:7px;line-height:1.4;padding:8px 6px}
 .bio-outline b{color:var(--az-accent);font-size:.76rem;white-space:nowrap}
 .bio-outline a[aria-disabled=true]{color:var(--az-muted);cursor:default;font-weight:400}
 .bio-outline a[aria-disabled=true]::after{content:"";flex:none;width:10px;height:12px;background:currentColor;clip-path:polygon(0 40%,15% 40%,15% 15%,30% 0,70% 0,85% 15%,85% 40%,69% 40%,69% 21%,58% 14%,42% 14%,31% 21%,31% 40%,100% 40%,100% 100%,0 100%);margin-left:auto}
 @media(max-width:850px){.zl-course-menu .bio-row{grid-template-columns:minmax(0,1fr) 44px}.bio-row button,.zl-course-menu nav .bio-outline a{min-height:44px}}
 `;
 document.head.append(css);
 const path=location.pathname.replace(/index\.html$/,'');
 const eleven=menu.querySelector('a[href="/learn/biology-i/chapter-11/"]');if(eleven&&!menu.querySelector('a[href="/learn/biology-i/chapter-12/"]'))eleven.closest('li').insertAdjacentHTML('afterend','<li><a class="zl-chapter-link" href="/learn/biology-i/chapter-12/"><span class="zl-num">12</span><span>Evolution and Population Genetics</span></a></li>');const cc='/learn/biology-i/chapter-communication/';
 const six=menu.querySelector('a[href="/learn/biology-i/chapter-06/"]');
 if(six&&!menu.querySelector('a[href="'+cc+'"]')){
 const li=document.createElement('li');
 li.innerHTML='<a class="zl-chapter-link" href="'+cc+'"><span class="zl-num">CC</span><span>Cell Communication</span></a>';
 six.closest('li').before(li);
 }
 const communication=["Who receives the message?","Choosing a receptor","Relays and second messengers","Amplification, specificity and shutoff","Across a synapse","Reading the response"];
 const steps=document.getElementById('stepNav');
 menu.querySelectorAll('a.zl-chapter-link').forEach(link=>{
  const special=link.pathname===cc;const m=special?[null,"0"]:link.pathname.match(/\/chapter-(\d+)\/$/);
  if(!m)return;
  if(Number(m[1])===11)link.lastElementChild.textContent="DNA Technology";if(Number(m[1])===10)link.lastElementChild.textContent="Patterns of Inheritance";if(Number(m[1])===9)link.lastElementChild.textContent="Meiosis";if(Number(m[1])===8)link.lastElementChild.textContent="DNA Replication and Mitosis";if(Number(m[1])===7)link.lastElementChild.textContent="DNA Structure and Gene Function";if(Number(m[1])===6)link.lastElementChild.textContent="Cellular Respiration";if(Number(m[1])===5)link.lastElementChild.textContent="Photosynthesis";if(Number(m[1])===4)link.lastElementChild.textContent="The energy of life";const n=Number(m[1]), active=path===link.pathname;
  if(special&&active)link.setAttribute("aria-current","page");const outline=special?communication:outlines[n-1];if(!outline)return;
  const row=document.createElement('div'), list=document.createElement('ol'), toggle=document.createElement('button');
  row.className='bio-row';list.className='bio-outline';list.id='bio-outline-'+(special?'cc':n);
  toggle.type='button';toggle.setAttribute('aria-controls',list.id);
  toggle.setAttribute('aria-label',special?'Cell Communication sections':'Chapter '+n+' sections');
  function expand(open){list.hidden=!open;toggle.setAttribute('aria-expanded',String(open))}
  toggle.onclick=()=>expand(list.hidden);
  link.before(row,list);row.append(link,toggle);expand(active);
  const items=outline.map((label,i)=>['section-'+(i+1),(special?'CC':n)+'.'+(i+1),label]);
  if(n<=11||special)items.push(['check','Quiz',special?'Cell Communication quiz':'Chapter '+n+' assessment']);
  items.forEach(([id,num,title],i)=>{
   const li=document.createElement('li'), a=document.createElement('a'), number=document.createElement('b'), name=document.createElement('span');
   number.textContent=num;name.textContent=title;a.append(number,name);li.append(a);list.append(li);
   const url=link.pathname+'#'+id;
   a.href=url;
   if(!active)return;
   if((n<=11||special)&&steps&&steps.children[i]){
    const step=steps.children[i];
    function sync(){
     const locked=steps.closest('[hidden]')!==null||step.disabled;
     if(locked){a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.title='Complete the preceding section first'}
     else{a.href=url;a.removeAttribute('aria-disabled');a.removeAttribute('title')}
     if(step.getAttribute('aria-current')==='step')a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
    }
    new MutationObserver(sync).observe(step,{attributes:true});
    new MutationObserver(sync).observe(document.getElementById('trail'),{attributes:true,attributeFilter:['hidden']});
    sync();
    a.onclick=e=>{e.preventDefault();if(a.hasAttribute('href'))step.click();else e.stopPropagation()};
   }else{
    const mark=()=>{if((location.hash||'#section-1')==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')};
    mark();window.addEventListener('hashchange',mark);
   }
  });
  if(active){
   const nav=menu.querySelector('nav');
   const reveal=()=>{if(menu.open&&row.getBoundingClientRect().bottom>nav.getBoundingClientRect().bottom)nav.scrollTop+=row.getBoundingClientRect().top-nav.getBoundingClientRect().top-12};
   menu.addEventListener('toggle',reveal);requestAnimationFrame(reveal);
  }
 });
})();