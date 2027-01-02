// Eerste onderhandeling op dag nul en vóór inschrijving. Nooit een seizoen doorspelen.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const site=process.env.SSL_SITE||'dist/site';
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(file(site+'/world/game-worker.js'));
const [mode,source,partners]=process.argv.slice(2);
const emit=data=>console.log(JSON.stringify(data));
const ranking=[];
function observe(src){
 const marker='for(const dossier of dossiers.slice(0,reach)){';
 assert.equal(src.split(marker).length,2);
 globalThis.rank333=(buyer,dossiers,reach)=>{
  if(!['c19','c11'].includes(buyer.id))return;
  ranking.push({buyer:buyer.id,total:dossiers.length,reach,contacts:dossiers.slice(0,reach).map(x=>x.p.name),
   place:dossiers.findIndex(x=>x.p.id===(buyer.id==='c11'?'herstart-pkk6oa1-3':'pn3qk5n-2'))+1});
 };
 return src.replace(marker,'globalThis.rank333(buyer,dossiers,reach);'+marker);
}
const {world_career:C,world_market:M,world_deals:D,world_player_dialogue:A,world_licence:V,
 world_loans:L,world_recruitment:R,world_emergency:E,world_competitions:T}=await engine('world/game-worker.js',undefined,mode==='rang'?observe:undefined);
const P=M.partners49;
const lines=p=>gunzipSync(file(p)).toString().trim().split('\n').map(x=>JSON.parse(x));
const old='docs/meting-3.0/markt/toegang/biedingen.jsonl.gz';
const money=x=>Math.round(x*1000);
function market(){
 const w=C.createWorld(null,23901);
 const prior=new Map(lines(old).map(x=>[x.id,x])),today=lines(source);
 assert.equal(prior.size,272);assert.equal(today.length,272);
 assert.equal(new Set(today.map(x=>x.id)).size,272);
 const totals={clubs:0,same:0,cheap:0,cheapBank:0,costly:0,costlyBank:0,costlyPlayer:0,refusals:{},sameOriginalStaff:0};
 const variants={},beginner=C.createWorld('c0',23901).teams.c0;
 Object.assign(totals,{sameControl:0,sameBeginner:0,conditional:0});
 for(const row of today){
  assert.equal(row.build,build);
  const t=w.teams[row.id],{build:original,...before}=prior.get(row.id);
  assert.ok(original.startsWith('40ecdd63'));
  totals.clubs++;
  const {build:current,...now}=row;
  totals.same+=Number(JSON.stringify(before)===JSON.stringify(now));
  if(row.placed)totals.cheap++;
  else if(row.modest.playerOpen&&!row.modest.permit&&row.cash<0)totals.cheapBank++;
  if(row.costly.permit)totals.costly++;
  else if(row.costly.playerOpen)totals.costlyBank++;
  else{
   totals.costlyPlayer++;
   const reason=row.costly.reason;
   totals.refusals[reason]=(totals.refusals[reason]||0)+1;
  }
  const office={...w,club:t.id,unemployed20:null};
  assert.ok(D.controls42(office,t)&&!D.controls42(w,t));
  const other={...t,manager:beginner.manager,boss20:beginner.boss20};
  const user={...office,teams:{...w.teams,[t.id]:other}};
  for(const key of ['modest','costly']){
   const record=row[key],p=w.free.find(x=>x.id===record.id);
   const quoted=D.proposal(w,t,p,null,3);
   const base=D.negotiate20(w,t,p,quoted,{});
   assert.equal(D.negotiate20(w,t,p,quoted,{pact49:'reinforcement'}),null);
   const available=d=>d.willing&&M.permitBid11(w,t,0,d.fee,d.weekly,false).ok;
   if(base.willing===record.playerOpen&&available(base)===!!record.permit&&
      money(base.weekly)===record.requested&&money(base.fee)===record.sign&&base.role===record.role)totals.sameOriginalStaff++;
   const equate=(a,b,x,f={})=>{
    const d=D.negotiate20(a,b,p,D.proposal(a,b,p,null,3),f);
    const permit=d.willing&&M.permitBid11(a,b,0,d.fee,d.weekly,false).ok;
    if(x){
     assert.deepEqual([d.role,d.weekly,d.minimum,d.fee,d.willing,permit,D.package42(b,p,d).score],
                      [x.role,x.weekly,x.minimum,x.fee,x.willing,available(x),D.package42(t,p,x).score]);
     return;
    }
    return d.willing===record.playerOpen&&permit===!!record.permit&&money(d.weekly)===record.requested&&
     money(d.fee)===record.sign&&d.role===record.role;
   };
   equate(office,t,base);
   totals.sameControl++;
   if(equate(user,other))totals.sameBeginner++;
   const score=D.package42(t,p,base).score;
   for(const kind of A.pactChoices49(w,t,p)){
    const c=variants[key+'/'+kind]??={tested:0,unwilling:0,blocked:0,better:0,worse:0,same:0};
    const deal=D.negotiate20(w,t,p,quoted,{pact49:kind});
    assert.ok(deal);c.tested++;
    equate(office,t,deal,{pact49:kind});totals.conditional++;
    assert.deepEqual([deal.weekly,deal.fee,deal.minimum,deal.willing,available(deal)],
                     [base.weekly,base.fee,base.minimum,base.willing,available(base)]);
    if(!base.willing){c.unwilling++;continue}
    if(!available(base)){c.blocked++;continue}
    const result=D.package42(t,p,deal).score;
    c[result>score?'better':result<score?'worse':'same']++;
   }
  }
 }
 emit({build,totals,variants});
}

function digest(w){
 return hash(JSON.stringify([w.day,w.globe20.transfers,w.offers,Object.values(w.teams)
  .map(t=>[t.cash,t.debt20,t.watch11,t.offers22,t.roster.map(p=>[p.id,p.contract,p.loan])])]));
}
const key=(a,b)=>[a.id,b.id].sort().join('/');
const active=(pairs,buyer,y)=>Object.entries(pairs).filter(([id,x])=>x.until>=y&&id.split('/').includes(buyer.id)).map(([id])=>id);
function evaluate(w,buyer,t,p){
 const review=L.review42(w,t,buyer,p);
 const fee=L.loanFee12(w,p,0,false,t,buyer,review);
 const q=D.proposal(w,buyer,p,t,2,undefined,'loan');
 const variants=[0,83,100].map(goal=>{
  const custom={rights:1,goal,fee28:0};
  const pact=L.offer27(w,t,buyer,p,0,false,custom,0,review);
  const terms=L.priced28(w,buyer,p,{owner:t.id,share:0,fee,option:null},custom,0,review);
  assert.equal(!!terms,fee===0);
  assert.equal(pact.ok,pact.preference>=0&&pact.ownerValue>=0&&pact.tenantValue>=-.05-review.b.patience*.2);
  const ok=!!q?.willing&&pact.ok;
  const permit=!!(ok&&terms&&L.loanPermit11(w,buyer,p,terms).ok);
  return {goal,preference:pact.preference,owner:pact.ownerValue,tenant:pact.tenantValue,ok,permit};
 });
 return {id:p.id,name:p.name,from:t.id,source:t.name,fee:money(fee),minutes:review.pathway.minutesAway,
  known:R.known42(w,buyer,p,t),willing:!!q?.willing,variants};
}
function summarise(rows){
 const n=fn=>rows.filter(fn).length;
 return {n:rows.length,noMinutes:n(r=>!r.minutes),open:n(r=>r.willing),free:n(r=>r.fee===0),min:Math.min(...rows.map(r=>r.fee)),
  trials:[0,83,100].map((goal,i)=>{
   const select=fn=>n(r=>fn(r.variants[i],r.variants[0],r));
   return {goal,player:select((a,b,r)=>r.willing&&a.preference>=0),lender:select(a=>a.owner>=0),
    allThree:select(a=>a.ok),budget:select(a=>a.permit),known:select((a,b,r)=>a.permit&&r.known),
    better:select((a,b)=>a.preference>b.preference||a.owner>b.owner),
    gained:select((a,b)=>a.ok&&!b.ok),lost:select((a,b)=>!a.ok&&b.ok),
    budgetGained:select((a,b)=>a.permit&&!b.permit),budgetLost:select((a,b)=>!a.permit&&b.permit),
    first:rows.find(r=>r.variants[i].permit)?.name};
  })};
}
function assess(w,t,desk,pairs){
 const gap=T.registrationGap42(w,t),banned=V.banned(t,w.year);
 assert.equal(V.permit11(w,t,'loan',0,0).ok,!banned);
 const row={year:w.year,id:t.id,club:t.name,ready:5-gap,banned,active:active(pairs,t,w.year)};
 w.partners49={pairs};
 const original=desk.recommend49(t,new Set());
 if(original)row.tip=original.p.name;
 if(banned){
  assert(!original);
  assert.deepEqual(desk.shortlist(t),[]);
  return row;
 }
 const dep=R.bidDepth44(w,t,R.view14(w,t)),need=R.recruitmentNeed(t,dep);
 row.bids=desk.shortlist(t,dep,need).map(x=>x.p.name);
 const all=[];
 for(const a of Object.values(w.teams)){
  if(a===t||D.linked21(w,a.id,t.id)||a.insolvent22||a.withdrawn22===w.year)continue;
  for(const p of a.roster){
   if(!L.canLend29(w,a,p)||L.pendingLoan44(w,a,p)||!E.registered(t,p)||p.injuredUntil>w.day||p.suspended20>w.day)continue;
   all.push({t:a,p});
  }
 }
 const ads=new Set(desk.offers.map(x=>x.p.id));
 // First with the historical candidates and no formal contacts.
 delete w.partners49;
 const rows=all.map(({t:a,p})=>evaluate(w,t,a,p));
 if(mode==='verschil'){
  for(const [i,row] of rows.entries()){
   const {t:a,p}=all[i],q=L.review42(w,a,t,p);
   // Replay the same roster with the observed fatigue removed, on
   // copies only. This is a diagnostic, never a step in the season.
   const rested=a.roster.some(x=>x.fit<100)?{...a,roster:a.roster.map(x=>x.fit<100?{...x,fit:100}:x)}:null;
   const control=rested?L.review42(w,rested,t,rested.roster.find(x=>x.id===p.id)):null;
   emit({...row,listed:ads.has(p.id),fit:p.fit,team:a.roster.map(x=>[x.name,x.fit]),
    rested:control?.pathway.minutesHome,
    minutesHome:q.pathway.minutesHome,standby:q.pathway.needNow,gain:q.pathway.gain,
    home:q.home,parentGap:q.pathway.parentGap,build});
  }
  return;
 }
 row.eligible=summarise(rows);
 row.advertised=summarise(rows.filter(r=>ads.has(r.id)));
 // Check actual supplementary partners. Also allow one test-only
 // relationship per independent parent, always restored after that trial.
 let tested=0,proposed=0,unknown=0,activeCandidates=0;
 const provider={};
 for(const item of all)(provider[item.t.id]??=[]).push(item);
 for(const [id,pool] of Object.entries(provider)){
  const a=w.teams[id],pair=key(t,a);
  const live=row.active.includes(pair);
  w.partners49={pairs:{[pair]:live?pairs[pair]:{start:w.year,until:w.year+1}}};
  assert(P.mutual49(w,t,a));
  const lead=P.tip(w,t,pool.filter(x=>!L.supportedOnly49(w,t)||x.p.contract>1),new Set());
  if(lead){
   proposed++;
   assert(!R.known42(w,t,lead.p,a));
   if(!ads.has(lead.p.id))unknown++;
  }
  for(const {p} of pool){
   const result=evaluate(w,t,a,p);
   assert.deepEqual(result,rows[tested++]);
   if(live)activeCandidates++;
   if(lead?.p===p&&(!row.sample||!ads.has(p.id)&&row.sample.advertised))
    row.sample={...result,advertised:ads.has(p.id),live};
  }
 }
 assert.equal(tested,rows.length);
 row.probe={tested,activeCandidates,proposed,unknown};
 delete w.partners49;
 return row;
}
function shortages(){
 const results=[];
 const packed=partners?null:JSON.parse(gunzipSync(file('docs/meting-3.0/duur327/reactie/instap333-partners.json.gz')));
 for(let y=1;y<=10;y++){
  if(mode==='verschil'&&y!==8)continue;
  const raw=file(source+'/before-'+y+'-17.v8.gz');
  const {w,build:previous}=deserialize(gunzipSync(raw));
  assert.equal(previous,'b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f');
  assert.deepEqual([w.seed,w.year,w.day,w.perHalf],[23901,y,17,20]);
  assert(!w.partners49);
  const teams=Object.values(w.teams);
  assert.equal(teams.length,272);
  const gaps=teams.filter(t=>T.registrationGap42(w,t)>0);
  const partnerFile=partners?file(partners+'/'+y+'.json'):packed[y-1];
  const pairs=JSON.parse(partnerFile).pairs;
  const before=digest(w);
  if(gaps.length)R.withViews14(w,()=>{
   const desk=D.loanSearch42(w);
   for(const t of gaps){
    if(mode==='verschil'&&t.id!=='c11')continue;
    const row=assess(w,t,desk,pairs);
    if(mode==='verschil'){
     assert.equal(t.name,'Fortuna Sittard');
     assert.equal(digest(w),before);
     return;
    }
    emit(row);results.push(row);
   }
  });
  assert.equal(digest(w),before);
  if(mode==='verschil')return;
  emit({year:y,source:hash(raw),partners:hash(partnerFile),clubs:teams.length,gaps:gaps.length});
 }
 emit({build,gaps:results.length,banned:results.filter(x=>x.banned).length});
}
// Change only the availability of the file in a one-candidate contact.
// The loan, the player's consent and registration still need their own checks.
function direct(){
 for(const [year,buyer,parent,player] of [[5,'c19','c12','pn3qk5n-2'],[8,'c11','c232','herstart-pkk6oa1-3']]){
  if(mode==='verschil'&&y!==8)continue;
  const raw=file(source+'/before-'+year+'-17.v8.gz');
  for(const branch of mode==='rang'?['day']:['day','none','ai','partner','owner','owner83']){
   const {w}=deserialize(gunzipSync(raw));
   assert.deepEqual([w.seed,w.year,w.day],[23901,year,17]);
   const t=w.teams[buyer],a=w.teams[parent],p=a.roster.find(x=>x.id===player);
   const item={year,club:t.name,source:a.name,player:p.name,branch,ready:5-T.registrationGap42(w,t)};
   const cash=[t.cash,a.cash],owners=()=>Object.values(w.teams).filter(x=>x.roster.includes(p));
   assert.equal(owners().length,1);
   if(branch==='day'){
    assert(w.unemployed20&&!w.owner21?.active&&!w.partners49);
    const original=D.loanSearch42,register=T.registration22;
    item.search=[];
    D.loanSearch42=function(...args){
     const desk=original.apply(this,args),shortlist=desk.shortlist;
     desk.shortlist=function(buyer,depth,need,options,...args){
      const ids=buyer===t?[...(options?.seen||[])]:null;
      const result=shortlist.call(this,buyer,depth,need,options,...args);
      if(ids)item.search.push({seen:ids.length,selected:ids.includes(player),bids:result.map(x=>x.p.name)});
      return result;
     };
     return desk;
    };
    T.registration22=function(...args){
     item.before=5-T.registrationGap42(w,t);
     const news=register.apply(this,args);
     item.entered=!t.pending22;
     return news;
    };
    ranking.length=0;
    try{C.advance(w,{until:17,stop:false})}
    finally{D.loanSearch42=original;T.registration22=register}
    if(mode==='rang')item.ranking=ranking.filter(x=>x.buyer===buyer);
    assert.equal(w.day,18);
    item.after=5-T.registrationGap42(w,t);
    item.signed=t.roster.includes(p);
    emit(item);
    continue;
   }
   if(branch==='partner'){
    w.partners49={pairs:{[key(t,a)]:{start:w.year,until:w.year+1}}};
    assert(P.mutual49(w,t,a));
   }
   if(branch.startsWith('owner')){
    w.owner21={...w.owner21,active:t.id};
    const owner=D.office42(w,t);
    assert(D.controls42(owner,t));
    item.request=L.borrow(owner,a.id,p.id,0,false,{goal:branch==='owner'?0:83,rights:1,fee28:0});
   }else if(branch!=='none')R.withViews14(w,()=>{
    const desk=D.loanSearch42(w);
    const tip49=desk.recommend49(t,new Set());
    item.tip=tip49?.p.name;
    item.listed=desk.offers.some(x=>x.p===p);
    item.known=R.known42(w,t,p,a);
    const seen=new Set([p.id]);
    const options={pledged:new Set(),seen,discussed:seen,choices:[],held:0,heldPay:0,weeks:0,tip49};
    const depth=R.bidDepth44(w,t,R.view14(w,t));
    const bids=desk.shortlist(t,depth,R.recruitmentNeed(t,depth),options);
    item.bids=bids.map(x=>[x.p.name,x.share,x.fee,x.pact.goal]);
    desk.settle(new Map([[t,options]]));
   });
   assert.equal(owners().length,1);
   item.signed=t.roster.includes(p);
   if(item.signed){
    assert.equal(p.loan.owner,parent);
    item.goal=p.loan.pact27.goal;
    item.cost=[p.loan.fee,p.loan.share];
    assert.deepEqual([t.cash,a.cash],cash);
   }
   item.eligible=T.eligible22(w,t);
   T.registration22(w);
   item.entered=!t.pending22;
   assert.equal(item.signed,item.eligible);
   assert.equal(item.entered,item.eligible);
   if(branch==='partner')assert.equal(item.tip,item.player);
   emit(item);
  }
 }
}
if(mode==='direct'||mode==='rang')direct();
else if(mode==='markt')market();
else if(mode==='tekort'||mode==='verschil')shortages();
else throw Error('Kies markt, tekort, verschil, direct of rang.');
