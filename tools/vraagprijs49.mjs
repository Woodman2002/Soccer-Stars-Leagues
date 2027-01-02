// Gebruik uitsluitend een vertrouwde lokale meting inclusief de bijbehorende worker.
// Laat alle besluiten ongemoeid. Inspecteer de componenten van reeds berekende
// prijzen in een testmodule en toets elke offerte tegen de ongemeten module.
import {engine} from '../tests/bundle.mjs';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const [src,experiment,out,club='c68',season='2']=process.argv.slice(2);
assert.ok(src&&experiment&&out,'BRON PROEF UIT [CLUB SEIZOEN]');
const year=Number(season);
const site=process.env.SSL_SITE||'dist/site';
const hash=data=>createHash('sha256').update(data).digest('hex');
const build=hash(readFileSync(site+'/world/game-worker.js'));
const decode=f=>deserialize(gunzipSync(readFileSync(f)));
const record=JSON.parse(readFileSync(experiment+'/keuze.json','utf8'));
assert.deepEqual([record.meta.build,record.meta.year,record.meta.id],[build,year,club]);
const targets=record.choice.listed.map(p=>p.id);
const {world_prices:reference}=await engine();
const anchor='return {floor,ask,replace,listed,margin,affinity,market};';
const {world_prices:R,world_deals:D,core_players:P}=await engine(undefined,undefined,s=>{
 assert.equal(s.split(anchor).length,2,'Controleer welke componenten nu in de vraagprijs zitten.');
 return s.replace(anchor,`return {floor,ask,replace,listed,margin,affinity,market,
   detail:{gap,starter,need,roleWeight,shortage,distress,saving,term,listed,urgency,risk,
    importance:baseline*Math.exp(keep),baseline,opportunity,markdown,discount,trust,
    net,releaseSaving:release,absence,finance:plan.finance,burden,share,shortageCost,replacement}};`);
});
const eur=n=>Number.isFinite(n)?Math.round(n*1000):null;
const observed=[];
function inspect(w,kind,peers){
 const before=hash(JSON.stringify(w));
 const clubs=Object.values(w.teams);
 const subject=w.teams[club],matching=targets.map(id=>subject.roster.find(p=>p.id===id)).filter(Boolean);
 const candidates=clubs.flatMap(t=>t.roster.filter(p=>!p.loan).map(p=>({p,t,score:P.overall(p)})));
 const top=candidates.filter(c=>c.t.division===0&&c.t.id!==club&&c.score>=Math.min(...matching.map(P.overall)));
 const five=clubs.filter(t=>t.division===0).sort((a,b)=>P.quality(b)-P.quality(a)||a.id.localeCompare(b.id)).slice(0,5).map(t=>t.id);
 const extras=candidates.filter(c=>five.includes(c.t.id)&&c.score===Math.max(...c.t.roster.map(P.overall)));
 const ids=new Set([...matching,...(peers?top.concat(extras).map(x=>x.p):[])].map(p=>p.id));
 for(const {t,p,score} of candidates.filter(c=>ids.has(c.p.id))){
  const {detail,...quote}=R.terms28(w,t,p);
  assert.deepEqual(quote,reference.terms28(w,t,p));
  assert.equal(quote.floor,Math.min(R.clause28(p),Math.max(detail.releaseSaving>=detail.net?0:1,Math.round((detail.net-detail.releaseSaving)/detail.share))));
  const buyers=[];
  for(const buyer of clubs){
   if(buyer===t)continue;
   const limit=R.buyerLimit28(w,buyer,p);
   const deal=R.terms28(w,t,p,0,buyer);
   buyers.push({id:buyer.id,name:buyer.name,cash:eur(buyer.cash),limit:eur(limit),floor:eur(deal.floor),ask:eur(deal.ask),
    hears:D.sellerOpen11(w,t,p,buyer,true),veto:deal.replace,warm:D.liveInterest42(w,t,p).includes(buyer.id)});
  }
  assert.equal(buyers.length,clubs.length-1);
  buyers.sort((a,b)=>b.limit-a.limit||a.id.localeCompare(b.id));
  const cheapest=buyers.reduce((a,b)=>b.floor<a.floor?b:a);
  const competitive=buyers.filter(b=>b.limit>=b.floor);
  observed.push({year:w.year,day:w.day,kind,team:t.id,club:t.name,division:t.division+1,fitness:P.quality(t),cash:eur(t.cash),players:t.roster.length,
   id:p.id,name:p.name,score,age:p.age,years:p.contract,wage:eur(P.wage(p)),transfer:p.mood17?.request||'',sporting:!!p.mood17?.sport41,
   available:p.available20===w.year,listed:quote.listed,replace:quote.replace,release:eur(R.clause28(p)),ask:eur(quote.ask),
   floor:eur(quote.floor),estimated:eur(P.value(p)),alternatives:quote.market.count,...detail,
   maximum:buyers[0],cheapest,meet:competitive.length,canSpeak:competitive.filter(b=>b.hears&&!b.veto).length,
   interest:D.liveInterest42(w,t,p),warm:buyers.filter(b=>b.warm)});
 }
 assert.equal(before,hash(JSON.stringify(w)),'Waarneming veranderde de bron.');
}
mkdirSync(out,{recursive:true});
for(const day of [0,17,22,27,164,172]){
 const test=experiment+'/'+(day?'dag'+day:'aanbod')+'.v8.gz';
 if(!existsSync(test))continue;
 for(const [kind,path] of [['referentie',src+'/before-'+year+'-'+day+'.v8.gz'],['herbouw',test]]){
  const state=decode(path);
  const w=state.w;
  assert.deepEqual([state.meta?.build??state.build,w.seed,w.year,w.day],[build,23901,year,day]);
  inspect(w,kind,kind==='referentie'&&[0,17,164].includes(day));
  console.log(w.year,w.day,kind,observed.length,'waarnemingen');
  writeFileSync(out+'/vraagprijs.json.gz',gzipSync(JSON.stringify({build,year,club,targets,observed})));
 }
}
