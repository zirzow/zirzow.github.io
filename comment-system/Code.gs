// Paste into a new standalone Apps Script project. Run setup once as owner.
const PAGES=/^\/(?:[a-z0-9-]+\.html|(?:blog|posts|field-notes|journal)\/[a-z0-9/_-]+(?:\.html|\/)?)$/;
function setup_(){
 const p=PropertiesService.getScriptProperties();
 if(p.getProperty('SHEET_ID')){ensureCommunitySheets_();return;}
 const ss=SpreadsheetApp.create('Website Community & Comments');
 const s=ss.getSheets()[0];s.setName('Moderation');
 s.appendRow(['ID','Page','Submitted UTC','Display name','Comment','Parent ID','Status','Owner reply']);
 s.setFrozenRows(1);s.getRange('A1:H1').setFontWeight('bold').setBackground('#175a78').setFontColor('#ffffff');
 s.setColumnWidth(5,420);s.setColumnWidth(8,420);
 s.getRange('G2:G').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Pending','Approved','Rejected'],true).setAllowInvalid(false).build());
 p.setProperty('SHEET_ID',ss.getId());ensureCommunitySheets_();console.log(ss.getUrl());
}
function sheet_(){return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName('Moderation')}
function page_(v){v=String(v||'');if(v.length>240||!PAGES.test(v)||v.includes('..'))throw Error('Invalid page');return v;}
function doGet(e){const t=HtmlService.createTemplateFromFile('Comments');t.page=page_(e.parameter.page);return t.evaluate().setTitle('Community comments').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);}
function listComments(page){page=page_(page);const rows=sheet_().getDataRange().getDisplayValues().slice(1);const approved=rows.filter(r=>r[1]===page&&r[6]==='Approved');const ids=new Set(approved.map(r=>r[0]));return approved.filter(r=>!r[5]||ids.has(r[5])).slice(-100).map(r=>({id:r[0],date:r[2],name:r[3],comment:r[4],parent:r[5],reply:r[7]}));}
function safe_(v){return /^[\s]*[=+\-@]/.test(v)?"'"+v:v;}
function submitComment(d){
 const page=page_(d.page),name=String(d.name||'').trim(),comment=String(d.comment||'').trim(),parent=String(d.parent||''),token=String(d.token||'');
 if(d.website||name.length>60||comment.length<5||comment.length>2000||!/^[-a-zA-Z0-9]{16,80}$/.test(token))throw Error('Invalid submission.');
 if(parent&&!listComments(page).some(r=>r.id===parent))throw Error('Reply target unavailable.');
 const lock=LockService.getScriptLock();lock.waitLock(10000);
 try{const cache=CacheService.getScriptCache();const key='rate-'+token;const global=Number(cache.get('global-rate')||0);if(cache.get(key)||global>=30)throw Error('Please try again later.');
 const rows=sheet_().getDataRange().getDisplayValues().slice(1);if(rows.filter(r=>r[6]==='Pending').length>=500)throw Error('Moderation queue is full.');
 sheet_().appendRow([Utilities.getUuid(),page,new Date().toISOString(),safe_(name||'Anonymous'),safe_(comment),parent,'Pending','']);
 cache.put(key,'1',60);cache.put('global-rate',String(global+1),60);return true;
 }finally{lock.releaseLock();}
}

function ensureCommunitySheets_(){
 const ss=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
 if(!ss.getSheetByName('Reactions')){const s=ss.insertSheet('Reactions');s.appendRow(['Page','Visitor token','Reaction','Updated UTC']);s.setFrozenRows(1);}
}
const REACTIONS_=['👍','❤️','💡','🐚'];
function reactionState(page,token){
 page=page_(page);token=String(token||'');if(!/^[-a-zA-Z0-9]{16,80}$/.test(token))throw Error('Invalid token');
 const s=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName('Reactions');
 const rows=s.getDataRange().getDisplayValues().slice(1).filter(r=>r[0]===page);
 const counts={};REACTIONS_.forEach(x=>counts[x]=0);let selected='';
 rows.forEach(r=>{if(REACTIONS_.includes(r[2]))counts[r[2]]++;if(r[1]===token)selected=r[2]});
 return {counts,selected};
}
function react(page,token,reaction){
 page=page_(page);token=String(token||'');reaction=String(reaction||'');
 if(!/^[-a-zA-Z0-9]{16,80}$/.test(token)||(!REACTIONS_.includes(reaction)&&reaction!==''))throw Error('Invalid reaction');
 const lock=LockService.getScriptLock();lock.waitLock(10000);
 try{
 const cache=CacheService.getScriptCache(),key='react-'+token,global=Number(cache.get('global-react')||0);
 if(cache.get(key)||global>=90)throw Error('Please wait before reacting again.');
 const s=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName('Reactions');
 const rows=s.getDataRange().getDisplayValues();
 const i=rows.findIndex((r,i)=>i>0&&r[0]===page&&r[1]===token);
 if(i>0){if(reaction)s.getRange(i+1,3,1,2).setValues([[reaction,new Date().toISOString()]]);else s.deleteRow(i+1);}
 else if(reaction){if(rows.length>=50000)throw Error('Reaction storage is full');s.appendRow([page,token,reaction,new Date().toISOString()]);}
 cache.put(key,'1',3);cache.put('global-react',String(global+1),60);
 return reactionState(page,token);
 }finally{lock.releaseLock();}
}
// Run manually from the owner editor; trailing underscore prevents public RPC.
function installModerationAlerts_(){
 const exists=ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='moderationDigest_');
 if(!exists)ScriptApp.newTrigger('moderationDigest_').timeBased().everyHours(1).create();
}
function moderationDigest_(){
 const p=PropertiesService.getScriptProperties(),ss=SpreadsheetApp.openById(p.getProperty('SHEET_ID'));
 const rows=sheet_().getDataRange().getDisplayValues().slice(1).filter(r=>r[6]==='Pending');
 const fingerprint=Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,rows.map(r=>r[0]).sort().join('|')));
 if(!rows.length){p.deleteProperty('LAST_PENDING_DIGEST');return;}
 if(fingerprint===p.getProperty('LAST_PENDING_DIGEST'))return;
 const owner=p.getProperty('MODERATOR_EMAIL')||Session.getEffectiveUser().getEmail();
 if(!owner)return;
 MailApp.sendEmail(owner,'Zirzow Lab: '+rows.length+' pending community comments','Review comments in your private moderation sheet: '+ss.getUrl());
 p.setProperty('LAST_PENDING_DIGEST',fingerprint);
}
