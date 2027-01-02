// world/storage.js
const modWorldStorage=(()=>{
const {validStats}=modCoreMatchStats;
const dbName='soccer-stars-leagues-v1';
let connection;
function database(){
 if(!connection)connection=new Promise((resolve,reject)=>{
  const req=indexedDB.open(dbName,1);
  req.onupgradeneeded=()=>req.result.createObjectStore('records');
  req.onsuccess=()=>{
   req.result.onclose=()=>{connection=null};
   resolve(req.result);
  };
  req.onerror=()=>reject(req.error);
 }).catch(error=>{connection=null;throw error});return connection;
}
async function request(mode,operation){
 const db=await database();return new Promise((resolve,reject)=>{
  const tx=db.transaction('records',mode),result=operation(tx.objectStore('records'));
  tx.oncomplete=()=>resolve(result?.result);tx.onabort=tx.onerror=()=>reject(tx.error||Error('Opslaan mislukt'));
 });
}
// Keep closed history in the main window. Domestic admissions can change
// last year's placement, and a deferred youth decision can append an exit
// even after the season rollover. Transfer comparisons use two seasons.
async function withRecentArchive(w,job,process){
 const g=w.globe20;
 if(!g||!w.history.length||job==='season'||!Array.isArray(g.retired))return process(w);
 // A new intake can share a generator seed with an old player. The
 // registry needs every retired id, even when hall32 has no name yet.
 // A legacy coach migration can also consult their names and origins.
 const retired=g.retired.map(row=>row.slice(0,3));
 const history=w.history.slice(0,5).map((season,i)=>{
  const h={...season};
  // Keep the summary, opponents and match stats used for preparation.
  // Films and individual event tables are only read by the interface.
  if(Array.isArray(h.reports))h.reports=h.reports.map(({packed23,analysis21,film21,passLog21,...report})=>report);
  if(i&&h.year<w.year-1){
   // Opposition reads the extended summary (index 12) of last season
   // only. Keep the scores, tournament legs and forfeits in earlier rows.
   if(Array.isArray(h.scores))h.scores=h.scores.map(row=>row.length>12?row.slice(0,12):row);
   // Recent form uses the current and two preceding years. Annual
   // skills retain their own four-year series. Keep legacy logs whole.
   if(w.hall32?.origins34&&h.track32?.y<w.year-2){
    const {y,skills34,training49}=h.track32;
    h.track32={y,skills34,...(training49?{training49}:{})};
   }
  }
  return h;
 });
 const transfers=g.transfers||[];
 const older=transfers.findIndex(row=>row[0]<w.year-1);
 const recent=older<0?transfers:transfers.slice(0,older);
 const next=await process({...w,history,globe20:{...g,yearly:[],retired,awards:[],transfers:recent}});
 if(next.registered42!==w.registered42){
  const first=next.history[0];
  if(Array.isArray(w.history[0].reports))first.reports=w.history[0].reports;
  next.history=[first,...w.history.slice(1)];
 }else next.history=w.history;
 const changed=next.globe20;
 if(older>=0)changed.transfers=changed.transfers.concat(transfers.slice(older));
 if(!g.transfers&&!changed.transfers.length)delete changed.transfers;
 const additions=changed.retired.slice(g.retired.length);
 changed.retired=additions.length?g.retired.concat(additions):g.retired;
 changed.yearly=g.yearly;
 changed.awards=g.awards;
 return next;
}
// Registration can amend the previous year's placements after the season boundary.
// Cache the packed object by reference, preserving atomic writes of world + match.
const compressed20=new WeakMap();
async function pack20(w){
 if(!w.globe20||!w.history.length||typeof CompressionStream!=='function'||typeof DecompressionStream!=='function')return w;
 const g=w.globe20;
 let tag=compressed20.get(g.retired);
 if(!tag||tag.year!==w.year||tag.retiredCount!==g.retired.length||tag.length!==w.history.length||tag.registered42!==w.registered42||tag.hasPrestige!==!!w.prestige36){
  const archivedDeals=(g.transfers||[]).filter(x=>x[0]<w.year);
  const archive={history:w.history,retired:g.retired,awards:g.awards,yearly:g.yearly,archivedDeals};
  const blob=await backupFile(archive);
  tag={year:w.year,retiredCount:g.retired.length,registered42:w.registered42,hasPrestige:!!w.prestige36,length:w.history.length,deals:archivedDeals.length,blob};compressed20.set(g.retired,tag)
 }
 const recent=(g.transfers||[]).filter(x=>x[0]>=w.year);
 if(recent.length+tag.deals!==(g.transfers||[]).length)throw Error('De transferhistorie is gewijzigd. Bewaar eerst een back-up.');
 return {...w,history:[],packed20:tag,globe20:{...g,retired:[],awards:[],yearly:[],...(g.transfers?{transfers:recent}:{})}}
}
async function unpack20(w){
 if(!w?.packed20)return w;
 const tag=w.packed20,p=await readBackupFile(tag.blob,true);
 if(!Array.isArray(p.history)||tag.length!==p.history.length||tag.year!==w.year||
    !Array.isArray(p.retired)||tag.retiredCount!=null&&tag.retiredCount!==p.retired.length||
    !Array.isArray(p.yearly)||!Array.isArray(p.awards))throw Error('Onvolledig seizoenarchief');
 w.history=p.history;Object.assign(w.globe20,{retired:p.retired,awards:p.awards,yearly:p.yearly});
 if(tag.deals!=null){
  if(!Array.isArray(p.archivedDeals)||p.archivedDeals.length!==tag.deals)throw Error('Onvolledig transferarchief');
  if(tag.deals)w.globe20.transfers=(w.globe20.transfers||[]).concat(p.archivedDeals);
  compressed20.set(p.retired,tag)
 }
 delete w.packed20;return w
}

// Up to 2.45.1, a cancellation during the annual hearing could leave
// an obsolete queue entry. Require both the paid project and the logged
// closing-day cancellation. Never recreate jobs or replay a refund.
function restoreQueue45(w){
 const q=w?.buildQueue;
 if(w?.v!==1||!w.teams||!Array.isArray(q)||!q.length||new Set(q).size!==q.length||
    !Number.isInteger(w.year)||w.year<2||w.custom)return;
 for(const id of [...q]){
  if(typeof id!=='string'||!Object.hasOwn(w.teams,id))continue;
  const t=w.teams[id],events=t?.site37?.history;
  if(t?.id!==id||t.construction!=null||t.parallel37!=null||!Array.isArray(events)||!Array.isArray(t.projects9))continue;
  const logged=events.some(x=>{
   if(!Array.isArray(x)||x[2]!=='cancel'||!Number.isInteger(x[0]))return false;
   // An older August calendar can have closed in the next civil year.
   const year=new Date(x[0]*86400000).getUTCFullYear()-2025;
   const august={year:w.lastAug16,aug16:true};
   const closed=w.lastAug16===year-1&&[172,320].includes(x[0]-epoch16(august)/86400000)
    ?year-1:x[0]===epoch16({year})/86400000+172?year:0;
   if(!(closed>=1&&closed<w.year))return false;
   return t.projects9.some(b=>Array.isArray(b)&&b[2]===x[1]&&Number.isInteger(b[0])&&
    b[0]>=1&&b[0]<=closed&&Number.isFinite(b[4])&&b[4]>0&&b[4]>=x[4]);
  });
  if(logged)modWorldFacilities.dequeue45(w,t);
 }
}
// Older careers can have only a return date. Preserve the starting
// interval on opening even if nobody consulted the medical staff yet.
// Do not modify the actual recovery, invent a diagnosis or date its onset.
function restoreForecast49(w){
 if(w?.v!==1||!Number.isSafeInteger(w.day))return;
 function group(players){
  if(!Array.isArray(players))return;
  for(const p of players){
   if(!Number.isSafeInteger(p?.injuredUntil)||p.injuredUntil<=w.day||p.med12?.injuries?.[0]||
     p.health21?.[4]>0||p.med12?.period49!=null)continue;
   (p.med12??={}).period49=p.injuredUntil-w.day;
  }
 }
 group(w.free);
 for(const t of Object.values(w.teams||{})){group(t?.roster);group(t?.intake14?.players)}
 for(const n of Object.values(w.globe20?.nations||{})){group(n?.depth21);group(n?.employer42?.intake14?.players)}
 for(const players of Object.values(w.nationalCamp?.reserves16||{}))group(players);
}
// Build 9 could keep a restarted club in liquidation if it had signed
// fewer than five players. Restore only this known legacy case. No cash
// is paid on load. The existing journal remains the source of the payable.
function restartSave10(w){
 restoreQueue45(w);restoreForecast49(w);
 // Older winter agreements recorded the coach but not a subsequent
 // handover. Preserve a visible change before the old coach can return.
 if(w?.v===1&&Array.isArray(w.forward14))for(const d of w.forward14){
  const author=d?.pactFrom49,buyer=w.teams?.[d?.to];
  if(author?.owner===false&&!Object.hasOwn(author,'ended')&&typeof d.by32==='string'&&
     buyer?.boss20?.id&&modWorldPlayerDialogue.ended49(buyer,d))author.ended=true;
 }
 if(w?.v!==1||!w.teams||!Array.isArray(w.estates22))return w;
 for(const t of Object.values(w.teams)){
  if(t?.insolvent22!==true||t.pending22!==true||t.founded21||t.bridge22||t.division!==4||
     t.withdrawn22===w.year||t.bank10||!w.estates22.some(e=>e?.id===t.id&&!e.closed&&e.year<w.year))continue;
  delete t.insolvent22;
  const bills=t.unpaid22;
  if(t.salaryDue22===undefined&&Array.isArray(bills)&&bills.length&&bills.every(x=>
    x?.user===false&&x.text==='Salaris'&&Number.isSafeInteger(x.amount)&&x.amount>0))
    t.salaryDue22=bills.reduce((n,x)=>n+x.amount,0);
 }
 modWorldLicence.openRestarts43(w);
 return w;
}
// Only immutable text goes into these records. Keep live matches, replay
// tapes and the remaining world as structured clones, including shared
// references. A fixture keeps its property position for exact JSON exports.
const reportRange=id=>IDBKeyRange.bound([id],[id,[]]);
const reportError=()=>Error('Een deel van de wedstrijdverslagen ontbreekt of is beschadigd. Importeer een back-up.');
async function checksum(bytes){
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
}
async function requestsForReports(id){
 const db=await database();
 return new Promise((ok,no)=>{
  const tx=db.transaction('records','readonly'),s=tx.objectStore('records'),range=reportRange(id);
  const rows=[s.get('meta/'+id),s.getAllKeys(range),s.getAll(range)];
  tx.oncomplete=()=>ok(rows.map(r=>r.result));tx.onabort=()=>no(tx.error);
 });
}
async function reportBytes(blob,entry){
 if(!(blob instanceof Blob)||blob.size!==entry?.size)throw reportError();
 const stream=blob.stream().pipeThrough(new DecompressionStream('gzip'));
 const bytes=await new Response(stream).arrayBuffer();
 if(await checksum(bytes)!==entry.hash)throw reportError();
 return bytes;
}
// A checksum of the uncompressed rows must still match the running game.
// The second digest checks the bytes on disk without unzipping every day.
// Older saves are verified against the original rows once, on first reuse.
async function reuseReport46(blob,entry){
 if(!(blob instanceof Blob)||blob.size!==entry.size)return null;
 const compressed46=await checksum(await blob.arrayBuffer());
 if(entry.compressed46)return compressed46===entry.compressed46?entry:null;
 await reportBytes(blob,entry);
 return {...entry,compressed46};
}
async function splitReports(world){
 if(world.fixtures.some(f=>f.packed23===null))throw reportError();
 const groups=new Map(),index={},changes=new Map();
 if(globalThis.crypto?.subtle&&typeof CompressionStream==='function'&&typeof DecompressionStream==='function'){
  for(const f of world.fixtures)if(typeof f.packed23==='string'){
   if(!groups.has(f.day))groups.set(f.day,[]);
   groups.get(f.day).push([f.id,f.packed23]);
  }
 }
 if(!groups.size)return {core:world,index,changes};
 const core={...world,fixtures:world.fixtures.map(f=>typeof f.packed23==='string'?{...f,packed23:null}:f)};
 // The index alone is not proof the day's blob is still there. If a
 // complete copy is open, rebuild missing parts from its original text.
 const [meta,keys,parts]=await requestsForReports(world.id);
 const old=meta?.reports,available=new Map(keys.map((key,i)=>[key[1],parts[i]]));
 const encoder=new TextEncoder();
 // Compression must finish before the transaction opens. Never wait for
 // a stream while a browser can auto-commit a partially written world.
 await Promise.all([...groups].map(async([day,rows])=>{
  const bytes=encoder.encode(JSON.stringify(rows)),hash=await checksum(bytes);
  if(old?.[day]?.hash===hash){
   // Matching size and metadata cannot rule out damaged bytes. Only
   // reuse a verified group. The open copy still has the original text.
   try{
    const entry=await reuseReport46(available.get(day),old[day]);
    if(entry){index[day]=entry;return}
   }
   catch{/* Rebuild this day from the complete in-memory world. */}
  }
  const stream=new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
  const blob=await new Response(stream).blob();
  changes.set(day,blob);index[day]={hash,size:blob.size,compressed46:await checksum(await blob.arrayBuffer())};
 }));
 core.reportDays=Object.keys(index).length;
 return {core,index,changes};
}
function writeReports(store,id,old,{index,changes}){
 for(const day of Object.keys(old||{}))if(!index[day])store.delete([id,+day]);
 for(const [day,{hash}] of Object.entries(index)){
  const blob=changes.get(+day);
  if(blob)store.put(blob,[id,+day]);
  else if(old?.[day]?.hash!==hash)throw reportError();
 }
 // Recheck all reused keys inside the commit. A deletion between reading
 // the old blobs and finishing compression must not commit a broken index.
 const check=store.getAllKeys(reportRange(id));
 check.onsuccess=()=>{
  if(!sameReportDays(index,check.result))store.transaction.abort();
 };
}
function sameReportDays(index,keys){
 return Object.keys(index||{}).length===keys.length&&keys.every(k=>k.length===2&&Number.isSafeInteger(k[1])&&Object.hasOwn(index,k[1]));
}
async function joinReports(world,index,parts,orphanDays){
 const days=orphanDays||Object.keys(index||{}).map(Number).sort((a,b)=>a-b);
 if(days.length!==(world?.reportDays??0)||days.length!==parts.length)throw reportError();
 const pending=world?.fixtures?.filter(f=>f?.packed23===null)||[];
 if(!days.length){if(pending.length)throw reportError();return}
 const fixtures=new Map(world.fixtures.map(f=>[f.id,f]));
 await Promise.all(parts.map(async(blob,i)=>{
  const day=days[i];
  const bytes=orphanDays?
   await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():
   await reportBytes(blob,index[day]);
  const entries=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  if(!Array.isArray(entries)||!entries.length)throw reportError();
  for(const [id,text] of entries){
   const f=fixtures.get(id);
   if(f?.day!==day||f.packed23!==null||typeof text!=='string')throw reportError();
   f.packed23=text;
  }
 })).catch(()=>{throw reportError()});
 if(pending.some(f=>f.packed23===null))throw reportError();
 delete world.reportDays;
}
// Estimate payload, not a browser's quota (which covers every career, the
// offline installation and other apps on this origin). Only on demand.
async function careerInfo(id){
 const db=await database();
 const [core,meta,match]=await new Promise((ok,no)=>{
  const tx=db.transaction('records','readonly'),s=tx.objectStore('records');
  const rows=[id,'meta/'+id,'match/'+id].map(k=>s.get(k));
  tx.oncomplete=()=>ok(rows.map(r=>r.result));tx.onabort=()=>no(tx.error);
 });
 if(!core)throw Error('Geen opgeslagen carrière');
 const bytes=o=>o?new Blob([JSON.stringify(o)]).size:0;
 const total=bytes(core)+bytes(meta)+bytes(match)+(core.packed20?.blob?.size||0)+
  Object.values(meta?.reports||{}).reduce((n,r)=>n+r.size,0);
 return {bytes:total,savedAt:meta?.savedAt??meta?.updated};
}
// Keep the window's last observed revision out of the football world and
// exports. Read it with the career, then compare and write in ONE transaction.
// Workers return a different object, so the key is the local career ID.
const revisions44=new Map();
const staleCareer=()=>Error('Deze carrière is in een ander venster gewijzigd of verwijderd. Herlaad het spel om verder te gaan.');
async function read(key){
 if(key.startsWith('match/ssl-')&&revisions44.has(key.slice(6))){
  const {match,stale}=await exportMatch(key.slice(6));
  if(stale)throw staleCareer();
  return match;
 }
 if(!key.startsWith('ssl-'))return request('readonly',s=>s.get(key));
 const {w,meta}=await readRecords(key);
 if(w)revisions44.set(key,meta?.revision44??0);
 return w;
}
// Read the board in the same snapshot as the world only when recovering.
// This path never adopts an unverified revision in the active window.
async function readRecords(key,recover=false,emblemOnly=false){
 const db=await database();
 const [stored,metaData,parts,days,match,indexed]=await new Promise((resolve,reject)=>{
  const tx=db.transaction('records','readonly'),s=tx.objectStore('records');
  const data=s.get(key),meta=s.get('meta/'+key);
  // The club design is in the core. Restoring an old menu emblem needs
  // neither match reports nor the compressed season archive.
  const range=emblemOnly?null:reportRange(key),chunks=emblemOnly?null:s.getAll(range),keys=emblemOnly?null:s.getAllKeys(range);
  const board=recover?s.get('match/'+key):null,index=recover?s.count('meta/'+key):null;
  tx.oncomplete=()=>resolve([data.result,meta.result,chunks?.result,keys?.result,board?.result,index?.result]);
  tx.onabort=()=>reject(tx.error||Error('Laden mislukt'));
 });
 if(emblemOnly)return {w:stored,meta:metaData};
 if(recover&&(stored?.id!==key||usableSummary(key,metaData)))throw staleCareer();
 if(recover&&!indexed){
  // There is no separate checksum if the entire index disappeared.
  // Never bypass an existing index. Gzip integrity, every placeholder,
  // the precise day and the normal backup validation still have to pass.
  const slots=days.map(k=>k[1]);
  if(!sameReportDays(Object.fromEntries(slots.map(d=>[d,true])),days))throw reportError();
  await joinReports(stored,null,parts,slots);
 }else{
  if(!sameReportDays(metaData?.reports,days))throw reportError();
  await joinReports(stored,metaData?.reports,parts);
 }
 return {w:restartSave10(await unpack20(stored)),meta:metaData,match};
}
// An older tile can have a complete but obsolete next action. Recompute it
// without writing, adopting another tab's revision, or merging two snapshots.
async function refreshTile49(current,emblemOnly=false){
 const {w,meta}=await readRecords(current.id,false,emblemOnly);
 if(!w||w.id!==current.id||meta?.id!==current.id||meta.revision44!==current.revision44||
    meta.updated!==current.updated)return false;
 if(emblemOnly){
  const tag=current.team31,t=w.teams?.[tag?.id];
  if(!t?.founded21||t.id!==tag.id||t.name!==tag.name)return false;
  current.team31=modUiLanding.teamMark49(t);
  return true;
 }
 Object.assign(current,modUiLanding.summary31(w),{priority49:1});
 return true;
}
async function recoverCareer(key,newId){
 if(!careerId(key))throw Error('Onbekende carrière.');
 const {w,match}=await readRecords(key,true);
 return importBackup({format:'ssl-backup-1',w,match},newId);
}
// A second tab may have continued the same fixture in a newer revision.
// Never combine that tab's board with this window's older in-memory world.
async function exportMatch(id){
 const db=await database();
 return new Promise((ok,no)=>{
  const tx=db.transaction('records','readonly'),s=tx.objectStore('records');
  const meta=s.get('meta/'+id),match=s.get('match/'+id);
  tx.oncomplete=()=>{
   const current=meta.result&&(meta.result.revision44??0)===revisions44.get(id);
   ok({stale:!current,match:current?match.result:null});
  };
  tx.onabort=()=>no(tx.error||Error('Lopend duel kon niet worden gelezen.'));
 });
}
async function commit44(id,write,erase,createOnly=false){
 const db=await database();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('records','readwrite'),s=tx.objectStore('records');
  const existing=createOnly?[s.count(id),s.count('match/'+id),s.count(reportRange(id))]:[];
  const meta=s.get('meta/'+id);
  let next,error;
  meta.onsuccess=()=>{
   if(createOnly&&(meta.result||existing.some(r=>r.result))){
    error=Object.assign(Error('Dit opslagnummer is al in gebruik. Probeer het opnieuw.'),{name:'CareerExistsError'});
    tx.abort();return;
   }
   const previous=meta.result?.revision44??0;
   // Deletions use the version shown when the menu was rendered, even
   // if this page never opened that particular career.
   if(erase!=null?(!meta.result||erase!==previous):(meta.result?previous:undefined)!==revisions44.get(id)){
    error=staleCareer();
    tx.abort();return;
   }
   if(erase!=null){
    s.delete(id);s.delete('meta/'+id);s.delete('match/'+id);s.delete(reportRange(id));return;
   }
   next=previous+1;
   try{
    const summary=write(s,meta.result);
    s.put({...summary,revision44:next,savedAt:Date.now()},'meta/'+id);
   }catch(e){error=e;tx.abort()}
  };
  tx.oncomplete=()=>{
   if(erase!=null)revisions44.delete(id);else revisions44.set(id,next);
   resolve();
  };
  tx.onabort=()=>reject(error||tx.error||Error('Opslaan mislukt'));
 });
}
const keys=()=>request('readonly',s=>s.getAllKeys());
function put(key,value){
 if(!key.startsWith('match/ssl-'))return request('readwrite',s=>s.put(value,key));
 const id=key.slice(6);
 return commit44(id,(s,meta)=>{
  if(!meta)throw Error('Carrière ontbreekt. Herlaad het spel.');
  s.put(value,key);
  return meta;
 });
}
const remove=key=>request('readwrite',s=>s.delete(key));
const finite=Number.isFinite;
const whole=Number.isInteger;
const natural10=n=>Number.isSafeInteger(n)&&n>=0;
const exactMoney42=n=>finite(n)&&natural10(Math.round(n*1000))&&Math.round(n*1000)/1000===n;
function validBank10(w,t){
 if(t.debt20!==undefined&&!natural10(t.debt20))return false;
 const b=t.bank10;
 if(b===undefined)return true;
 if(!b||!natural10(b.year)||!b.year||b.year<w.year-1||b.year>w.year)return false;
 if(b.closed===true)return b.borrowed===undefined&&b.negative===undefined&&b.day===undefined;
 return b.closed===undefined&&natural10(b.day)&&b.day<=end16(w)&&(b.year<w.year||b.day<=w.day)&&
  natural10(b.borrowed)&&natural10(b.negative);
}
const four12=(a,ok)=>Array.isArray(a)&&a.length===4&&a.every(ok);
const rating12=x=>natural10(x)&&x>=1&&x<=99;
const amount12=x=>finite(x)&&x>=0;
function validHealth12(p){
 const h=p.health21,m=p.med12,g=p.growth12,d=p.development;
 if(p.exposure42!==undefined&&!natural10(p.exposure42))return false;
 if(!amount12(p.life20?.outside42??0)||p.life20?.firstRating42!=null&&!rating12(p.life20.firstRating42))return false;
 if(g?.outside42!=null||g?.outsideTest42!=null){
  if(!amount12(g.outside42)||!four12(g.outsideTest42,n=>amount12(n)&&n<=99*g.outside42+1e-5))return false;
 }
 if(!natural10(g?.day42??0)||!natural10(g?.lastCapDay42??0))return false;
 if(h!=null&&(!Array.isArray(h)||h.length<5||h.length>6||!h.every(amount12)||h[2]>100))return false;
 if(m!=null){
  if(typeof m!=='object'||Array.isArray(m)||m.clear!=null&&!Number.isSafeInteger(m.clear)||
     m.returnSpan!=null&&!natural10(m.returnSpan)||
     m.period49!=null&&(!natural10(m.period49)||!m.period49))return false;
  const r=m.recent,i=m.injuries;
  if(r!=null&&(!Array.isArray(r)||r.length>12||!r.every(x=>x&&natural10(x.year)&&natural10(x.day)&&
   amount12(x.minutes)&&amount12(x.effort)&&typeof x.type==='string')))return false;
  if(i!=null&&(!Array.isArray(i)||!i.every(x=>x&&natural10(x.year)&&natural10(x.day)&&natural10(x.days)&&
   x.days>0&&typeof x.kind==='string'&&typeof x.club==='string'&&typeof x.context==='string'&&typeof x.recurrence==='boolean')))return false;
 }
 if(g!=null&&(!natural10(g.year)||!four12(g.base,rating12)||!four12(g.extra,p.school29?x=>amount12(x)&&x<=366:natural10)||!amount12(g.intl)||
    !amount12(g.coaching??0)||!amount12(g.coached??0)||!amount12(g.loanMinutes??0)))return false;
 const training=g?.work42,opposition=p.life20?.challenge42;
 if(training!=null&&(!four12(training,amount12)||!natural10(training[0])||training[0]>366||
    !natural10(training[1])||training[1]>training[0]||training[2]>training[1]+1e-6||training[3]>training[2]+1e-6))return false;
 // Optional for old seasons. An unfinished day can be saved before its
 // instruction is recorded. Keep the pending dose and measured totals apart.
 if(g?.mentor49!=null){
  const m=g.mentor49;
  if(!Array.isArray(m)||m.length!==3||!natural10(m[0])||!m[0]||!amount12(m[1])||
     m[1]>m[0]||typeof m[2]!=='string')return false;
 }
 if(g?.focus49!=null){
  const u=g.focus49;
  if(!Array.isArray(u)||u.length!==3||!natural10(u[0])||u[0]>366||!natural10(u[1])||
     u[1]>3||!amount12(u[2])||u[2]<=0||u[2]>g.extra[u[1]]+1e-6)return false;
 }
 if(g?.replaced49!=null){
  const rows=g.replaced49;
  if(!training||!Array.isArray(rows)||rows.length>4||
     !rows.every(x=>four12(x,amount12)&&natural10(x[0])&&x[0]<4&&x[1]>0&&x[1]<=g.extra[x[0]]+1e-6&&
      x[2]<=training[2]+1e-6&&x[3]<=x[2]+1e-6&&x[3]<=training[3]+1e-6)||
     new Set(rows.map(x=>x[0])).size!==rows.length)return false;
 }
 if(g?.measured42!=null||g?.test42!=null){
  if(!amount12(g.measured42)||!four12(g.test42,n=>amount12(n)&&n<=99*g.measured42+1e-5))return false;
 }
 if(opposition!=null&&!four12(opposition,n=>finite(n)&&n>=1&&n<=99))return false;
 if(d!=null){
  if(!Array.isArray(d))return false;
  let previous=0;
  for(const a of d){
   if(!a||!natural10(a.year)||a.year<=previous||!rating12(a.before)||!rating12(a.after))return false;
   previous=a.year;
   // Legacy snapshots did not preserve the four ratings or minutes.
   if(a.attrs==null&&a.delta==null&&a.reasons==null)continue;
   if(!amount12(a.outside42??0)||!amount12(a.lost42??0))return false;
   if(!four12(a.attrs,rating12)||!four12(a.delta,Number.isSafeInteger)||!amount12(a.minutes)||!amount12(a.intl)||
    !Array.isArray(a.reasons)||!a.reasons.every(x=>typeof x==='string'))return false;
  }
 }
 return true;
}
function validSlots49(b){
 return (b.paid49==null||natural10(b.paid49))&&
  (b.slots49==null||typeof b.slots49==='string'&&b.slots49.length===7&&
   Array.from(b.slots49,k=>'+-'.includes(k)||Object.hasOwn(modWorldTraining.steps49,k)).every(Boolean));
}
function validCourse12(w,t,b){
 if(b==null)return true;
 return !!t&&b.club===t.id&&typeof b.id==='string'&&Number.isSafeInteger(b.year)&&b.year===w.year&&
  Object.hasOwn(modCorePlayers.attributes,b.attr)&&natural10(b.start21)&&b.start21<=w.day&&
  natural10(b.credited42??0)&&(b.credited42??0)<=b.trained21&&(b.before42==null||rating12(b.before42))&&
  b.due===b.start21+28&&b.due<=end16(w)&&natural10(b.trained21)&&natural10(b.rest21)&&
  b.trained21+b.rest21<=7&&!b.completed12&&validSlots49(b);
}
// An old signed relegation right may lack a fixed price. Whenever a
// number was agreed, it must be a positive whole number of thousands.
function prices42(x){
 if(!x)return true;
 if(Object.hasOwn(x,'pact49')&&!modWorldPlayerDialogue.pactKinds49.includes(x.pact49))return false;
 const amount=n=>Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(n*1000);
 return (x.release==null||typeof x.release==='boolean')&&
  (!Object.hasOwn(x,'dropPrice42')||x.release===true&&amount(x.dropPrice42))&&
  (!Object.hasOwn(x,'releasePrice28')||amount(x.releasePrice28)&&(x.buyout===true||x.buyout===x.releasePrice28))&&
  [x.extra,x.buyout].every(v=>v==null||typeof v==='boolean'||v===0||amount(v));
}
function clauses28(x){
 if(!prices42(x))return false;
 if(x.step42!=null&&x.step42!==true||x.stepBroken42!=null&&(x.step42!==true||x.stepBroken42!==true))return false;
 return Object.keys(modWorldPlayerDialogue.extras).every(k=>x[k]==null||modWorldPlayerDialogue.premium49(x[k]))&&
  ['sign28','releasePrice28','buyout','extra'].every(k=>x[k]==null||Number.isSafeInteger(x[k])&&x[k]>=0&&Number.isSafeInteger(x[k]*1000))
}
function validPlayer(p){
 if(!p||!validHealth12(p)||!usage14.valid(p))return false;
 const dual=p.dual49;
 if(dual!=null&&(!Object.hasOwn(modDataNations.byCode,p.nat)||!Object.hasOwn(modDataNations.byCode,dual.also)||dual.also===p.nat||
    ![p.nat,dual.also].includes(dual.rep)||p.life20?.firstCap26&&p.life20.firstCap26[2]!=='n'+dual.rep))return false;
 const friend=p.life20?.friend49;
 if(friend!=null&&(!natural10(friend.games)||!natural10(friend.goals)||!amount12(friend.minutes)))return false;
 if(p.market28!=null&&(!Array.isArray(p.market28)||p.market28.length!==3||!p.market28.every(finite)||p.market28[1]<0||Math.abs(p.market28[0])>p.market28[1]||Math.abs(p.market28[2])>2))return false;
 if(p.terms20&&!clauses28(p.terms20))return false;
 const marks24=p.life20?.marks24,block24=p.life20?.block24;
 if(marks24!=null&&(!Array.isArray(marks24)||marks24.length>16||!marks24.every(x=>Number.isFinite(x)&&Math.abs(x)<=100)))return false;
 if(block24!=null&&(!validSlots49(block24)||!Object.hasOwn(modCorePlayers.attributes,block24.attr)||![block24.year,block24.day,block24.before,block24.after,block24.sessions,block24.rest].every(Number.isFinite)))return false;
 const m=p?.mood17,pact=m?.promise20;
 // Legacy promises without a kind use a share of matches, not a minute target.
 if(pact?.kind==='minutes'&&(!amount12(pact.total)||!amount12(pact.goal)||pact.goal===0||
    !natural10(pact.left)||pact.left===0))return false;
 if(m?.plan14!=null&&(!natural10(m.plan14)||m.plan14>7))return false;
 if(m&&(!natural10(m.chances14??0)||!natural10(m.starts14??0)||(m.starts14??0)>(m.chances14??0)))return false;
 if(m?.previous14!=null&&(!finite(m.previous14)||m.previous14<0||m.previous14>1))return false;
 if(p?.week17!=null&&(!finite(p.week17)||p.week17<=0))return false;
 if(p.openingElapsed49!=null&&(!Number.isSafeInteger(p.openingElapsed49)||p.openingElapsed49<0||p.openingElapsed49>3))return false;
 if(m!=null&&(!whole(m.role)||m.role<0||m.role>7||!whole(m.state)||m.state<0||m.state>3||
  !Array.isArray(m.recent)||m.recent.length>10||!m.recent.every(x=>finite(x)&&x>=0&&x<=1)||
  !amount12(m.minutes)||!whole(m.eligible)||m.eligible<0||!whole(m.run)||m.run<0||!whole(m.year)))return false;
 return p&&typeof p.id==='string'&&typeof p.name==='string'&&
 ['power','aim','mass','stamina','fit','potential','age','contract'].every(k=>finite(p[k]))&&
 ['power','aim','mass','stamina'].every(k=>p[k]>=1&&p[k]<=99)&&p.fit>=0&&p.fit<=100;
}
// Old saves do not require a construction queue. A scheduled upgrade must
// have one matching job, otherwise it may never finish or be paid twice.
function validProjects(w,teams){
 const queue=w.buildQueue??[];
 if(!Array.isArray(queue)||new Set(queue).size!==queue.length||
  !queue.every(id=>typeof id==='string'&&Object.hasOwn(w.teams,id)&&w.teams[id].construction))return false;
 const active=new Set(queue);
 return teams.every(t=>{
  const f=t.facilities,b=t.construction;
  if(f!=null&&(typeof f!=='object'||Array.isArray(f)||!finite(f.maintenance??0)||(f.maintenance??0)<0))return false;
  const levels={medical:f?.medical??0,stand:f?.stand??0,training:f?.training??0,academy:t.academy??0,commerce:f?.commerce??0,scouting:f?.scouting??0};
  if(Object.values(levels).some(n=>!whole(n)||n<0||n>9))return false;
  const help=t.scoutStaff49;
  if(help!=null&&(!whole(help.year)||help.year<1||help.year>w.year||
    (help.day!=null||help.amount!=null)&&(!whole(help.day)||help.day<0||help.day>=320||
     help.year===w.year&&help.day>w.day||!whole(help.amount)||help.amount<1)))return false;
  if(t.support35!=null&&(typeof t.support35!=='object'||Array.isArray(t.support35)||
   !Object.entries(t.support35).every(([k,s])=>['medical','academy'].includes(k)&&s&&
    [-1,0,1].includes(s.mode)&&[-1,0,1].includes(s.previous)&&whole(s.year)&&s.year>=1&&s.year<=w.year&&
    whole(s.day)&&s.day>=0&&s.day<320&&(s.year<w.year||s.day<end16(w)&&s.day<=w.day))))return false;
  if(t.unpaid22!=null||t.salaryDue22!=null){
   if(!Array.isArray(t.unpaid22)||!t.unpaid22.every(x=>Number.isFinite(x.amount)&&Number.isSafeInteger(Math.round(x.amount*1000))&&Math.round(x.amount*1000)/1000===x.amount&&x.amount>0&&typeof x.user==='boolean'&&typeof x.text==='string')||t.salaryDue22!==t.unpaid22.reduce((a,x)=>a+Math.round(x.amount*1000),0)/1000)return false;
  }
  if(t.absent9&&(!Array.isArray(t.absent9)||t.absent9.some(k=>!['academy','scouting','commerce'].includes(k)||levels[k]!==0)))return false;
  const s=t.commerce9,sponsor=t.sponsor42,budget=t.fiscal42;
  if(budget&&(!natural10(budget.year)||!budget.year||budget.year>w.year||!finite(budget.risk)||budget.risk<0||budget.risk>1))return false;
  if(sponsor){
   const {year,asked,signed,basis}=sponsor;
   if(sponsor.advice49!=null&&![0,1,2].includes(sponsor.advice49))return false;
   if(basis&&(!exactMoney42(basis.offer)||!whole(basis.ceiling)||!natural10(basis.games)||
     ![basis.business,basis.skill,basis.fill].every(n=>amount12(n)&&n<=1)))return false;
   if(!natural10(year)||!year||year>w.year||!asked||typeof asked!=='object'||Array.isArray(asked)||
    !Object.entries(asked).every(([k,n])=>['0','1','2'].includes(k)&&whole(n)&&n>=1&&n<=100))return false;
   if(signed&&(!sponsor.open||![0,1,2].includes(signed.id)||!natural10(signed.day)||signed.day>=320||
     year===w.year&&signed.day>w.day||typeof signed.name!=='string'||!exactMoney42(signed.deal)||!signed.deal||
     signed.partner!==(signed.id===1?'publiek':'vast')||!amount12(signed.variable)||signed.id!==2&&signed.variable!==0))return false;
  }
  if(s&&(!amount12(s.earned42??0)||!amount12(s.perMatch42??0)))return false;
  for(const policy of [s,t.pricing9])if(policy?.activity!=null&&!Object.hasOwn(modWorldFinance.sales42,policy.activity))return false;
  if(s&&(!whole(s.year)||!Array.isArray(s.covered)||!whole(s.remaining)||s.remaining<0||s.remaining>s.covered.length||!s.played||!Number.isFinite(s.deferred)||s.deferred<0||!whole(s.members)||s.members<0||s.members>s.capacity))return false;
  for(const p of [s,t.pricing9])if(p&&(p.premium!=null&&![0,15,30].includes(p.premium)||['ticket','pass','shirt','scarf','ask'].some(k=>p[k]!=null&&(!whole(p[k])||p[k]<0||p[k]>100000))||p.partner!=null&&!['vast','publiek','geen'].includes(p.partner)))return false;
  const g=t.site37;
  if(g!=null){
   const fee=x=>finite(x)&&x>=0&&x<=10000000;
   if(g.record49!=null){
    const r=g.record49;
    if(!Array.isArray(r)||r.length!==4||!r.every(natural10)||!r[0]||r[0]>w.year||r[1]>=320||r[3]>1||
      r[2]>modWorldFacilities.maxSeats||!natural10(g.record)||!g.record||g.record>r[2])return false;
   }
   if(!whole(g.seats)||g.seats<1||g.seats>modWorldFacilities.maxSeats||![-1,0,1].includes(g.mode)||
     g.service42!=null&&(!g.stand?.purchased42||g.right42||!fee(g.service42))||
     g.rent42!=null&&(!g.right42||!fee(g.rent42)||g.rent42<=0)||
     g.exit44!=null&&(!fee(g.exit44)||g.exit44<=0||
       g.exit44!==modWorldFinance.round9(g.rent42?g.rent42-.055*g.right42:g.service42||0))||
     g.field44!=null&&(!natural10(g.field44.year)||g.field44.year>w.year||!fee(g.field44.start)||
       !fee(g.field44.end)||g.field44.start>g.field44.end||g.field44.end>1||
       !['capacity','demand','hours','rate','cost'].every(k=>natural10(g.field44[k]))||
       g.field44.hours>Math.min(g.field44.capacity,g.field44.demand,500)||
       g.field44.hours%40||g.field44.rate>100||g.field44.cost>100||
       g.field44.hours&&g.field44.rate<=g.field44.cost)||
     g.letting42!=null&&(!natural10(g.letting42.year)||g.letting42.year>w.year||!fee(g.letting42.rate)||
       !fee(g.letting42.start)||!fee(g.letting42.end)||g.letting42.start>g.letting42.end||g.letting42.end>1||
       typeof g.letting42.pending!=='boolean'||g.letting42.independent44!=null&&typeof g.letting42.independent44!=='boolean')||
     g.desk42!=null&&(!natural10(g.desk42.year)||g.desk42.year>w.year||!natural10(g.desk42.dates)||!fee(g.desk42.limit)||
       typeof g.desk42.eligible!=='boolean'||typeof g.desk42.confirmed!=='boolean'||
       g.desk42.care46!=null&&(!g.desk42.confirmed||!g.desk42.eligible||g.desk42.payLimit!==0||
        !fee(g.desk42.care46.rate)||!fee(g.desk42.care46.start)||!fee(g.desk42.care46.end)||
        g.desk42.care46.start>g.desk42.care46.end||g.desk42.care46.end>1||g.desk42.dates>=7)||
       (g.desk42.payLimit!=null||g.desk42.invoices!=null)&&(!g.desk42.eligible||!g.desk42.confirmed||
         !fee(g.desk42.payLimit)||!fee(g.desk42.invoices)))||
     g.right42!=null&&(!g.moved||!whole(g.right42)||g.right42<=0||!fee(g.right42)||levels.stand!==0||g.seats>3000)||
     !Object.keys(levels).every(k=>g[k]&&fee(g[k].book)&&fee(g[k].base)&&fee(g[k].age)&&fee(g[k].state)&&g[k].state<=100&&
       (g[k].purchased42==null||k==='stand'&&g.moved&&!g.right42&&whole(g[k].purchased42)&&g[k].purchased42>0&&g[k].purchased42<g[k].book)&&
       (g[k].last==null||natural10(g[k].last)))||
     g.policyYear!=null&&(!natural10(g.policyYear)||![-1,0,1].includes(g.before)||!fee(g.since)||g.since>1)||
     g.accrual&&(!natural10(g.accrual.year)||!Array.isArray(g.accrual.values)||g.accrual.values.length!==5||!g.accrual.values.every(finite))||
     g.markets!=null&&(!Array.isArray(g.markets)||g.markets.length>14||!g.markets.every(r=>Array.isArray(r)&&r.length===4&&
       natural10(r[0])&&r[0]<=w.year&&natural10(r[1])&&natural10(r[2])&&finite(r[3])))||
     g.history!=null&&(!Array.isArray(g.history)||!g.history.every(x=>Array.isArray(x)&&natural10(x[0])&&Object.hasOwn(levels,x[1])&&
       ['service','sale','cancel','upgrade','part','renew','section','tier'].includes(x[2])&&x.slice(3).every(finite))))return false;
   if(!b)return !t.parallel37;
   const today=epoch16(w)/86400000+w.day;
   const validJob=j=>{
    if(!j||!Object.hasOwn(levels,j.kind)||!['upgrade','repair','part','renew','section','tier'].includes(j.type))return false;
    const n=t.absent9?.includes(j.kind)?0:levels[j.kind]+1;
    const expansion=j.type==='section'||j.type==='tier';
    const right=j.kind==='stand'&&(expansion||j.type==='upgrade')?g.right42||0:0;
    if((j.right42??0)!==right||right>=j.cost)return false;
    return j.level===n+Number(j.type==='upgrade')&&j.level>0&&j.level<=10&&
     natural10(j.start)&&natural10(j.finish)&&j.start<=today&&j.finish>=today&&j.finish>=j.start&&
     j.finish-j.start<=2000&&j.due===j.finish-epoch16(w)/86400000&&fee(j.cost)&&j.cost>0&&fee(j.service)&&finite(j.maintenance)&&
     natural10(j.blocked)&&j.blocked<g.seats&&natural10(j.add)&&g.seats+j.add<=modWorldFacilities.maxSeats&&
     (j.kind==='stand'||!j.blocked&&!j.add)&&
     (expansion?j.add>0:j.legacy||!j.add);
   };
   return !w.custom&&active.has(t.id)&&validJob(b)&&(!t.parallel37||t.parallel37.kind!==b.kind&&validJob(t.parallel37));
  }
  if(t.parallel37)return false;
  if(b==null)return true;
  return !w.custom&&!w.finished&&active.has(t.id)&&typeof b.kind==='string'&&Object.hasOwn(levels,b.kind)&&
   b.level===(t.absent9?.includes(b.kind)?1:levels[b.kind]+2)&&b.level<=10&&whole(b.due)&&b.due>=w.day&&b.due<=320&&whole(b.maintenance)&&b.maintenance>=0;
 });
}
// Estates predating itemisation contain only an aggregate. Never infer
// a missing creditor, or pay out of an unbalanced or orphaned record.
function validEstates11(w){
 const list=w.estates22;
 if(list==null)return true;
 const eur=n=>Math.round(n*1000);
 const money=n=>finite(n)&&natural10(eur(n))&&eur(n)/1000===n;
 const amount=(rows,key)=>rows.reduce((s,x)=>s+eur(x[key]),0);
 return Array.isArray(list)&&list.every((e,i)=>{
  if(!e||!Object.hasOwn(w.teams,e.id)&&!Object.hasOwn(w.defunct22||{},e.id))return false;
  if(!('creditors11' in e))return e.claims11==null&&e.paid11==null;
  const c=e.creditors11,p=e.payments11;
  if(!Array.isArray(c)||!Array.isArray(p)||![e.claims11,e.unpaid11,e.received,e.paid11].every(money))return false;
  if(!c.every(x=>{
   if(!x||!money(x.amount)||!money(x.paid)||x.paid>x.amount)return false;
   if(x.kind==='salary')return typeof x.user==='boolean'&&typeof x.text==='string'&&!!x.text;
   if(x.kind==='transfer')return x.estate22!=null?
    whole(x.estate22)&&x.estate22!==i+1&&!!list[x.estate22-1]&&
      (x.from==='estate22'||x.from===list[x.estate22-1].id):
    Object.hasOwn(w.teams,x.from)&&x.from!==e.id;
   return ['players','overdraft','principal'].includes(x.kind);
  }))return false;
  return p.every(x=>x&&money(x.amount)&&x.amount>0)&&e.received>=e.paid11&&
   eur(e.claims11)===eur(e.paid11)+eur(e.unpaid11)&&eur(e.claims11)===amount(c,'amount')&&
   eur(e.paid11)===amount(c,'paid')&&eur(e.paid11)===amount(p,'amount');
 });
}
function validControl11(w,teams){
 const exact=exactMoney42;
 const actions=['ok','watch','warning','plan','oversight','limit','ban','points','refuse','drop','bankrupt'];
 if(w.labour11!=null&&(!Array.isArray(w.labour11)||w.labour11.length!==100||!w.labour11.every(x=>x==null||exact(x)&&x>0)))return false;
 for(const t of teams){
  for(const n of [t.playerDue11,t.flows?.playerPaid11,t.flows?.playerCost11,t.flows?.fixed11,t.flows?.sponsor20,t.flows?.coachPaid11])
   if(n!==undefined&&!exact(n))return false;
  const a=t.arrangement11,p=t.applicant11,q=t.watch11;
  if(a&&(!natural10(a.year)||!a.year||a.year>w.year||!natural10(a.day)||a.year===w.year&&a.day>w.day||!natural10(a.amount)||!a.amount||!exact(a.salary)||!exact(a.overdraft)))return false;
  if(p&&(!natural10(p.year)||p.year>w.year||!natural10(p.day)||!exact(p.capital)||!exact(p.ground)||!exact(p.fees)||p.licence!==2||p.players!==7||p.capital<p.ground+p.fees+p.licence))return false;
  if(q&&(!natural10(q.level)||q.level<1||q.level>6||actions[q.level]!==q.action||q.ban!==(q.level===6)||
   ![q.deficit,q.shortfall,q.initial,q.reserve].every(exact)||![q.started,q.deadline,q.sinceYear,q.lateDay,q.lateYear].every(natural10)))return false;
 }
 for(const key of ['decisions11','placements11']){
  const rows=w[key];if(rows==null)continue;
  if(!Array.isArray(rows)||!rows.every(x=>x&&natural10(x.year)&&x.year>0&&x.year<=w.year+1&&natural10(x.day)&&/^c[0-9]+$/.test(x.id)&&typeof x.reason==='string'&&
   (key==='placements11'||[...actions,'clear','agreement'].includes(x.action)&&natural10(x.points)&&x.points<=6&&typeof x.title==='string'&&typeof x.name==='string')))return false;
 }
 return true;
}
// Confirmed purchases exist in two complementary records. The old employer
// holds the only player, while the buyer has one corresponding cash deposit.
// Never re-run negotiations here: ability, fitness or liquidity may since
// have changed. A regular transfer ban also need not predate the agreement.
function validForward14(w,teams,reserved){
 const deals=w.forward14??[],byPlayer=new Map(),funded=new Set();
 if(!Array.isArray(deals))return false;
 if(deals.length&&(w.custom||w.finished||w.day<=26||w.day>164||w.day===164&&w.prepared===164))return false;
 const validClub=id=>typeof id==='string'&&Object.hasOwn(w.teams,id)&&!w.teams[id].insolvent22&&w.teams[id].withdrawn22!==w.year;
 const amount=n=>natural10(n)&&Number.isSafeInteger(n*1000);
 // Weekly wages are stored in thousands of euros, to the nearest euro.
 const wage=n=>finite(n)&&n>0&&n<=100000&&Math.round(n*1000)/1000===n;
 for(const d of deals){
  if(!d||typeof d.id!=='string'||!d.id||byPlayer.has(d.id)||!validClub(d.from)||!validClub(d.to)||d.from===d.to||
   d.year!==w.year||!natural10(d.day)||d.day<=26||d.day>163||d.day>w.day||d.start!==164||
   !amount(d.fee)||!amount(d.signing)||!wage(d.weekly)||!natural10(d.role)||d.role>7||
   ![1,2,3,4].includes(d.years)||![0,10,20].includes(d.sellOn)||d.loan||d.split||d.dependent)return false;
  const x=d.options20;
  if(!x||typeof x!=='object'||Array.isArray(x)||!clauses28(x)||x.step42!=null||x.split!==false||x.dependent||
     ![x.appearance,x.promotion].every(modWorldPlayerDialogue.premium49)||![x.buyout,x.extra].every(amount)||
     ![x.adjust,x.release,x.extend].every(x=>typeof x==='boolean'))return false;
  const author=d.pactFrom49;
  if(Object.hasOwn(x,'pact49')||Object.hasOwn(d,'pactFrom49')){
   if(!modWorldPlayerDialogue.pactKinds49.includes(x.pact49)||typeof d.by32!=='string'||!d.by32||
      typeof author?.owner!=='boolean'||typeof author.name!=='string'||!author.name||
      Object.hasOwn(author,'ended')&&(author.owner||author.ended!==true))return false;
  }
  const player=w.teams[d.from].roster.find(p=>p.id===d.id);
  if(!player||player.name!==d.name||!whole(player.contract)||player.contract<1||player.loan||
   player.coverSlot!=null||player.mood17?.club!==d.from)return false;
  byPlayer.set(d.id,d);
 }
 const keys=['id','from','to','fee','signing','weekly','year','day','start'];
 for(const t of teams){
  const rows=t.deposits14??[];
  if(!Array.isArray(rows)||t.roster.length+(reserved.get(t.id)||0)+rows.length>99)return false;
  let balance=0;
  for(const entry of rows){
   const d=byPlayer.get(entry?.id);
   if(!d||d.to!==t.id||funded.has(d.id)||!keys.every(k=>entry[k]===d[k]))return false;
   balance+=d.fee+d.signing;
   if(!amount(balance))return false;
   funded.add(d.id);
  }
  balance+=t.roster.reduce((n,p)=>n+modWorldLoans.deposit42(p.loan),0);
  if((t.flows?.depot14??0)!==-balance)return false;
 }
 return byPlayer.size===funded.size;
}
// 7 points for every win and -7 for a loss are the base.
// Moving an outcome to EL adds 5, to CL 13. The net win counts
// must jointly fit in the actual number of wins and losses.
function possibleTV44(r){
 const {wins,losses}=r,delta=r.units-7*(wins-losses);
 const low=Math.max(-losses,Math.ceil((delta-5*wins)/13),Math.ceil((delta-5*wins)/8));
 const high=Math.min(wins,Math.floor((delta+5*losses)/13),Math.floor((delta+5*losses)/8));
 // 13 * netCL = delta modulo 5. Take the first admissible count.
 const next=low+((2*delta-low)%5+5)%5;
 return next<=high;
}
function validTV44(w){
 if(w.tvStart44===undefined&&w.tv44===undefined)return true;
 if(w.custom||!w.strength)return false;
 const countries=Object.keys(modWorldCompetitions.initialCo);
 const full=x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===countries.length&&countries.every(c=>Object.hasOwn(x,c));
 if(w.tvStart44!==undefined){
  const values=w.tvStart44;
  if(!full(values)||!countries.every(c=>amount12(values[c]))||
     Math.abs(countries.reduce((sum,c)=>sum+values[c],0)-countries.length)>1e-8)return false;
 }
 if(w.tv44===undefined)return true;
 const table=w.tv44;
 if(!table||table.year!==w.year||w.year<2||!full(table.markets))return false;
 const balance=new Map();
 for(const c of countries){
  const m=table.markets[c];
  if(!m||!finite(m.before)||Math.abs(m.before)>1||!Array.isArray(m.recent)||
    !m.recent.length||m.recent.length>5||m.recent.length>=w.year)return false;
  let year=w.year-m.recent.length,score=0;
  for(const r of m.recent){
   if(!r||r.year!==year++||!natural10(r.games)||!natural10(r.wins)||!natural10(r.losses)||
      r.wins+r.losses>r.games||!Number.isSafeInteger(r.units)||
      r.units>20*r.wins-7*r.losses||r.units<7*r.wins-20*r.losses||!possibleTV44(r))return false;
   score+=r.units/(20*Math.max(9,r.games));
   const b=balance.get(r.year)||{count:0,wins:0,losses:0,units:0,draws:0,mostDecided:0,mostDrawn:0};
   const drawn=r.games-r.wins-r.losses;
   b.count++;b.wins+=r.wins;b.losses+=r.losses;b.units+=r.units;b.draws+=drawn;
   b.mostDecided=Math.max(b.mostDecided,r.wins+r.losses);
   b.mostDrawn=Math.max(b.mostDrawn,drawn);
   balance.set(r.year,b);
  }
  if(m.position!==score/5)return false;
 }
 // Every result has a second party in a different country.
 return [...balance.values()].every(b=>b.count===countries.length&&b.wins===b.losses&&!b.units&&
  b.mostDecided<=b.wins&&b.draws%2===0&&b.mostDrawn<=b.draws/2);
}
function validPrestige36(w){
 if(w.prestige36==null)return true;
 const {initial,legacy,from}=w.prestige36;
 const rows=data=>data&&typeof data==='object'&&!Array.isArray(data)&&
  Object.entries(data).every(([id,a])=>/^c[0-9]+$/.test(id)&&Array.isArray(a)&&a.length===4&&
   a.every(x=>Number.isFinite(x)&&x>=0&&x<=100));
 return typeof legacy==='boolean'&&whole(from)&&from>=1&&from<=w.year&&rows(initial)&&
  w.history.every(h=>h&&(h.prestige36==null||rows(h.prestige36)));
}
// Outstanding proposals can lose their financial backing before an answer.
// Validate their identity and terms, never recreate the negotiation on load.
function validSummer42(w,teams,reserved){
 const signed=w.summer42??[],pending=w.preBids42??[];
 // A bid may have disappeared or the player may already have moved
 // during a manual pause. Only the original employer and IDs persist.
 if(w.closingReview42!=null&&(w.finished||w.custom||w.day!==end16(w)||
    !Array.isArray(w.closingReview42)||w.closingReview42.some(x=>!Array.isArray(x)||x.length!==2||
     typeof x[0]!=='string'||!Object.hasOwn(w.teams,x[0])||!Array.isArray(x[1])||x[1].some(id=>typeof id!=='string'))))return false;
 if(!Array.isArray(signed)||!Array.isArray(pending))return false;
 if(!signed.length&&!pending.length)return true;
 if(w.custom||w.finished&&pending.length||w.day>end16(w)||w.day<Math.ceil(end16(w)/2))return false;
 const seen=new Set(),offers=new Map(),jobs=new Map();
 const club=id=>typeof id==='string'&&(Object.hasOwn(w.teams,id)?w.teams[id]:modWorldAbroad.employer42(w,id));
 const valid=(x,sign,signed=false)=>{
  if(!x||!natural10(x.day)||x.day<Math.ceil(end16(w)/2)||x.day>w.day||x.year!==w.year||
    typeof x.id!=='string'||typeof x.name!=='string'||x.from===x.to||x.loan||!natural10(x.role)||x.role>7||
    ![1,2,3,4].includes(x.years)||!finite(x.weekly)||x.weekly<=0||x.weekly>100000||Math.round(x.weekly*1000)/1000!==x.weekly||
    !natural10(sign)||!Number.isSafeInteger(sign*1000)||seen.has(x.id))return false;
  const from=club(x.from),to=club(x.to),p=from?.roster?.find(p=>p.id===x.id);
  if(!to||to.insolvent22)return false;
  if(Object.hasOwn(x,'pact49')||Object.hasOwn(x,'pactFrom49')){
   const author=x.pactFrom49;
   if(to.outside42||!modWorldPlayerDialogue.pactKinds49.includes(x.pact49)||
      typeof x.by32!=='string'||!x.by32||typeof author?.owner!=='boolean'||typeof author.name!=='string'||!author.name||
      Object.hasOwn(author,'ended')&&(!signed||author.owner||author.ended!==true))return false;
  }
  if(signed&&!p&&from?.insolvent22){
   // A previous employer's estate must identify this exact release.
   // An unsigned offer or a player simply missing from a club never qualifies.
   const released=w.free.find(a=>a?.id===x.id);
   return !!released&&released.name===x.name&&released.contract===0&&!released.loan&&
    released.free20===w.year&&released.prior20?.exit42==='insolvent'&&
    released.prior20.club===x.from&&released.prior20.year===w.year&&
    Array.isArray(w.estates22)&&w.estates22.some(e=>e?.id===x.from&&e.year===w.year&&
     e.day>=x.day&&e.day<=w.day&&Array.isArray(e.released11)&&e.released11.includes(x.id));
  }
  return !!p&&p.contract===1&&!p.loan&&!p.young42&&p.coverSlot==null&&
   !p.terms20?.extend&&p.name===x.name&&p.mood17?.club===x.from;
 };
 for(const x of signed){
  if(!valid(x,x?.signing,true)||x.fee!==0||x.start!==end16(w)+1||x.summer42!==true||
     w.forward14?.some(o=>o.id===x.id))return false;
  seen.add(x.id);jobs.set(x.to,(jobs.get(x.to)||0)+1);
 }
 for(const x of pending){
  if(!valid(x,x?.sign)||x.fee!=null||x.summer42!=null||!natural10(x.due)||x.due<w.day||x.due>end16(w))return false;
  if(!offers.has(x.id))offers.set(x.id,{due:x.due,buyers:new Set()});
  const group=offers.get(x.id);
  if(group.due!==x.due||group.buyers.has(x.to))return false;
  group.buyers.add(x.to);
 }
 return teams.every(t=>t.roster.length+(reserved.get(t.id)||0)+(t.deposits14?.length||0)+(jobs.get(t.id)||0)<=99);
}
// Older editions kept only the rolling scores. Never supply invented
// past ranks when a year predates the archived final tables.
function validCountries44(w){
 const names=Object.keys(modWorldCompetitions.initialCo);
 const full=ids=>Array.isArray(ids)&&ids.length===names.length&&new Set(ids).size===names.length&&ids.every(c=>names.includes(c));
 const number=x=>finite(x)&&x>=0&&Number.isSafeInteger(Math.round(x*1000));
 if(!Array.isArray(w.co)||!w.co.length||!w.co.slice(-5).every(row=>row&&names.every(c=>number(row[c]))))return false;
 if(w.euOrder11!=null&&!full(w.euOrder11))return false;
 return w.history.every(h=>h&&(h.countries44===undefined||(
  Array.isArray(h.countries44)&&full(h.countries44.map(r=>r?.[0]))&&
  h.countries44.every((r,i,a)=>Array.isArray(r)&&r.length===6&&number(r[1])&&(!i||a[i-1][1]>=r[1])&&
   (r[2]===null||number(r[2]))&&r.slice(3).every(n=>Number.isSafeInteger(n)&&n>=0)))));
}
function validFriendlyRequests(w){
 if(w.friendlyRequests===undefined)return true;
 const list=w.friendlyRequests;
 if(!Array.isArray(list)||list.length>Object.keys(w.teams).length)return false;
 const seen=new Set([w.club,w.invitation?.club]);
 const date=x=>Number.isSafeInteger(x?.day)&&x.day>=2&&x.day<=156&&typeof x.away==='boolean';
 for(const x of list){
  if(!date(x)||w.custom||w.unemployed20||w.finished||!/^c[0-9]+$/.test(x.club)||!w.teams[x.club]||
     seen.has(x.club)||x.day<=w.day||x.origin&&(!date(x.origin)||x.origin.club!==x.club))return false;
  seen.add(x.club);
  if(x.due!=null){
   if(!Number.isSafeInteger(x.due)||x.due<w.day||x.due>w.day+1||x.due>=x.day||x.until!=null)return false;
  }else if(!x.origin||x.until!==x.day-1||typeof x.reason!=='string'||x.reason.length>120)return false;
 }
 return true;
}
// settle27 adds a weight in (0,1) and a signed fraction of that weight.
// Both decay together. Four-decimal rounding can leave two zeroes after
// a very early forced exit. Allow floating point drift, never a full unit.
function validLoanLinks49(w,t){
 const links=t.loanLinks27;
 if(links==null)return true;
 if(typeof links!=='object'||Array.isArray(links))return false;
 for(const [id,r] of Object.entries(links)){
  if(id===t.id||!/^c[0-9]+$/.test(id)||!Object.hasOwn(w.teams,id)&&w.defunct22?.[id]?.id!==id||
     !Array.isArray(r)||r.length!==4)return false;
  const [year,sum,mass,count]=r;
  if(!natural10(year)||!year||year>w.year||!natural10(count)||!count||!finite(sum)||!amount12(mass))return false;
  const drift=Math.min(1e-8,4*Number.EPSILON*mass);
  if(Math.abs(sum)>mass+drift||mass>count+drift)return false;
 }
 return true;
}
// A missing clock identifies an older save or a fresh morning.
function validClock346(w){
 const time=m=>Number.isSafeInteger(m)&&m>=540&&m<1440;
 if(w.minute346!==undefined&&!time(w.minute346))return false;
 if(w.post346!==undefined&&(!Array.isArray(w.post346)||w.post346.length>64||
   !w.post346.every(p=>p&&[720,960].includes(p.at)&&p.at>(w.minute346??540)&&
     typeof p.msg==='string'&&(p.club===null||typeof p.club==='string'))))return false;
 const later=o=>o?.at346===undefined||o.due===w.day&&(time(o.at346)||o.at346===1440)&&o.at346>(w.minute346??540);
 const valid=list=>Array.isArray(list)&&list.every(o=>later(o)&&(o?.at346===undefined||o.state==='open'));
 return valid(w.offers)&&valid(w.teams[w.owner21?.active]?.offers22??[])&&
  (w.friendlyRequests??[]).every(x=>later(x)&&x.at346!==1440);
}
function validWorld(w){
 if(w?.v!==1||typeof w.id!=='string'||!w.id.startsWith('ssl-')||!w.teams?.[w.club]||
 !whole(w.year)||w.year<1||!whole(w.day)||w.day<0||!Array.isArray(w.fixtures)||!Array.isArray(w.history)||!validTV44(w)||!validFriendlyRequests(w)||!validClock346(w)||!modWorldMarket.partners49.valid(w)||!modWorldLoans.validRequests49(w)||
 !Array.isArray(w.news)||!w.news.every(n=>n&&typeof n.msg==='string'&&
  (n.minute346===undefined||natural10(n.minute346)&&n.minute346>=540&&n.minute346<1440)&&
  (n.office32==null||typeof n.office32==='string')&&
  (n.match32==null||typeof n.match32==='string')&&
  (n.owner32==null||n.owner32===true&&!!n.office32)&&
  (n.intake49==null||!!n.office32&&(n.intake49==='trainer'||n.intake49==='owner'&&n.owner32===true))&&
  (n.medical32==null||n.medical32===true)&&
  (n.depot49==null||Array.isArray(n.depot49)&&n.depot49.length===2&&
   n.depot49.every(id=>typeof id==='string'&&id&&!id.includes(':')))&&
  (n.rentRequest49==null||!!n.office32&&Array.isArray(n.rentRequest49)&&n.rentRequest49.length===2&&
   n.rentRequest49.every(id=>typeof id==='string'&&id&&!id.includes(':')))&&
  (n.bid49==null||Array.isArray(n.bid49)&&n.bid49.length===6&&
   n.bid49.slice(0,3).every(id=>typeof id==='string'&&id)&&
   natural10(n.bid49[3])&&natural10(n.bid49[4])&&typeof n.bid49[5]==='boolean'))||
 !Array.isArray(w.offers)||!Array.isArray(w.free)||!w.formationBook||!validPrestige36(w))return false;
 const teams=Object.values(w.teams);
 for(const t of teams){
  const g=t?.objective45;
  if(g!=null&&(!whole(g.year)||g.year<1||g.year>w.year||!whole(g.target)||g.target<1||
    !['rank','points','up','stay','europe'].includes(g.type)||g.target>(g.type==='rank'?8:g.type==='points'?42:1)))return false;
  const c=t?.preAcademy42;
  if(c!=null&&(!four12(c,amount12)||!natural10(c[0])||!natural10(c[1])||!natural10(c[3])||
    c[0]>w.year||c[1]>366||c[2]>c[1]+1e-6||c[3]>366))return false;
 }
 if(w.custom){
  if(!Array.isArray(w.custom)||![4,6,8].includes(w.custom.length)||new Set(w.custom).size!==w.custom.length||
  teams.length!==w.custom.length||!w.custom.every(id=>w.teams[id]))return false;
 }else if(!modWorldDeals.validOwner21(w,teams)||!validCountries44(w)||!w.elo||!w.strength||!w.pyramid||!Array.isArray(w.euroGroups)||!Array.isArray(w.natGroups))return false;
 if(!teams.every(t=>t&&w.teams[t.id]===t&&/^c[0-9]+$/.test(t.id)&&typeof t.name==='string'&&whole(t.division)&&
 t.division>=0&&t.division<=4&&finite(t.manager)&&finite(t.prestige)&&finite(t.cash)&&Array.isArray(t.roster)&&
 (!w.custom||t.roster.length>=5)&&t.roster.length<=99&&
 (!t.intake14||natural10(t.intake14.year)&&Array.isArray(t.intake14.players)&&t.intake14.players.every(p=>validPlayer(p)&&p.contract>=1&&p.week17>0&&!p.loan&&(!p.race29||Number.isInteger(p.race29.due)&&p.race29.due>=0&&p.race29.due<=end16(w)&&Array.isArray(p.race29.offers)&&new Set(p.race29.offers.map(o=>o.club)).size===p.race29.offers.length&&p.race29.offers.every(o=>(w.teams[o.club]||modWorldAbroad.employer42(w,o.club))&&[1,2,3,4].includes(o.years)&&Number.isFinite(o.weekly)&&o.weekly>0&&o.weekly<=100000))))&&t.roster.every(validPlayer)))return false;
 const validContact45=(p,school)=>{
  const c=p.contact45;
  if(c==null)return true;
  return !w.custom&&school&&c.school===school&&c.year===w.year&&
   Array.isArray(c.clubs)&&c.clubs.length>0&&new Set(c.clubs).size===c.clubs.length&&
   c.clubs.every(id=>typeof id==='string'&&Object.hasOwn(w.teams,id))&&
   (c.after===undefined?w.day>=164:w.day<=26&&['stay','free','outside'].includes(c.after));
 };
 const validInvitations44=race=>{
  if(!race)return true;
  const known=id=>typeof id==='string'&&Object.hasOwn(w.teams,id);
  if(race.invited42!=null&&!known(race.invited42))return false;
  if(Array.isArray(race.offers)&&race.offers.some(o=>o?.byOwner49!=null&&
    (o.byOwner49!==true||o.owner42!==true||o.coach42!=null||!known(o.club))))return false;
  return race.also44===undefined||race.contacted42===true&&known(race.invited42)&&
   known(race.also44)&&race.also44!==race.invited42&&Array.isArray(race.offers)&&race.offers.length>0;
 };
 if(w.youthReply42!=null){
  if(w.custom||w.finished||!Array.isArray(w.youthReply42)||!w.youthReply42.length)return false;
  const pending=new Set();
  for(const entry of w.youthReply42){
   if(!Array.isArray(entry)||entry.length!==2||entry.some(x=>typeof x!=='string'))return false;
   const [school,id]=entry,origin=w.teams[school]||modWorldAbroad.employer42(w,school),group=origin?.intake14;
   const race=group?.players.find(p=>p.id===id)?.race29;
   if(!race||race.due!==w.day||group.year!==w.year||pending.has(id)||!race.contacted42||!race.invited42||
    !validInvitations44(race)||!Array.isArray(race.offers)||!race.offers.length||
    race.offers.some(o=>!o||talent29.invitations44(race).includes(o.club)&&!talent29.approval42(w,origin,o)))return false;
   pending.add(id);
  }
 }
 for(const t of teams){
  const recovery=t.policy21?.recovery44;
  if(recovery!==undefined&&(t.id!==w.owner21?.active||!natural10(recovery)||recovery<1||recovery>w.year))return false;
  const mandate=t.policy21?.youth42;
  if(mandate!=null&&(t.id!==w.owner21?.active||mandate.scope!=='school'||typeof mandate.coach!=='string'||
   !natural10(mandate.day)||!natural10(mandate.year)||mandate.year>w.year))return false;
  const places=t.intake14?.plans49;
  if(places!=null&&(w.custom||typeof places!=='object'||Array.isArray(places)||t.intake14.year!==w.year||
    Object.entries(places).some(([id,action])=>!['invite','release'].includes(action)||!t.intake14.players.some(p=>p.id===id))))return false;
  if(t.intake14?.players.some(p=>p.race29?.offers.some(o=>o.owner42!=null&&o.owner42!==true||
    o.coach42!=null&&(typeof o.coach42!=='string'||o.owner42||o.club!==t.id))))return false;
  if(t.roster.some(p=>p.contact45!=null)||t.intake14?.players.some(p=>!validInvitations44(p.race29)||!validContact45(p,t.id)))return false;
  if(w.custom&&!modCoreFormations.validBook18({id:String(t.formSeed),book18:t.customBook18}))return false;
  if(!validLoanLinks49(w,t))return false;
  if(!Array.isArray(t.roster)||t.roster.some(p=>p?.rentList49!=null&&
      (p.rentList49.year!==w.year||p.rentList49.club!==t.id||p.loan)))return false;
  const order=[t.captain21,t.vice14,t.third14].filter(Boolean);
  if(!order.every(id=>typeof id==='string')||new Set(order).size!==order.length)return false;
 }
 if(w.training&&!validSlots49(w.training))return false;
 if(w.training?.year!=null&&!validCourse12(w,w.teams[w.training.club],w.training))return false;
 if(!teams.every(t=>validCourse12(w,t,t.course12)&&!(t.course12&&w.training?.club===t.id)))return false;
 if(!teams.every(t=>validBank10(w,t))||!validProjects(w,teams)||!validEstates11(w)||!validControl11(w,teams))return false;
 if(!Array.isArray(w.inbox28??[])||!Array.isArray(w.tenders28??[])||!Array.isArray(w.pitches28??[]))return false;
 const safe28=n=>Number.isSafeInteger(n)&&n>=0&&Number.isSafeInteger(n*1000);
 // Earlier public listings did not store their audience. A corrupt
 // private introduction must never become public on import.
 for(const row of Object.values(w.saleListings||{})){
  if(!row||typeof row!=='object')return false;
  if(!Object.hasOwn(row,'target49')&&!Object.hasOwn(row,'answered49'))continue;
  const {target49:id,owner,season,ask,day,answered49:reply}=row;
  if(typeof id!=='string'||!id||id===owner||!Object.hasOwn(w.teams,owner)||
    (!Object.hasOwn(w.teams,id)&&!(id.startsWith('ext')&&w.globe20?.nations?.['n'+id.slice(3)]?.employer42?.id===id))||
    season!==w.year||!safe28(ask)||!Number.isInteger(day)||day<0||day>w.day||
    Object.hasOwn(row,'answered49')&&(!Number.isInteger(reply)||reply<day||reply>w.day))return false;
 }
 const owner=w.teams[w.owner21?.active],desk=owner?.desk42;
 if(desk&&(!Array.isArray(desk.inbox28??[])||!Array.isArray(desk.watchlist??[])||!Array.isArray(desk.reports15??[])||
  !Array.isArray(desk.pitches28??[])||[desk.incoming,...desk.inbox28||[]].some(o=>o&&o.owner!==owner.id)))return false;
 const offers=[w.offers,...teams.map(t=>t.offers22??[])];
 for(const list of offers)if(!Array.isArray(list)||new Set(list.map(o=>o?.id)).size!==list.length||
  list.some(o=>!o||typeof o.id!=='string'||!safe28(o.bid)||!safe28(o.signing??0)||!safe28(o.ask??0)||
    o.years!=null&&![1,2,3,4].includes(o.years)||
    o.lowOpening49!==undefined&&typeof o.lowOpening49!=='boolean'||
    !safe28(o.flags?.sign28??0)||!prices42(o.flags)||o.week17>100000||
    Object.keys(modWorldPlayerDialogue.extras).some(k=>o.flags?.[k]!=null&&typeof o.flags[k]!=='boolean'&&!modWorldPlayerDialogue.premium49(o.flags[k]))||
    o.personal17!=null&&(!finite(o.personal17)||o.personal17<=0||o.personal17>100000)))return false;
 if(w.incoming&&!safe28(w.incoming.price))return false;
 if([w.incoming,...w.inbox28||[],desk?.incoming,...desk?.inbox28||[]].some(o=>o?.lowOpening49!==undefined&&typeof o.lowOpening49!=='boolean'))return false;
 if([w.incoming,...w.inbox28||[],desk?.incoming,...desk?.inbox28||[]].some(o=>o?.dependent49!=null&&
    (o.dependent49!==true||!o.deal17||o.until>Math.min(w.day+7,w.day<=26?26:end16(w)))))return false;
 if([w.incoming,...w.inbox28||[],desk?.incoming,...desk?.inbox28||[]].some(o=>o&&Object.hasOwn(o,'sellOn')&&![0,10,20].includes(o.sellOn)))return false;
 if(w.awaitSale49!=null){
  if(!Array.isArray(w.awaitSale49)||w.awaitSale49.some(x=>!x?.deal||x.loan||!natural10(x.day)||x.day>w.day||
    x.day>26&&x.day<164||
    !natural10(x.due)||x.day>x.due||x.due>x.until||x.until>Math.min(x.day+7,x.day<=26&&x.owner!=='free'?26:end16(w))||
    x.year!==w.year||!safe28(x.fee)||x.owner==='free'&&x.fee!==0||![0,10,20].includes(x.sellOn)))return false;
  if(new Set(w.awaitSale49.map(x=>x.buyer)).size!==w.awaitSale49.length)return false;
 }
 if(w.tenders28?.some(x=>!x?.deal||!natural10(x.due)||x.year!==w.year||x.due>x.until||![0,10,20].includes(x.sellOn)))return false;
 for(const o of [...w.incoming?.deal17?[w.incoming]:[],...w.inbox28||[],...desk?.incoming?[desk.incoming]:[],...desk?.inbox28||[],...w.tenders28||[],...w.awaitSale49||[]]){
  const d=o?.deal||o?.deal17;
  if(!o||!d||!Object.hasOwn(w.teams,o.buyer)&&!(o.owner==='free'&&o.fee===0&&w.tenders28?.includes(o)&&modWorldAbroad.employer42(w,o.buyer))||o.owner!=='free'&&!Object.hasOwn(w.teams,o.owner)||o.owner===o.buyer||
     typeof o.id!=='string'||!natural10(o.until)||!safe28(o.price??o.fee)||!finite(d.weekly)||d.weekly<=0||d.weekly>100000||!safe28(d.fee)||
     ![1,2,3,4].includes(d.years)||!natural10(d.role)||d.role>7||!clauses28(d.options20||{}))return false;
 }
 if(w.offers.some(o=>o.week17!=null&&(!finite(o.week17)||o.week17<=0||!whole(o.role17)||o.role17<0||o.role17>7)))return false;
 if(w.offers.some(o=>o.sellOn!=null&&![0,10,20].includes(o.sellOn)))return false;
 if(w.expiring42!=null&&(!Array.isArray(w.expiring42)||w.expiring42.some(b=>!b||typeof b.id!=='string'||typeof b.name!=='string'||
   ![w.year,w.year-Number(w.day===0)].includes(b.year)||!natural10(b.day)||b.day<=26||b.fee!==0||!safe28(b.sign)||
   !finite(b.weekly)||b.weekly<=0||b.weekly>100000||![1,2,3,4].includes(b.years)||!natural10(b.role)||b.role>7||
   !b.expiry||!modWorldAbroad.employer42(w,b.from)||!(w.teams[b.to]||b.from!==b.to&&modWorldAbroad.employer42(w,b.to)))))return false;
 if(w.crossBids42!=null&&(!Array.isArray(w.crossBids42)||w.crossBids42.some(b=>!b||typeof b.id!=='string'||
   b.year!==w.year||!natural10(b.due)||!natural10(b.day)||b.day>b.due||b.due>end16(w)||!safe28(b.fee)||!safe28(b.sign)||
   !finite(b.weekly)||b.weekly<0||b.weekly===0&&!(b.loan===true&&b.share===0)||![1,2,3,4].includes(b.years)||!natural10(b.role)||b.role>7||
   typeof b.authorized!=='boolean'||!(b.loan?[0,.5,.75,1]:[1]).includes(b.share)||
   b.loan&&!w.teams[b.from]&&!w.teams[b.to]&&(
    b.loan!==true||!b.authorized||b.years!==1||b.sign!==0||b.due>26||b.option!=null||
    b.must28||b.purchase42||b.agreed17||b.pact27||b.end42!=null)||
   !(w.teams[b.from]&&modWorldAbroad.employer42(w,b.to)||(w.teams[b.to]||b.to!==b.from&&modWorldAbroad.employer42(w,b.to))&&modWorldAbroad.employer42(w,b.from)))))return false;
 const reserved=new Map(),foreignLoans=new Map();
 for(const n of Object.values(w.globe20?.nations||{})){
  if(n?.depth21!=null&&!Array.isArray(n.depth21))return false;
  for(const p of n?.depth21||[])if(p?.loan){
   const l=p.loan,c=p.sellOn;
   const parent=modWorldAbroad.employer42(w,l.owner);
   if(parent){
    // An external season loan has a single employment record. Its wage
    // reservation must refer to the same player, salary and start date.
    if(parent===n.employer42||!Array.isArray(parent.outgoing42)||c||!validPlayer({...p,mood17:l.paused17}))return false;
    if(p.mood17?.club!==n.employer42?.id||l.outside42!==true)return false;
    foreignLoans.set(p.id,p);
   }
   if(!n.employer42||p.young42||p.contract<2||!l.outside42||l.abroad44!==true||!parent&&!Object.hasOwn(w.teams,l.owner)||
      l.year!==w.year||!natural10(l.start)||l.start>w.day||l.start>26||!safe28(l.fee)||![0,.5,.75,1].includes(l.share)||
      l.option!==null||l.must28||l.purchase42||l.agreed17||l.pact27||l.end42!=null||l.paused17?.club!==l.owner||
      c&&(![10,20].includes(c.percent)||!natural10(c.price)||!Object.hasOwn(w.teams,c.club)||c.holder!==l.owner))return false;
   reserved.set(l.owner,(reserved.get(l.owner)||0)+1);
  }
 }
 for(const t of teams)for(const p of t.roster){
  const c=p.sellOn;
  if(c&&(![10,20].includes(c.percent)||!whole(c.price)||c.price<0||!Object.hasOwn(w.teams,c.club)||c.holder!==(p.loan?.owner||t.id)))return false;
  const l=p.loan;if(!l)continue;
  const a=l.pact27;
  if(!modWorldLoans.valid42(l))return false;
  const paused=l.paused17?.promise20;
  if(modWorldDeals.relations21.matchPact49(paused)&&
    (l.paused17.club!==l.owner||!natural10(paused.left)||!paused.left||!amount12(paused.total)||
     paused.kind==='minutes'&&(!amount12(paused.goal)||!paused.goal)))return false;
  if(l.end42!=null&&(p.contract!==1||l.outside42||l.option!=null||l.must28||l.purchase42||l.agreed17||
    l.end42!==modWorldLoans.halfLoanEnd42(w)||l.start>=l.end42||w.day>l.end42||w.day===l.end42&&w.prepared===w.day))return false;
  if(p.contract===1&&!l.outside42&&l.end42==null)return false;
  if((l.must28!=null||l.purchase42)&&(l.must28!=null&&l.must28!==true||!a||a.rights!==0||!l.agreed17?.willing||!Number.isSafeInteger(l.option)||l.option<=0||
     !(l.agreed17.weekly>0)||!finite(l.agreed17.weekly)||l.agreed17.weekly>100000||!natural10(l.agreed17.role)||l.agreed17.role>7||
     ![1,2,3,4].includes(l.agreed17.years)||![0,.5,.75,1].includes(l.share)))return false;
  if(a!=null&&(!Number.isInteger(a.rights)||a.rights<0||a.rights>3||!natural10(a.goal)||a.goal>100||
   !rating12(a.start)||!amount12(a.home)||a.home>1||
   a.base!=null&&(!Array.isArray(a.base)||a.base.length!==2||!a.base.every(amount12)||a.base[0]>a.base[1]+1e-6)||
   a.limited!=null&&(!Array.isArray(a.limited)||a.limited.length!==2||!a.limited.every(amount12)||a.limited[0]>a.limited[1]+1e-6)||
   a.pledge!=null&&(!Array.isArray(a.pledge)||a.pledge.length!==3||!a.pledge.every(amount12)||a.pledge[0]>a.pledge[1]+1e-6||a.pledge[2]>100)||
   a.log!=null&&(!Array.isArray(a.log)||a.log.length>4||!a.log.every(x=>Array.isArray(x)&&natural10(x[0])&&[1,2].includes(x[1])&&typeof x[2]==='string'))))return false;
  const external=l.outside42&&typeof l.owner==='string'&&l.owner.startsWith('ext')&&
   w.globe20?.nations?.['n'+l.owner.slice(3)]?.employer42?.id===l.owner;
  if((l.outside42?!external||![0,.5,.75,1].includes(l.share)||l.option!=null||!!l.must28:!Object.hasOwn(w.teams,l.owner))||l.owner===t.id||l.year!==w.year||!whole(l.start)||l.start<0||l.start>w.day||
     !finite(l.fee)||l.fee<0||(l.option!==null&&(!finite(l.option)||l.option<0)))return false;
  if(external)foreignLoans.set(p.id,p);
  reserved.set(l.owner,(reserved.get(l.owner)||0)+1);
 }
 for(const n of Object.values(w.globe20?.nations||{})){
  const owner=n?.employer42;
  if(owner?.outgoing42==null)continue;
  if(!Array.isArray(owner.outgoing42))return false;
  for(const row of owner.outgoing42){
   const p=foreignLoans.get(row?.id),l=p?.loan;
   // Legacy loans to domestic clubs may only have a date on the
   // player's contract. The employer must never pay a phantom wage.
   if(!l||l.owner!==owner.id||row.share!==l.share||row.weekly!==modCorePlayers.wage(p)||
      (l.abroad44||row.start!=null)&&row.start!==l.start)return false;
   foreignLoans.delete(p.id);
  }
 }
 if([...foreignLoans.values()].some(p=>p.loan.abroad44))return false;
 if(!validForward14(w,teams,reserved)||!validSummer42(w,teams,reserved))return false;
 if(!w.free.every(p=>validPlayer(p)&&p.contact45==null))return false;
 if(!w.custom&&w.globe20?.nations){
  const active=new Set([...w.free,...teams.flatMap(t=>[...t.roster,...(t.intake14?.players||[])])].map(p=>p.id));
  for(const [key,n] of Object.entries(w.globe20.nations)){
   if(!n?.depth21)continue;
   const t=n.employer42;
   if(t&&(t.id!=='ext'+key.slice(1)||!t.outside42||!finite(t.cash)||!amount12(t.receipts42)||
     t.schoolFrom!=null&&(!natural10(t.schoolFrom)||t.schoolFrom<1||t.schoolFrom>w.year)||
     !amount12(t.education42)||!amount12(t.reach42)||!t.intake14||t.roster!=null&&t.roster!==n.depth21))return false;
   if(!Array.isArray(n.depth21))return false;
   for(const p of n.depth21){
    if(!validPlayer(p)||typeof p.id!=='string'||active.has(p.id)||p.loan&&!p.loan.abroad44||!validInvitations44(p.race29)||!validContact45(p,p.young42&&t?.id)||
      t&&(!natural10(p.contract)||p.young42&&p.contract>0))return false;
    active.add(p.id);
   }
  }
 }
 if((w.owner21||w.private21)&&!modWorldCoachFinance.validate(w))return false;
 if(!modWorldCoachRecord.study49.valid(w.practice49)||!modWorldEducation.valid(w))return false;
 if(w.mediaWindow44!=null&&(!whole(w.mediaWindow44)||w.mediaWindow44<1||w.mediaWindow44>w.year))return false;
 for(const t of teams)if(t.media44!=null){
  const a=t.media44,money=k=>Number.isFinite(a[k])&&a[k]>=0&&Number.isSafeInteger(Math.round(a[k]*1000))&&Math.round(a[k]*1000)/1000===a[k];
  if(a.club!==t.id||!whole(a.year)||a.year<1||a.year>w.year||a.until!==10||
     !Object.hasOwn(w.strength||{},a.country)||!whole(a.pct)||a.pct<1||a.pct>=100||
     !['advance','lower','base','higher'].every(money)||a.advance<=0||a.advance>a.base||
     !['held','signed','expired','refused','lost','settled'].includes(a.status)||
     a.status==='held'&&(a.year!==w.year||w.mediaWindow44!==w.year||w.day<2||w.day>11)||
     a.status==='signed'&&w.year>a.year+1||
     ['signed','refused','lost','settled'].includes(a.status)&&(!whole(a.day)||a.day<2||a.day>a.until))return false;
 }
 if(w.private21){
  if(!modWorldCoachTalk.validate(w)||!modWorldPlayerDialogue.validate(w))return false;
  const a=w.private21;
  if(!finite(a.cash)||a.cash<0||!finite(a.earned)||a.earned<0||![a.entries,a.years,a.contracts,a.talks,a.promises].every(Array.isArray)||!a.trust||!a.balance||!a.refusals)return false;
  if(a.entries.some(x=>!Array.isArray(x)||!finite(x[3])||!finite(x[4])||x[4]<0))return false;
  for(const d of [a.contract,a.next])if(d&&(!w.teams[d.club]||!whole(d.pay)||d.pay<1||!whole(d.start)||!whole(d.until)||d.start>d.until||!modWorldDeals.moneyTerms21.every(k=>whole(d[k])&&d[k]>=0&&d[k]<=1000000)))return false;
 }
 if(w.globe20){
  const g=w.globe20;
  if(g.interviews32!=null){
   if(!Array.isArray(g.interviews32))return false;
   const answered=new Set();
   for(const row of g.interviews32){
    if(!Array.isArray(row)||row.length!==8)return false;
    const [y,d,key,played,h,a,club,text]=row;
    if(!whole(y)||y<1||y>w.year||!whole(d)||!whole(played)||played<0||played>d||
       y===w.year&&d>w.day||![key,h,a,club,text].every(v=>typeof v==='string'&&v)||
       h===a||club!==h&&club!==a||answered.has(y+'/'+key))return false;
    answered.add(y+'/'+key);
   }
  }
  if(![g.retired,g.bills,g.coaches,g.yearly,g.awards,g.news].every(Array.isArray)||!g.nations||!g.rivals||!g.activity||!teams.every(t=>t.board20&&t.rep20&&t.boss20&&t.culture20))return false;
  const assistants=new Set();
  for(const t of teams)if(t.assistant40!=null){
   const b=t.assistant40;
   if(!b.assistant40||!b.caretaker21||!b.cover11||b.deal21||typeof b.id!=='string'||!b.id||b.id==='me'||
    !whole(b.age)||b.age<1||!whole(b.ageYear40)||b.ageYear40!==w.year||!finite(b.rating)||!finite(b.style)||!modCoreFormations.validBook18(b)||assistants.has(b.id))return false;
   assistants.add(b.id)
  }
  if(assistants.size&&(teams.some(t=>assistants.has(t.boss20.id))||g.coaches.some(b=>assistants.has(b?.id))||
   Object.values(g.nations).some(n=>assistants.has(n?.coach?.id))))return false;
  if(!teams.every(t=>modCoreFormations.validBook18(t.boss20))||!g.coaches.every(modCoreFormations.validBook18)||
   !Object.values(g.nations).every(n=>modCoreFormations.validBook18(n?.coach)))return false;
  if(g.bills.some(b=>!w.teams[b.to]||(!w.teams[b.from]&&!(b.from==='estate22'&&w.estates22?.[b.estate22-1]))||b.from===b.to||!whole(b.amount)||b.amount<=0||!whole(b.year)))return false
 }
 const ids=[...teams.flatMap(t=>[...t.roster,...(t.intake14?.players||[])].map(p=>p.id)),...w.free.map(p=>p.id)];
 if(new Set(ids).size!==ids.length)return false;
 const validTeam=id=>Object.hasOwn(w.teams,id)||!!w.elo&&Object.hasOwn(w.elo,id);
 if(w.nationalCamp?.squads){
  const registered=modWorldInternational.registered42(w),seen=new Set();
  for(const [country,players] of Object.entries(w.nationalCamp.squads)){
   if(!Array.isArray(players)||players.length>9)return false;
   for(const id of players){
    const p=registered.get(id);
    if(seen.has(id)||p?.dual49&&'n'+p.dual49.rep!==country)return false;
    seen.add(id);
   }
  }
 }
 const fixtureIds=new Set();
 return w.fixtures.every(f=>{
  if(!f||f.stats&&!validStats(f.stats)||typeof f.id!=='string'||fixtureIds.has(f.id)||!validTeam(f.h)||!validTeam(f.a)||f.h===f.a||
  !whole(f.day)||f.day<0||(f.sc&&(!Array.isArray(f.sc)||f.sc.length!==2||!f.sc.every(x=>whole(x)&&x>=0))))return false;
  if(modWorldInternational.practice49(f)&&!modWorldInternational.validPractice49(w,f))return false;
  fixtureIds.add(f.id);return true;
 });
}
function validSeries(m){
 const p=m.series,side=x=>x===0||x===1;
 if(!p||!['order','keeper','handoff','aim','rolling','result','done'].includes(p.stage)||!Array.isArray(p.orders)||p.orders.length!==2||
 !p.orders.every((a,s)=>Array.isArray(a)&&a.length>0&&a.length===m.on?.[s]?.filter(k=>!m.teams?.[s]?.roster?.[k]?.out21).length&&new Set(a).size===a.length&&a.every(k=>whole(k)&&k>=0&&k<5&&!m.teams?.[s]?.roster?.[m.on?.[s]?.[k]]?.out21))||
 !Array.isArray(p.ready)||p.ready.length!==2||!Array.isArray(p.attempts)||!Array.isArray(p.goals)||p.goals.length!==2)return false;
 return p.attempts.every(a=>a&&side(a.side)&&typeof a.result==='string'&&typeof a.player==='string')&&
 p.goals.every((n,s)=>n===p.attempts.filter(x=>x.side===s&&x.result==='Raak').length)&&
 (p.stage==='order'||[p.striker,p.goalie].every(k=>whole(k)&&k>=0&&k<10));
}
function validSavedMatch(s,w){
 const f=w.fixtures.find(x=>x.id===s.fid),m=s.m;
 return f&&!f.sc&&!m?.relaxedAim&&!m?.practice&&(!m?.stats||validStats(m.stats))&&s.worldId===w.id&&s.year===w.year&&m&&[0,1].includes(m.turn)&&
 ['aim','rolling','break','penalties','done'].includes(m.phase)&&(!m.series||validSeries(m))&&(m.phase!=='penalties'||!!m.series)&&Array.isArray(s.controls)&&(modWorldDeals.ownerMatch21(w,f)?(!s.controls.length||s.controls.length===1&&s.controls[0]===(f.h===w.owner21.active?0:1)&&(w.unemployed20||![f.h,f.a].includes(w.club))):s.controls.length===1&&s.controls[0]===(f.h===w.club||f.h===w.coach?0:1))&&Array.isArray(m.score)&&m.score.length===2&&m.score.every(x=>whole(x)&&x>=0)&&
 Array.isArray(m.teams)&&m.teams.length===2&&m.teams[0].id===f.h&&m.teams[1].id===f.a&&
 m.teams.every((t,side)=>Array.isArray(t.roster)&&t.roster.every(validPlayer)&&Array.isArray(m.on?.[side])&&m.on[side].length===5&&
 new Set(m.on[side]).size===5&&m.on[side].every(i=>whole(i)&&!!t.roster[i]))&&
 Array.isArray(m.board)&&m.board.length===11&&m.board.every((b,i)=>b&&b.side===(i<5?0:i<10?1:-1)&&
 ['x','y','vx','vy','r','m'].every(k=>finite(b[k]))&&b.r>0&&b.m>0);
}
function validPlans21(m){
 if(m.pending21!=null&&(!Array.isArray(m.pending21)||m.pending21.length!==2||m.pending21.some(i=>i&&(!modCoreFormations.legal(i.points)||typeof i.name!=='string'))))return false;
 if(m.active21!=null&&(!Array.isArray(m.active21)||m.active21.length!==2||m.active21.some(i=>!i||!modCoreFormations.legal(i.points))))return false;
 if(m.series&&['handoff','aim','rolling'].includes(m.series.stage)){
  const p=m.series;
  if(!finite(p.keeper)||Math.abs(p.keeper)>1||p.delay21!=null&&(!whole(p.delay21)||p.delay21<0||p.delay21>41))return false;
 }
 return true;
}
// Treat imported text as data before migrations or record lookups. The
// UI must still escape output, including ordinary quotes and ampersands.
// User-defined formation names can contain comparisons such as Laag<Hoog.
const backupMarkup=/\x00|<[!/?]|<[A-Za-z][^<>]*>|<[A-Za-z][\w:.-]*\s+[\w:.-]+\s*=/;
// A user may have typed literal markup as the name of a formation.
// Allow only those exact slots, rendered with esc or textContent. A
// historical name can outlive the formation in the user's library.
function formationTitles({w,match,report}){
 const fields=new WeakMap(),{goodName,ownShapes,lineupNames}=modWorldLineups;
 function label(row,points,key='name'){
  const title=row?.[key];
  if(typeof title==='string'&&backupMarkup.test(title)&&goodName(title)&&modCoreFormations.legal(points))fields.set(row,key);
 }
 const plan=p=>label(p,p?.points);
 function opening(pair){
  if(Array.isArray(pair)&&pair.length===2)fields.set(pair,true);
 }
 function details(r){
  opening(r?.opening23);
  r?.shapes23?.forEach(plan);
 }
 function recorded(shot){
  const pair=shot?.plans49;
  if(Array.isArray(pair)&&pair.length===2)pair.forEach(plan);
 }
 function fixture(f){
  if(Array.isArray(f.film21))for(const entry of f.film21)recorded(entry?.[0]);
  plan(f.start17);opening(f.summary23?.[1]);details(f.analysis21);
  // Raw JSON reports also exist. Validate their decoded contents below.
  if(typeof f.packed23==='string')fields.set(f,'packed23');
 }
 function team(t){
  label(t,t.formation,'shapeName22');
  lineupNames.forEach((_,i)=>{const a=t.lineups?.[i];label(a,a?.formation)});
 }
 if(w){
  const names=new Set(Object.keys(ownShapes(w)));
  fields.set(w.formationBook,names);
  if(w.formationPlayers22&&!Array.isArray(w.formationPlayers22))fields.set(w.formationPlayers22,names);
  if(Array.isArray(w.stars17))fields.set(w.stars17,names);
  const m=match?.m;
  Object.values(w.teams).forEach(team);
  m?.teams?.forEach(team);
  for(const plans of [m?.active21,m?.pending21,m?.shapeEvents21])plans?.forEach(plan);
  opening(m?.opening23);
  recorded(m?.currentShot);recorded(m?.lastShot);
  if(Array.isArray(m?.shots20))m.shots20.forEach(recorded);
  w.fixtures.forEach(fixture);
  for(const h of w.history){
   h.reports?.forEach(fixture);
   for(const line of h.scores||[])opening(line[12]?.[2]?.[1]);
  }
 }
 details(report);
 return fields;
}
function validBackupData(value,titles,depth=0){
 if(depth>64)return false;
 if(value==null||typeof value==='boolean')return true;
 if(typeof value==='number')return Number.isFinite(value);
 if(typeof value==='string')return !backupMarkup.test(value);
 if(Array.isArray(value)){
  for(const item of value)if(!validBackupData(item,titles,depth+1)){
   const names=titles?.get(value);
   if(!(names===true?modWorldLineups.goodName(item):names instanceof Set&&names.has(item)))return false;
  }
  return true;
 }
 if(typeof value!=='object')return false;
 if(typeof value.id==='string'){
  if(!/^[a-zA-Z0-9._-]{1,128}$/.test(value.id)||Object.hasOwn(Object.prototype,value.id)||value.id==='prototype')return false;
  if(Object.hasOwn(value,'name')&&(typeof value.name!=='string'||!value.name.trim()))return false;
  // Same alphabet and length as the manager's profile editor.
  if(value.profileName34!=null&&(typeof value.profileName34!=='string'||!/^\p{L}[\p{L}\p{M} .’'\-]{0,47}$/u.test(value.profileName34)))return false;
 }
 const slot=titles?.get(value);
 for(const key of Object.keys(value)){
  if(Object.hasOwn(Object.prototype,key)||key==='prototype')return false;
  if(backupMarkup.test(key)&&!(slot instanceof Set&&slot.has(key)))return false;
  if(slot!==key&&!validBackupData(value[key],titles,depth+1))return false;
 }
 return true;
}
function validBackupReports(w){
 const {validReport,unpackReport23}=modCoreMatchStats;
 function complete(f){
  if(!f||f.analysis21!=null&&!validReport(f.analysis21))return false;
  if(!Object.hasOwn(f,'packed23'))return true;
  if(typeof f.packed23!=='string'||f.packed23.length>4_000_000)return false;
  const report=unpackReport23(f.packed23);
  return validReport(report)&&validBackupData(report,formationTitles({report}));
 }
 // Also open the nested JSON that the player archive reads on demand.
 for(const row of w.globe20?.retired||[]){
  if(!Array.isArray(row))return false;
  if(row.length>=10&&(typeof row[9]!=='string'||!validBackupData(parseBackupPart(row[9],false))))return false;
 }
 return w.fixtures.every(f=>f.day<=(w.calendar16?end16(w):320)&&complete(f))&&
  w.history.every(h=>Number.isSafeInteger(h?.year)&&h.year>0&&h.year<w.year&&
  (h.reports==null||Array.isArray(h.reports)&&h.reports.every(complete)));
}
function validBackupSchedule(w){
 // Old exports have no inventory. Derive the entire draw independently
 // so that a missing club or division cannot look like a smaller league.
 const draws=new Map(),seen=new Set();
 let expected=0;
 function draw(code,ids){
  draws.set(code,new Set(ids));
  expected+=ids.length*(ids.length-1);
 }
 if(w.custom){
  if(!w.custom.every(id=>Object.hasOwn(w.teams,id)))return false;
  draw('',w.custom);
 }else{
  const {initialCo,division}=modWorldCompetitions;
  for(const c of Object.keys(initialCo))for(let d=0;d<4;d++){
   // At season close the table belongs to the season just played,
   // even when next season's promotions are already reflected in teams.
   const table=w.finished&&w.pyramid?.[c]?.[d];
   const ids=Array.isArray(table)?table.filter(id=>w.teams[id]?.withdrawn22!==w.year):division(w,c,d);
   draw(c+'/'+d,ids);
  }
 }
 // Never expand a large, damaged participant list into all possible pairs.
 if(expected>w.fixtures.length)return false;
 for(const f of w.fixtures){
  if(w.custom?f.type!=='custom':f.type!=='league'||f.withdrawn22)continue;
  const code=w.custom?'':f.code,ids=draws.get(code),pair=code+'/'+f.h+'/'+f.a;
  if(!ids?.has(f.h)||!ids.has(f.a)||seen.has(pair))return false;
  seen.add(pair);
 }
 return seen.size===expected;
}
const careerId=id=>typeof id==='string'&&/^ssl-[a-zA-Z0-9._-]{1,124}$/.test(id);
// A damaged menu label is recoverable if the indexed reports still pass.
function usableSummary(key,m){
 return careerId(key)&&m?.id===key&&Number.isSafeInteger(m.year)&&typeof m.club==='string'&&
  (m.revision44==null||natural10(m.revision44));
}
function validBackupWorld(data,newId){
 const w=data?.w;
 return data?.format==='ssl-backup-1'&&careerId(newId)&&careerId(w?.id)&&!Object.hasOwn(w,'packed20')&&!Object.hasOwn(w,'reportDays')&&
  Number.isSafeInteger(w.seed)&&w.seed>=0&&typeof w.club==='string'&&w.teams&&Object.hasOwn(w.teams,w.club)&&
  Number.isSafeInteger(w.year)&&Number.isFinite(epoch16(w))&&w.day<=(w.calendar16?end16(w):320)&&
  w.formationBook&&typeof w.formationBook==='object'&&!Array.isArray(w.formationBook)&&
  validBackupData(data,formationTitles({w,match:data.match}))&&validWorld(restartSave10(w))&&
  validBackupSchedule(w)&&validBackupReports(w);
}
function importBackup(data,newId){
 let valid=false;
 try{valid=validBackupWorld(data,newId)}catch{}
 if(!valid)throw Error('Ongeldige carrière in dit back-upbestand');
 const {w,match}=data;
 if(match!=null){
  try{
   if(!validSavedMatch(match,w)||!validPlans21(match.m))throw Error();
   // Only restore evidence available when this match began.
   if(match.m.opposition)modWorldOpposition.prepare(match.m,w,w.fixtures.find(f=>f.id===match.fid));
  }catch{throw Error('De wedstrijd in deze back-up is onvolledig')}
 }
 // Never overwrite an existing career, even on a local ID collision.
 return saveWorld({...w,id:newId},false,match?{...match,worldId:newId}:null,true);
}
async function saveWorld(w,clearMatch=false,match=null,createOnly=false){
 w=modWorldDeals.world42(w);
 try{
  const packed=await splitReports(await pack20(w));
  await commit44(w.id,(s,meta)=>{
   writeReports(s,w.id,meta?.reports,packed);
   s.put(packed.core,w.id);
   if(clearMatch)s.delete('match/'+w.id);
   else if(match)s.put(match,'match/'+w.id);
   return {...modUiLanding.summary31(w),priority49:1,id:w.id,club:modWorldDeals.ownerOnly21(w)?'Eigenaar · '+w.teams[w.owner21.active].name:w.unemployed20?'Zonder club':w.teams[w.club].name,year:w.year,custom:!!w.custom,updated:Date.now(),reports:packed.index};
  },null,createOnly);
 }catch(error){
  if(!createOnly)modWorldStorage.onFailure?.(error,w,clearMatch?null:match||undefined);
  throw error;
 }
}
function deleteWorld(id,revision=revisions44.get(id)){
 if(!Number.isSafeInteger(revision)||revision<0)throw Error('Open het hoofdmenu opnieuw om te verwijderen.');
 return commit44(id,null,revision);
}
// Long careers can exceed the maximum size of one JavaScript string.
// Keep ordinary ssl-backup-1 JSON. A transport marker and line breaks
// around archive rows let us read our own output in bounded groups.
const mark32='\t{"sslParts32":1,';
const batch32={history:1,retired:128,awards:4,yearly:32,archivedDeals:512,transfers:512,fixtures:8,free:64};
function owner32(w,key){
 return ['retired','awards','yearly','transfers'].includes(key)?w.globe20||w:w;
}
function stream32(data){
 const w=data.w||data;
 function* parts(obj){
  let sep=obj===data?'':'{';
  for(const [key,value] of Object.entries(obj)){
   if(value===undefined)continue;
   yield sep+JSON.stringify(key)+':';sep=',';
   if(value&&(value===w||value===w.globe20))yield* parts(value);
   else if(Object.hasOwn(batch32,key)&&owner32(w,key)===obj&&Array.isArray(value)&&value.length){
    const step=batch32[key];
    yield '[\n';
    for(let i=0;i<value.length;i+=step)
     yield JSON.stringify(value.slice(i,i+step)).slice(1,-1)+(i+step<value.length?',\n':'\n');
    yield ']';
   }else yield JSON.stringify(value);
  }
  yield sep==='{'?'{}':'}';
 }
 const rows=parts(data),encoder=new TextEncoder();
 return new ReadableStream({
  start(c){c.enqueue(encoder.encode(mark32+'\n'))},
  pull(c){const {done,value}=rows.next();if(done)c.close();else c.enqueue(encoder.encode(value))}
 });
}
// Check for missing whole collections even where a fixture can't be
// inferred from the rules (e.g. cups). Not a signature or trust boundary.
function inventory({w,match}){
 const clubs=Object.values(w.teams||{}),archive=w.globe20||{};
 const count=(rows,k)=>rows.reduce((n,x)=>n+(x[k]?.length||0),0);
 return [clubs.length,count(clubs,'roster'),w.free.length,w.fixtures.length,
  w.fixtures.filter(f=>f.sc).length,w.fixtures.filter(f=>f.analysis21||f.packed23).length,
  count(w.fixtures,'film21'),w.history.length,count(w.history,'scores'),count(w.history,'reports'),
  archive.retired?.length||0,archive.transfers?.length||0,!!match];
}
async function backupFile(data){
 if(data.format==='ssl-backup-1'&&data.w?.teams)data={...data,inventory1:inventory(data)};
 const w=data.w||data,zip=typeof CompressionStream==='function'&&typeof DecompressionStream==='function';
 let body;
 // Eight complete seasons already contain about 20 MB of match history.
 if(w.history?.length>=8||(w.globe20||w).retired?.length>=2000)body=stream32(data);
 else{
  const raw=new Blob([JSON.stringify(data)],{type:'application/json'});
  if(!zip||raw.size<2_000_000)return raw;
  body=raw.stream();
 }
 if(zip)body=body.pipeThrough(new CompressionStream('gzip'));
 return new Blob([await new Response(body).blob()],{type:zip?'application/gzip':'application/json'});
}
// External input has two budgets. A streamed archive may exceed the size
// of one JS string, but each JSON part and the remaining header must fit.
// The local season cache is written by this game and is not an import.
const backupMiB=1024**2;
function parseBackupPart(text,internal){
 if(!internal){
  // Reject excessive nesting before JSON.parse allocates all the arrays.
  let quoted=false,depth=0;
  for(let i=0;i<text.length;i++){
   const c=text.charCodeAt(i);
   if(quoted&&c===92){i++;continue}
   if(c===34)quoted=!quoted;
   if(quoted)continue;
   if(c===91||c===123){
    if(++depth>64)throw Error('Ongeldige carrière in dit back-upbestand');
   }else if(c===93||c===125)depth--;
  }
 }
 return JSON.parse(text);
}
async function readBackupFile(file,internal=false){
 if(!file?.size)throw Error('Kies een opgeslagen carrière.');
 const tooLarge=()=>{throw Error('Het back-upbestand is te groot om veilig te openen.')};
 const fileLimit=internal?Infinity:2048*backupMiB,partLimit=internal?Infinity:192*backupMiB;
 if(!Number.isSafeInteger(file.size)||file.size<0||file.size>fileLimit)tooLarge();
 const header=new Uint8Array(await file.slice(0,2).arrayBuffer());
 const gzip=header[0]===31&&header[1]===139;
 if(!internal&&(gzip?file.size>512*backupMiB:header[0]!==9&&file.size>partLimit))tooLarge();
 if(gzip&&typeof DecompressionStream!=='function')throw Error('Pak het .gz-bestand uit en kies daarna het JSON-bestand.');
 // Leave headroom for small, repetitive archives. Check the real bytes,
 // not just the gzip metadata, and cancel the pipeline at the first excess.
 const expanded=internal?Infinity:gzip?Math.min(fileLimit,8*backupMiB+64*file.size):file.size;
 const arrays=new Map(),decode=new TextDecoder('utf-8',{fatal:true});
 let first=true,legacy=false,head='',tail='',group=null,step=0,total=0;
 const invalid=()=>{throw Error('Onvolledig seizoenarchief')};
 function line(s){
  if(first){first=false;if(s===mark32){head='{';return}legacy=true}
  if(legacy){head+=s+'\n';return}
  if(!group){
   const key=/"(\w+)":\[$/.exec(s)?.[1];
   if(!Object.hasOwn(batch32,key)||arrays.has(key))invalid();
   head+=s;group=[];step=batch32[key];arrays.set(key,group);
  }else{
   const more=s.endsWith(',');
   const items=parseBackupPart('['+(more?s.slice(0,-1):s)+']',internal);
   if(!items.length||!internal&&items.length>step)invalid();
   for(const item of items)group.push(item);
   if(!more)group=null;
  }
 }
 try{
  const body=gzip?file.stream().pipeThrough(new DecompressionStream('gzip')):file.stream();
  await body.pipeTo(new WritableStream({write(bytes){
   total+=bytes.byteLength;
   if(total>expanded||(legacy||first)&&total>partLimit)tooLarge();
   const text=decode.decode(bytes,{stream:true});
   if(legacy){head+=text;return}
   let start=0;
   for(let end=text.indexOf('\n');end>=0;end=text.indexOf('\n',start)){
    line(tail+text.slice(start,end));tail='';start=end+1;
    if(legacy)break;
   }
   tail+=text.slice(start);
   if(legacy){head+=tail;tail=''}
   if(tail.length+head.length>partLimit)tooLarge();
  }}));
  if(group||!gzip&&total!==file.size)invalid();
  const result=parseBackupPart(head+tail+decode.decode(),internal);
  for(const [key,items] of arrays){
   const target=owner32(result.w||result,key);
   if(!Array.isArray(target[key])||target[key].length)invalid();
   target[key]=items;
  }
  if(!internal&&result&&Object.hasOwn(result,'inventory1')){
   const actual=inventory(result);
   if(!Array.isArray(result.inventory1)||result.inventory1.length!==actual.length||
      actual.some((value,i)=>value!==result.inventory1[i]))invalid();
   delete result.inventory1;
  }
  return result;
 }catch(error){
  if(error instanceof TypeError||error instanceof SyntaxError)
   throw Error('Ongeldige carrière. Het back-upbestand is beschadigd of onvolledig.');
  throw error;
 }
}
async function download(data,filename,onCreated){
 const blob=await backupFile(data);
 onCreated?.();
 const a=document.createElement('a'),url=URL.createObjectURL(blob);
 a.href=url;a.download=filename+(blob.type==='application/gzip'?'.gz':'');
 try{a.click()}finally{setTimeout(()=>URL.revokeObjectURL(url),2000)}
}

return {database,careerId,usableSummary,refreshTile49,recoverCareer,careerInfo,exportMatch,restoreQueue45,restoreForecast49,backupFile,deleteWorld,download,importBackup,withRecentArchive,keys,put,read,readBackupFile,remove,saveWorld,validWorld};
})();
