// Existing careers only. Read one snapshot and reconstruct person, club and interim spells.
// A current offer, a shortlist or a contract proposal is not evidence that a job began.
import {readFileSync as read} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import assert from 'node:assert/strict';
const raw=read(process.argv[2]),saved=deserialize(raw[0]===31?unpack(raw):raw),w=saved.w??saved;
const h=w.hall32,byCoach=Object.groupBy(h.spells,s=>s.id),byClub=Object.groupBy(h.spells,s=>s.c);
const clubs=new Set([...Object.keys(w.teams),...Object.keys(w.defunct22||{})]),active=new Set(Object.values(w.teams).map(t=>t.boss20?.id));
const free=new Set(w.globe20.coaches.map(x=>x.id)),national=new Set(Object.values(w.globe20.nations).map(x=>x.coach?.id));
const status=id=>active.has(id)?'club':free.has(id)?'vrij':national.has(id)?'bondscoach':'uit de markt';
const tally=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,a])=>[k,a.length]));
const company=w.globe20.retired.filter(v=>JSON.parse(v[9]).coach26).map(v=>{
 const id='ex'+v[0],player=JSON.parse(v[9]),spells=byCoach[id]||[];
 assert.equal(v[1],h.names[id]);assert.equal([free,active,national].filter(pool=>pool.has(id)).length<=1,true);
 return {id,name:v[1],age:v[3],nat:v[2],rating:h.people[id].q,peak:v[4],year:player.end26,
  club:spells.some(s=>clubs.has(s.c)),national:spells.some(s=>s.c.startsWith('n')),now:status(id)}
});
assert.equal(new Set(company.map(x=>x.id)).size,company.length);
const jobs=Object.fromEntries([false,true].map(hired=>{
 const a=company.filter(x=>x.club===hired);
 return [hired?'clubfunctie':'geen clubfunctie',{count:a.length,nu:tally(a,x=>x.now),beëindigd:tally(a,x=>x.year),
  laagste:a.reduce((x,k)=>!x||k.rating<x.rating?k:x,null),hoogste:a.reduce((x,k)=>!x||k.rating>x.rating?k:x,null)}]
}));
const departures=h.spells.filter(s=>s.why==='Ontslag');
const caretaker=s=>s.why==='Einde interim'||s.id.startsWith('I')||s.id.startsWith('R')||
 (!s.end&&w.teams[s.c]?.boss20?.caretaker21);
const interim=h.spells.filter(caretaker);
assert.ok(interim.every(x=>x.why!=='Ontslag'));
const destination=s=>{
 const a=byCoach[s.id];
 return a[a.indexOf(s)+1]
};
const replacement=s=>{
 const a=byClub[s.c];
 return a[a.indexOf(s)+1]
};
const event=s=>Object.assign({},s,{trainer:h.names[s.id],ploeg:w.teams[s.c]?.name||w.defunct22?.[s.c]?.name||s.c});
const switches=h.spells.filter(s=>s.why==='Overstap'||s.why==='Overstap na contract');
const trajectory=s=>[s,destination(s),replacement(s)].map(a=>a?event(a):null);
const noOverlap=Object.entries(byCoach).filter(([id,list])=>id!=='me'&&list.some((item,i)=>i>0&&(!list[i-1].end||list[i-1].end>item.start)));
assert.deepEqual(noOverlap,[]);
const actual=x=>x?.c.startsWith('n')?'bondscoach':x?'club':'geen nieuwe functie';
const result={build:saved.build,seed:w.seed,year:w.year,day:w.day,retired:w.globe20.retired.length,
 people:company.length,clubs:jobs,periods:h.spells.length,ends:tally(h.spells,s=>s.why||'lopend'),
 ontslag:{totaal:departures.length,opvolger:tally(departures,s=>caretaker(replacement(s)||{id:''})?'interim':'anders'),
  volgende:tally(departures,s=>actual(destination(s))),voorbeeld:trajectory(departures.find(s=>destination(s)&&!destination(s).c.startsWith('n')))},
 interim:{totaal:interim.length,afloop:tally(interim,s=>s.why||'lopend'),personen:new Set(interim.map(s=>s.id)).size,
  herhaling:byCoach[interim.find(s=>byCoach[s.id].length>1)?.id]?.map(event)},
 wissel:{totaal:switches.length,volgende:tally(switches,s=>actual(destination(s))),voorbeeld:trajectory(switches.find(s=>s.end===destination(s)?.start))}};
console.log(JSON.stringify(result,null,2));
