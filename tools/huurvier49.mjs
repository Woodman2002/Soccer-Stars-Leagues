// Lees vier oorspronkelijke dag-nulstanden van 257. Alleen bestaande
// marktwaarnemingen, geen kalenderstappen of ingrepen in de selecties.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [root,prior,current]=process.argv.slice(2);
assert(current,'Gebruik huurvier49.mjs REEKS257 EERDER HUIDIG');
const rows=[[7,'c125'],[8,'c101'],[9,'c18'],[10,'c167']];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const build=hash(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const euros=x=>Math.round((x||0)*1000);
const {world_career:C,world_deals:D,world_recruitment:R,world_emergency:E,
 world_market:M,world_licence:V,world_loans:L,core_players:Q}=await engine();
const source='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
const original=(year,kind)=>JSON.parse(unpack(file(root+'/season-'+year+'-'+kind+'.json.gz')));
const registration=unpack(file('docs/meting-3.0/duur257/roosters/clubs.csv.gz')).toString().trim().split('\n').map(s=>s.split(';'));
const dates=[0,1,7,17,18,27];
function series(path,y,t,tips){
 const data=file(path+'/jaar-'+y+'-'+(tips?'met':'zonder')+'.jsonl','utf8').trim().split('\n').map(r=>JSON.parse(r));
 assert.deepEqual(data.map(x=>x.day),dates);
 for(const d of data){
  assert.deepEqual([d.seed,d.year,d.tips,d.build],[23901,y,tips,data[0].build]);
  assert.ok(d.small.every(([,n])=>n<7));
 }
 return {worker:data[0].build,aantallen:data.map(d=>new Map(d.small).get(t.name)??'7+')};
}
function timeline(y,id){
 const [a]=registration.filter(x=>+x[0]===y&&x[1]===id);
 assert.ok(a);
 const transfers=original(y,'players').market.filter(r=>r[0]===y&&r[1]<28&&[r[4],r[5]].includes(id))
  .map(r=>[r[1],r[7],r[3],r[4],r[5],euros(r[6])]).reverse();
 const t=original(y,'after-window').clubs[id];
 return {inzetbaar17:+a[5],gepland:+a[12],aftrap:+a[13],spelers28:t.roster.length,transfers};
}
function examine(y,id){
 const bytes=file(root+'/before-'+y+'-0.v8.gz');
 const {build:old,w}=deserialize(unpack(bytes));
 const registry=file(current+'/standen/'+y+'.json');
 assert.deepEqual(file(prior+'/standen/'+y+'.json'),registry);
 assert.deepEqual([old,w.seed,w.year,w.day,w.prepared],[source,23901,y,0,-1]);
 assert.ok(w.unemployed20&&!w.owner21?.active&&!w.coach);
 w.partners49=JSON.parse(registry);w.exact=true;w.perHalf=20;
 const before=hash(JSON.stringify(w));
 const t=w.teams[id],opening=original(y,'opening').clubs[id];
 assert.deepEqual(t.roster.map(x=>x.id),opening.roster.map(x=>x.id));
 const fit=t.roster.filter(p=>E.playable(w,t,p)).length;
 const club=t.name;
 const depth=R.view14(w,t);
 const entry=C.entryOutlook49(w,t);
 const restrictions={toezicht:t.watch11.level,sinds:[t.watch11.sinceYear,t.watch11.started],
  jaarbesluit:t.licence.action,punten:t.licence.points,verbod:V.banned(t,y),
  huurNul:V.permit11(w,t,'loan',0,0).ok,huur1000:V.permit11(w,t,'loan',1,0).ok,
  huurMetLoon:V.permit11(w,t,'loan',0,.001).ok,alleenKosteloos:L.supportedOnly49(w,t)};
 const money={bijOordeel:euros(t.licence.review43.cash),overgang:euros(t.ledger.transition),
  kas:euros(t.cash),achterstandSpelers:euros(t.playerDue11),achterstandTrainer:euros(t.salaryDue22),
  schuldBank:euros(t.debt20),kasMinAchterstand:euros(t.cash-(t.playerDue11||0)-(t.salaryDue22||0)),
  loonsom:euros(opening.annualWages),loonruimtePerWeek:euros(depth.wageRoom)};
 assert.equal(money.bijOordeel+money.overgang,money.kas);
 assert.equal(money.kas,euros(opening.cash));
 assert.equal(money.achterstandSpelers+money.achterstandTrainer,euros(opening.arrears));
 const links=Object.entries(w.partners49.pairs).filter(([a,b])=>a.split('/').includes(id)&&b.start&&b.until>=y)
  .map(([key,v])=>{
   const u=w.teams[key.split('/').find(x=>x!==id)];
   return {id:u.id,naam:u.name,start:v.start,tot:v.until,eerderVan:L.memory27(w,u,t).n,eerderAan:L.memory27(w,t,u).n};
  });
 const {offers}=D.loanSearch42(w);
 const pool=restrictions.alleenKosteloos?offers.filter(x=>x.p.contract>1):offers;
 const tip=M.partners49.tip(w,t,pool);
 let tipBijOpening=null;
 if(tip){
  const {p,t:parent}=tip;
  const r=L.review42(w,parent,t,p);
  const fee=L.loanFee12(w,p,0,false,parent,t,r);
  const answer=D.proposal(w,t,p,parent,2,undefined,'loan');
  const licence=V.permit11(w,t,'loan',fee,0);
  tipBijOpening={id:p.id,naam:p.name,club:parent.name,huurBijNulLoon:euros(fee),
   toegestaan:licence.ok,reden:licence.reason,bestemming:!!answer?.willing};
 }
 const pending=w.globe20.bills.filter(x=>x.to===id||x.from===id);
 const forward=[...w.forward14||[],...w.summer42||[]].filter(x=>x.to===id||x.from===id);
 const players=t.roster.map(p=>({id:p.id,naam:p.name,rating:Q.overall(p),contract:p.contract,
  loon:euros(Q.wage(p)),rol:D.roles17[p.mood17.role],inzetbaar:E.playable(w,t,p),
  huur:p.loan?.owner,verzoek:p.mood17.request,aanleiding:p.mood17.departure42?.cause,
  status:p.mood17.departure42?.status,reden:p.mood17.departure42?.reason,
  lopend:p.mood17.promise20?.kind,stap:p.terms20?.step42,gebroken:!!p.terms20?.stepBroken42,
  laatsteStap:p.life20?.events?.findLast(x=>x[3]===id&&x[2]==='Stap hoger afgesproken')?.slice(0,2),
  uitlenen:L.canLend29(w,t,p),opHuurlijst:offers.some(x=>x.t===t&&x.p===p)}));
 const paired=[prior,current].map(path=>{
  const yes=series(path,y,t,true),no=series(path,y,t,false);
  assert.equal(yes.worker,no.worker);
  assert.equal(yes.aantallen[0],fit);assert.equal(no.aantallen[0],fit);
  return {worker:yes.worker,met:yes.aantallen,zonder:no.aantallen};
 });
 assert.equal(paired[1].worker,build);
 assert.equal(hash(JSON.stringify(w)),before);
 return {jaar:y,id,club,afdeling:t.division+1,bron:hash(bytes),partners:hash(registry),inzetbaar:fit,
  prognose17:entry,jeugd:t.intake14?.players.length||0,geld:money,voorwaarden:restrictions,
  lopendeTermijnen:pending.length,toekomstigeOverstappen:forward.length,contacten:links,tipBijOpening,
  spelers:players,proef257:timeline(y,id),meetdagen:dates,vergelijking:paired};
}
for(const [y,id] of rows)console.log(JSON.stringify(examine(y,id)));

