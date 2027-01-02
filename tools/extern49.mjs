// Meet individuele zoekbesluiten in een tijdelijke kopie van dezelfde worker.
// De onaangeroerde versie moet per meetdag exact dezelfde wereld achterlaten.
import {engine} from '../tests/bundle.mjs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [folder,limit,year='1']=process.argv.slice(2);
const worker=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
function audit(src){
 const i=src.indexOf('function buyers42(w)'),j=src.indexOf('function expiryCandidate42(',i);
 assert(i>0&&j>i);
 let body=src.slice(i,j);
 const patch=(s,x)=>{assert.equal(body.split(s).length,2,s);body=body.replace(s,x)};
 patch("for(const t of schools){",`for(const t of schools){
   const row={id:t.id,naam:t.name,dag:w.day,jaar:w.year,kas:Math.round(t.cash*1000),actief:t.roster.filter(p=>!p.young42).length,
    jeugd:t.roster.filter(p=>p.young42).length,status:'bod loopt',contacten:[],opties:[],pogingen:[]};
   globalThis.zoek49.set(t.id,row);`);
 patch('if(budget<=0)continue;',`row.ruimte=Math.round(budget*1000);row.status='geen ruimte';if(budget<=0)continue;`);
 patch('if(!search&&!calls.length)continue;',`row.zoeken=search;row.post=calls.length;row.kans=desk.search;
   row.bezetting=desk.need.depth.expected;row.risico=desk.need.exposure;row.status='geen zoekactie';
   if(!search&&!calls.length)continue;row.status='gezocht';`);
 patch('seen.add(p.id);',`seen.add(p.id);
   const item={id:p.id,van:seller?.id,gekend:R.known42(w,t,p,seller),post:i<calls.length};
   row.contacten.push(item);`);
 patch('if(seller&&','item.past=fit>0;if(seller&&');
 patch('if(!fee&&request>0)continue;',`if(!fee&&request>0){item.stop='geen prijsruimte';continue;}`);
 for(const fee of ['0','fee']){
  const s='if(deal&&canHire42(w,t,deal,'+fee+',held,futurePay))';
  patch(s,`const kan=deal&&canHire42(w,t,deal,${fee},held,futurePay);
   item.stop=kan?'voorstel':deal?'te duur':q?.willing?'geen passende voorwaarden':'geen gesprek';if(kan)`);
 }
 patch('for(const x of options.sort',`const row=globalThis.zoek49.get(t.id);
   for(const x of options)row.opties.push({id:x.p.id,soort:!x.seller?'vrij':x.pre42?'voorcontract':x.bid?.expiry?'afloop':x.bid?.loan?'huur':'koop',score:x.score});
   for(const x of options.sort`);
 patch('if(!x.seller){',`const stap={id:x.p.id,score:x.score,via:x.seller?'werkgever':'vrij'};row.pogingen.push(stap);
   if(!x.seller){`);
 patch('if(!result.reason)break;',`stap.afwijzing=result.reason;stap.tegenbod=result.counter;if(!result.reason)break;`);
 patch('queue42(w,ready.filter(({t,deal})=>canHire42(w,t,deal)),true);',`queue42(w,ready.filter(({t,deal})=>canHire42(w,t,deal)),true);
  for(const {t,p} of ready)globalThis.zoek49.get(t.id).ingediend=!!w.tenders28?.some(x=>x.buyer===t.id&&x.id===p.id);`);
 return src.slice(0,i)+body+src.slice(j)
}
const orig=await engine(),test=await engine(undefined,undefined,audit);
const stop=Symbol();
async function step(api,w){
 const A=api.world_abroad,R=api.world_recruitment;
 try{
  await api.world_career.advanceInBatches(w,{until:w.day,stop:false},()=>{throw Error('wedstrijd vóór marktfase')},null,({stage})=>{
   if(stage==='market'){R.withFixtureIndex(w,()=>A.buyers42(w));throw stop}
  })
 }catch(e){if(e===stop)return;throw e}
 throw Error('marktfase ontbreekt '+w.day);
}
const files=readdirSync(folder).filter(x=>new RegExp('^before-'+year+'-[0-9]+[.]v8[.]gz$').test(x))
 .sort((a,b)=>parseInt(a.split('-')[2])-parseInt(b.split('-')[2]));
assert(files.length>0);
for(const file of files.slice(0,Number(limit)||undefined)){
 const raw=gunzipSync(readFileSync(folder+'/'+file));
 const {w,build}=deserialize(raw),b=deserialize(raw).w;
 assert.equal(build,worker);
 globalThis.zoek49=new Map();
 await step(orig,w);await step(test,b);
 assert.deepEqual(b,w);
 assert.equal(zoek49.size,test.world_abroad.schools42(b).length);
 console.log(JSON.stringify({worker,seed:w.seed,jaar:w.year,dag:w.day,clubs:[...zoek49.values()]}));
}
