// 17-17. Verify a career via independent appointment, employer and pool records.
// Only archived worlds from the indicated build and season cutoff enter one run.
import {readFileSync as read} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const [root,seasons]=process.argv.slice(2);
assert.ok(root&&Number.isInteger(+seasons)&&+seasons>=1,'Geef de sim-map en het aantal complete seizoenen op.');
const hash=x=>createHash('sha256').update(x).digest('hex');
function extract(file){
 const raw=read(join(root,file)),saved=deserialize(raw[0]===31?gunzipSync(raw):raw),w=saved.w??saved;
 const h=w.hall32,g=w.globe20,clubs=Object.values(w.teams);
 const active=clubs.map(t=>[t.id,t.boss20.id,!!t.boss20.caretaker21,t.assistant40?.id]);
 const nations=Object.entries(g.nations).map(([id,n])=>[id,n.coach.id]);
 assert.ok(!w.coach,'Onderzoek voor werelden zonder menselijke dubbelrol');
 const people=[...active.map(x=>x[1]),...active.map(x=>x[3]).filter(Boolean),...nations.map(x=>x[1]),...g.coaches.map(x=>x.id)];
 assert.equal(new Set(people).size,people.length);
 return {file,sha256:hash(raw),build:saved.build,seed:w.seed,year:w.year,day:w.day,stamp:h.check,
  active,nations,free:g.coaches.map(x=>x.id),spells:h.spells,names:h.names,
  clubs:Object.fromEntries(clubs.map(t=>[t.id,t.name])),vacancies:clubs.flatMap(t=>(t.coachingHistory||[]).map(row=>[t.id,row.year,row.day,row.name,row.reason]))};
}
const snapshots=[];
for(let year=1;year<=+seasons;year++){
 for(const d of [0,27,164,'172-close'])snapshots.push(extract('before-'+year+'-'+d+'.v8.gz'));
}
snapshots.push(extract('after-'+seasons+'.v8'));
const tally=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,a])=>[k,a.length]));
const count=(rows,predicate)=>rows.filter(predicate).length;
const date=day=>new Date(day*86400000).toISOString().slice(0,10);
function splitRoles(v){
 const roles=new Map(v.free.map(id=>[id,'vrij']));
 for(const [,id,,staff] of v.active){
  roles.set(id,'club');
  if(staff)roles.set(staff,'staf');
 }
 for(const [,id] of v.nations)roles.set(id,'bond');
 return roles;
}
function analyze(index){
 const stages=snapshots.slice(0,index+1),last=stages.at(-1),start=new Map(),summer=new Map();
 for(const [i,v] of stages.entries()){
  assert.equal(v.build,last.build);
  assert.equal(v.seed,last.seed);
  assert.ok(!i||stages[i-1].stamp<v.stamp);
  assert.equal(v.spells.length,v.spells.filter(e=>!!e.end).length+v.active.length+v.nations.length);
  v.roles=splitRoles(v);
  v.coach=new Map([...v.active,...v.nations].map(x=>[x[0],x]));
  if(!v.day){
   start.set(v.year,v.stamp);
   if(i)summer.set(stages[i-1].stamp,v.stamp);
  }
  for(const [k,s] of v.spells.entries()){
   const r=last.spells[k];
   assert.ok(r&&r.id===s.id&&r.c===s.c&&r.start===s.start);
   if(s.end)assert.deepEqual(s,r);
   else assert.equal(v.coach.get(s.c)?.[1],s.id);
  }
 }
 const timing=(x,next)=>!next?'geen vervolg':next.start===x.end?'zelfde dag':
  summer.get(x.end)===next.start?'seizoenswisseling':'later';
 const nation=new Set(last.nations.map(x=>x[0]));
 const bookings=new Map();
 for(const [club,year,day,name,why] of last.vacancies){
  if(why!=='Assistent neemt tijdelijk over')continue;
  const key=[club,start.get(year)+(day||0),name].join('|');
  assert.ok(!bookings.has(key));
  bookings.set(key,true);
 }
 // Independent evidence for interim appointments. A dismissal reason
 // is never used to decide whether the outgoing job was temporary.
 const rows=last.spells.map((s,i)=>{
  const key=[s.c,s.start,last.names[s.id]].join('|');
  const observed=stages.filter(v=>v.spells[i]&&!v.spells[i].end);
  const witness=observed.some(v=>v.coach.get(s.c)?.[2]);
  const staff=bookings.delete(key);
  if(staff)assert.ok(observed.every(v=>v.coach.get(s.c)?.[2]));
  const type=staff?'assistent':witness?'waarnemer':nation.has(s.c)?'bond':'club';
  if(witness&&!staff)assert.ok(s.start===stages[0].stamp||s.id.startsWith('R'));
  if(type==='club')assert.ok(last.clubs[s.c]);
  return {n:i+1,id:s.id,name:last.names[s.id],c:s.c,employer:last.clubs[s.c]||s.c,
   start:s.start,end:s.end,why:s.why,type,now:last.roles.get(s.id)||'buiten beeld'};
 });
 assert.equal(bookings.size,0);
 const next=(x,k='coachNext')=>rows[x[k]-1];
 for(const [key,back,forward] of [['id','coachPrev','coachNext'],['c','employerPrev','employerNext']]){
  for(const group of Object.values(Object.groupBy(rows,x=>x[key]))){
   for(let j=1;j<group.length;j++){
    const a=group[j-1],b=group[j];
    assert.ok(a.end&&a.end<=b.start);
    a[forward]=b.n;b[back]=a.n;
    if(key==='c')assert.notEqual(timing(a,b),'later');
   }
  }
 }
 for(const x of rows){
  if(!x.end)continue;
  const y=next(x);
  if(y)x.interval=timing(x,y);
  assert.ok(next(x,'employerNext'));
  const v=stages.find(z=>z.spells[x.n-1]?.end&&(!y||z.stamp<y.start)&&z.roles.get(x.id)==='vrij');
  if(v)x.freeAt=date(v.stamp);
 }
 const temporary=x=>x.type==='assistent'||x.type==='waarnemer';
 const exits=rows.filter(x=>x.why==='Ontslag');
 const moves=rows.filter(x=>x.why?.startsWith('Overstap'));
 const cover=rows.filter(temporary);
 const retired=rows.filter(x=>x.why==='Pensioen');
 for(const x of cover){
  assert.ok(!x.end||['Einde interim','Pensioen'].includes(x.why));
  if(next(x))assert.ok(next(x).c===x.c&&temporary(next(x)));
 }
 for(const x of moves)assert.ok(next(x)&&x.c!==next(x).c&&timing(x,next(x))!=='later');
 for(const x of retired)assert.ok(!next(x)&&x.now==='buiten beeld');
 const contiguous=rows.filter(x=>next(x)&&x.c!==next(x).c&&timing(x,next(x))!=='later');
 for(const x of contiguous)assert.ok(!x.freeAt);
 const stats={year:last.year,day:last.day,n:rows.length,ends:tally(rows,x=>x.why||'open'),
  ontslag:{n:exits.length,opvolger:tally(exits,x=>next(x,'employerNext').type),
   vervolg:tally(exits,x=>next(x)?.type||'geen'),vrijGezien:count(exits,x=>x.freeAt),
   vrijEnTerug:count(exits,x=>x.freeAt&&next(x)),eindstandZonderVervolg:tally(exits.filter(x=>!next(x)),x=>x.now)},
  overstap:{n:moves.length,wanneer:tally(moves,x=>timing(x,next(x))),vanNaar:tally(moves,x=>x.type+'-'+next(x).type)},
  aansluitend:{n:contiguous.length,reden:tally(contiguous,x=>x.why),wanneer:tally(contiguous,x=>timing(x,next(x)))},
  tijdelijk:{n:cover.length,soort:tally(cover,x=>x.type),einde:tally(cover,x=>x.why||'open'),
   zelfdeTerug:count(cover,x=>next(x)),uniek:new Set(cover.map(x=>x.id)).size},
  pensioen:retired.length};
 return {stats,rows}
}
const result=analyze(snapshots.length-1);
const reports=snapshots.flatMap((v,i)=>!v.day&&v.year>1&&i!==snapshots.length-1?[analyze(i).stats]:[]);
reports.push(result.stats);
const {build,seed}=snapshots[0];
const files=snapshots.map(({file,sha256,year,day,stamp})=>({file,sha256,year,day,date:date(stamp)}));
console.log(JSON.stringify({build,seed,files,reports}));
for(const r of result.rows)console.log(JSON.stringify({...r,start:date(r.start),end:r.end?date(r.end):undefined}));
