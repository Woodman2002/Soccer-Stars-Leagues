// Onderwerp 11. Elke invoer is een kopie. Niets schrijven naar de duurproef.
// Gebruik de worker waarmee de standen gemaakt zijn. Zie selectie-3.0.md.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const {world_career:C,world_recruitment:R,world_emergency:E,core_players:Q,world_deals:D}=await engine();
const [dir,starts,...seeds]=process.argv.slice(2);
const digest=createHash('sha256').update(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const read=f=>JSON.parse(unpack(file(f+'.json.gz')));
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const mean=xs=>xs.length?Number((sum(xs)/xs.length).toFixed(3)):null;
const hist=xs=>xs.reduce((a,x)=>(a[x]=(a[x]||0)+1,a),{});
const metrics=ts=>({
 teams:ts.length,players:sum(ts.map(t=>t.roster.length)),
 ages:mean(ts.flatMap(t=>t.roster.map(x=>x.age))),base:mean(ts.flatMap(t=>t.roster.slice(0,5).map(x=>x.age))),
 bench:mean(ts.flatMap(t=>t.roster.slice(5).map(x=>x.age))),
 ranks:hist(ts.flatMap(t=>t.roster.map(p=>p.mood17?.role))),terms:hist(ts.flatMap(t=>t.roster.map(p=>p.contract))),
 profiles:hist(ts.flatMap(t=>t.roster.map(p=>p.profile))),ninth:ts.filter(t=>t.roster.length>8).length,
 youngest:ts.filter(t=>t.roster.length>8&&t.roster[8].age===Math.min(...t.roster.map(x=>x.age))).length,
 exact:ts.filter(t=>Q.quality(t)===t.rating).length
});
if(starts&&starts!=='-'){
 const ts=[];
 for(const seed of seeds){
  const filename=starts+'/'+seed;
  assert.equal(JSON.parse(file(filename+'-basis.json')).build,digest);
  const {w}=read(filename);
  for(const t of Object.values(w.teams)){
   ts.push({roster:t.roster,rating:t.rating});
   if(![['987','Union SG'],['90210','Leiria'],['23901','Brescia'],['349295','Arsenal']].some(([k,name])=>k===seed&&name===t.name))continue;
   const f=w.fixtures.find(g=>[g.h,g.a].includes(t.id)&&g.type===(t.division===4?'cup':'league'));
   const side=Number(f.a===t.id);
   w.day=f.day;
   const first=C.matchFor(w,f);
   const p=t.roster.toSorted((a,b)=>Q.overall(b)-Q.overall(a))[0];
   p.injuredUntil=w.day+8;
   const changed=C.matchFor(w,f);
   const actors=m=>m.on[side].map(i=>m.teams[side].roster[i]);
   const before=actors(first),after=actors(changed);
   const describe=p=>[p.name,Q.overall(p),p.power,p.aim,p.mass,p.stamina];
   console.log('Afwezig',seed,t.name,f.day,'basis',mean(before.map(Q.overall)),'→',mean(after.map(Q.overall)),
    'uit',describe(p),'in',after.filter(p=>!before.some(x=>x.id===p.id)).map(describe));
   assert.ok(after.every(x=>x.id!==p.id));
   w.day=0;
  }
 }
 console.log('Beginsituaties',metrics(ts));
}
if(dir==='-')process.exit(0);
const history=(year,stage)=>read(dir+'/season-'+year+'-'+stage);
const checkpoint=year=>{
 const data=deserialize(unpack(file(dir+'/before-'+year+'-17.v8.gz')));
 assert.equal(data.build,digest);
 const {w}=data;
 assert.equal(w.day,17);assert.equal(w.year,year);
 const demand=Object.values(w.teams).map(t=>[t.name,Math.round(sum(t.roster.filter(x=>E.playable(w,t,x))
  .map(x=>D.target17[x.mood17.role]))*90)]).sort((a,b)=>b[1]-a[1]);
 console.log('Vóór controle S'+year,{over:demand.filter(x=>x[1]>450).length,
  over500:demand.filter(x=>x[1]>500).length,hoogste:demand.slice(0,3),gemiddeld:mean(demand.map(x=>x[1])),
  PSV:Q.quality(w.teams.c0)});
 C.advance(w,{until:17,stop:false});
 assert.equal(w.registered42,year);assert.equal(w.day,18);
 console.log('Na controle S'+year,metrics(Object.values(w.teams)));
 return w;
};
const first=checkpoint(1),next=checkpoint(2);
const ids=team=>new Set(team.roster.map(x=>x.id));
const clubs=state=>Object.keys(state).map(id=>[id,ids(state[id])]);
const asMap=state=>{
 const rows=clubs(state).flatMap(([club,ids])=>[...ids].map(id=>[id,club]));
 const total=sum(Object.values(state).map(t=>t.roster.length));
 assert.equal(new Set(rows.map(([id])=>id)).size,total);
 return new Map(rows);
};
function follow(label,a,b){
 const previous=asMap(a),current=asMap(b);
 const moved=[...previous.keys()].filter(id=>current.has(id)&&previous.get(id)!==current.get(id)).length;
 const out=[...previous.keys()].filter(id=>!current.has(id)).length;
 const entered=[...current.keys()].filter(id=>!previous.has(id)).length;
 assert.equal(previous.size-out+entered,current.size);
 console.log(label,{before:previous.size,exits:out,entrants:entered,internal:moved,after:current.size});
}
const start=history(1,'opening').clubs;
const close=history(1,'last-match').clubs;
const summer=history(2,'opening').clubs;
follow('Opening tot inschrijving S1',start,first.teams);
follow('Inschrijving tot slot S1',first.teams,close);
follow('S1–S2',close,summer);
follow('Opening tot inschrijving S2',summer,next.teams);
follow('S1 tot S2, beide na controle',first.teams,next.teams);
const early=Object.values(first.teams).map(t=>{
 const plan=R.registration43(first,t,1),later=next.teams[t.id],actual=ids(later);
 const predicted=new Set(plan.players.map(p=>p.id));
 const out=plan.players.filter(p=>!actual.has(p.id));
 const arrivals=later.roster.filter(p=>!predicted.has(p.id));
 const missing=plan.available-later.roster.filter(p=>E.playable(next,later,p)).length;
 return {club:t.name,forecast:predicted.size,actual:actual.size,out:out.length,arrivals:arrivals.length,missing};
});
console.log('Doorlopende rechten S1 na controle naar werkelijke S2-inschrijving',{
 secured:sum(early.map(x=>x.forecast)),out:sum(early.map(x=>x.out)),in:sum(early.map(x=>x.arrivals)),
 underFive:early.filter(x=>x.forecast<5).length,actualShort:early.filter(x=>x.actual<5).length,
 same:early.filter(x=>!x.out&&!x.arrivals).length,excess:early.filter(x=>x.missing>0).length,
 shortage:early.filter(x=>x.missing<0).length});
const delta=(a,b)=>[...ids(a)].filter(id=>!ids(b).has(id)).map(id=>a.roster.find(p=>p.id===id).name);
for(const [id,t] of Object.entries(summer)){
 if(t.roster.length>=5&&id!=='c0'&&!['Juve Stabia','Boavista','Eupen','Bordeaux'].includes(t.name))continue;
 const old=first.teams[id],after=next.teams[id],seq=[old,close[id],t,after];
 console.log(t.name,early.find(x=>x.club===t.name),'aantallen',seq.map(x=>x.roster.length),
  'kas',seq.map(x=>Math.round(x.cash*1000)),'uit',delta(old,after),'in',delta(after,old),
  'blijvers',t.roster.filter(p=>ids(after).has(p.id)).map(p=>p.name),'uit bij jaarwisseling',delta(close[id],t));
}
let ends=0,stays=0,late=0,lateStay=0;
for(const [id,t] of Object.entries(first.teams)){
 const k=ids(summer[id]);
 for(const p of t.roster)if(p.contract===1&&!p.loan){
  ends++;if(k.has(p.id))stays++;
 }
 const registered=ids(t);
 for(const p of close[id].roster)if(!registered.has(p.id)){
  late++;if(k.has(p.id))lateStay++;
 }
}
console.log('Eigen laatste jaar op inschrijving en latere instroom, zelfde club in S2',{ends,stays,late,lateStay});
