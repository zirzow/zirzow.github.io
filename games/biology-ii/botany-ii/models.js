const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
// Each specimen has a caption, a description, then optional landmarks in image percentages.
const atlas={
 male:['Pollen cones','A cluster of small yellow cones around a new pine shoot.',[44,55,'Pollen cones','Each small cone has many scales bearing pollen sacs. Compare the sacs packed with grains in section B.']],
 female:['Young seed cone','A single pink, upright ovulate cone at the tip of a pine shoot.',[54,25,'Receptive scales','During pollination the ovules are accessible between scales. Look for ovules near the scale bases in section A.']],
 mature:['Mature seed cone','The spread woody scales of an older pine cone.',[43,48,'Woody scales','The cone has matured since pollination. Separating scales allow winged seeds to escape.']],
 wind:['Wind dispersal','Fine yellow pollen leaves a cluster of staminate cones.',[32,43,'Pollen release','Wind carries a small fraction of these grains to receptive ovules. A single grain is too small to see here.']],
 wing:['Winged pine seed','One dark seed with a delicate papery tan wing.',[20,78,'Seed coat','Maternal tissue protects the embryo. The seed develops without an enclosing ovary.'],[61,43,'Wing','The papery wing increases air resistance and slows descent.']],
 pinepollen:['Pine pollen · enlarged','A central pollen body with two rounded, reticulate air sacs.',[47,59,'Corpus','The central body houses the male gametophyte cells.'],[27,24,'Saccus','The two air sacs influence flight and help orient pollen in pollination droplets.']],
 lily:['Lily in bloom','A white lily bearing six tepals and six orange anthers.',[24,29,'Tepal','The outer and inner whorls look alike. Count each whorl separately.'],[60,32,'Anther','The rusty orange surface is coated with pollen.']],
 pistil:['Reproductive structures','Six anthers on filaments surround a central pistil.',[50,8,'Stigma','The lobed tip receives pollen.'],[50,39,'Style','The pollen tube grows through this tissue.'],[74,28,'Anther','Pollen grains mature inside the pollen sacs.'],[37,53,'Filament','The slender stalk holds an anther up.'],[50,82,'Ovary','The expanded base houses the ovules.']],
 lilypollen:['Lily pollen · enlarged','Elongated grains with a textured outer wall and one long furrow, beside tissue fragments.',[49,40,'Aperture','An elongated furrow interrupts the sculptured pollen wall.'],[92,14,'Tissue fragment','Compare the ragged edges with the repeated outlines of the pollen grains.']],
 ovary:['Ovary · transverse section','Three compartments with paired ovule profiles attached toward the center.',[50,49,'Central axis','The ovules attach near the center of this three-chambered ovary.'],[55,29,'Ovule','Each pale profile is part of an ovule. One thin section cannot tell you the total number in the ovary.'],[29,68,'Chamber','Also called a locule. Trace the partitions separating the chambers.']],
 stigma:['Pollination','Golden pollen grains on a lobed, papillate stigma.',[42,32,'Receptive surface','Grains adhere to the papillae. A compatible grain can hydrate and germinate.']],
 tubes:['Pollen germination','Long, translucent tubes grow from individual grains.',[48,54,'Pollen tube','The tube transports two sperm cells. This enlarged view shows germination outside the pistil.']],
 embryo:['Double fertilization · inside one ovule','A tube enters at left beside the egg apparatus. Two polar nuclei lie centrally. Three antipodal cells lie opposite.',[22,49,'Egg cell','One sperm nucleus joins the egg nucleus to form a diploid zygote.'],[57,49,'Central cell','The second sperm nucleus unites with the two polar nuclei, typically producing a triploid primary endosperm nucleus.'],[91,47,'Antipodal cells','At the opposite end of this typical embryo sac are three antipodal cells.'],[21,36,'Synergid','Two synergids flank the egg. One receives the pollen tube.']],
 leaves:['Leaf A and leaf B','A narrow leaf with parallel veins on the left and a broad leaf with netted veins on the right.',[34,46,'Leaf A','Follow several veins running side by side toward the leaf tip.'],[72,46,'Leaf B','Branches of the midrib divide into a network of finer veins.']],
 tape:['Leaf impression','A clear strip lies across the underside of the narrow leaf.',[34,48,'Sampling area','The film copies the epidermal surface. A real impression records shape, not the color of living cells.']],
 open:['Open stoma','Two kidney-shaped guard cells border a dark pore among interlocking epidermal cells.',[56,47,'Guard cell','The two curved cells are turgid. The tiny green bodies are chloroplasts.'],[20,45,'Pavement cells','Irregular interlocking cells surround the guard cells.']],
 closed:['Closed stoma','The two guard cells meet along a narrow seam.',[50,51,'Closed pore','Water loss from guard cells reduces their turgor. The narrower opening limits gas exchange.']],
 pod:['Intact bean pod','A green legume with the floral base at the left.',[10,46,'Flower base','The calyx persists near the stalk. The pod wall develops from the ovary wall.']],
 split:['Opened pod','A row of green seeds along the seam of a split pod.',[44,36,'Attachment','Short stalks called funiculi attach the developing seeds along the placenta.']],
 hilum:['Detached bean','An elongated white scar and a tiny pore near its right end.',[48,64,'Hilum','The pale scar marks the attachment of the funiculus.'],[68,63,'Micropyle','This tiny opening corresponds to the opening in the ovule integuments.']],
 pea:['Pea · longitudinal section','Two cream cotyledons, one with the embryonic axis along the edge.',[20,33,'Embryonic axis','Look for the curved axis with miniature leaves at one end.'],[74,52,'Cotyledon','The seed leaves contain stored food for early growth.']],
 iodine:['Iodine reaction','Dark blue patches on the cut faces of both pea halves.',[23,49,'Starch stain','Blue-black areas indicate starch. The color does not measure total nutrients.']],
 seeds:['Bean and corn','A mottled bean on the left and a yellow corn kernel on the right below the soil line.',[33,55,'Bean','Two substantial cotyledons lie inside the seed coat.'],[73,53,'Corn','The kernel is a fruit with a thin fruit wall fused to the seed coat.']],
 roots:['Radicle emergence','A root grows downward from each seed as the shoots emerge.',[30,70,'Bean radicle','The first root develops into the main root.'],[72,70,'Corn radicle','Additional seminal roots appear early in development.']],
 shoots:['Seedlings','A bean lifts two cotyledons while a corn seedling leaves its kernel underground.',[32,31,'Bean cotyledons','The hypocotyl has lifted both cotyledons above the soil. The first foliage leaves expand above them.'],[73,53,'Corn kernel','The single scutellum remains in the kernel, transferring reserves from the endosperm.'],[74,19,'Corn shoot','The first narrow leaf emerges from the protective coleoptile.']]
}
const sequence=[['male','wind','pinepollen','wing'],['lily','pistil','lilypollen','ovary','stigma','embryo'],['leaves','tape','open','open','closed'],['pod','split','hilum','pea','iodine'],['seeds','roots','shoots']]
const pairs={male:'female',stigma:'tubes',wing:'mature'}
const photo=k=>'specimens/'+k+'.webp'
function specimen(k,small=false){
 let [name,alt,...spots]=atlas[k]
 const dots=spots.map(([x,y,t],n)=>'<button type="button" style="left:'+x+'%;top:'+y+'%" class="pin" aria-label="Inspect '+t+'" aria-pressed="false" onclick="inspectPoint(this,\''+k+'\','+n+')">'+(n+1)+'</button>').join('')
 let fx=''
 if(k==='wind')fx=many(90,j=>'<i class="dust" style="left:'+(24+j%13)+'%;top:'+(34+j%32)+'%;--dy:'+((j*19)%85-64)+'px;animation-delay:-'+j*.193+'s"></i>')
 if(k==='embryo')fx='<span aria-hidden="true" class="sperm egg"></span><span aria-hidden="true" class="sperm central"></span>'
 const transition={open:'closed',closed:'open',roots:'seeds',shoots:'roots',iodine:'pea',split:'pod',pistil:'lily',tape:'leaves'}[k]
 return '<figure class="plate '+k+'"><div class="frame"><img class="primary" src="'+photo(k)+'" alt="'+alt+'">'+(transition?'<img aria-hidden="true" class="prior" alt="" src="'+photo(transition)+'">':'')+fx+dots+'</div><button class="expand" onclick="expandPlate(\''+k+'\')">'+name+' ↗</button></figure>'
}
function scene(j,s){
 let k=sequence[j][s],p=pairs[k]
 return '<div class="plates '+(p?'pair':'')+'">'+(k==='wing'?specimen(p)+specimen(k):specimen(k)+(p?specimen(p):''))+'</div><div id="detail" aria-live="polite">'+(k==='embryo'?'Two highlighted paths show sperm destinations. Select the egg and central cell to compare outcomes.':'Select a numbered point to inspect it, or the caption to enlarge.')+'</div>'
}
function inspectPoint(button,k,n){
 document.querySelectorAll('#scene .pin').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 let [x,y,t,desc]=atlas[k][n+2],el=document.getElementById('detail')
 el.innerHTML='<div class="lens" aria-hidden="true"></div><div><strong>'+t+'</strong> · '+desc+'</div>'
 let lens=el.firstChild
 lens.style.backgroundImage='url('+photo(k)+')'
 lens.style.backgroundPosition='calc(50% + '+(50-x)*4.8+'px) calc(50% + '+(50-y)*2.98+'px)'
}
function expandPlate(k){
 let im=document.querySelector('#zoom img');im.src=photo(k);im.alt=atlas[k][1];document.querySelector('#zoom').showModal()
}
