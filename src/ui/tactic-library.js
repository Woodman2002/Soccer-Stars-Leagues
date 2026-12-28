// Device-only shapes. A shared code contains ten coordinates, no names,
// notes, lineups, save identifiers, opponents or match results.
const modUiTacticLibrary=(()=>{
 const {legal,same18}=modCoreFormations;
 const historyKey='ssl.halves.v1';
 function encode(points){
  if(!legal(points))throw Error('Geen geldige opstelling.');
  const data=new DataView(new ArrayBuffer(80));
  points.flat().forEach((v,i)=>data.setFloat64(8*i,v));
  const body=btoa(String.fromCharCode(...new Uint8Array(data.buffer))).slice(0,-1).replaceAll('+','-').replaceAll('/','_');
  return 'SSL1.'+body+'.'+modCoreRandom.hash(body).toString(16).padStart(8,'0');
 }
 function decode(input){
  if(typeof input!=='string'||input.length>160)return null;
  const code=input.trim();
  if(!/^SSL1\.[A-Za-z0-9_-]{107}\.[0-9a-f]{8}$/.test(code))return null;
  const raw=atob(code.slice(5,112).replaceAll('-','+').replaceAll('_','/')+'=');
  const bytes=new DataView(Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer);
  const points=Array.from({length:5},(_,i)=>[bytes.getFloat64(16*i),bytes.getFloat64(16*i+8)]);
  return legal(points)&&encode(points)===code?points:null;
 }
 function noteKey(name){return 'ssl.tactic-note.'+name}
 function note(name,points){
  try{
   const stored=JSON.parse(localStorage.getItem(noteKey(name)));
   return stored?.code===encode(points)&&typeof stored.text==='string'?stored.text.slice(0,200):'';
  }catch{return ''}
 }
 function save(name,points,text,overwrite=false){
  if(!modWorldLineups.goodName(name)||!legal(points))return 'Kies een eigen naam van maximaal 28 tekens.';
  const S=modUiSubstitutions;
  const existing=Object.keys(S.library21()).find(k=>k.toLowerCase()===name.toLowerCase());
  if(existing&&(!overwrite||name!==existing))return 'Die naam bestaat al. Kies een andere naam voor de kopie.';
  const key=noteKey(name);
  try{
   const previous=localStorage.getItem(key);
   const restore=()=>previous==null?localStorage.removeItem(key):localStorage.setItem(key,previous);
   if(text)localStorage.setItem(key,JSON.stringify({code:encode(points),text:text.slice(0,200)}));
   else localStorage.removeItem(key);
   if(S.write21(name,points))return '';
   restore();
  }catch{ /* Both storage refusal and insufficient space have the same remedy. */ }
  return 'Bewaren lukt niet. Controleer je opslag of kopieer de code.';
 }
 // Only in the live controller. Store the exact restart layout, never a
 // guess reconstructed from discs after their first contact. The free-play
 // match save already persists the controller, including half starts.
 function begin(s){
  const m=s.m;
  if(s.lab||s.controls.length!==1||m.phase!=='aim'||!m.kick||m.series)return;
  const side=s.controls[0],shape=m.active21?.[side];
  if(!legal(shape?.points)||s.halfStarts?.[m.half])return;
  if(m.periods?.some(h=>h.half===m.half)||m.shots20?.some(a=>a.half===m.half))return;
  (s.halfStarts??={})[m.half]={name:shape.name,points:structuredClone(shape.points),turn:m.count};
 }
 function halves(s){
  const m=s.m,side=s.controls[0];
  if(s.lab||m.phase!=='done'||s.controls.length!==1)return [];
  const rows=[];
  let previous=[0,0];
  for(const period of m.periods||[]){
   const half=period.half,opening=s.halfStarts?.[half];
   const goals=period.score.map((n,i)=>n-previous[i]);previous=period.score;
   if(!opening||!legal(opening.points))continue;
   const mixed=(m.shapeEvents21||[]).some(e=>e.s===side&&e.half===half&&e.turn>opening.turn&&!same18(e.points,opening.points));
   rows.push({half,name:opening.name,code:encode(opening.points),mixed,for:goals[side],against:goals[1-side]});
  }
  return rows;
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
 return {encode,decode,note,save,begin,halves,history,finish,summary};
})();
