// Exporteer voltooide jaren pas na vergelijking met de ruwe bondslijsten.
// node tools/landentabel49.mjs MAP_PROEF OPROEPEN_JSON MAP_CSV
import assert from 'node:assert/strict';
import {readFileSync as file,mkdirSync,writeFileSync as save} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync as unpack} from 'node:zlib';
import {deserialize} from 'node:v8';
import {engine} from '../tests/bundle.mjs';

const [folder,input,destination]=process.argv.slice(2);
assert.ok(folder&&input&&destination,'Vermeld de proefmap, oproepen-JSON en uitvoermap.');
const audit=JSON.parse(file(input,'utf8'));
const {data_nations:N}=await engine();
const codes=N.nations.map(n=>'n'+n.c).sort();
assert.ok(audit.seasons.length);
const teamName=id=>N.byCode[id.slice(1)].n;
const named=columns=>[...columns].sort(([a],[b])=>a.localeCompare(b));
const raw=(year,stem)=>unpack(file(join(folder,stem.replace('{}',year))));
const record=(m,id,item)=>{assert.ok(!m.has(id),'Dubbele waarneming '+id);m.set(id,item)};
const rows=[],changes=[];
const minimum=values=>values.length?Math.min(...values):undefined;
const under=values=>values.filter(n=>n<9).length;
const total=values=>values.reduce((sum,n)=>sum+n,0);
const previous=new Map();
for(const [i,s] of audit.seasons.entries()){
 const year=s.year;
 assert.equal(year,i+1);
 assert.ok(s.complete,'Onvoltooid seizoen '+year);
 assert.deepEqual(Object.keys(s.nations).sort(),codes);
 const opening=deserialize(raw(year,'before-{}-0.v8.gz'));
 const w=opening.w;
 assert.deepEqual({seed:w.seed,build:opening.build},audit.source);
 assert.equal(w.year,year);
 assert.equal(w.day,0);
 const names=new Map();
 const remember=p=>{if(p.coverSlot==null)names.set(p.id,p.name)};
 for(const club of Object.values(w.teams)){
  club.roster.forEach(remember);
  club.intake14?.players?.forEach(remember);
 }
 for(const ext of Object.values(w.globe20.nations))ext.depth21?.forEach(remember);
 w.free.forEach(remember);
 const entries=new Map(codes.map(id=>[id,{days:new Map(),positions:new Map(),games:new Map()}]));
 const observed=new Map();
 for(const event of audit.withdrawals.filter(x=>x.year===year))record(observed,event.day+'/'+event.id,event);
 for(const line of raw(year,'spelers44-{}.jsonl.gz').toString().trimEnd().split('\n')){
  const [season,day,tag,id,...args]=JSON.parse(line);
  if(season!==year)continue;
  if(tag==='leerling')names.set(id,args[2]);
  if(tag==='score'){
   for(const nation of args.slice(0,2))record(entries.get(nation).games,id,day);
   continue;
  }
  if(!['opening','plaatsing','kamp'].includes(tag))continue;
  const [pool,called,schedule]=args,e=entries.get(id);
  const reasons=new Map(pool.map(([player,,why])=>[player,why]));
  assert.equal(reasons.size,pool.length);
  const available=pool.filter(x=>!x[2]).length;
  if(tag==='opening'){
   assert.deepEqual([e.size??pool.length,e.open??available],[pool.length,available]);
   e.size=pool.length;e.open=available;
  }
  if(tag==='kamp')record(e.days,day,{available,reasons,chosen:new Set(called)});
  else for(const [fixture,date] of schedule)e.positions.set(fixture,{date,available});
 }
 for(const id of codes){
  const n=s.nations[id],e=entries.get(id),name=teamName(id),code=id.slice(1);
  assert.deepEqual([e.size,e.open,e.games.size],[n.total,n.available,n.games]);
  if(i)assert.equal(previous.get(id)+n.newcomers+n.joined-n.changed-n.gone,n.total);
  previous.set(id,n.total);
  const first=[],onDay=[],atEntry=[],availableAtCall=[],availableOnDay=[],losses={};
  const matchDays=new Set(e.games.values());
  let out=0,incoming=0,late=0;
  for(const [day,current] of e.days){
   const earlier=e.days.get(day-1);
   let date=day;
   while(e.days.has(date)&&!matchDays.has(date))date++;
   const afterLast=!matchDays.has(date);
   if(!afterLast)assert.equal(current.chosen.size,Math.min(current.available,9));
   else assert.ok(current.chosen.size<=Math.min(current.available,9));
   if(!earlier){first.push(current.chosen.size);availableAtCall.push(current.available);continue}
   const departed=[],arrived=[];
   for(const pid of earlier.chosen)if(!current.chosen.has(pid)){
    const why=current.reasons.get(pid)||'registratie veranderd';
    losses[why]=(losses[why]||0)+1;
    departed.push([pid,names.get(pid),why]);
   }
   for(const pid of current.chosen)if(!earlier.chosen.has(pid))arrived.push([pid,names.get(pid)]);
   if(!departed.length&&!arrived.length)continue;
   const key=day+'/'+id,change=observed.get(key);
   assert.ok(change,'Ontbrekende uitval of aanvulling S'+year+' '+key);
   assert.equal(current.available,change.available);
   if(change.afterLast!=null)assert.equal(change.afterLast,afterLast,key+' volgorde');
   if(afterLast)late+=arrived.length;
   assert.deepEqual(named(departed),named(change.dropped),key);
   assert.deepEqual(named(arrived),named(change.called),key);
   for(const [,player] of [...departed,...arrived])assert.ok(player,'Ontbrekende spelersnaam '+key);
   observed.delete(key);
   out+=departed.length;incoming+=arrived.length;
   const row=(role,[pid,player,reason])=>changes.push([year,day,code,name,current.available,role,pid,player,reason,Number(afterLast)]);
   departed.forEach(person=>row('Uitgevallen',person));
   arrived.forEach(person=>row('Nieuw opgeroepen',person));
  }
  assert.equal(e.positions.size,n.games);
  for(const [fixture,day] of e.games){
   const admission=e.positions.get(fixture);
   assert.equal(admission.date,day);
   atEntry.push(admission.available);
   onDay.push(e.days.get(day).chosen.size);
   availableOnDay.push(e.days.get(day).available);
  }
  assert.deepEqual([n.dropped,n.replaced,n.losses],[out,incoming,losses]);
  assert.deepEqual([n.camps,n.selections,n.minCall,n.shortAtCall],[first.length,total(first),minimum(first),under(first)]);
  assert.deepEqual([n.minOnDay,n.shortOnDay,n.minAdmission,n.shortAtAdmission],
   [minimum(onDay),under(onDay),minimum(atEntry),under(atEntry)]);
  assert.equal(under(availableAtCall),n.shortAtCall);
  assert.equal(under(availableOnDay),n.shortOnDay);
  rows.push([year,code,name,n.total,n.available,n.newcomers,n.gone,n.joined,n.changed,n.abroad,
   n.games,n.minAdmission,n.shortAtAdmission,n.camps,minimum(availableAtCall),n.minCall,n.shortAtCall,
   minimum(availableOnDay),n.minOnDay,n.shortOnDay,
   out,incoming,n.played,n.forfeits,late,Math.round(n.minutes)]);
 }
 assert.equal(observed.size,0,'Onbevestigde afmeldingen in S'+year);
 const sum=key=>total(Object.values(s.nations).map(n=>n[key]));
 assert.deepEqual([s.games,s.camps,s.dropped,s.replaced,s.played,s.forfeits],
  [sum('games')/2,sum('camps'),sum('dropped'),sum('replaced'),sum('played'),sum('forfeits')/2]);
 console.log('S'+year,s.games,'interlands',s.camps,'eerste oproepen',s.dropped,'uitgevallen',s.replaced,'nieuw opgeroepen',
  sum('shortAtAdmission'),sum('shortAtCall'),sum('shortOnDay'),'onder negen bij toelating, oproep en speeldag');
}
function csv(filename,headers,table){
 const cell=v=>{
  if(v==null)return '';
  if(typeof v==='number'){assert.ok(Number.isInteger(v)&&v>=0);return String(v)}
  const safe=/^[\s=+@-]/u.test(v)?"'"+v:v;
  return '"'+safe.replaceAll('"','""')+'"';
 };
 for(const row of table)assert.equal(row.length,headers.length);
 const text=[headers,...table].map(row=>row.map(cell).join(';')).join('\r\n');
 save(join(destination,filename),'\uFEFF'+text+'\r\n',{encoding:'utf8'});
 console.log(filename,table.length,'regels');
}
mkdirSync(destination,{recursive:true});
csv('Bonden-per-seizoen.csv',['Seizoen','Code','Bond','Spelers bij opening','Inzetbaar bij opening',
 'Nieuw in de wereld','Uit de wereld','Van andere bond','Naar andere bond','Van extern naar speelbare club',
 'Interlands','Minimaal inzetbaar bij toelating','Onder negen bij toelating','Eerste oproepen',
 'Minimaal inzetbaar bij oproep','Kleinste eerste selectie','Onder negen bij oproep',
 'Minimaal inzetbaar op speeldag','Kleinste selectie op speeldag','Onder negen op speeldag',
 'Uitgevallen','Nieuw opgeroepen','Spelersdeelnames','Duels met verstek','Daarvan opgeroepen na laatste duel',
 'Spelersminuten (afgerond)'],rows);
csv('Selectiewijzigingen.csv',['Seizoen','Dag','Code','Bond','Inzetbaar','Wijziging','Speler-ID','Naam','Reden','Na laatste duel van deze reis'],changes);
