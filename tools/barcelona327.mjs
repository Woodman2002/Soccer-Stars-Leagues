// Meet autonome huur en echte aftrappen bij FC Barcelona in de duurproef 717.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {roundPool} from "./round-pool.mjs";
import {isDeepStrictEqual} from "node:util";
import {createHash} from 'node:crypto';
import {readFileSync as file,writeFileSync,statfsSync,readdirSync,statSync,renameSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {deserialize,serialize} from 'node:v8';
const [mode,dir,work]=process.argv.slice(2);
const digest=x=>createHash('sha256').update(x).digest('hex');
const build='f5e7e4cf63fa8b665f37f0acbc03faad2ef7dc57a7c31937fc8af690cf59542b';
const club='c102';
const site=process.env.SSL_SITE||'dist/site';
assert.equal(digest(file(site+'/world/game-worker.js')),build);
function read(name) {
 const x=JSON.parse(gunzipSync(file(dir+'/'+name+'.json.gz')));
 assert.equal(x.seed,717);assert.equal(x.build,build);
 assert(!x.ingreep);
 return x;
}
function state(path){
 const raw=file(path),{w,source}=deserialize(gunzipSync(raw));
 assert(w.year===2&&w.seed===717&&source.build===build&&source.node===process.versions.node&&!source.ingreep);
 assert(w.exact&&w.perHalf===20&&w.unemployed20&&!w.owner21?.active&&!w.coach);
 return {source,w,hash:digest(raw)};
}
async function season(){
 const {core_match_stats:S,world_career:C}=await engine();
 const {source,w,hash}=state((work||dir)+'/laatste.v8.gz');
 if(mode==='veld-herhalen'){
  assert.equal(w.day,0);
  const pool=roundPool(2,site);
  try{
   assert.equal(pool.hash,source.round);
   for(const until of [16,18,26,40,54,68,82])
    await C.advanceInBatches(w,{until,stop:false},matches=>pool.batch(matches));
  }finally{await pool.close()}
 }
 assert.equal(w.day,83);
 const target=JSON.parse(file(dir+'/2-83-opslag.json'));
 const played=w.fixtures.filter(f=>f.sc);
 assert.equal(digest(JSON.stringify(played.map(f=>[f.id,f.h,f.a,f.sc,f.winner]))),target.gameHash);
 assert.equal(Buffer.byteLength(JSON.stringify(w)),target.bytes);
 const t=w.teams[club],rows=read('season-2-after-window').clubs[club].roster;
 const opening=new Map(rows.map(p=>[p.id,p]));
 const matches=[];
 for(const f of w.fixtures.filter(f=>f.sc&&f.day<83&&[f.a,f.h].includes(club)).sort((a,b)=>a.day-b.day)){
  assert(!f.quick13&&!f.forfeit14&&f.type!=='intl');
  const r=f.analysis21||S.unpackReport23(f.packed23);
  const own=r.rows.filter(p=>p.s===+(club===f.a));
  const players=own.map(p=>[p.id,p.start,p.minutes]);
  assert.equal(own.filter(p=>p.start).length,5);
  assert(own.every(p=>opening.has(p.id)&&p.minutes===90));
  matches.push({day:f.day,kind:f.type,f:f.id,opponent:f.h===club?f.a:f.h,home:f.h===club,result:f.sc,players});
 }
 assert.equal(matches.length,11);
 const usage=rows.map(({id,name,rating})=>{
  const p=t.roster.find(x=>x.id===id);
  const total=p.usage14.rows.find(r=>r[0]===2&&r[1]===club&&r[2]==='*');
  const recent=p.usage14.recent.filter(a=>a[0]===2&&a[1]===club&&a[3]<83).map(x=>x.slice(3,8));
  return {id,name,rating,totals:total.slice(3,17),recent};
 });
 const moves=w.globe20.transfers.filter(m=>m[0]===2&&m[1]<83&&(m[4]===club||m[5]===club));
 assert.equal(moves.length,4);assert(moves.every(m=>m[7]==='Huur'));
 const loans=Object.values(w.teams).flatMap(b=>b.roster.filter(p=>p.loan?.owner===club)
   .map(p=>({id:p.id,name:p.name,at:b.name,share:p.loan.share,until:p.loan.end42,terms:p.loan.pact27})));
 const result={source,day:w.day,matches,usage,moves,loans};
 if(mode==='veld')return {...result,hash};
 const {hash:known,...previous}=JSON.parse(file(process.argv[5]));
 assert.deepEqual(JSON.parse(JSON.stringify(result)),previous);
 return {source,day:w.day,known,games:result.matches.length};
}
if(mode==='veld'||mode==='veld-herhalen')console.log(JSON.stringify(await season()));
if(mode==='proef')await replay();
if(mode==='controle')await verify();

function observe(src){
 function before(mark,code){
  assert.equal(src.split(mark).length,2,mark);
  src=src.replace(mark,code+'\n'+mark);
 }
 const involved="if(t.id==='c102'||buyer.id==='c102')globalThis.bcn717.";
 const buyer="if(buyer.id==='c102')globalThis.bcn717.";
 before("const answer=proposal(w,buyer,p,t,2,undefined,'loan');",involved+"request(w,t,buyer,p,prospect);");
 before('const score=R.spread42(build,grade.score,L.upfront42(terms),wage(p)*terms.share);',
  involved+'grade(pact,terms,grade,review,build,answer);');
 before('return best&&Object.assign(best,L.preference42(w,t,buyer,p,best,answer))',
  involved+'discuss(w,t,buyer,p,best,review);');
 before('changed.add(t);changed.add(buyer);signed.add(buyer);',involved+'winner(w,best,pending);');
 before("const reason=preference<0?pathway.reason||p.name+' vindt de rol en de zekerheid van deze huur te beperkt.':",
  "if(parent.id==='c102')globalThis.bcn717.pact({ownerValue,compensation,valueOfService,quoted,share,option,goal:deal.goal,rights:deal.rights,back,send,standby,protectionCost,protection,promised,returnValue,retained,home,lostDepth,futureLoss,target,covered,preference,tenantValue,trust});");
 before('if(!searchNow&&!prepare&&!calls)return;',buyer+'search(w,buyer,searchNow,prepare,watch,calls);');
 before('if(!active&&!later&&!calls)return;',buyer+'attention(w,buyer,current,nowNeed,active,later,rent);');
 before('seen.add(p.id);a.looked++;',buyer+"approach(w,seller,p);if(seller?.id==='c102')globalThis.bcn717.interest(w,buyer,p);");
 before('const choice=payment42(w,buyer,seller,p,{first:fee,ask,limit,split,alternate,requested:human,sellOn,conditional:conditional&&(!human||demand.published!=null)},({fee,now,plan,extra},review)=>{',
  buyer+"quote(w,seller,p,report,fit0,ask,fee,limit);if(seller?.id==='c102')globalThis.bcn717.assessed(w,buyer,p,fit0,ask,fee,limit);");
 before('if(choice)return choice;\n  if(![\'cash\',\'permit\',\'budget\',\'strategy\'].includes(review.rejection))break;',
  buyer+'response(w,p,fee,now,review,choice);');
 before('if(day.calls49?.entries.length)buyer.loanCalls49=day.calls49;',buyer+'loans(w,bids);');
 before('if(!choices.length&&study)talent29.aiObserve(w,buyer,study,policy);',buyer+'offers(w,choices);');
 before('scan14?.data.clear();scan14?.opening.clear();',
  'globalThis.bcn717.sales(w,proposals20,refused);');
 before('if(module22.combinedSale42(w,seller,best.p,slots))continue;',
  "if(seller?.id==='c102'||buyer.id==='c102')globalThis.bcn717.candidate(w,buyer,best);");
 before("const loan=type==='Huur'||type==='Verhuur';",
  "if(from==='c102'||to==='c102')globalThis.bcn717.move(w,p,from,to,fee,type);");
 return src;
}
function pick(x,fields){return Object.fromEntries(fields.split(' ').map(k=>[k,x?.[k]]))}
function slim(x){return {id:x.p.id,from:x.t.id,to:x.buyer.id,...pick(x,'score ownerScore player share fee end42 option')}}
function actual(d,p){return {id:p.id,name:p.name,rating:d.overall(p),contract:p.contract,weekly:d.wage(p),
  role:p.mood17?.role,request:p.mood17?.request,owner:p.loan?.owner,until:p.loan?.end42,goal:p.loan?.pact27?.goal}}
function chart(t,r){
 const v=r.view14(t.w,t.club),n=r.recruitmentNeed(t.club,v);
 return {...pick(v,'pressure target ready42 needSubs returning entryReady44 coverDay42 workload near42 wageRoom quality'),cover:n.coverPlan}
}
async function replay(){
 const {source,w}=state(work+'/laatste.v8.gz');
 assert.equal(w.day,0);
 const mod=await engine(undefined,undefined,observe);
 const {core_players:Q,world_career:C,world_emergency:E,world_deals:D}=mod;
 const signatures=[],checks=[],contacts=[],queries=[],sales=[],moves=[],rounds=[],seen={},prices=[],save=new Map();
 let pact;
 const grade=new WeakMap(),quote=new Map();
 const active=()=>rounds.at(-1),byName=(t,p)=>[t?.id??'free',p.id,p.name];
 globalThis.bcn717={
  move(w,p,from,to,fee,type){
   moves.push({day:w.day,p:actual(Q,p),from,to,fee,type,players:w.teams[club].roster.map(Q.overall),cash:w.teams[club].cash});
  },
  search(w,b,now,prepare,watch,calls){
   rounds.push({day:w.day,size:b.roster.length,cash:b.cash,now:!!now,prepare:!!prepare,watch:!!watch,
    messages:calls?.length||0,seen:{free:0,club:0,outside:0},quotes:0,profile:{},loans:[],offers:[]});
  },
  attention(w,b,current,n,activeNow,later,rent){
   Object.assign(active(),{activeNow:!!activeNow,later:!!later,rent:!!rent,
    ...pick(current,'wageRoom target pressure workload ready42 returning'),cover:n.coverPlan});
  },
  approach(w,seller,p){
   const key=!seller?'free':seller.outside42?'outside':'club';
   active().seen[key]++;
  },
  interest(w,b,p){
   const byDay=seen[w.day]??={};
   byDay[p.name]=(byDay[p.name]||0)+1;
  },
  assessed(w,b,p,fit,ask,fee,limit){
   if(fit>0)prices.push({day:w.day,p:p.name,buyer:b.id,fit,ask,fee,limit});
  },
  candidate(w,b,x){
   sales.push({day:w.day,phase:'kandidaat',buyer:b.id,p:byName(x.seller,x.p),fee:x.fee,fit:x.fit});
  },
  quote(w,seller,p,report,fit,ask,fee,limit){
   active().quotes++;
   const x={day:w.day,player:byName(seller,p),rating:Q.overall(report),fit,ask,fee,limit,tries:[]};
   quote.set(p.id,x);queries.push(x);
  },
  response(w,p,fee,now,review,choice){
   const q=quote.get(p.id);
   if(!q||q.day!==w.day)return;
   const why=choice?'keuze':review.rejection||'overig';
   const scores=active().profile;
   scores[why]=(scores[why]||0)+1;
   q.tries.push({fee,now,why,...pick(review,'proposedSigning proposedWeekly'),fit:choice?.fit});
  },
  loans(w,bids){active().loans=bids.map(slim)},
  offers(w,choices){active().offers=choices.map(x=>[...byName(x.seller,x.p),x.fee,x.deal?.weekly,x.fit])},
  sales(w,proposals,refused){
   function sale(x,phase){
    if(x.buyer.id!==club&&x.best.seller?.id!==club)return;
    const {buyer,best}=x;
    sales.push({day:w.day,phase,buyer:buyer.id,p:byName(best.seller,best.p),fee:best.fee,fit:best.fit});
   }
   for(const x of refused)sale(x,'geweigerd');
   for(const x of proposals.values()){
    sale(x,'bespreking');
    for(const y of x.others||[])sale(y,'concurrent');
   }
  },
  pact(x){pact=x},
  request(w,t,b,p,report){
   contacts.push({day:w.day,player:p.name,from:t.id,to:b.id,report:Q.overall(report)});
  },
  grade(terms,l,g,r,x,answer){
   grade.set(terms,{pact,terms:pick(l,'share fee option must28 end42'),
    grade:pick(g,'interest score burden loss continuity opportunity work idle overlap extra unfunded roomAfter'),
    held:pick(r,'held heldBids heldPay delayedPay'),report:structuredClone(r.report),
    options:structuredClone(r.options),school:structuredClone(r.school),answer:pick(answer,'share42 willing credibility42'),
    seller:pick(r,'needParent a b mem'),path:r.pathway});
  },
  discuss(w,t,b,p,x,r){
   const c=contacts.at(-1);
   Object.assign(c,{...pick(r.pathway,'minutesHome minutesAway parentGap needNow benchRisk'),
    score:x?.score,fee:x?.fee});
  },
  winner(w,x,pending){
   const {p,t,buyer:b,pact}=x;
   const info=grade.get(pact);
   const deal={...slim(x),name:p.name,day:w.day,choice:pact,...info};
   const row={...deal,before:t.roster.map(y=>actual(Q,y)),buyer:b.roster.map(y=>actual(Q,y)),
    competing:pending.flat().filter(z=>z.p===p||z.buyer===b).map(slim)};
   signatures.push(row);
   // One file per day. Keep each decision just before the handoff.
   const copy={source,w:structuredClone(w),deal};
   if(!save.has(w.day))save.set(w.day,copy);
   else {
    const first=save.get(w.day);
    assert.equal(w.day,8);assert(!first.second);
    // Share unchanged data only inside this archive. Load one independent
    // decision at a time with structuredClone.
    for(const k of Object.keys(copy.w)){
     if(k==='teams'){
      for(const [id,t] of Object.entries(copy.w.teams)){
       if(isDeepStrictEqual(t,first.w.teams[id]))copy.w.teams[id]=first.w.teams[id];
      }
     }else if(isDeepStrictEqual(copy.w[k],first.w[k]))copy.w[k]=first.w[k];
    }
    first.second=copy;
   }
  }
 };
 function check(day){
  const saved=read('2-'+day),target=JSON.parse(file(dir+'/2-'+day+'-opslag.json'));
  assert.equal(w.day,day);assert.equal(saved.clubs.length,272);
  for(const row of saved.clubs){
   const t=w.teams[row.id],all=t.roster.filter(p=>p.contract>0&&p.coverSlot==null);
   assert(!D.controls42(w,t));
   assert.deepEqual([t.cash,all.map(x=>x.id),all.filter(p=>E.playable(w,t,p)).length],[row.cash,row.roster,row.ready]);
  }
  assert.deepEqual((w.globe20.transfers||[]).filter(m=>m[0]===w.year&&m[7]==='Huur'),saved.moves);
  const bytes=Buffer.byteLength(JSON.stringify(w));
  assert.equal(bytes,target.bytes);
  const played=w.fixtures.filter(f=>f.sc);
  assert.equal(played.length,saved.games);
  assert.equal(digest(JSON.stringify(played.map(f=>[f.id,f.h,f.a,f.sc,f.winner]))),target.gameHash);
  checks.push({day,clubs:saved.clubs.length,bytes,loans:saved.moves.length,games:played.length});
 }
 function store(){
  for(const [day,copy] of save){
   const path=work+'/2-'+day+'.v8.gz';
   const data=gzipSync(serialize(copy),{level:7});
   const space=statfsSync(work),used=readdirSync(work).reduce((a,p)=>a+statSync(work+'/'+p).size,0);
   assert(space.bavail*space.bsize>data.length+48*1024**2&&used+data.length<40000000);
   writeFileSync(path+'.new',data);renameSync(path+'.new',path);
   console.error(path,data.length,copy.deal.name,copy.second?.deal.name||'');
  }
  save.clear();
 }
 check(0);
 const pool=roundPool(2,site);
 try{
  assert.equal(pool.hash,source.round);
  for(const until of [16,18,26]){
   await C.advanceInBatches(w,{until,stop:false},matches=>{
    assert(matches.every(m=>!m.quick13&&m.clock.regular===120*240));
    return pool.batch(matches);
   });
   check(until+1);store();
  }
 }finally{await pool.close()}
 assert.deepEqual(moves.map(m=>m.day),[8,8,9,18]);
 assert.equal(signatures.length,4);
 const notable=queries.filter(q=>q.tries.length&&q.fit>0||q.tries.some(x=>x.why==='keuze'));
 console.log(JSON.stringify({source,checks,moves,signatures,rounds,sales,contacts,seen,prices,
  queries:queries.length,discussed:queries.filter(q=>q.tries.length).length,notable}));
}
async function verify(){
 const current=process.argv[5],rounds=[];
 const before=await engine();
 let next;
 if(current){
  assert.equal(digest(file(current+'/world/game-worker.js')),'4727f2572a1111a0e274dee5c4c4a52124612a5efe9e56f7f9d6e34edf8951fb');
  process.env.SSL_SITE=current;
  next=await engine();
 }
 function diagnostic(saved,mod,mode){
  const {w,deal:d}=structuredClone(saved);
  const t=w.teams[club],b=w.teams[d.to],p=t.roster.find(q=>q.id===d.id);
  const {world_loans:L,world_recruitment:R,world_deals:D,world_finance:F,core_players:Q}=mod;
  assert.equal(w.day,d.day);assert.equal(d.from,club);assert(p);
  assert(!D.controls42(w,t)&&!D.controls42(w,b));
  const terms=structuredClone(d.terms),report=structuredClone(d.report);
  const real=pick(d.choice,'goal rights refund42 cause42 penalty42');
  const rank=t.roster.filter(x=>x!==p).sort((a,b)=>Q.overall(b)-Q.overall(a));
  const alter=(x,changes)=>{for(const k of ['power','aim','mass','stamina'])x[k]=Math.max(1,changes(x,k))};
  if(mode==='zwaardere bank')alter(rank[5],()=>Q.overall(p));
  if(mode==='lager advies')alter(report,(x,k)=>x[k]-x.margin49);
  if(mode==='bekende techniek')alter(report,(_,k)=>p[k]);
  if(mode==='verborgen plafond')p.potential=99;
  let custom=null;
  if(mode==='geen recht')custom={...real,rights:0};
  if(mode==='geen doel')custom={...real,goal:0};
  if(mode==='geen som')custom={...real,fee28:0};
  if(mode==='geen recht of som')custom={...real,rights:0,fee28:0};
  if(mode==='4727f257 vast')custom={...real,fee28:d.fee};
  const r=L.review42(w,t,b,p,report);
  const a=L.offer27(w,t,b,p,d.share,false,custom,0,r);
  const fee=custom?.fee28??L.loanFee12(w,p,d.share,false,t,b,r);
  const value=Q.scale11(Q.overall(p))*52*L.remaining42(w,p);
  const compensation=r.a.finance*Math.log1p(fee/Math.max(1,value));
  Object.assign(r,d.held,{options:structuredClone(d.options),school:structuredClone(d.school)});
  terms.fee=fee;
  if(a.penalty42)terms.pact27={penalty42:a.penalty42};
  const score=L.tenant42(w,b,p,a,terms,r);
  const result={mode,report:Q.overall(report),fee,...pick(a,'ok reason goal rights cause42 refund42 penalty42 ownerValue preference chance'),
   ...pick(r.pathway,'minutesHome minutesAway possible needNow benchRisk shortage parentGap'),standby:a.standby,compensation,
   net:a.ownerValue+compensation,buyer:Number.isFinite(score.score)?score.score:null};
  if(mode==='feitelijk'){
   const salary=F.wagePlan10(w,t);
   const v=chart({w,club:t},R);
   const hold=L.onLoan22(w,t);
   const other=b.roster.filter(q=>q.loan);
   const schedule=R.fixtures14(w,t).filter(f=>!f.sc&&!f.withdrawn22&&f.type!=='intl'&&f.day>=w.day&&
     (f.h===club||f.a===club)&&!(f.day>=d.end42)).map(f=>[f.day,f.code]).sort((a,b)=>a[0]-b[0]);
   result.parent={cash:t.cash,arrears:(t.playerDue11||0)+(t.salaryDue22||0),emergency:D.recoverySale11(w,t),
    annual:salary.capacity-52*salary.weekly,visie:v,previous:hold.map(q=>actual(Q,q)),rating:Q.overall(p),
    left:rank.map(Q.overall),next:R.squad42(w,t,1).five.map(x=>x.id),schedule};
   result.tenant={cash:b.cash,prior:other.map(q=>actual(Q,q)),visie:chart({w,club:b},R),
    dispute:r.competition.conflict49,rival:r.competition.player,opportunity:score.opportunity};
   // Compare projections for an outstanding pledge over the shared
   // period only. No signing or alteration of the live world.
   for(const [i,x] of other.entries()){
    const firstEnd=Math.min(...[x.loan.end42,d.end42].filter(Number.isFinite));
    const minutes=()=>R.minutes42(w,b,x,undefined,'now',undefined,Number.isFinite(firstEnd)?firstEnd:undefined);
    const before=minutes();
    const withPlayer=y=>{
     const copy={...y,loan:{...terms,owner:t.id,year:w.year,start:w.day}};
     b.roster.push(copy);
     try{return minutes().minutes}finally{assert.equal(b.roster.pop(),copy)}
    };
    result.tenant.prior[i].impact={available:90*before.available,before:before.minutes,
     report:withPlayer(report),actual:withPlayer(p)};
   }
   result.weekly=Q.wage(p);result.weeks=L.remaining42(w,p)*52;
   result.saving=result.weekly*result.weeks*d.share;
   result.agree=['preference','chance','ownerValue','standby'].every(k=>Math.abs(a[k]-d.choice[k])<1e-8)&&
    ['goal','rights','cause42','refund42','penalty42'].every(k=>d.choice[k]===a[k])&&
    d.fee===fee&&Math.abs(compensation-d.pact.compensation)<1e-8&&Math.abs(d.score-score.score)<1e-8;
   assert(result.agree,d.name);
  }
  return result;
 }
 for(const day of [8,9,18]){
  const raw=file(work+'/2-'+day+'.v8.gz');
  const saved=deserialize(gunzipSync(raw));
  const memory=[saved,saved.second].filter(Boolean);
  for(const x of memory){
   const {w,deal:d}=x;
   assert.equal(d.day,day);
   const modes=['feitelijk','geen recht','geen doel','geen som','geen recht of som','verborgen plafond','lager advies','bekende techniek'];
   if(day===18)modes.push('zwaardere bank');
   const controls=modes.map(mode=>diagnostic({w,deal:d},before,mode));
   if(next)for(const mode of ['4727f257','4727f257 vast'])controls.push(diagnostic({w,deal:d},next,mode));
   rounds.push({day,id:d.id,name:d.name,club:w.teams[d.to].name,old:d.terms,controls});
  }
 }
 assert.equal(rounds.length,4);
 const follow=read('2-97');
 const exits=follow.settled.filter(([,a])=>a[3]===club).map(([id,a])=>({id,day:a[1],goal:a[6][0],
  minutes:a[6][1],available:a[6][2],reason:a[6][4]}));
 const timeline=[0,17,19,27,41,55,69,83,97].map(day=>{
  const d=read('2-'+day),c=d.clubs.find(c=>c.id===club);
  const activity=d.loans.filter(l=>l.owner===club).map(l=>[l.id,l.target,l.minutes,l.available]);
  return {day,...pick(c,'ready size cash quality ownQuality'),activity};
 });
 assert.equal(exits.length,2);
 const evidence=process.argv[6]&&summarize(process.argv[6],rounds);
 console.log(JSON.stringify({build,rounds,exits,timeline,evidence}));
}

function summarize(path,rounds){
 const initial=JSON.parse(file(path+'/barcelona.json'));
 const field=JSON.parse(file(path+'/barcelona-veld.json'));
 // Raw Node serialization length and process timings are not match evidence.
 const parts=readdirSync(work).filter(n=>/^(?:1-|season-1-|season-2-|2-0[-.])/.test(n));
 assert.equal(parts.length,45);
 for(const name of parts)assert.equal(digest(file(work+'/'+name)),digest(file(dir+'/'+name)),name);
 const results=folder=>{
  const y=JSON.parse(file(folder+'/season-1.json'));
  for(const k of ['memory','writeMs','readMs','bytes'])delete y.technical[k];
  return y;
 };
 assert.deepEqual(results(dir),results(work));
 assert.deepEqual(initial.source,field.source);
 const summer=read('2-83'),final=read('2-172-slot'),year=read('season-2-players');
 const sameClub=m=>m[0]===2&&(m[4]===club||m[5]===club);
 assert.deepEqual(year.market.filter(sameClub),field.moves);
 assert.deepEqual(summer.moves.filter(sameClub),field.moves);
 assert.deepEqual(initial.moves.map(m=>m.p.id),field.moves.map(m=>m[2]).reverse());
 assert.deepEqual(summer.clubs.find(c=>c.id===club).roster,field.usage.map(p=>p.id));
 const bench=field.usage.find(p=>p.rating===77);
 assert.equal(field.matches.length,11);
 assert.deepEqual(bench.totals,[0,0,0,0,0,990,11,0,0,0,11,0,0,11]);
 const starters=field.usage.filter(p=>p.id!==bench.id).map(p=>p.id).sort();
 for(const m of field.matches){
  assert.deepEqual(m.players.map(p=>p[0]).sort(),starters);
  assert(m.players.every(p=>p[1]===true&&p[2]===90));
 }
 const players=year.rows.filter(p=>p.owner===club||p.team===club).map(p=>({
  ...pick(p,'id name team owner actualClubMinutes loanMinutes games starts intl injuries'),
  atHome:p.actualClubMinutes-(p.loanMinutes||0)}));
 assert.equal(players.length,10);
 assert.equal(year.graduates.filter(r=>r.includes(club)).length,0);
 assert(Math.abs(players.reduce((a,x)=>a+x.atHome,0)-5*26*90)<1e-6);
 const related=new Set(rounds.flatMap(r=>[r.id,...r.controls[0].tenant.prior.map(p=>p.id)]));
 const held=final.loans.filter(x=>related.has(x.id));
 const ended=final.settled.filter(([id])=>related.has(id));
 assert.equal(held.length+ended.length,related.size);
 const stages=[[10,17],[19,26]].map(([from,to])=>{
  const inside=x=>x.day>=from&&x.day<=to;
  const rows=initial.rounds.filter(inside);
  const active=rows.filter(x=>x.activeNow).map(x=>x.day);
  const sum=arr=>arr.reduce((a,x)=>a+x,0);
  const count=x=>sum(Object.values(x));
  const examined=sum(rows.map(x=>count(x.seen)));
  const quotes=sum(rows.map(x=>x.quotes)),attempts={};
  for(const x of rows)for(const [k,n] of Object.entries(x.profile))attempts[k]=(attempts[k]||0)+n;
  const views=sum(rows.map(x=>count(initial.seen[x.day]||{})));
  const priced=initial.prices.filter(inside);
  const contacts=initial.contacts.filter(inside);
  return {from,to,active,examined,quotes,attempts,total:count(attempts),views,fit:priced.length,
   within:priced.filter(x=>x.limit>=x.ask).length,
   looking:contacts.filter(q=>q.to===club).length,approached:contacts.filter(q=>q.from===club).length,
   bids:sum(rows.map(r=>r.offers.length+r.loans.length)),talks:initial.sales.filter(inside).length};
 });
 const otherMoves=year.market.filter(m=>m[0]===2&&m[5]==='c41'&&m[7]==='Huur');
 return {equalFiles:parts.length,players,held,ended,otherMoves,stages};
}
