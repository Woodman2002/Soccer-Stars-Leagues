// Reproduceer de hele wereld tot de historische bestuursvergadering.
// Daarna beslist de te toetsen motor zelf, zonder opgelegd krediet of bod.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {join,resolve} from 'node:path';
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';

const [source,site='dist/site',id='c61',until='7',season='8']=process.argv.slice(2);
const start=Number(until),year=Number(season);
assert.ok(Number.isInteger(year)&&year>0);
assert.ok([0,7,14].includes(start));
const original=resolve(source,'../site');
const hash=dir=>createHash('sha256').update(file(join(dir,'world/game-worker.js'))).digest('hex');
const {w,build}=deserialize(gunzipSync(file(join(source,'before-'+year+'-0.v8.gz'))));
assert.equal(hash(original),build);
assert.deepEqual([w.seed,w.year,w.day,w.perHalf],[23901,year,0,20]);
process.env.SSL_SITE=original;
const old=await engine();
process.env.SSL_SITE=resolve(site);
const {world_career:C,world_finance:F,world_licence:V,world_recruitment:R,world_competitions:K}=await engine();
const euro=x=>Math.round((x||0)*1000);
const write=row=>console.log(JSON.stringify(row));
write({bron:build,toets:hash(site),club:id,vanaf:start});
function daily(){
 const t=w.teams[id];
 write({dag:w.day,kas:euro(t.cash),trainer:euro(t.salaryDue22),spelers:euro(t.playerDue11),
  schuld:euro(t.debt20),verbod:V.banned(t,w.year),ingeschreven:w.registered42===w.year&&!t.pending22,
  tekort:w.registered42===w.year?null:R.entryGap44(w,t),vandaag:K.registrationGap42(w,t),
  wacht:!!t.pending22,duels:w.fixtures.filter(f=>f.type!=='friendly'&&[f.h,f.a].includes(id)).length,
  ploeg:t.roster.map(x=>x.name)});
}
function hearing(s){
 const t=s.teams[id],q=F.agree11(s,t),group=V.registrationLoan49(s,t,q);
 write({zitting:s.day,kas:euro(t.cash),trainer:euro(t.salaryDue22),spelers:euro(t.playerDue11),
  groep:t.roster.map(p=>p.name),offerte:q,afweging:group});
}
const oldCheck=old.world_licence.distress22,check=V.distress22;
old.world_licence.distress22=function(s){
 if(s.day!==start)return oldCheck(s);
 hearing(s);
 return check(s);
};
V.distress22=function(s){
 if(s.day===7||s.day===14)hearing(s);
 return check(s);
};
daily();
while(w.day<18){
 const day=w.day;
 // Each morning has only one hearing. Finish that day's remaining
 // non-financial work in the engine that started it.
 (day<=start&&start?old.world_career:C).advance(w,{until:day,stop:false});
 assert.equal(w.day,day+1);
 daily();
}
