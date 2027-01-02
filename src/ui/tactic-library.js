// Device-only shapes. A shared code contains ten coordinates, no names,
// notes, lineups, save identifiers, opponents or match results.
const modUiTacticLibrary=(()=>{
 const {legal,same18,clampPoint,fits}=modCoreFormations;
 const historyKey='ssl.halves.v1';
 function encode(points){
  if(!legal(points))throw Error('Geen geldige opstelling.');
  return pack(points);
 }
 function pack(points){
  const data=new DataView(new ArrayBuffer(80));
  points.flat().forEach((v,i)=>data.setFloat64(8*i,v));
  const body=btoa(String.fromCharCode(...new Uint8Array(data.buffer))).slice(0,-1).replaceAll('+','-').replaceAll('/','_');
  return 'SSL1.'+body+'.'+modCoreRandom.hash(body).toString(16).padStart(8,'0');
 }
 function unpack(input){
  if(typeof input!=='string'||input.length>160)return null;
  const code=input.trim();
  if(!/^SSL1\.[A-Za-z0-9_-]{107}\.[0-9a-f]{8}$/.test(code))return null;
  const raw=atob(code.slice(5,112).replaceAll('-','+').replaceAll('_','/')+'=');
  const bytes=new DataView(Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer);
  const points=Array.from({length:5},(_,i)=>[bytes.getFloat64(16*i),bytes.getFloat64(16*i+8)]);
  return points.every(p=>p.every(Number.isFinite))&&pack(points)===code?points:null;
 }
 function decode(input){
  const points=unpack(input);
  return legal(points)?points:null;
 }
 // A shared intention is an optional choice from a small football
 // vocabulary. Free text and club names always remain local.
 const ideas={compact:'Compact dekken',breed:'Breed spelen',druk:'Druk zetten',counter:'Counteren',schutter:'Schutter vrijspelen',band:'Via de band'};
 function share(points,idea=''){
  const code=encode(points);
  if(!Object.hasOwn(ideas,idea))return code;
  const body=idea+'.'+code.slice(5,112);
  return 'SSL2.'+body+'.'+modCoreRandom.hash(body).toString(16).padStart(8,'0');
 }
 function inspectCode(input){
  if(typeof input!=='string'||input.length>160)return null;
  const code=input.trim(),version=code.split('.');
  if(version[0]==='SSL1'){
   const points=unpack(code);
   return points?{points,idea:''}:null;
  }
  const [header,idea,data,check]=version;
  if(header!=='SSL2'||!Object.hasOwn(ideas,idea)||version.length!==4||
     modCoreRandom.hash(idea+'.'+data).toString(16).padStart(8,'0')!==check)return null;
  const points=unpack('SSL1.'+data+'.'+modCoreRandom.hash(data).toString(16).padStart(8,'0'));
  return points?{points,idea}:null;
 }
 function readCode(input){
  const d=inspectCode(input);
  return d&&legal(d.points)?d:null;
 }
 // Only for the explicit preview of an old plan. Keep a largest possible
 // set of unchanged discs, then look for nearby free space for the others.
 function repair(input){
  const d=inspectCode(input);
  if(!d||legal(d.points))return null;
  const points=d.points;
  let keep=[];
  for(let mask=1;mask<1<<points.length;mask++){
   const indices=[],used=[];
   for(let i=0;i<points.length;i++)if(mask&(1<<i)){
    if(!fits(points[i],used))break;
    used.push(points[i]);indices.push(i);
   }
   if(indices.length>keep.length)keep=indices;
  }
  const placed=keep.map(i=>points[i]),moved=[];
  for(let i=0;i<points.length;i++)if(!keep.includes(i)){
   const [x,y]=clampPoint(...points[i]);
   let next=null;
   for(let r=0;!next&&r<=Math.hypot(420,480);r++){
    const count=Math.max(1,Math.ceil(Math.PI*2*r));
    for(let k=0;k<count;k++){
     const a=2*Math.PI*k/count;
     const trial=[x+r*Math.cos(a)/840,y+r*Math.sin(a)/480];
     if(fits(trial,placed)){next=trial;break}
    }
   }
   if(!next)return null;
   placed.push(next);points[i]=next;moved.push(i);
  }
  return legal(points)?{points,idea:d.idea,moved}:null;
 }
 function noteKey(name){return 'ssl.tactic-note.'+name}
 function memo(name,points){
  const empty={text:'',target:'',idea:''};
  try{
   const stored=JSON.parse(localStorage.getItem(noteKey(name)));
   if(stored?.code!==encode(points))return empty;
   return {text:typeof stored.text==='string'?stored.text.slice(0,200):'',
    target:typeof stored.target==='string'?stored.target.slice(0,70):'',
    idea:Object.hasOwn(ideas,stored.idea)?stored.idea:''};
  }catch{return empty}
 }
 const note=(name,points)=>memo(name,points).text;
 function save(name,points,text,overwrite=false,details={}){
  if(!modWorldLineups.goodName(name)||!legal(points))return 'Kies een eigen naam van maximaal 28 tekens.';
  const S=modUiSubstitutions,book=S.library21(),source=details.source;
  if(source&&(!Object.hasOwn(book,source)||details.original&&encode(book[source])!==encode(details.original)))
   return 'Dit plan is intussen gewijzigd. Open de opstelling opnieuw.';
  const existing=Object.keys(book).find(k=>k.toLowerCase()===name.toLowerCase());
  if(existing&&existing!==source&&(!overwrite||name!==existing))return 'Die naam bestaat al. Kies een andere naam voor de kopie.';
  const key=noteKey(name),idea=Object.hasOwn(ideas,details.idea)?details.idea:'',target=(details.target||'').trim().slice(0,70);
  const rename=source&&source!==name;
  if(rename)delete book[source];
  try{
   const previous=localStorage.getItem(key);
   const next={code:encode(points),text:text.slice(0,200),idea,target};
   if(text||idea||target)localStorage.setItem(key,JSON.stringify(next));
   else localStorage.removeItem(key);
   try{
    if(rename)localStorage.setItem('ssl.shapes.v1',JSON.stringify({...book,[name]:points}));
    else if(!S.write21(name,points))throw Error('Niet bewaard');
   }catch(error){
    if(previous==null)localStorage.removeItem(key);
    else localStorage.setItem(key,previous);
    throw error;
   }
   if(rename)localStorage.removeItem(noteKey(source));
   return '';
  }catch{return 'Bewaren lukt niet. Controleer je opslag of kopieer de code.'}
 }
 function erase(name,points){
  try{
   const book=modUiSubstitutions.library21();
   if(!Object.hasOwn(book,name)||encode(book[name])!==encode(points))return false;
   delete book[name];
   localStorage.setItem('ssl.shapes.v1',JSON.stringify(book));
   localStorage.removeItem(noteKey(name));return true;
  }catch{return false}
 }
 // A watched board match of your own club can be compared separately.
 // Pass-and-play, previews and background simulations have no personal side.
 function sideOf(s){
  if(s.lab||s.friends&&s.controls.length!==1)return null;
  const n=s.controls.length===1?s.controls[0]:!s.controls.length?s.watchSide:null;
  return n===0||n===1?n:null;
 }
 function point(m,side){
  const pair=fn=>[fn(side),fn(1-side)];
  return {at:m.clock.elapsed,turn:m.count,score:pair(i=>m.score[i]),
   shots:pair(i=>m.stats[i][2]),on:pair(i=>m.stats[i][3])};
 }
 function begin(s){
  const m=s.m,side=sideOf(s);
  if(side==null||m.phase!=='aim'||!m.kick||m.series)return;
  const shape=m.active21?.[side];
  if(!legal(shape?.points)||s.halfStarts?.[m.half])return;
  if(m.periods?.some(h=>h.half===m.half)||m.shots20?.some(a=>a.half===m.half))return;
  const start=(s.halfStarts??={})[m.half]={name:shape.name,points:structuredClone(shape.points),turn:m.count};
  // Resumed old matches can lack the opening. Never label a later goal as the start.
  if(m.clock?.regular&&m.stats&&m.clock.elapsed===Math.round(m.clock.regular*[0,0,.5,1,7/6][m.half])){
   const other=m.active21?.[1-side];
   if(legal(other?.points))start.opposition=encode(other.points);
   start.stints=[];
   observe(s);
  }
 }
 // The controller calls this at save boundaries. Only a change of actual
 // formation, personnel or availability needs a new record. The final
 // contact belongs to the old plan even when a goal starts a new one.
 function observe(s){
  const m=s.m,side=sideOf(s);
  if(side==null||!s.halfStarts||!m.clock||!m.stats)return;
  if(m.phase!=='aim'){
   if(m.phase!=='rolling'){
    const closed=s.halfStarts[m.periods?.at(-1)?.half];
    if(closed?.stints&&!closed.end)closed.end=point(m,side);
   }
   return;
  }
  const start=s.halfStarts[m.half],active=m.active21?.[side];
  if(!start?.stints||start.end||!legal(active?.points))return;
  const ids=m.on[side].map(i=>m.teams[side].roster[i].out21?-1:i);
  const old=start.stints.at(-1);
  if(old&&old.name===active.name&&ids.every((n,i)=>old.ids[i]===n)&&
    active.points.every(([x,y],i)=>old.points[i][0]===x&&old.points[i][1]===y))return;
  // During a goal celebration or a paused kickoff the final choice wins.
  if(old&&old.turn===m.count&&old.at===m.clock.elapsed)start.stints.pop();
  start.stints.push({...point(m,side),ids,name:active.name,points:structuredClone(active.points)});
 }
 function segments(s,opening,side){
  const m=s.m,end=opening.end;
  if(!opening.stints?.length||!end)return;
  const rows=[];
  for(const [i,t] of opening.stints.entries()){
   const next=opening.stints[i+1]||end;
   if(next.at===t.at&&next.turn===t.turn)continue;
   const delta=key=>t[key].map((n,k)=>next[key][k]-n);
   rows.push({code:encode(t.points),name:t.name,
    five:t.ids.map(id=>id<0?'Uitgevallen':m.teams[side].roster[id].name),
    start:t.at*90/m.clock.regular,stop:next.at*90/m.clock.regular,
    turns:next.turn-t.turn,score:t.score,goals:delta('score'),shots:delta('shots'),on:delta('on')});
  }
  return rows;
 }
 function halves(s){
  const m=s.m,side=sideOf(s);
  if(side==null||m.phase!=='done')return [];
  const rows=[];
  let previous=[0,0];
  for(const period of m.periods||[]){
   const half=period.half,opening=s.halfStarts?.[half];
   const goals=period.score.map((n,i)=>n-previous[i]);previous=period.score;
   if(!opening||!legal(opening.points))continue;
   const mixed=(m.shapeEvents21||[]).some(e=>e.s===side&&e.half===half&&e.turn>opening.turn&&!same18(e.points,opening.points));
   const row={half,name:opening.name,code:encode(opening.points),mixed,for:goals[side],against:goals[1-side]};
   const spells=segments(s,opening,side);
   if(spells?.length)Object.assign(row,{spells,side,opposition:opening.opposition,opponent:m.teams[1-side].name,club:m.teams[side].name,
    mode:s.controls.length?'play':'watch',result:[m.score[side],m.score[1-side]]});
   rows.push(row);
  }
  return rows;
 }
 function validSpell(t){
  const pair=a=>Array.isArray(a)&&a.length===2&&a.every(n=>Number.isSafeInteger(n)&&n>=0);
  return t&&typeof t.name==='string'&&decode(t.code)&&Array.isArray(t.five)&&t.five.length===5&&
   t.five.every(n=>typeof n==='string')&&Number.isFinite(t.start)&&Number.isFinite(t.stop)&&
   t.start>=0&&t.stop>=t.start&&t.stop<=120&&Number.isSafeInteger(t.turns)&&t.turns>=0&&
   pair(t.goals)&&pair(t.score)&&pair(t.shots)&&pair(t.on);
 }
 function usage(rows,points,mode='all'){
  const spells=[],games=new Set(),halves=new Set();
  for(const row of rows){
   const {id,half,club,opponent,side,result}=row;
   if(!Array.isArray(row.spells)||!['watch','play'].includes(row.mode)||mode!=='all'&&mode!==row.mode||
    typeof club!=='string'||typeof opponent!=='string'||![0,1].includes(side)||
    !Array.isArray(result)||result.length!==2||!result.every(n=>Number.isSafeInteger(n)&&n>=0))continue;
   for(const t of row.spells){
    if(!validSpell(t)||!same18(points,decode(t.code)))continue;
    games.add(id);halves.add(id+'/'+half);
    spells.push({...t,id,half,club,opponent,side,result,mode:row.mode});
   }
  }
  const sum=f=>spells.reduce((a,t)=>a+f(t),0);
  return {games:games.size,halves:halves.size,spells,minutes:sum(t=>t.stop-t.start),turns:sum(t=>t.turns),
   scored:sum(t=>t.goals[0]),conceded:sum(t=>t.goals[1]),attempts:sum(t=>t.shots[0]),against:sum(t=>t.shots[1]),
   on:sum(t=>t.on[0]),faced:sum(t=>t.on[1])};
 }
 function history(){
  try{
   const rows=JSON.parse(localStorage.getItem(historyKey));
   return Array.isArray(rows)?rows.filter(r=>r&&typeof r.id==='string'&&Number.isInteger(r.half)&&
    typeof r.name==='string'&&decode(r.code)&&Number.isInteger(r.for)&&Number.isInteger(r.against)):[];
  }catch{return []}
 }
 function finish(s){
  const rows=halves(s);
  if(!rows.length)return;
  const id=[s.worldId,s.year,s.fid,s.m.seed].join('/');
  try{
   const before=history().filter(row=>row.id!==id);
   // Limit storage by whole games. A retry or a restored end panel
   // cannot count this fixture twice.
   const keep=new Set([id,...new Set(before.map(row=>row.id))].slice(0,250));
   localStorage.setItem(historyKey,JSON.stringify([...rows.map(row=>({...row,id})),...before.filter(row=>keep.has(row.id))]));
  }catch{modUiShared.toast('Uitslag verwerkt. Geen ruimte voor deze vergelijking in het Tactieklab.')}
 }
 function summary(rows,points){
  const sample=rows.filter(r=>!r.mixed&&same18(points,decode(r.code)));
  return {games:new Set(sample.map(r=>r.id)).size,halves:sample.length,
    scored:sample.reduce((s,r)=>s+r.for,0),conceded:sample.reduce((s,r)=>s+r.against,0)};
 }
 return {encode,decode,ideas,share,readCode,repair,memo,note,save,erase,begin,observe,halves,history,finish,summary,usage};
})();
