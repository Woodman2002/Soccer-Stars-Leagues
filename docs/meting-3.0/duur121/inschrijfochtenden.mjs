// Uitsluitend op eigen vertrouwde proefbestanden van wereld 121. Leest de
// twee tussenstanden zonder een spelmotor te starten of tijd te verzetten.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';

function read(year,day){
 const {build,w}=deserialize(gunzipSync(readFileSync(join(process.argv[2],'before-'+year+'-'+day+'.v8.gz'))));
 assert.equal(build,'99e825dc4a1599e30c8ef087c4d000fc438ed255fb026dde808d7e570f447510');
 assert.deepEqual([w.seed,w.year,w.day],[23901,year,day]);
 assert.ok(w.unemployed20&&!w.coach&&!w.owner21?.active&&!w.nationalCamp);
 assert.equal(Object.keys(w.teams).length,272);
 const abroad=new Map();
 for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[]){
  const owner=p.loan?.owner;
  if(!w.teams[owner])continue;
  if(!abroad.has(owner))abroad.set(owner,[]);
  abroad.get(owner).push([p.id,n.employer42.id]);
 }
 for(const [id,t] of Object.entries(w.teams)){
  assert.equal(t.id,id);
  const old=t.watch11===undefined&&t.licence?.year===year&&t.licence.ban;
  const ban=!!(t.insolvent22||t.watch11?.ban||old);
  const people=t.roster.filter(p=>p.contract>0&&p.coverSlot==null&&p.loan?.owner!==id)
    .map(p=>[p.id,p.contract,p.loan?.owner||null,Number(p.injuredUntil>day),Number(p.suspended20>day)]);
  console.log(JSON.stringify({year,day,id,ban,division:t.division+1,pending:!!t.pending22,
   watch:t.watch11?.level||0,cash:Math.round(t.cash*1000),players:Math.round((t.playerDue11||0)*1000),
   coach:Math.round((t.salaryDue22||0)*1000),people,abroad:abroad.get(id)||[]}));
 }
}
for(let year=1;year<=10;year++)for(const day of [17,19])read(year,day);
