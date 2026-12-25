(function(root){
'use strict';
const ages=['0–4','5–9','10–14','15–19','20–24','25–29','30–34','35–39','40–44','45–49','50–54','55–59','60–64','65–69','70–74','75–79','80–84','85+'];
const groups=[[0],[1],[2],[3,4],[5,6,7],[8],[9],[10],[11],[12],[13],[14],[15,16],[17,18],[19],[20],[21],[22]];
const source='U.S. Census Bureau, ACS 2020–2024 5-year estimates, B01001 (via Census Reporter)';
const raw=[
['Cape Coral, Florida',[5268,5692,5917,3294,2160,791,1023,3057,5385,5662,5877,6271,6734,7739,8747,3361,4730,3852,3887,7233,5723,3045,2379],[4908,5368,4949,2511,1667,1005,948,2232,5554,7319,5924,5625,6496,7983,8671,3358,5471,3757,4851,7521,4938,3622,3031]],
['Fort Myers, Florida',[2910,2277,2431,1660,693,582,500,1693,3475,3427,3231,3650,2123,2778,2754,915,1482,1119,1694,2601,2364,1233,879],[2361,2687,2723,1061,864,388,563,2201,3683,2936,3599,2219,2587,2579,3018,1192,1793,1402,1861,2922,2756,1581,1604]]
];
const sum=a=>a.reduce((a,b)=>a+b,0);
function grouped(a){return groups.map(g=>sum(g.map(i=>a[i])))}
function dataset(name,period,m,f,src){const total=sum(m)+sum(f);if(total<=0)throw Error('Population must be greater than zero: '+name);return {name,period,m,f,source:src,total}}
const cities=raw.map(([n,m,f])=>dataset(n,'2020–2024',grouped(m),grouped(f),source));
function csv(s){
 const rows=[];let row=[],v='',quoted=false;
 s=String(s).replace(/^\uFEFF/,'');
 for(let i=0;i<s.length;i++){const c=s[i];if(quoted){if(c==='"'){if(s[i+1]==='"'){v+='"';i++}else quoted=false}else v+=c}
 else if(c==='"'&&!v)quoted=true;else if(c===','){row.push(v.trim());v=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&s[i+1]==='\n')i++;row.push(v.trim());if(row.some(Boolean))rows.push(row);row=[];v=''}else v+=c}
 if(quoted)throw Error('Unclosed quoted CSV field');row.push(v.trim());if(row.some(Boolean))rows.push(row);if(rows.length<2)throw Error('CSV requires a header and data rows.');return rows}
function num(s,label,positive=false){s=String(s??'').trim();if(/^\d{1,3}(?:,\d{3})+(?:\.0+)?$/.test(s))s=s.replace(/,/g,'');if(!/^\d+(?:\.0+)?$/.test(s))throw Error(label+': enter a nonnegative whole number; missing/suppressed values are not zero.');const n=Number(s);if(!Number.isSafeInteger(n)||positive&&n===0)throw Error(label+': invalid number');return n}
function ageKey(s){return s.trim().replace(/[–—]/g,'-').replace(/^under\s*5$/i,'0-4')}

const detailAges=['under 5 years','5 to 9 years','10 to 14 years','15 to 17 years','18 and 19 years','20 years','21 years','22 to 24 years','25 to 29 years','30 to 34 years','35 to 39 years','40 to 44 years','45 to 49 years','50 to 54 years','55 to 59 years','60 and 61 years','62 to 64 years','65 and 66 years','67 to 69 years','70 to 74 years','75 to 79 years','80 to 84 years','85 years and over'];
const cleanLabel=s=>String(s??'').toLowerCase().replace(/[\u00a0\u2000-\u200b]/g,' ').replace(/[–—]/g,'-').replace(/\s+/g,' ').trim();
function rowAge(label){
 const a=cleanLabel(label).replace(/[:!]+/g,' ').replace(/\s+/g,' ').trim();
 return detailAges.findIndex(d=>a===d||a.endsWith(' '+d));
}
function rowSex(label){
 const a=cleanLabel(label);
 if(/\bfemale\b/.test(a))return 'f';
 if(/\bmale\b/.test(a))return 'm';
 return null;
}
function statKind(s){
 const a=cleanLabel(s);
 if(/margin of error|(?:^|[ !])moe(?:$|[ !])|annotation|percent|percentage/.test(a))return 'other';
 if(/\bestimate\b/.test(a))return 'estimate';
 return null;
}
function geographyLabel(s){
 return String(s??'').replace(/^estimates?(?:!!|\s*[-–—:|]\s*|\s+|\n)/i,'').replace(/(?:!!|\s*[-–—:|]\s*|\s+|\n)estimates?\s*$/i,'').trim();
}
function parseDisplay(rows,period,src){
 // The direct data.census.gov download is a display table: geography columns,
 // age-label rows, optional separate estimate/MOE header, and indented sex blocks.
 let headerIdx=rows.findIndex(r=>r.some(c=>/^label(?:\s*\(grouping\))?$/i.test(c)));
 let labelCol=headerIdx>=0?rows[headerIdx].findIndex(c=>/^label(?:\s*\(grouping\))?$/i.test(c)):0;
 // Some exports have an empty first heading cell instead of "Label (Grouping)".
 const firstData=rows.findIndex(r=>rowAge(r[labelCol])>=0||/^(?:total|male|female)\s*:?\s*$/i.test(r[labelCol]||''));
 if(firstData<1)return null;
 if(headerIdx<0)headerIdx=0;
 if(headerIdx>=firstData)return null;
 const prior=headerIdx>0&&rows[headerIdx-1][labelCol]===''?headerIdx-1:headerIdx;
 const headers=rows.slice(prior,firstData),h=rows[prior];
 const width=Math.max(...headers.map(r=>r.length));
 let columns=[],lastGeo='';
 const explicit=headers.some(r=>r.some((c,j)=>j!==labelCol&&statKind(c)));
 for(let j=labelCol+1;j<width;j++){
  const top=h[j]||'';
  // For grouped headers, the place name may be printed only over the first column.
  if(top&&!/^estimate$|^margin of error$|^moe$/i.test(top)&&!statKind(top))lastGeo=top;
  const cells=headers.map(r=>r[j]||'');
  const kinds=cells.map(statKind).filter(Boolean);
  if(kinds.includes('other'))continue;
  if(explicit&&!kinds.includes('estimate'))continue;
  let withEstimate=cells.find(c=>statKind(c)==='estimate'&&!/^estimates?$/i.test(c));
  let name=withEstimate?geographyLabel(withEstimate):geographyLabel(top&&!statKind(top)?top:lastGeo);
  if(!name||/^estimate$|^margin of error$|^moe$|^label$/i.test(name))continue;
  columns.push({j,name});
 }
 if(!columns.length)throw Error('Census table detected, but no geography estimate columns were found. Restore the Estimate columns in data.census.gov and export again.');
 if(new Set(columns.map(c=>c.name)).size!==columns.length)throw Error('Multiple estimate columns have the same geography name. Export a single ACS B01001 survey period, or use the ZIP data file.');
 if(!period.trim())throw Error('Enter the ACS survey period (for example 2020–2024).');
 const index={m:Array(23).fill(-1),f:Array(23).fill(-1)};
 let sex=null;
 for(let i=firstData;i<rows.length;i++){
  let label=rows[i][labelCol]||'',s=rowSex(label),a=rowAge(label);
  if(s)sex=s;
  if(a<0||!sex)continue;
  if(index[sex][a]!==-1)throw Error('Repeated '+(sex==='m'?'male':'female')+' '+detailAges[a]+' row. Use one complete B01001 table.');
  index[sex][a]=i;
 }
 for(const s of ['m','f']){
  const missing=detailAges.filter((a,i)=>index[s][i]===-1);
  if(missing.length)throw Error('B01001 table is incomplete: missing '+(s==='m'?'male':'female')+' '+missing.slice(0,3).join(', ')+(missing.length>3?' and '+(missing.length-3)+' more age rows':'')+'. Restore all rows and export the full Sex by Age table.');
 }
 return columns.map(({j,name})=>{
  const counts=s=>index[s].map((r,i)=>num(rows[r][j],name+' · '+(s==='m'?'male':'female')+' '+detailAges[i]));
  return dataset(name,period,grouped(counts('m')),grouped(counts('f')),src||'U.S. Census Bureau, ACS B01001 (imported display CSV)');
 });
}

function parseAge(s,period,src){
 const [h,...rows]=csv(s);const header=h.map(x=>x.toUpperCase());const ix=x=>header.indexOf(x);const val=(r,x)=>r[ix(x)];
 if(ix('B01001_003E')>=0){
 if(!period.trim())throw Error('Enter the ACS survey period (for example 2020–2024).');
 const male=Array.from({length:23},(_,i)=>'B01001_'+String(i+3).padStart(3,'0')+'E'),female=Array.from({length:23},(_,i)=>'B01001_'+String(i+27).padStart(3,'0')+'E');
 if(ix('NAME')<0||[...male,...female].some(k=>ix(k)<0))throw Error('Missing required B01001 estimate columns or NAME.');
 return rows.filter(r=>!/^geographic area name$/i.test(val(r,'NAME'))&&!/^Geography$/i.test(val(r,'GEO_ID')||'')).map(r=>{
 let name=val(r,'NAME');if(!name)throw Error('Missing NAME');let m=grouped(male.map(k=>num(val(r,k),name+' '+k))),f=grouped(female.map(k=>num(val(r,k),name+' '+k)));return dataset(name,period,m,f,src||'Imported ACS B01001 (student-supplied)')})
 }
 if(['GEOGRAPHY','AGE','MALE','FEMALE'].some(k=>ix(k)<0)){const result=parseDisplay([h,...rows],period,src);if(result)return result;throw Error('Unrecognized CSV layout. Download the complete Census B01001 Sex by Age table as CSV or ZIP (extract the -Data.csv file), or use the lab template.');}
 const map=new Map;
 for(let r of rows){let name=val(r,'GEOGRAPHY'),p=val(r,'PERIOD')||period;if(!name||!p)throw Error('Geography and survey period are required.');let i=ages.findIndex(a=>ageKey(a)===ageKey(val(r,'AGE')||''));if(i<0)throw Error('Unexpected age group: '+val(r,'AGE'));let key=JSON.stringify([name,p]);if(!map.has(key))map.set(key,{name,p,source:val(r,'SOURCE'),m:Array(18).fill(null),f:Array(18).fill(null)});let d=map.get(key);if(d.m[i]!==null)throw Error('Duplicate age group for '+name);d.m[i]=num(val(r,'MALE'),name);d.f[i]=num(val(r,'FEMALE'),name)}
 return [...map.values()].map(d=>{if(d.m.includes(null)||d.f.includes(null))throw Error('All 18 age groups required for '+d.name);return dataset(d.name,d.p,d.m,d.f,src||d.source||'Imported age counts (student-supplied)')})
}
function metrics(d){const a=d.m.map((v,i)=>v+d.f[i]),y=sum(a.slice(0,3)),w=sum(a.slice(3,13)),o=sum(a.slice(13));return {y:100*y/d.total,w:100*w/d.total,o:100*o/d.total,dep:w?100*(y+o)/w:null}}

function shapeAnalysis(d){
 const bands=d.m.map((v,i)=>v+d.f[i]),p=bands.map(v=>100*v/d.total),m=metrics(d);
 const base=sum(p.slice(0,3)),middle=sum(p.slice(6,9)),ratio=middle>0?base/middle:null;
 const olderBand=sum(p.slice(13,16)),next=(p[1]+p[2])/2,youngRatio=next>0?p[0]/next:null;
 const peak=Math.max(...bands),peaks=ages.filter((a,i)=>bands[i]===peak),peakLabel=peaks.join(', ');
 const olderBulge=base>0&&olderBand/base>1.15;
 const type=ratio===null?'Mixed or irregular structure':ratio>1.15?(olderBulge?'Mixed (broad base and older-age bulge)':'Expansive-like (broad base)'):ratio<0.85?'Constrictive-like (narrow base)':olderBulge?'Mixed (near-column base, older-age bulge)':'Stationary-like (near-column base)';
 const explanation=ratio===null?'The selected middle-age comparison band is empty, so a base-to-middle ratio cannot be interpreted. The population could have unusual age composition or incomplete coverage.':ratio>1.15?'A relatively large younger population can create demand for schools, childcare and family services. As younger cohorts enter adulthood, population momentum may contribute to future growth if fertility, survival and migration patterns permit.':ratio<0.85?'A smaller younger cohort than the middle-aged population can be consistent with lower recent fertility, movement of young families out of the area, or a concentration of middle-aged adults. If this pattern persists, the community may experience population ageing and changing demand for healthcare, accessible housing and services.': 'The younger and middle-aged cohorts have relatively similar shares. This can be consistent with a more even age distribution, slower natural increase, or offsetting migration effects. It does not establish that population size is stationary or that fertility is at replacement.';
 const evidence='Ages 0–14 account for '+base.toFixed(1)+'% and ages 30–44 account for '+middle.toFixed(1)+'% of the population'+(ratio===null?'.':'; the base-to-middle ratio is '+ratio.toFixed(2)+'.')+' The largest age band'+(peaks.length===1?' is ':'s are ')+peakLabel+' ('+(100*peak/d.total).toFixed(1)+'% of the total'+(peaks.length>1?' each':'')+').';
 const youngest=youngRatio===null?'':youngRatio<0.85?' The 0–4 cohort is smaller than the mean of the 5–9 and 10–14 cohorts, which may signal a recent change in births or family migration.':youngRatio>1.15?' The 0–4 cohort is larger than the mean of the 5–9 and 10–14 cohorts, which may reflect a recent increase in births or family migration.':' The 0–4 cohort is similar in size to the mean of the 5–9 and 10–14 cohorts.';
 return {type,explanation:explanation+(olderBulge?' The relatively large 65–79 cohort also suggests a need to consider older-adult services, regardless of the shape of the younger cohorts.':''),evidence:evidence+youngest+' Ages 65–79 (another 15-year span) account for '+olderBand.toFixed(1)+'%.'+(olderBulge?' That share is more than 15% larger than the 0–14 share.':''),ratio,base,middle,m,peakLabel};
}
function figureReport(ds,isPct,number=1,toolDate='',dataDate=''){
 const multi=ds.length>1,periods=[...new Set(ds.map(d=>d.period))],geos=ds.map(d=>d.name+(periods.length>1?' ('+d.period+')':''));
 const title='Figure '+number+'. Population age structure of '+geos.join(' and ')+(periods.length===1?' ('+periods[0]+')':'')+'.';
 const acs=d=>/\bB01001\b/i.test(d.source)&&/census|ACS/i.test(d.source);
 const observations=ds.map((d,i)=>{const s=shapeAnalysis(d);return {d,panel:multi?String.fromCharCode(65+i):'',...s}});
 const dataText=observations.map(o=>(o.panel?'('+o.panel+') ':'')+o.d.name+', '+o.d.period+' (total '+(acs(o.d)?'estimated ':'')+'population = '+o.d.total.toLocaleString('en-US')+')').join('; ')+'.';
 const sources=observations.map(o=>(o.panel?'('+o.panel+') ':'')+o.d.source).join('; ');
 const caption='Population counts by reported sex and 18 age classes for '+dataText+' Male values appear to the left and female values to the right; bar lengths are nonnegative. Age groups are five-year bands from 0–4 through 80–84, with an open-ended 85+ category. '+(isPct?'Bar values are the percentage of the entire population of the corresponding geography and period (both sex categories combined), not percentages within each sex.':'Bar values are reported resident counts, not percentages.')+(multi?' The panels use identical horizontal scales.':'')+' '+(ds.every(acs)?'Data are ACS B01001 survey estimates; narrower B01001 age categories were summed into five-year bands where needed. ACS sex categories are those reported by the source. Margins of error are not shown; apparent differences are not tests of statistical significance.':'Data are supplied for the selected geography and period; use the original source to confirm definitions, coverage and uncertainty. Uncertainty is not plotted.')+' Source: '+sources+'. Visualization generated with ZirzowLab.';
 const refs=ds.map(d=>{
  const p=String(d.period).trim().match(/^(\d{4})(?:\s*[-–—]\s*(\d{4}))?$/);
  const end=p?Number(p[2]||p[1]):null,span=p?(p[2]?Number(p[2])-Number(p[1])+1:1):null;
  let text,url='';
  if(acs(d)&&[1,5].includes(span)){
   url='https://data.census.gov/table/ACSDT'+span+'Y'+end+'.B01001';
   text='U.S. Census Bureau. “Sex by Age.” American Community Survey '+span+'-Year Estimates Detailed Tables, Table B01001, '+end+' vintage ('+d.period+'), '+d.name+'. '+url+'. Accessed '+(dataDate||'[enter original data access date]')+'.';
   if(/Census Reporter/i.test(d.source))text+=' Retrieved through Census Reporter (https://censusreporter.org/).';
  }else if(acs(d)){
   url='https://data.census.gov/';
   text='U.S. Census Bureau. “Sex by Age,” ACS detailed table B01001, '+d.period+', '+d.name+'. '+url+'. Confirm vintage and product type against the source file; accessed '+(dataDate||'[enter original data access date]')+'.';
  }else text=d.source+'. '+d.name+', '+d.period+' [Population age and sex data]. Complete reference with the original author, title, dataset or table identifier, publication year, URL and access date.';
  return {text,url};
 });
 const toolRef='ZirzowLab. “Age Structure & Population Data Virtual Lab” [Interactive visualization tool]. https://zirzowlab.org/virtual-labs/environmental-science/age-structure/.'+(toolDate?' Accessed '+toolDate+'.':'');
 const method='Educational shape heuristic: ratio = share aged 0–14 / share aged 30–44 (equal 15-year spans). >1.15 suggests an expansive-like base; <0.85 suggests a constrictive-like base; 0.85–1.15 suggests a stationary-like base. If ages 65–79 have a share more than 15% larger than ages 0–14, an older-age bulge is noted; a broad or near-column base with such a bulge is called mixed. These are descriptive classroom thresholds, not an official classification or a population forecast. An open-ended 85+ group should not be compared as if it were a five-year interval. A single snapshot cannot establish growth, fertility, mortality, migration, demographic transition stage or statistical significance; verify with time series and independent vital statistics.';
 let comparison='';
 if(multi){const a=observations[0],b=observations[1],diff=a.m.o-b.m.o;comparison=Math.abs(diff)<0.05?'The selected populations have similar estimated 65+ shares to one decimal place.':(diff>0?a.d.name:b.d.name)+' has a '+Math.abs(diff).toFixed(1)+' percentage-point higher observed share aged 65+ than '+(diff>0?b.d.name:a.d.name)+'. '+(periods.length>1?'The survey periods differ; compare cautiously. ':'')+'This is descriptive, not a test of statistical significance.'}
 return {title,caption,observations,refs,toolRef,method,comparison};
}

function rates(s,src,meta={}){const [h,...rows]=csv(s),ix=k=>h.findIndex(v=>v.toLowerCase()===k),get=(r,k)=>r[ix(k)];if(['geography','year','births','deaths','population'].some(k=>ix(k)<0))throw Error('Expected geography,year,births,deaths,population.');const seen=new Set;return rows.map(r=>{let name=get(r,'geography'),year=num(get(r,'year'),'Year'),b=num(get(r,'births'),'Births'),d=num(get(r,'deaths'),'Deaths'),p=num(get(r,'population'),'Midyear population',true);if(!name||year<1800||year>2100)throw Error('Enter a geography and a year between 1800 and 2100.');let key=JSON.stringify([name,year]);if(seen.has(key))throw Error('Duplicate geography/year: '+name+' '+year);seen.add(key);return {name,year,b,d,p,cbr:1000*b/p,cdr:1000*d/p,ni:100*(b-d)/p,source:get(r,'source')||src||'Student-supplied vital statistics',birthsSource:get(r,'births_source')||meta.birthsSource||'',deathsSource:get(r,'deaths_source')||meta.deathsSource||'',populationSource:get(r,'population_source')||meta.populationSource||'',accessDate:get(r,'access_date')||meta.accessDate||''}})}

const isSyntheticRate=r=>/\b(?:synthetic|illustrative|simulated|fictional)\b/i.test(r.source+' '+r.name);
const rate2=n=>(Math.abs(n)<0.005?0:n).toFixed(2);
function rateTrend(rows,key,label){
 const first=rows[0],last=rows[rows.length-1];
 if(rows.length===1)return label+' was '+rate2(first[key])+' per 1,000 in '+first.year+'; a single year cannot indicate a trend.';
 const diff=last[key]-first[key],steps=rows.slice(1).map((r,i)=>r[key]-rows[i][key]),epsilon=0.005;
 const ups=steps.some(v=>v>=epsilon),downs=steps.some(v=>v<=-epsilon);
 const direction=Math.abs(diff)<epsilon?'was nearly unchanged at the endpoints':diff>0?'increased by '+rate2(diff)+' per 1,000':'decreased by '+rate2(-diff)+' per 1,000';
 const pattern=ups&&downs?' Rates fluctuated between observed years.':ups?' The recorded values were nondecreasing.':downs?' The recorded values were nonincreasing.':' All recorded values were nearly unchanged at two-decimal precision.';
 return label+' '+direction+' from '+rate2(first[key])+' in '+first.year+' to '+rate2(last[key])+' in '+last.year+'.'+pattern;
}
function describeRatePanel(panel){
 const rows=[...panel.rows].sort((a,b)=>a.year-b.year),first=rows[0],last=rows[rows.length-1],n=rows.length,missing=last.year-first.year+1-n;
 const sign=r=>Math.sign(r.b-r.d);
 const positive=rows.filter(r=>sign(r)>0).length,negative=rows.filter(r=>sign(r)<0).length,equal=n-positive-negative;
 const gap=r=>Math.abs(r.cbr-r.cdr),largest=Math.max(...rows.map(gap)),peaks=rows.filter(r=>Math.abs(gap(r)-largest)<1e-9);
 const peakText=peaks.map(r=>r.year).join(', '),peak=peaks[0];
 const lastText=sign(last)>0?'births exceeded deaths':sign(last)<0?'deaths exceeded births':'births equaled deaths';
 let changes=[];for(let i=1;i<n;i++){if(rows[i].year!==rows[i-1].year+1)continue;if(sign(rows[i])!==sign(rows[i-1]))changes.push(rows[i-1].year+'–'+rows[i].year)}
 const status=positive===n?'Positive natural increase throughout the observed years':negative===n?'Negative natural increase throughout the observed years':equal===n?'Zero natural increase throughout the observed years':'Mixed natural increase across observed years';
 const pattern=n===1?(sign(last)>0?'Positive natural increase in the observed year':sign(last)<0?'Negative natural increase in the observed year':'Zero natural increase in the observed year'):status;
 const evidence=rateTrend(rows,'cbr','Crude birth rate')+' '+rateTrend(rows,'cdr','Crude death rate')+' '+(missing?'There '+(missing===1?'is ':'are ')+missing+' missing year'+(missing===1?'':'s')+' within the observed range; missing values are not interpolated. ':'')+'The largest absolute birth–death rate gap was '+rate2(largest)+' per 1,000 in '+peakText+(peaks.length===1?' ('+rate2(peak.cbr)+' births and '+rate2(peak.cdr)+' deaths per 1,000)':' (tied)')+'.';
 const explanation=(n===1?'In the observed year, ':'Across '+n+' observed years, ')+(n===1?lastText+'.':'births exceeded deaths in '+positive+' year'+(positive===1?'':'s')+', deaths exceeded births in '+negative+' year'+(negative===1?'':'s')+', and rates were equal in '+equal+' year'+(equal===1?'':'s')+'.')+' In '+last.year+', natural increase was '+rate2(last.ni)+'% ('+lastText+'; '+(last.b-last.d).toLocaleString('en-US')+' net births minus deaths).'+(changes.length?' The sign of natural increase changed between consecutive observations in '+changes.join(', ')+'.':'')+' Natural increase excludes migration; these data alone cannot establish total population growth, fertility trends, health risk, or causes of rate changes.';
 return {d:{name:panel.name},type:pattern,evidence,explanation,rows,first,last,missing,positive,negative,equal,largest};
}
function rateFigureReport(panels,number=2,toolDate=''){
 const multi=panels.length>1;
 const observations=panels.map((p,i)=>({...describeRatePanel(p),panel:multi?String.fromCharCode(65+i):''}));
 const range=o=>o.first.year===o.last.year?String(o.first.year):o.first.year+'–'+o.last.year;
 const ranges=[...new Set(observations.map(range))];
 const title='Figure '+number+'. Annual crude birth and death rates in '+observations.map(o=>o.d.name+(ranges.length>1?' ('+range(o)+')':'')).join(' and ')+(ranges.length===1?' ('+ranges[0]+')':'')+'.';
 const all=observations.flatMap(o=>o.rows),synthetic=all.every(isSyntheticRate),someSynthetic=all.some(isSyntheticRate);
 const dataText=observations.map(o=>(o.panel?'('+o.panel+') ':'')+o.d.name+' ('+range(o)+', '+o.rows.length+' annual record'+(o.rows.length===1?'':'s')+')').join('; ');
 const caption='Annual crude birth rates (CBR) and crude death rates (CDR) for '+dataText+'. Rates are calculated as the annual number of live births or deaths, respectively, divided by the matching midyear population and multiplied by 1,000. Each point represents an observed annual rate; teal lines show birth rates and orange lines show death rates. Lines connect consecutive observed years only; missing years are not interpolated.'+(multi?' Panels share year and vertical axes.':'')+' Natural increase is (CBR − CDR) ÷ 10, expressed as percent per year, excluding migration. '+(synthetic?'All displayed records are synthetic teaching examples, not actual measurements of any city.':someSynthetic?'The selection includes both synthetic example records and imported records; do not treat the synthetic values as observations.':'The displayed records are imported or entered by the user; verify completeness, residency definitions, boundaries and denominator alignment against the original sources.')+' Rates are crude, not age-standardized. Uncertainty is not plotted. Visualization generated with ZirzowLab.';
 const refs=[];
 observations.forEach(o=>{
  const grouped=new Map;
  for(const r of o.rows){
   let simulated=isSyntheticRate(r);
   let key=JSON.stringify([simulated,r.source,r.birthsSource||'',r.deathsSource||'',r.populationSource||'',r.accessDate||'']);
   if(!grouped.has(key))grouped.set(key,{r,years:[]});
   grouped.get(key).years.push(r.year);
  }
  for(const {r,years} of grouped.values()){
   const coverage=years.length===1?String(years[0]):years[0]+'–'+years.at(-1)+' ('+years.length+' records)';
   const prefix=o.d.name+', '+coverage+'. ';
   if(isSyntheticRate(r)){refs.push({text:prefix+'ZirzowLab synthetic vital-statistics teaching dataset. Not an external demographic data source.'});continue}
   refs.push({text:prefix+'Combined source as supplied: '+r.source+'.'});
   for(const [name,value] of [['Live births',r.birthsSource],['All-cause deaths',r.deathsSource],['Midyear population denominator',r.populationSource]]){
    refs.push({text:name+': '+(value||'[enter the original agency, dataset/table title, year or release, and URL]')+'. Access date: '+(r.accessDate||'[enter original access date]')+'.'});
   }
  }
 });
 const toolRef='ZirzowLab. “Age Structure & Population Data Virtual Lab” [Interactive visualization tool]. https://zirzowlab.org/virtual-labs/environmental-science/age-structure/.'+(toolDate?' Accessed '+toolDate+'.':'');
 const method='The report describes changes between the first and last observed years, the direction of recorded year-to-year steps, and the largest absolute rate gap. It does not fit a statistical trend or estimate missing years. Rates are calculated from the supplied counts and denominators. Crude rates reflect age composition; changes can also reflect migration, reporting, or other factors. Check the original vital-statistics and population-estimate sources; do not interpret the descriptive findings as causation, statistical significance, or actual total population growth.';
 let comparison='';
 if(multi){let a=observations[0],b=observations[1],common=a.rows.map(r=>r.year).filter(y=>b.rows.some(r=>r.year===y));if(common.length){const year=Math.max(...common),ar=a.rows.find(r=>r.year===year),br=b.rows.find(r=>r.year===year);comparison='Latest common observed year ('+year+'): '+a.d.name+' CBR '+rate2(ar.cbr)+', CDR '+rate2(ar.cdr)+'; '+b.d.name+' CBR '+rate2(br.cbr)+', CDR '+rate2(br.cdr)+' per 1,000. Natural increase was '+rate2(ar.ni)+'% versus '+rate2(br.ni)+'%, respectively. Compare only if the underlying definitions and denominators are comparable.'}else comparison='These datasets have no common observed years; do not make a same-year comparison.';if(someSynthetic&&!synthetic)comparison+=' One selection includes synthetic practice data; it must not be used as a real geographic comparator.'}
 return {title,caption,observations,refs,toolRef,method,comparison};
}

const demoRateCSV='geography,year,births,deaths,population,source\nHarbor (illustrative),2020,1450,900,100000,Synthetic example\nHarbor (illustrative),2021,1410,930,101000,Synthetic example\nHarbor (illustrative),2022,1350,970,102000,Synthetic example\nHarbor (illustrative),2023,1270,990,103000,Synthetic example\nHarbor (illustrative),2024,1200,1010,104000,Synthetic example\nBay (illustrative),2020,950,1150,100000,Synthetic example\nBay (illustrative),2021,920,1180,100000,Synthetic example\nBay (illustrative),2022,900,1190,99500,Synthetic example\nBay (illustrative),2023,880,1200,99000,Synthetic example\nBay (illustrative),2024,860,1220,98500,Synthetic example';
const escapeCSV=s=>'"'+String(s).replace(/"/g,'""')+'"';
function ageCSV(ds){return 'geography,period,age,male,female,source\n'+ds.flatMap(d=>ages.map((a,i)=>[d.name,d.period,a,d.m[i],d.f[i],d.source].map(escapeCSV).join(','))).join('\n')}
root.AgeLab={ages,cities,csv,parseAge,metrics,shapeAnalysis,figureReport,rates,rateFigureReport,demoRateCSV,ageCSV,escapeCSV};
})(typeof window==='undefined'?globalThis:window);
