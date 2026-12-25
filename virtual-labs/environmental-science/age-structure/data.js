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
function rates(s,src){const [h,...rows]=csv(s),ix=k=>h.findIndex(v=>v.toLowerCase()===k),get=(r,k)=>r[ix(k)];if(['geography','year','births','deaths','population'].some(k=>ix(k)<0))throw Error('Expected geography,year,births,deaths,population.');const seen=new Set;return rows.map(r=>{let name=get(r,'geography'),year=num(get(r,'year'),'Year'),b=num(get(r,'births'),'Births'),d=num(get(r,'deaths'),'Deaths'),p=num(get(r,'population'),'Midyear population',true);if(!name||year<1800||year>2100)throw Error('Enter a geography and a year between 1800 and 2100.');let key=JSON.stringify([name,year]);if(seen.has(key))throw Error('Duplicate geography/year: '+name+' '+year);seen.add(key);return {name,year,b,d,p,cbr:1000*b/p,cdr:1000*d/p,ni:100*(b-d)/p,source:get(r,'source')||src||'Student-supplied vital statistics'}})}
const demoRateCSV='geography,year,births,deaths,population,source\nHarbor (illustrative),2020,1450,900,100000,Synthetic example\nHarbor (illustrative),2021,1410,930,101000,Synthetic example\nHarbor (illustrative),2022,1350,970,102000,Synthetic example\nHarbor (illustrative),2023,1270,990,103000,Synthetic example\nHarbor (illustrative),2024,1200,1010,104000,Synthetic example\nBay (illustrative),2020,950,1150,100000,Synthetic example\nBay (illustrative),2021,920,1180,100000,Synthetic example\nBay (illustrative),2022,900,1190,99500,Synthetic example\nBay (illustrative),2023,880,1200,99000,Synthetic example\nBay (illustrative),2024,860,1220,98500,Synthetic example';
const escapeCSV=s=>'"'+String(s).replace(/"/g,'""')+'"';
function ageCSV(ds){return 'geography,period,age,male,female,source\n'+ds.flatMap(d=>ages.map((a,i)=>[d.name,d.period,a,d.m[i],d.f[i],d.source].map(escapeCSV).join(','))).join('\n')}
root.AgeLab={ages,cities,csv,parseAge,metrics,rates,demoRateCSV,ageCSV,escapeCSV};
})(typeof window==='undefined'?globalThis:window);
