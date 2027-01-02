// Elke controle begint met de oorspronkelijke ochtend van proef 257.
// Alleen de afzonderlijke huurbeoordeling wordt opnieuw uitgevoerd.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {engine} from '../tests/bundle.mjs';
const dir=process.argv[2],site=process.env.SSL_SITE||'dist/site';
assert(dir,'Geef de map met de meetstanden van proef 257 op.');
const print=row=>console.log(JSON.stringify(row));
const hash=src=>createHash('sha256').update(src).digest('hex');
print({worker:hash(file(join(site,'world/game-worker.js')))});
const {world_recruitment:R,world_deals:D,world_loans:L,world_licence:V}=await engine('world/game-worker.js',undefined,source=>{
 // Alleen de bestaande beoordelingsfunctie zichtbaar maken, zonder spelers
 // over te boeken, kooprechten te lichten of echte afrekeningen te vervroegen.
 const matcher='return {recallEntry49,';
 assert.equal(source.split(matcher).length,2);
 return source.replace(matcher,'return {settle27,recallEntry49,');
});
function read(year,day){
 const src=file(join(dir,'before-'+year+'-'+day+'.v8.gz'));
 const {w}=deserialize(gunzipSync(src));
 assert.deepEqual([w.seed,w.year,w.day],[23901,year,day]);
 return {w,bron:hash(src)};
}
function first(){
 const {w,bron}=read(5,17),t=w.teams.c19;
 assert.equal(bron,'95ab5d8a125d6cf5d4fa6fad88e7b31c5b4bc29f634b4146be269dc1f454370f');
 assert.equal(t.roster.length,2);
 assert(V.permit11(w,t,'loan',0,0).ok&&!V.permit11(w,t,'loan',1,0).ok&&!V.permit11(w,t,'loan',0,.001).ok);
 const selected=new Set(['p171de7o-6','pusmcls-0','poih543-0']);
 const goals=[0,1,83,100].map(goal=>({goal,speler:0,club:0,samen:0,alle:0}));
 let aantal=0,algemeen=0,min=Infinity,zonderMinuten=0,betereKeuze=0;
 // Een theoretische bovengrens. Hier tellen ook onbekende spelers mee.
 // Beide clubs behouden de licentietoets en de normale vraagprijs.
 R.withViews14(w,()=>{
  for(const s of Object.values(w.teams)){
   if(t===s||D.linked21(w,t.id,s.id))continue;
   for(const p of s.roster){
    if(!L.canLend29(w,s,p)||L.pendingLoan44(w,s,p))continue;
    const r=L.review42(w,s,t,p);
    const fee=L.loanFee12(w,p,0,false,s,t,r);
    const answer=D.proposal(w,t,p,s,2,undefined,'loan');
    algemeen+=Number(!!answer?.willing);
    aantal++;min=Math.min(min,fee);
    zonderMinuten+=Number(!r.pathway.minutesAway);
    const rows=[];
    for(const g of goals){
     // Test de instemming met een kosteloos voorstel ook voordat de
     // prijs ter sprake komt. De verhuurder krijgt terughaalrecht.
     const deal={goal:g.goal,fee28:0,rights:1};
     const pact=L.offer27(w,s,t,p,0,false,deal,0,r);
     const player=!!answer?.willing&&pact.preference>=0;
     const owner=pact.ownerValue>=0;
     g.speler+=Number(player);g.club+=Number(owner);
     g.samen+=Number(player&&owner);
     g.alle+=Number(player&&pact.ok&&fee===0&&L.loanPermit11(w,t,p,{fee,share:0}).ok);
     rows.push([g.goal,pact.preference,pact.ownerValue]);
    }
    betereKeuze+=Number(rows.some(x=>x[1]>rows[0][1]||x[2]>rows[0][2]));
    if(selected.has(p.id))print({naam:p.name,werkgever:s.name,fee,thuis:r.pathway.minutesHome,
     uit:r.pathway.minutesAway,algemeen:!!answer?.willing,reden:answer?.reason,rows});
   }
  }
 });
 print({bron,aantal,algemeen,min,zonderMinuten,betereKeuze,goals});
}
function annual(){
 const links={},stats={totaal:0,herhaald:0,samen:0,afname:0,toename:0,naPauze:0};
 const directions=new Set();
 for(let year=1;year<=10;year++){
  const {w,bron}=read(year,164);
  const counts={jaar:year,bron,actief:0,geenMinuten:0,geenDoel:0,gehaald:0,gemist:0,groeiBijGemist:0,
   gemistTochPositief:0,gemistEnNegatief:0,gehaaldEnNegatief:0,ruimGemist:0,ruimGemistNegatief:0,
   netGemist:0,netGemistNegatief:0};
  for(const s of Object.values(w.teams))s.loanLinks27=links[s.id]??={};
  for(const t of Object.values(w.teams))for(const p of t.roster){
   const a=p.loan?.pact27;
   if(!a||p.loan.year!==year||!w.teams[p.loan.owner])continue;
   counts.actief++;
   const s=w.teams[p.loan.owner],q=L.progress27(w,t,p);
   if(!q.available){counts.geenMinuten++;continue}
   // Herbouw per richting alleen de indruk uit deze steekproef. Zo blijft
   // eerder gedrag meetbaar, zonder de oorspronkelijke indruk dubbel te tellen.
   const old=L.memory27(w,s,t);
   directions.add([s.id,t.id].join('/'));
   L.settle27(w,s,t,p,'normal');
   const next=L.memory27(w,s,t);
   assert.equal(next.n,old.n+1);
   const positive=next.sum>(old.sum??0),negative=next.sum<(old.sum??0);
   if(!q.target)counts.geenDoel++;
   else if(q.gap>0){
    counts.gemist++;
    counts.groeiBijGemist+=Number(q.change>0);
    counts.gemistTochPositief+=Number(positive);
    counts.gemistEnNegatief+=Number(negative);
    if(q.gap>=.3){counts.ruimGemist++;counts.ruimGemistNegatief+=Number(negative)}
    if(q.gap<=.05){counts.netGemist++;counts.netGemistNegatief+=Number(negative)}
   }else{
    counts.gehaald++;counts.gehaaldEnNegatief+=Number(negative);
   }
   stats.totaal++;
   if(old.n){
    stats.herhaald++;
    stats.naPauze+=Number(year-old.year>1);
    stats.afname+=Number(next.trust<old.trust);
    stats.toename+=Number(next.trust>old.trust);
   }
  }
  print(counts);
 }
 stats.samen=directions.size;
 print(stats);
}
first();
if(!process.argv.includes('--volendam'))annual();
