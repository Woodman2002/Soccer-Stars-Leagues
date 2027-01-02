// Lees uitsluitend de originele 257-standen. De gekozen worker bepaalt
// de beoordeling en de twee hervatte dagen, nooit de historische aantallen.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [root,mode='dag']=process.argv.slice(2);
assert.ok(root&&['dag','verdeling','schatting'].includes(mode),'Gebruik node tools/huurzoek49.mjs REEKS257 dag|verdeling|schatting');
const build=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
const {world_career:C,world_deals:D,world_market:M,world_recruitment:R,world_loans:L,core_players:Q}=await engine();
const hash=createHash('sha256'),rows=[];
const ids=year=>year===1?['c7','c130']:year===2?['c0','c148']:[];
function load(year,day){
 const buffer=readFileSync(root+'/before-'+year+'-'+day+'.v8.gz');
 hash.update(buffer);
 const {w}=deserialize(gunzipSync(buffer));
 assert.deepEqual([w.seed,w.year,w.day],[23901,year,day]);
 // De eerste ochtend van een nieuwe carrière heeft nog geen vorige dag.
 assert.equal(w.prepared,day===0&&year===1?undefined:day-1);
 assert.ok(w.unemployed20&&!w.owner21?.active&&!w.finished&&!w.custom);
 assert.equal(Object.keys(w.teams).length,272);
 return w;
}
const rents=t=>t.roster.filter(p=>p.loan).sort((a,b)=>a.loan.start-b.loan.start);
const mean=(sum,n)=>n?sum/n:null;
const round=n=>Math.round(1000*n)/1000;
const csv=v=>v==null?'':typeof v==='number'?String(round(v)):typeof v==='boolean'?String(+v):
 /[",\n]/.test(v)?'"'+v.replaceAll('"','""')+'"':v;
function write(data){
 const keys=Object.keys(data[0]);
 console.log(keys.join(','));
 for(const row of data){
  assert.deepEqual(Object.keys(row),keys);
  console.log(Object.values(row).map(csv).join(','));
 }
 console.error(mode,'worker',build,'invoer',hash.digest('hex'));
}

// Volg het normale zoekproces zonder de uitkomst of de loting te veranderen.
// attention14 gebruikt een eigen, uit dezelfde datum afgeleide toevalsbron.
function resume(year){
 // De eerste zomer levert ook controles met gewone aandacht, beide
 // aanleidingen tegelijk en een direct tekort zonder gewone aandacht.
 const controls=year===1?['c39','c214','c247']:[];
 const w=load(year,19),teams=[...ids(year),...controls].map(id=>w.teams[id]);
 assert.ok(w.exact&&w.perHalf===20&&!w.fixtures.some(f=>f.day===w.day));
 const data=new Map(),search=R.recruitBetweenSeasons,desk=D.loanSearch42,select=L.matches42;
 R.recruitBetweenSeasons=function(world,...args){
  assert.equal(world,w);
  for(const t of teams){
   const depth=R.view14(w,t),need=R.recruitmentNeed(t,depth),loan=rents(t);
   data.set(t,{worker:build.slice(0,12),jaar:year,club:t.name,spelers:t.roster.length,huur:loan.length,
    inzetbaar:depth.ready42,kort:loan.filter(p=>p.loan.end42>w.day).length,
    inzetbaar_volgende_inschrijving:R.entryGroup43(w,t,1).length,
    tekort_nu:need.coverPlan?.immediate??0,tekort_later:need.coverPlan?.future??0,
    bezettingscontrole:R.watchCover42(w,t),gewone_aandacht:R.attention14(w,t,'markt',false),
    huurlijst:false,huurvoorstellen:0,koopalternatieven:null,speler:null,schatting:null,sterkte:null,
    score:null,huursom_k:null,loonaandeel:null,doel_pct:null,aandeel_club:null,minuten_speler:null,minuten_vergelijking:null});
  }
  const orders=search.call(this,world,...args);
  for(const [t,row] of data){
   const order=orders.get(t);
   if(order){
    row.huurvoorstellen=order.discussed.size;
    row.koopalternatieven=order.choices.length;
   }
  }
  return orders;
 };
 D.loanSearch42=function(...args){
  const result=desk.apply(this,args),shortlist=result.shortlist;
  result.shortlist=function(t,...rest){
   if(data.has(t))data.get(t).huurlijst=true;
   return shortlist.call(this,t,...rest);
  };
  return result;
 };
 L.matches42=function(...args){
  const choices=select.apply(this,args);
  for(const x of choices){
   const row=data.get(x.buyer);
   if(!row)continue;
   assert.equal(row.speler,null);
   Object.assign(row,{speler:x.p.name,schatting:Q.overall(x.prospect),sterkte:Q.overall(x.p),
    score:x.score,huursom_k:x.fee,loonaandeel:x.share,doel_pct:x.pact.goal,
    aandeel_club:x.pact.chance,minuten_speler:x.pact.minutesAway,minuten_vergelijking:x.pact.possible});
  }
  return choices;
 };
 try{C.advance(w,{until:19,stop:false})}
 finally{R.recruitBetweenSeasons=search;D.loanSearch42=desk;L.matches42=select}
 assert.equal(w.day,20);
 assert.equal(data.size,teams.length);
 for(const [t,row] of data){
  const signed=rents(t).filter(p=>p.loan.start===19);
  assert.deepEqual(signed.map(p=>p.name),row.speler?[row.speler]:[]);
  rows.push({...row,huur_na:rents(t).length});
 }
}

// Lees per club uitsluitend de stand op de meetdatum. Een vroege terugkeer
// is op dag 27 geen actieve huur. De waarnemer van de controle krijgt dezelfde
// speler en dezelfde zekerheid, met een andere vaste club en trainer.
const groups=new Map();
function count(key,team,opening,loan,sent,grades){
 if(!groups.has(key))groups.set(key,{groep:key,clubseizoenen:0,huur:0,vier_plus:0,start_zeven:0,
  eigen_vijf:0,ook_verhuurd:0,verhuurd_voor_vierde:0,met_optie:0,hoger:0,gelijk:0,lager:0,
  afwijking:0,controle:0,vanaf_vierde:0,hoger_vanaf_vierde:0,afwijking_vanaf_vierde:0});
 const q=groups.get(key);
 q.clubseizoenen++;
 if(loan.length>=4){
  q.vier_plus++;
  q.start_zeven+=Number(opening.size>=7);
  q.eigen_vijf+=Number(team.roster.length-loan.length>=5);
  q.ook_verhuurd+=Number(sent.length>0);
  q.verhuurd_voor_vierde+=Number(sent.some(day=>day<loan[3].loan.start));
 }
 for(const [i,[difference,control]] of grades.entries()){
  q.huur++;
  q.met_optie+=Number(loan[i].loan.option>0);
  q.hoger+=Number(difference>0);q.gelijk+=Number(!difference);q.lager+=Number(difference<0);
  q.afwijking+=difference;q.controle+=control;
  if(i>=3){
   q.vanaf_vierde++;q.hoger_vanaf_vierde+=Number(difference>0);
   q.afwijking_vanaf_vierde+=difference;
  }
 }
}
function standings(year){
 const opening=Object.values(load(year,0).teams).map(t=>({id:t.id,size:t.roster.length,cash:t.cash,
  strength:t.roster.map(Q.overall).sort((a,b)=>b-a).slice(0,5).reduce((a,b)=>a+b,0)}));
 const quartile=field=>new Map([...opening].sort((a,b)=>a[field]-b[field]).map((t,i)=>[t.id,1+Math.floor(i/68)]));
 const cash=quartile('cash'),strength=quartile('strength');
 const w=load(year,27),teams=Object.values(w.teams),out=new Map();
 for(const t of teams)for(const {loan} of rents(t)){
  if(!out.has(loan.owner))out.set(loan.owner,[]);
  out.get(loan.owner).push(loan.start);
 }
 for(const [i,t] of teams.entries()){
  const start=opening.find(team=>team.id===t.id);
  assert.ok(start);
  const loan=rents(t),alternate=teams[(i+137)%teams.length];
  const grades=loan.map(p=>{
   const observed=R.observation42(w,t,p);
   const other=M.estimates38({seed:w.seed,club:alternate.id,observer14:alternate.boss20?.id},p,observed.confidence);
   return [Q.overall(observed)-Q.overall(p),Q.overall(other)-Q.overall(p)];
  });
  const keys=['alle','kas '+cash.get(t.id),'sterkte '+strength.get(t.id)];
  if(ids(year).includes(t.id))keys.push('vier voorbeelden','S'+year+' '+t.name);
  for(const key of keys)count(key,t,start,loan,out.get(t.id)||[],grades);
 }
}
function distribution(){
 for(let y=1;y<=10;y++)standings(y);
 for(const k of [...groups.keys()].sort()){
  const q=groups.get(k);
  assert.equal(q.lager+q.gelijk+q.hoger,q.huur);
  if(/^(kas|sterkte) /.test(k))assert.equal(q.clubseizoenen,680);
  for(const s of ['afwijking','controle'])q[s]=mean(q[s],q.huur);
  q.afwijking_vanaf_vierde=mean(q.afwijking_vanaf_vierde,q.vanaf_vierde);
  rows.push(q);
 }
}

// Eén dossier op een bewaarde ochtend, los van andere transacties. De
// werkelijke eigenschappen gaan alleen naar de tweede berekening achteraf.
function assess(year,day,targets){
 const w=load(year,day),end=load(year,27);
 for(const id of targets){
  const t=w.teams[id],then=rents(end.teams[id]).find(p=>p.loan.start>=day);
  const loan=then.loan,parent=w.teams[loan.owner],p=parent.roster.find(x=>x.id===then.id);
  assert.ok(p&&!loan.option);
  const need=R.recruitmentNeed(t,R.view14(w,t)),seen=R.report9(w,t,p);
  const attributes=['power','aim','mass','stamina','profile'];
  const exact={...seen,...Object.fromEntries(attributes.map(k=>[k,p[k]])),week17:Q.scale11(Q.overall(p))};
  for(const report of [seen,exact]){
   const m=R.marginal42(t,report,need),review=L.review42(w,parent,t,p,report);
   const deal={fee:loan.fee,share:loan.share,end42:loan.end42};
   const pact=L.offer27(w,parent,t,p,deal.share,false,null,0,review);
   const grade=L.tenant42(w,t,p,pact,deal,review);
   rows.push({jaar:year,dag:day,club:t.name,spelers:t.roster.length,huur:rents(t).length,
    speler:p.name,gehuurd_op:loan.start,bron:report===seen?'rapport':'controle',
    sterkte:Q.overall(report),plaats:m.rank+1,verwacht_aandeel:review.chance,doel_pct:pact.goal,
    interesse:L.interest42(t,report,deal.fee,need).interest,score:Number.isFinite(grade.score)?grade.score:null});
  }
 }
}
if(mode==='dag'){resume(1);resume(2)}
if(mode==='verdeling')distribution();
if(mode==='schatting'){
 assess(1,17,['c130']);assess(1,19,['c7','c130']);assess(1,22,['c7']);assess(2,19,['c148']);
}
write(rows);
