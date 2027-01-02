// Leg het normale keuzeproces vast en toets dezelfde naam ook als enige kandidaat.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const [base,...seasons]=process.argv.slice(2);
const hash=src=>createHash('sha256').update(src).digest('hex');
const build=hash(file(process.env.SSL_SITE+'/world/game-worker.js'));
assert(['edada7d1','cf25d2c7'].includes(build.slice(0,8)));
const {world_career:C,world_recruitment:R,world_deals:D,world_licence:V}=await engine(undefined,undefined,s=>{
 for(const [a,b] of [
  ['const reach=2+Math.floor(scout.market/34),choices=[];','globalThis.banks.lijst(buyer,depth,dossiers,reach,options,offers);'],
  ['const bids=loans.shortlist(buyer,current,nowNeed,day,promotion);','globalThis.banks.bod(buyer,bids,choices);'],
  ["const answer=proposal(w,buyer,p,t,2,undefined,'loan');","globalThis.banks.overleg(buyer,p,t,answer);"],
  ['changed.add(t);changed.add(buyer);signed.add(buyer);','globalThis.banks.teken(t,buyer,best);'],
  ['const borrowing=Math.round(extra*temporary/(1+temporary+policy.youth));','globalThis.banks.budget(buyer,{gap:risk?.gap,reach,contacts,resources,temporary,borrowing,extra});']
 ]){
  assert.equal(s.split(a).length,2,a);s=s.replace(a,a+b);
 }
 return s;
});
for(const year of seasons.map(Number)){
 const [buyer,owner,player]=year===9?['c10','c242','p1s9owcr-1']:['c210','c125','pgsozk2-3'];
 const input=file(base+'/before-'+year+'-0.v8.gz');
 const {w}=deserialize(gunzipSync(input));
 assert.deepEqual([w.seed,w.year,w.day],[23901,year,0]);
 const parent=w.teams[owner],club=w.teams[buyer],p=parent.roster.find(a=>a.id===player);
 assert(p);
 const short=x=>[x.p.id,x.p.name,x.t?.name||x.seller?.name,x.fee,x.share,x.fit??x.score];
 const trace=[],book=t=>({club:t.name,spelers:t.roster.length,kas:t.cash,uitstaand:Math.round(((t.playerDue11||0)+(t.salaryDue22||0))*1000),verbod:V.banned(t,w.year)});
 const before=[book(parent),book(club)];
 globalThis.banks={
  budget(t,data){if(t.id===buyer)trace.push(['budget',data])},
  lijst(t,d,rows,reach,opt,offers){
   if(t.id!==buyer)return;
   const n=rows.findIndex(x=>x.p.id===player);
   trace.push(['lijst',{plaats:n<0?null:n+1,bekeken:opt?.seen.has(player),bekekenAantal:opt?.seen.size,
    aanbod:offers.some(x=>x.p.id===player),aantal:rows.length,doel:d.target,druk:d.pressure,reach,
    eerste:rows.slice(0,reach+2).map(x=>[x.p.id,x.p.name,x.t.name,x.candidate])}]);
  },
  overleg(t,x,a,answer){if(t.id===buyer||x.id===player)trace.push(['gesprek',t.name,x.id,x.name,a.name,answer?.willing])},
  bod(t,bids,choices){if(t.id===buyer||bids.some(x=>x.p===p))trace.push(['keuze',t.name,bids.map(short),choices.map(short)])},
  teken(t,a,best){if(a.id===buyer||best.p===p)trace.push(['huur',a.name,short(best)])}
 };
 const start=hash(JSON.stringify(w));
 const loan=R.withViews14(w,()=>{
  const desk=D.loanSearch42(w),depth=R.view14(w,club),need=R.recruitmentNeed(club,depth);
  const x=R.building42(w,club,need);
  const options={seen:new Set([p.id]),pledged:new Set(),held:x?.committed||0,heldBids:0,heldPay:0,weeks:x?.weeks||0,choices:[]};
  const result=desk.shortlist(club,depth,need,options);
  return {bekend:R.known42(w,club,p,parent),los:result.map(short)};
 });
 assert.equal(hash(JSON.stringify(w)),start);
 trace.splice(0,trace.length);
 C.advance(w,{until:0,stop:false});
 assert.equal(w.day,1);
 const after=[book(parent),book(club)];
 const transferred=Object.values(w.teams).find(t=>t.roster.includes(p));
 assert(transferred===parent||transferred===club);
 const transfers=w.globe20.transfers.filter(o=>o[0]===w.year&&o[1]===0&&[o[4],o[5]].some(k=>k===buyer||k===owner));
 console.log(JSON.stringify({build,year,input:hash(input),output:hash(JSON.stringify(w)),player,name:p.name,before,after,loan,trace,transfers,now:transferred.name}));
}
