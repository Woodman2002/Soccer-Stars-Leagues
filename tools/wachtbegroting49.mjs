// Herhaal bij opening de meerjarenbegroting op de oorspronkelijke worker.
// Gebruik alleen eigen, vertrouwde controlepunten. Geen wedstrijd, mutatie,
// nieuwe speler, inkomsten uit promotie of herhaling van eenmalige premies.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [src,out,first='1',last=first]=process.argv.slice(2);
assert.ok(src&&out&&+last>=+first&&+first>0,'node tools/wachtbegroting49.mjs BRONMAP UITVOER EERSTE_JAAR LAATSTE_JAAR');
const site=process.env.SSL_SITE||'dist/site';
const hash=data=>createHash('sha256').update(data).digest('hex');
const build=hash(readFileSync(site+'/world/game-worker.js'));
const {world_finance:F,world_competitions:K}=await engine();
const euro=x=>x==null?null:Math.round(1000*x);
mkdirSync(out,{recursive:true});
for(let year=+first;year<=+last;year++){
 const save=deserialize(gunzipSync(readFileSync(src+'/before-'+year+'-0.v8.gz')));
 const w=save.w;
 assert.equal(save.build,build);
 assert.deepEqual([w.year,w.day,w.exact,w.perHalf],[year,0,true,20]);
 assert.ok(w.unemployed20&&!w.owner21?.active&&!w.coach);
 const before=hash(JSON.stringify(w));
 const records=[];
 for(const t of Object.values(w.teams)){
  if(t.division<3||t.insolvent22)continue;
  const admission=K.registrationBudget43(w,t);
  assert.ok(admission&&!admission.later);
  const a=admission.absent,b=admission.entered;
  assert.equal(euro(b.closing)-euro(a.closing),euro(admission.difference));
  assert.equal(euro(a.income),euro(a.venue42));
  assert.ok(!a.rights&&!a.sponsor&&!a.gate&&!a.wageAid42);
  const plan=F.commitment42(w,t,null,{},undefined,4);
  const timeline=F.paymentCalendar43(w,t,null,{},plan);
  const annual=plan.rows[0].payroll;
  let previous=euro(t.cash),base=0,cover=0;
  const cases=plan.rows.map((r,i)=>{
   const q=timeline[i];
   assert.equal(q.year,r.year);
   assert.equal(r.year,year+i);
   assert.equal(q.events.at(-1).cash,r.cash);
   const costs=euro(r.payroll)+euro(r.fixed)+euro(r.instalments);
   assert.equal(previous+euro(r.income)-costs,euro(r.cash));
   const replacement=euro(r.annual||0);
   const vacant=r.cover?.missing??null;
   const difference=Math.max(0,euro(annual)-euro(r.payroll));
   base+=difference;cover+=replacement;
   previous=euro(r.cash);
   return {jaar:r.year,inkomsten:euro(r.income),vast:euro(r.fixed),loon:euro(r.payroll),
    termijnen:euro(r.instalments),voorwaardelijk:euro(r.conditional),optie:euro(r.option),
    eerste_tekort:q.first?.day??null,laagste:euro(q.deepest.cash),
    slot:euro(r.cash),tegenvaller:euro(r.downside),onvervulde_basisplaatsen:vacant,
    basis:euro(r.cover?.starters),bank:euro(r.cover?.rotation),niveau:euro(r.cover?.upgrade),
    vervangingsraming:replacement,met_vervanging:euro(r.cash)-cover,loonbudget_extra:difference,
    met_openingsloon:euro(r.cash)-base};
  });
  records.push({id:t.id,club:t.name,land:t.country,klasse:t.division+1,kas:euro(t.cash),ingeschreven:euro(b.closing),
   geweigerd:euro(a.closing),verschil:euro(admission.difference),rechten:euro(b.rights),sponsor:euro(b.sponsor),
   thuis:euro(b.gate),voorzieningen:euro(b.relief42),hulp:euro(b.wageAid42),cases});
 }
 assert.equal(before,hash(JSON.stringify(w)));
 writeFileSync(out+'/wachtbegroting-'+year+'.json',JSON.stringify({seed:w.seed,year,build,records}));
 console.log(year,records.length,records.reduce((n,r)=>n+r.cases.length,0),'ongewijzigd',before);
}
