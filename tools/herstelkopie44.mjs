// Offline replay against this run's own trusted V8 checkpoints. Never open
// a user save or externally supplied V8 file here. No continued career.
import {createReadStream,existsSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync,createGunzip} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const src=process.argv[2]||'dist/sim-23901-20',out=process.argv[3]||'../Onderzoek-2.44/data';
mkdirSync(out,{recursive:true});
const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
const analysis=hash(new URL(import.meta.url));
const build=hash((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js');
const {world_finance:F,world_facilities:G,world_deals:D,world_market:M,world_competitions:K,
 world_recruitment:R,world_licence:V,world_coach_finance:CF,core_players:P}=await engine();
const euro=x=>x==null?'':Math.round(x*1000);
async function* lines(file,filter){
 const input=createReadStream(src+'/'+file).pipe(createGunzip());
 for await(const line of createInterface({input,crlfDelay:Infinity}))if(filter(line))yield JSON.parse(line);
}
// Separate a dated payment from a negative opening balance or closing
// projection. Receipt estimates are cumulative at the individual due date.
// A pending tender is reported separately and never booked as a signed cost.
function paymentDates(w,t,plan=F.commitment42(w,t),p=null,terms={}){
 const until=Math.max(17,F.shortTerm42(w,t).day??w.day);
 const partial={rows:[plan.rows[0]],today:plan.today};
 const calendar=F.paymentCalendar43(w,t,p,terms,partial,until)[0];
 const hasReceivable=(w.globe20?.bills||[]).some(b=>b.from===t.id&&!b.estate22&&b.year<=w.year);
 const dates=[];
 for(const e of calendar.events){
  if(e.kind==='opening'&&!e.due44)continue;
  const claims=hasReceivable?(V.liquidClaims43(w,w.year,e.day,true).get(t.id)||0):0;
  let hold=0;
  for(const a of t.unpaid22||[])if(a.settlement34&&!CF.expired({year:w.year,day:e.day},a.settlement34))hold+=a.amount;
  const bank=euro(e.cash+claims+hold);
  dates.push({day:e.day,phase:e.kind,cash:euro(e.cash),possible:euro(claims),hold:euro(hold),bank});
 }
 const first=dates.find(e=>e.bank<0),low=dates.reduce((p,x)=>!p||x.bank<p.bank?x:p,null);
 const gap=Math.max(0,-(low?.bank??0));
 return {through:until,dates,first,low,gap};
}
function forecastAfter(w,t,p=null,terms={},preview=null){
 const plan=preview??F.commitment42(w,t,p,terms),test=paymentDates(w,t,plan,p,terms);
 return {na_voorstel:euro(plan.rows[0].cash),volgend_begin:euro(plan.rows[1]?.dayOne44),
   volgend_slot:euro(plan.rows[1]?.cash),piek_na:test.gap,dag_piek_na:test.gap?test.low.day:'',
   eerste_tekort_na:test.first?.day??'',eerste_post_na:test.first?.phase??''};
}
// Optioneel alleen de openingsstand en de inschrijvingsdag van de
// risicoclubs uit aftrap49. De gewone volledige analyse blijft beschikbaar.
const selection=process.argv[4]==='--inschrijving'?JSON.parse(readFileSync(process.argv[5])):null;
if(selection){
 assert.equal(selection.build,build);
 assert.equal(selection.seed,23901);
 assert.ok(Number.isInteger(selection.years)&&selection.years>0);
 assert.ok(Array.isArray(selection.focus));
}
const rows=[];
const all=readdirSync(src);
for(let year=1;year<=(selection?.years||10);year++){
 const focus=selection?.focus.filter(([y])=>y===year).map(([,id])=>id);
 const names=JSON.stringify(focus);
 const done=src+'/after-'+year+'.v8';
 if(!existsSync(done))break;
 const cache=out+(selection?'/inschrijving-kopie-':'/herstel-kopie-')+year+'.json';
 const after=hash(done);
 if(existsSync(cache)){
  const old=JSON.parse(readFileSync(cache));
  if(old.analysis===analysis&&old.build===build&&old.after===after&&old.names===names){rows.push(...old.data);continue}
 }
 const first=new Map(),threat=new Set(),closures=new Set(),pending=new Map();
 const choose=(id,event,day,data={})=>{
  const key=id+'/'+event;
  const previous=first.get(key);
  if(!previous||previous.day>day)first.set(key,{id,event,day,...data});
 };
 if(focus){
  for(const id of focus){
   threat.add(id);
   choose(id,'opening',0);
   choose(id,'inschrijving',17);
  }
 }else{
 for await(const r of lines('continuity-'+year+'.jsonl.gz',()=>true)){
  const id=r[3],stage=r[2],day=r[1];if(r[0]!==year)continue;
  if(r[8]>=3||r[14]||r[9]||r[10]<5||r[5]||r[6]||r[4]<0)threat.add(id);
  if(r[8]>=3)choose(id,'beperking',day);
  if(r[5]||r[6])choose(id,'loon open',day,{observed:euro(r[5]+r[6])});
  if(r[12]!=null){choose(id,'hersteltermijn',day);threat.add(id)}
  if(r[9]&&stage==='registration'||stage==='registration'&&r[10]<=5)choose(id,'inschrijving',day);
  if(r[14])choose(id,'uitspraak',day);
 }
 for await(const r of lines('herstel-'+year+'.jsonl.gz',line=>line.includes('"event":"sale"')||line.includes('"event":"review"'))){
  if(r.year!==year)continue;
  if(r.event==='sale'&&r.ok){choose(r.id,'verkoop',r.day,{kind:r.before.kind});threat.add(r.id)}
  if(r.deadline){choose(r.id,'hersteltermijn',r.day);threat.add(r.id)}
 }
 for await(const e of lines('journaal-'+year+'.jsonl.gz',line=>line.includes('"key":"principal20"'))){
  if(e.year===year&&e.event==='flow'&&e.amount>0&&['saleDay9','takeLoan44','agree11'].includes(e.phase)){
   choose(e.id,e.phase==='agree11'?'omzetting':'opname',e.day,{draw:euro(e.amount)});threat.add(e.id);
  }
 }
 const finished=deserialize(readFileSync(done));
 assert.equal(finished.build,build);
 for(const e of finished.w.estates22||[])if(e.year===year){
  closures.add(e.id);threat.add(e.id);choose(e.id,'uitspraak',e.day);
 }
 for(const id of threat)choose(id,'opening',0);
 for await(const e of lines('season-'+year+'-events.jsonl.gz',line=>line.includes('"event":"renewal"'))){
  if(e.year!==year||e.accepted||!threat.has(e.club))continue;
  const variants=e.review?.variants44||[];
  const x={player:e.player,reason:e.review?.fundingReason||e.review?.refusedReason||e.review?.exitReason||
   variants.find(z=>z.reason)?.reason||variants.at(-1)?.decision||'geen akkoord',offers:variants.length};
  choose(e.club,'eerste afwijzing',e.day,x);
  if(closures.has(e.club))choose(e.club,'afgewezen '+e.player,e.day,x);
 }
 }
 const snapshots=all.map(file=>[file,file.match(/^before-(\d+)-(\d+)\.v8\.gz$/)])
  .filter(([,m])=>m&&+m[1]===year).map(([file,m])=>({file,day:+m[2]})).sort((a,b)=>b.day-a.day);
 for(const item of first.values()){
  const snap=snapshots.find(s=>s.day<=item.day);assert.ok(snap);
  if(!pending.has(snap.file))pending.set(snap.file,[]);
  pending.get(snap.file).push(item);
 }
 const data=[];
 for(const [file,batch] of pending){
  const buffer=gunzipSync(readFileSync(src+'/'+file));
  const copy=()=>{
   const save=deserialize(buffer),w=save.w;
   assert.equal(save.build,build);assert.equal(w.seed,23901);
   assert.equal(w.year,year);assert.ok(w.unemployed20&&!w.owner21?.active&&!w.coach);
   return w;
  };
  const w=copy();
  for(const item of batch){
   const {id,event,day}=item,t=w.teams[id];
   if(!t||t.insolvent22)continue;
   const report=V.report11(w,t),plan=F.commitment42(w,t),calendar=F.paymentCalendar43(w,t,null,{},plan);
   const earliest=calendar.find(x=>x.first),entry=R.registration43(w,t);
   const pay=paymentDates(w,t,plan),offers=F.liveOffers44(w,t);
   const adv=w.day>=3?F.workingAdvice44(w,t):null;
   const common={S:year,id,club:t.name,aanleiding:event,feitelijke_dag:day,kopie_dag:w.day,verschil_dagen:day-w.day,
    bestand:file,kas:euro(t.cash),achterstand:euro(report.arrears),verplicht:euro(F.dueNow42(w,t)),
    toezicht:report.level,ban:+!!V.banned(t,w.year),dekking:euro(report.recovery43.total),eigendom:entry.owned.length,
    kredietlijn:euro(report.liquidity44?.line),vaste_ontvangsten:euro(report.liquidity44?.receipts),
    tijdig_inbaar:euro(report.liquidity44?.claims),eerste_loondag:report.liquidity44?.day,
    gedekt:+!!report.liquidity44?.backed,dekking_tussentijds:euro(report.current44?.total),
    advies:report.liquidity44?.reason||'',bouwdepot:euro(report.recovery43.cancel44),
    verwacht_fit:entry.available,inschrijfjaar:entry.year,eerste_tekort:earliest?'S'+earliest.year+' d'+earliest.first.day:'',
    geraamd_slot:euro(plan.rows[0].cash),volgend_begin_voor:euro(plan.rows[1]?.dayOne44),volgend_slot_voor:euro(plan.rows[1]?.cash),
    betaaldagen_tm:pay.through,eerste_betalingsgat:pay.first?.day??'',eerste_post:pay.first?.phase??'',
    piek_voor:pay.gap,dag_piek:pay.gap?pay.low.day:'',verwacht_op_betaaldag:pay.low?.cash,
    vorderingen_op_piek:pay.low?.possible,uitstel_op_piek:pay.low?.hold,
    betaalpad:pay.dates.map(r=>[r.day,r.phase,r.cash,r.possible,r.hold,r.bank].join('/')).join(' '),
    ongetekende_biedingen:euro(offers.held),extra_weekloon_bij_akkoord:euro(offers.heldPay),termijn_bij_akkoord:euro(offers.heldLater),
    werkadvies:adv?euro(adv.amount):null,gemeten_opname:item.draw,gemeten_loon_open:item.observed,feitelijk_gebouw:item.kind||'',feitelijke_reden:item.reason||'',varianten:item.offers??''};
   const add=(choice,ok,reason,extras={})=>data.push({...common,keuze:choice,uitvoerbaar:+!!ok,bezwaar:reason||'',...extras});
   if(item.player){
    const p=t.roster.find(p=>p.id===item.player),info={speler:item.player,naam:p?.name,oud_weekloon:p&&euro(P.wage(p))};
    const blocked=!p?'Speler nog niet bij deze werkgever':p.contract!==1?'Nog geen aflopend contract':
     !D.canRelease11(w,t,p)?'Huur of bindende overstap':w.preBids42?.some(x=>x.id===p.id)||M.activeSale42(w,t,p)?'Actief bod afwachten':
     ['sale','leave','bid'].includes(p.mood17?.promise20?.kind)?'Bestaande toezegging':'';
    if(blocked){add('verlenging',false,blocked,info);continue}
    const decision=D.retention20(w,t,p);
    const review={variants44:[]};
    const q=(decision.retain||decision.bridge)&&D.renewPlan20(w,t,p,decision,undefined,review);
    const why=review.fundingReason||review.refusedReason||review.exitReason||
      review.variants44.find(z=>z.reason)?.reason||review.variants44.at(-1)?.decision||'Bestuur verkiest vertrek';
    // A repriced offer without a signing bonus may have beaten the first
    // affordable one. Price only the returned proposal.
    const renewal=deal=>{
     const terms={...deal,renew:true};
     const pressure=F.payPressure44(w,t,p,terms);
     return {...forecastAfter(w,t,p,terms),extra_betaaldruk:euro(pressure?.extra??0),dag_extra:pressure?.day};
    };
    add('bestuursvoorstel',q,q?'':why,{...info,looptijd:q?.years,weekloon:euro(q?.weekly),tekengeld:euro(q?.fee),
      onderzochte_pakketten:review.variants44.length,...(q?renewal(q):{})});
    // Ask the normal agent for a short plain contract. No access to
    // confidential reservation wages or to another employer's private offer.
    const quote=D.proposal(w,t,p,t,2);
    const deal=quote&&D.negotiate20(w,t,p,quote,{sign28:0,...(p.terms20?.step42?{step42:true}:{})});
    const reply=deal?.willing&&D.response42(w,t,p,deal,deal.weekly);
    const check={},permit=reply?.agreed&&D.renewPermit11(w,t,p,deal.fee,deal.weekly,deal,check);
    const conditions={...info,looptijd:2,weekloon:euro(deal?.weekly),tekengeld:euro(deal?.fee),speler_akkoord:+!!reply?.agreed,
       kas_akkoord:+!!permit?.ok,na_voorstel:euro(check.plan?.rows[0]?.cash),volgend_slot:euro(check.plan?.rows[1]?.cash),...(permit?.ok?renewal(deal):{})};
    // An acceptable quote is not a signature. Exercise a genuine last-day
    // club review separately when this is an actual decision on that date.
    add('twee jaar zonder tekengeld',permit?.ok,deal?.reason||permit?.reason||(!reply?.agreed?'Geen akkoord speler':''),conditions);
    if(w.day===172&&!w.finished){
     const u=copy(),club=u.teams[id],player=club.roster.find(v=>v.id===item.player);
     M.finalReview42(u,club,new Set([player.id]));
     add('slotronde',player.contract>1,player.contract>1?'':'Geen handtekening',
      {...info,looptijd:player.contract,weekloon:euro(P.wage(player)),kas_na:euro(club.cash),...forecastAfter(u,club)});
    }
    continue;
   }
   // The ordinary loan and the restructuring agreement have different
   // admission rules. Never combine either draw with another on one copy.
   const tested=new Set([adv?.amount,Math.ceil(pay.gap/1000)]);
   for(const amount of tested)if(amount>0){
    const q=F.loanQuote44(w,t,amount);
    const info={aanvraag:euro(amount),limiet:euro(q.limit),looptijd:q.term,rente:euro(q.totalInterest),
     eerste_rente:euro(q.interest),eerste_aflossing:euro(q.due),laagste_jaarslot_bank:euro(q.bankLow),
     weigering_jaar:q.refusal?.year,weigering_dag:q.refusal?.day,weigering_saldo:euro(q.refusal?.cash)};
    if(!q.serviceable){add('banklening',false,q.reason,info);continue}
    const u=copy(),club=u.teams[id];
    assert.ok(F.takeLoan44(u,club,amount,true));
    add('banklening',true,'',{...info,kas_na:euro(club.cash),schuld_na:euro(club.debt20),
     achterstand_na:euro((club.playerDue11||0)+(club.salaryDue22||0)),...forecastAfter(u,club)});
   }
   const exit=G.serviceTerms44(w,t);
   if(exit){
    const info={afkoop:euro(exit.fee),besparing_per_jaar:euro(exit.saving),besparing_resterend:euro(exit.remaining)};
    if(exit.reason)add('afkoop bestaande service',false,exit.reason,info);
    else{
     const u=copy(),club=u.teams[id];
     assert.ok(G.endService44(u,club));
     add('afkoop bestaande service',true,'',{...info,kas_na:euro(club.cash),...forecastAfter(u,club)});
    }
   }else if(selection)add('afkoop bestaande service',false,'Geen afkoopbare serviceclausule');
   const loan=F.agree11(w,t);
   if(loan.ok){
    const u=copy(),club=u.teams[id],agreement=F.agree11(u,club,true);
    assert.ok(agreement.ok);
    add('omzetting',true,'',{aanvraag:euro(loan.amount),rente:euro(loan.totalInterest),looptijd:loan.term,kas_na:euro(club.cash),achterstand_na:euro((club.playerDue11||0)+(club.salaryDue22||0)),
     schuld_na:euro(club.debt20),...forecastAfter(u,club)});
   }else add('omzetting',false,loan.reason);
   const local=copy(),team=local.teams[id];
   const changes=[G.setPolicy(local,team,-1),G.setSupport(local,team,'medical',-1),G.setSupport(local,team,'academy',-1)];
   add('bezuinigen',changes.includes(true),changes.includes(true)?'':'Al zuinig of dit jaar vastgelegd',{
    ...forecastAfter(local,team),aanpassing:changes.map(Number).join(',')});
   if(w.day<=17){
    const alternative=K.registrationBudget43(w,t);
    if(alternative&&!alternative.later)add('inschrijvingsraming',entry.available>=5&&entry.venue,
     entry.available<5?'Nog '+(5-entry.available)+' inzetbaar nodig':!entry.venue?'Voorziening ontbreekt':'',
     {met:euro(alternative.entered.closing),zonder:euro(alternative.absent.closing)});
   }
   for(const b of G.jobs(t)){
    const q=G.progress(w,b);
    if(!q.refund||w.finished){add('opzeggen '+b.kind,false,'Geen regulier recht op teruggave');continue}
    const u=copy(),club=u.teams[id];
    assert.ok(G.cancel(u,club,b.kind));
    F.settlePlayers11(u,club);D.settleSalary22(u,club);
    add('opzeggen '+b.kind,true,'',{ontvangst:euro(q.refund),kas_na:euro(club.cash),
      achterstand_na:euro((club.playerDue11||0)+(club.salaryDue22||0)),...forecastAfter(u,club)});
   }
   for(const k of Object.keys(G.buildings)){
    const terms=G.saleTerms11(w,t,k);
    if(!terms){
     if(selection){
      const reason=G.jobs(t).some(b=>b.kind===k)?'Bouw loopt nog':
       !G.buildingProposal(w,t,k)?.sale?'Geen verkoopbare waarde':'Geen recht op noodverkoop';
      add('verkoop '+k,false,reason);
     }
     continue;
    }
    const u=copy(),club=u.teams[id];
    assert.ok(G.emergencySale(u,club,k));
    const facts=()=>({ontvangst:euro(terms.sale),kas_na:euro(club.cash),achterstand_na:euro((club.playerDue11||0)+(club.salaryDue22||0)),
      ...forecastAfter(u,club),onderhoud_na:euro(club.facilities.maintenance),plaatsen_na:G.seats(club)});
    add('verkoop '+k,true,'',facts());
    if(k==='stand'){
     const p=G.serviceTerms44(u,club);
     if(!p||p.reason){add('verkoop en afkoop',false,p?.reason||'Geen clausule');continue}
     assert.ok(G.endService44(u,club));
     add('verkoop en afkoop',true,'',{...facts(),afkoop:euro(p.fee)});
    }
   }
  }
 }
 writeFileSync(cache,JSON.stringify({analysis,build,after,names,data}));
 rows.push(...data);console.log({year,clubs:threat.size,checkpoints:pending.size,comparisons:data.length});
}
const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))];
const csv=val=>'"'+String(val??'').replaceAll('"','""').replaceAll('\n',' ')+'"';
if(rows.length)writeFileSync(out+(selection?'/Inschrijfkeuzes.csv':'/kopie44.csv'),'\uFEFF'+[keys.join(';'),...rows.map(r=>keys.map(k=>csv(r[k])).join(';'))].join('\n')+'\n');
