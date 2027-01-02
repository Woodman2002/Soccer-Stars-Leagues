// Uitvoeren vanuit de root van de actieve repository. Geen opgeslagen wereld wijzigen.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {engine} from '../tests/bundle.mjs';
const base=process.argv[2];
assert(base,'Geef de map met de meetstanden van proef 257 op.');
const {world_recruitment:R,world_deals:D,world_loans:L,world_competitions:T,world_licence:V,world_career:C,world_finance:F,
 world_market:M,world_emergency:E,world_abroad:B}=await engine();
const id='c19',people=[['c98','p171de7o-6'],['c255','pusmcls-0'],['c178','poih543-0']];
const hash=src=>createHash('sha256').update(src).digest('hex');
const original=file(join(base,'before-5-17.v8.gz'));
assert.equal(hash(original),'95ab5d8a125d6cf5d4fa6fad88e7b31c5b4bc29f634b4146be269dc1f454370f');
console.log(JSON.stringify({bron:hash(original),worker:hash(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'))}));
const raw=gunzipSync(original);
const read=()=>{
 const {w}=deserialize(raw);
 assert.deepEqual([w.seed,w.year,w.day,w.teams[id].roster.length],[23901,5,17,2]);
 return w;
};
function human(w,role){
 const t=w.teams[id];
 if(role==='eigenaar'){
  w.owner21={...w.owner21,active:id};
  return D.office42(w,t);
 }
 w.club=id;w.unemployed20=null;w.watchlist=[];w.offers=[];
 return w;
}
const get=(w,i)=>{
 const [owner,x]=people[i],t=w.teams[owner],p=t.roster.find(a=>a.id===x);
 assert(p&&L.canLend29(w,t,p));assert(E.playable(w,t,p));assert(!L.pendingLoan44(w,t,p));
 return [t,p];
};
const free={rights:1,goal:83,penalty42:0,cause42:'any',refund42:'legacy',must28:false,fee28:0};
// In deze aparte tegenproef veronderstellen we dat de andere partijen
// akkoord zouden gaan. Dit is geen toegestane route om ze te contracteren.
function conditional(w,indices){
 const club=w.teams[id];
 for(const i of indices){
  const [t,p]=get(w,i);
  t.roster.splice(t.roster.indexOf(p),1);
  p.loan={owner:t.id,year:w.year,start:w.day,share:0,fee:0,option:null,paused17:p.mood17};
  L.sign27(w,t,club,p,free);
  D.reset17(p,R.minutes42(w,club,p,undefined,'now').role,id,w.year);
  club.roster.push(p);
  L.loanChange22(w);
 }
}
for(const role of ['trainer','eigenaar']){
 const w=read(),desk=human(w,role),club=w.teams[id];
 assert(M.marketDesk49(desk));
 const allowed=V.permit11(desk,club,'loan',0,0).ok;
 assert(allowed&&!V.permit11(desk,club,'loan',1,0).ok&&!V.permit11(desk,club,'loan',0,.001).ok);
 const min=R.withViews14(desk,()=>{
  const quotes=[];
  for(const owner of Object.values(w.teams)){
   if(owner===club||D.linked21(desk,id,owner.id))continue;
   for(const p of owner.roster){
    // Controleer ook niet-openbare kandidaten. Niemand krijgt deze lijst te zien.
    if(!L.canLend29(desk,owner,p)||L.pendingLoan44(desk,owner,p))continue;
    quotes.push(L.loanFee12(desk,p,0,false,owner,club));
   }
  }
  const abroad=[];
  for(const t of B.schools42(desk))for(const p of t.roster){
   if(p.young42||p.contract<=1||p.loan)continue;
   const q=B.quote42(desk,t,p,club,true,0);
   if(!q.reason)abroad.push(q.ask);
  }
  return {aantal:quotes.length,min:Math.min(...quotes),buitenland:abroad.length,buitenlandseMin:Math.min(...abroad)};
 });
 assert(min.min>0&&min.buitenlandseMin>0);
 console.log(JSON.stringify({role,...min}));
}
for(const role of ['trainer','eigenaar'])for(let i=0;i<3;i++){
 const others=[0,1,2].filter(v=>v!==i);
 for(const prefix of [[],[others[0]],[others[1]],others]){
  const w=read(),club=w.teams[id];
  conditional(w,prefix);
  const [t,p]=get(w,i),group=club.roster.length;
  const theory=D.proposal(w,club,p,t,2,undefined,'loan');
  const pact=L.offer27(w,t,club,p,0,false,free,0);
  const desk=human(w,role);
  const known=R.known42(desk,club,p,t);
  const offer=L.loanTerms(desk,t.id,p.id,0,false);
  const zero=L.loanTerms(desk,t.id,p.id,0,false,free);
  const fee=L.loanFee12(desk,p,0,false,t,club);
  const permit=L.loanPermit11(desk,club,p,{fee,share:0});
  const figures=()=>[club.cash,club.playerDue11,club.salaryDue22,t.cash];
  const before=figures();
  const reserve=()=>L.borrow(desk,t.id,p.id,0,false,free);
  const yes=role==='trainer'?reserve():D.ownerDesk22(w,club,reserve);
  assert.deepEqual(before,figures());
  assert.equal(club.roster.length,group+Number(yes));
  assert.equal(yes,prefix.length===2);
  const proof={role,i,who:p.name,parent:t.name,prefix,known,group,fee,minutes:pact.minutesAway,
   willing:theory?.willing,owner:pact.ownerValue,player:pact.preference,buyer:pact.tenantValue,
   pact:pact.ok,objection:pact.reason,offered:!!offer,permitted:permit.ok,why:permit.reason,zero:!!zero,yes};
  assert.equal(pact.minutesAway,yes?1260:0);
  if(yes){
   assert(pact.ok&&theory.willing&&fee===0&&permit.ok&&zero);
   assert.equal(T.registrationGap42(w,club),0);
   const participants=[club,...people.map(([owner])=>w.teams[owner])];
   proof.fit=participants.map(team=>team.roster.filter(x=>E.playable(w,team,x)).length);
   assert.ok(proof.fit.every(n=>n>=5));
   proof.rights=club.roster.filter(x=>x.loan).map(q=>[q.id,q.loan.pact27.rights,q.loan.pact27.goal,q.loan.share,q.loan.fee]);
   assert.equal(proof.rights.length,3);
   T.registration22(w);
   proof.entered=participants.map(a=>[a.id,a.division,!a.pending22,w.fixtures.filter(f=>f.type!=='friendly'&&(f.a===a.id||f.h===a.id)&&!f.withdrawn22&&!f.sc).length]);
   assert(proof.entered.every(([,d,ok,n])=>ok&&n>0));
  }
  console.log(JSON.stringify(proof));
 }
}

// Alleen voor het testen van een voorwaardelijk akkoord tussen de partijen.
// Gebruik de gewone afhandeling van afspraken en vergoedingen uit verhuur.js.
function sign(w,i,role,pact){
 const buyer=w.teams[id],[t,p]=get(w,i);
 M.cashDay44(w,buyer,0,t);
 L.handoff12(w,t,buyer,p,true);
 t.roster.splice(t.roster.indexOf(p),1);
 D.relations21.exit(w,t,p,true);
 p.loan={owner:t.id,year:w.year,start:w.day,share:0,fee:0,option:null,paused17:p.mood17};
 L.deposit28(w,buyer,p);L.sign27(w,t,buyer,p,pact);
 D.reset17(p,role,buyer.id,w.year);buyer.roster.push(p);L.loanChange22(w);
 R.invalidate14(t);R.invalidate14(buyer);
 D.recordDeal(w,p,t.id,buyer.id,0,'Huur');M.lost14(w,p,buyer);
}
function agreement(i,roles=[5,7,6]){
 const w=read(),buyer=w.teams[id];
 for(const j of [0,1,2])if(i!==j)sign(w,j,roles[j],free);
 const [t,p]=get(w,i);
 const forecast=R.minutes42(w,buyer,p,undefined,'now');
 const price=L.loanFee12(w,p,0,false,t,buyer);
 const player=D.proposal(w,buyer,p,t,2,undefined,'loan');
 const pact=L.offer27(w,t,buyer,p,0,false,free,0);
 const permitted=L.loanPermit11(w,buyer,p,{fee:0,share:0});
 assert.equal(price,0);assert(player.willing&&pact.ok&&permitted.ok);
 return {role:forecast.role,pact};
}
const agreements=[0,1,2].map(i=>agreement(i));
assert.deepEqual(agreements.map(x=>x.role),[5,7,6]);
for(const mode of ['gewoon','voorwaardelijk']){
 const w=read(),club=w.teams[id];
 const summary=()=>({dag:w.day,schuld:F.round9((club.playerDue11||0)+(club.salaryDue22||0)),
  kas:club.cash,ploegen:[id,...people.map(x=>x[0])].map(k=>{
   const t=w.teams[k];
   return [k,t.division,t.roster.filter(p=>E.playable(w,t,p)).length,!t.pending22,
    w.fixtures.filter(f=>f.type!=='friendly'&&(f.a===k||f.h===k)&&!f.withdrawn22&&!f.sc).length];
  }),gehuurd:club.roster.filter(p=>!!p.loan).map(p=>p.id)});
 if(mode!=='gewoon'){
  for(const [i,{role,pact}] of agreements.entries())sign(w,i,role,pact);
  assert.equal(T.registrationGap42(w,club),0);
 }
 const voor=summary();
 C.advance(w,{until:17,stop:false});
 assert.equal(w.day,18);
 const na=summary();
 assert.equal(na.kas,0);assert.equal(na.schuld,88.059);
 assert.deepEqual(na.ploegen[0],mode==='gewoon'?[id,4,2,false,0]:[id,2,5,true,14]);
 assert(na.ploegen.slice(1).every(([,d,n,ok,games])=>ok&&n>=5&&games===14));
 console.log(JSON.stringify({mode,voor,na}));
}

// Herhaal uitsluitend de openingsdag van twee latere seizoenen.
const build=hash(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const alleenVolendam=process.argv.includes('--volendam');
for(const [year,id,player] of alleenVolendam?[]:[[7,'c125','pgsozk2-3'],[9,'c242','p1s9owcr-1']]){
 const original=file(join(base,'before-'+year+'-0.v8.gz'));
 const {w}=deserialize(gunzipSync(original)),t=w.teams[id];
 assert.deepEqual([w.seed,w.year,w.day],[23901,year,0]);
 function census(){
  const buyer=Object.values(w.teams).find(t=>t.roster.some(p=>p.id===player));
  return {day:w.day,club:t.name,registered:t.roster.length,need:R.entryGap44(w,t),cash:t.cash,
   level:t.watch11?.level,owed:F.round9((t.playerDue11||0)+(t.salaryDue22||0)),ban:V.banned(t,w.year),
   at:buyer?.name,loan:buyer?.roster.find(p=>p.id===player)?.loan?.fee};
 }
 const before=census();
 C.advance(w,{until:0,stop:false});
 assert.equal(w.day,1);
 const after=census();
 // De planning met zeven spelers levert in S9 een andere zoeklijst op bij FC Groningen.
 // Het afzonderlijke verslag bankhuur257.mjs toetst diens zoekvolgorde.
 assert(after.ban&&before.ban&&before.need>0);
 if(year===9&&build==='cf25d2c726b3659bf437028e3c33c8b2e20ca217bf16430a453c8545469cc5a9'){
  assert.deepEqual([after.registered,after.need,after.cash,after.owed,after.at,after.loan],
   [4,1,-23.244,583.596,'Famalicão',undefined]);
  assert.deepEqual(after,{...before,day:1});
 }else{
  assert.equal(after.need,before.need+1);
  assert(after.owed<before.owed&&after.at!==before.at);
 }
 console.log(JSON.stringify({build,bron:hash(original),year,id,player,before,after}));
}
