// Uitvoer per afgesloten seizoen. Gebruik alleen eigen vertrouwde simbestanden.
import {readFileSync as file} from 'node:fs';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import assert from 'node:assert/strict';
const path=process.argv[2],bytes=file(path);
const hash=x=>createHash('sha256').update(x).digest('hex');
const raw=deserialize(path.endsWith('.gz')?unpack(bytes):bytes);
const w=raw.w,build=raw.source?.build??raw.build;
assert(Number.isSafeInteger(w.seed)&&w.seed===(raw.source?.seed??raw.seed??23901)&&w.perHalf===20&&w.exact&&w.unemployed20&&!w.coach&&!w.owner21?.active);
const years=w.history.filter(h=>h.year<w.year).sort((a,b)=>a.year-b.year);
assert.equal(years.length,w.year-1);
const result=[];
for(const h of years){
 const year=h.year;
 assert.equal(year,result.length+1);
 const estates=w.estates22?.filter(t=>t.year===year).map(t=>[t.id,t.day,t.unpaidPlayers11,t.restarted43])||[];
 const clubs=Object.fromEntries(Object.entries(h.clubs).map(([k,t])=>[k,{
   d:t.division+1,s:t.sport42==null?null:t.sport42+1,n:t.next+1,p:t.place,a:t.admitted42,
   staff:t.staff20?.length??0,money:t.money,points:t.points42,withdrawn:t.withdrawn11,unregistered:t.unregistered49
 }]));
 const other=h.unrankedMoney22||{};
 assert.equal(Object.values(clubs).filter(t=>t.money).length+Object.keys(other).length,272);
 for(const t of Object.values(h.clubs))if(t.place){
  // Deze vier velden zijn geen vier werknemers.
  const [coach,sport,support,board]=t.staff20;
  assert(typeof coach==='string'&&coach.trim()&&typeof board==='string'&&board.trim());
  assert(Number.isFinite(sport)&&Number.isFinite(support));
 }
 let motor=0;
 // Reglementair levert een uitslag zonder speelstatistieken.
 function count(stats,forfeit,summary){
  if(forfeit){assert(!stats&&!summary);return}
  assert(Array.isArray(stats)&&stats.length===2&&stats.every(s=>Array.isArray(s)&&s.length&&s.every(Number.isFinite)));
  assert(Array.isArray(summary)&&summary.length>=4);
  motor++;
 }
 for(const s of h.scores)count(s[12]?.[1],s[10],s[12]?.[2]);
 for(const r of h.reports)count(r.stats,r.forfeit14,r.summary23);
 const results=h.scores.map(s=>s.slice(0,11));
 for(const m of h.reports)results.push([m.h,m.a,...m.sc,m.day,m.type,m.code,m.stage,m.prizes,m.gate||0,m.forfeit14]);
 result.push({year,clubs,estates,other,results,motor});
}
console.log(JSON.stringify({build,seed:w.seed,ingreep:raw.source?.ingreep,year:w.year,day:w.day,hash:hash(bytes),years:result}));
