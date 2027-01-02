// Reconstruct from the closed S2 calendar of tools/herhaal243.mjs.
// Use the original world and match workers. Keep measurements separate.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {roundPool} from './round-pool.mjs';
import {createHash} from 'node:crypto';
import {readFileSync as file,writeFileSync as save,existsSync as exists,renameSync,mkdirSync} from 'node:fs';
import {deserialize,serialize} from 'node:v8';
import {gzipSync as zip,gunzipSync as unpack,zstdCompressSync,zstdDecompressSync,constants} from 'node:zlib';
import {join,resolve} from 'node:path';

const [saved,folder,end='7',limit='28',probe]=process.argv.slice(2);
const pilot=probe==='--eerste-dag';
if(pilot)assert.deepEqual([end,limit],['3','1']);
else assert.ok(+limit===0||!(+limit%14),'Bewaar voor hervatting de veertiendaagse indeling van 2.43.');
const site=resolve(process.env.SSL_SITE);
mkdirSync(folder,{recursive:true});
const sha=x=>createHash('sha256').update(x).digest('hex');
const build=sha(file(join(site,'world/game-worker.js')));
const rounds=sha(file(join(site,'world/game-round.js')));
assert.equal(build,'f8562ac4cc9409ff04a6ab7539982167d869acc8e2dd5944519be098240bc48d');
assert.equal(rounds,'af5b5f4ee6e31ad510e5d3a2c6279e07e681c97584c675d6f26f1f1295adca6b');
const fileName=join(folder,'checkpoint.v8.pack');
// Existing checkpoints from the first periods are gzip. The raw V8 state
// is identical. Subsequent periods use Zstandard on this same Node release.
const oldFile=join(folder,'checkpoint.v8.gz');
if(exists(oldFile)){
 assert.ok(!exists(fileName)&&!pilot);
 renameSync(oldFile,fileName);
}
const decode=bytes=>bytes[0]===31?unpack(bytes):zstdDecompressSync(bytes);
const ceiling=Number(process.env.SSL_REPLAY_LIMIT_MB||Infinity)*1e6;
assert.ok(ceiling>0);
const encode=(value,prior)=>{
 const bytes=serialize(value);
 const compress=level=>zstdCompressSync(bytes,{params:{[constants.ZSTD_c_compressionLevel]:level}});
 let packed=compress(10);
 for(const level of [15,18,19]){
  if(prior+packed.length<=ceiling)break;
  const alternative=compress(level);
  if(alternative.length<packed.length)packed=alternative;
 }
 assert.ok(zstdDecompressSync(packed).equals(bytes));
 return packed;
};
const resume=exists(fileName);
if(pilot)assert.ok(!resume);
const read=file(resume?fileName:saved);
const previous=deserialize(decode(read));
let prior=resume?read.length:0;
assert.equal(previous.build,build);
assert.equal(previous.node,process.versions.node);
const w=previous.w;
const cursor=()=>w.globe20.transfers?.length||0;
const user=()=>w.unemployed20?null:w.club;
const euro=x=>x==null?null:Math.round(1000*x);
assert.equal(w.seed,23901);
assert.equal(w.perHalf,20);
assert.equal(Object.keys(w.teams).length,272);
if(!resume){
 assert.deepEqual([w.year,w.day,user(),w.owner21?.active||null],[3,0,'c0',null]);
 for(const [id,n,people,cash] of [['c0','PSV',2,18585830],['c271','Boavista',4,125875],['c211','Antwerp',11,741043]]){
  const t=w.teams[id];
  assert.deepEqual([t.name,t.roster.length,euro(t.cash)],[n,people,cash]);
 }
}else assert.equal(previous.rounds,rounds);
const trace=(path,body)=>{
 const temp=path+'.deel';
 save(temp,body);
 renameSync(temp,path);
};
const emit=x=>console.log(JSON.stringify(x));
emit({bron:sha(read),build,rounds,node:previous.node,seed:w.seed,helft:w.perHalf,jaar:w.year,dag:w.day,gebruiker:user(),hervat:resume});
const signatures=[
 ['if(!mandate14(w,buyer))continue;','start'],
 ['const watch=mid&&watchCover42(w,buyer);','mag'],
 ['if(!searchNow&&!prepare&&!calls)continue;','gepland','[+searchNow,+prepare,calls?.length||0]'],
 ['if(!active&&!later&&!calls)continue;','besluit','[+active,+!!later,calls?.length||0]'],
 ['seen.add(p.id);a.looked++;','bekeken'],
 ['a.bids++;','beoordeeld','p.id'],
 ['const budget=buyer.cash-pending-reserve-now;','dekking','[p.id,buyer.cash,pending,reserve,now,weeks,budget,fit]','na',true],
 ['if(choice)return choice;','betaling','[p.id,fee,now,plan,extra,review.rejection,!!choice,choice?.fit]','voor',true],
 ['if(shorter||noAdvance){','herzie','[p.id,!!shorter,!!noAdvance,review.duration,review.rejection,review.proposedWeekly,review.proposedSigning]','na',true],
 ['const planned=forecast.wageRoom-(deferred?heldPay:0);','door','[p.id,fit,proposalFit,fee,now,deal.years,deal.weekly,deal.fee]','voor',true],
 ['const offer={best,buyer,score,desk,backup,others:[]};','vergelijk','[best.p.id,score,backup,best.fee,best.deal.weekly,best.deal.fee]','voor',true],
 ['const first=choices[0];','voorkeur','choices.map(x=>[x.p.id,x.fit,x.fee,x.deal?.weekly,x.deal?.fee])','voor',true],
 ['const bids=loans.shortlist(buyer,current,nowNeed,day);','huur','bids.length','na'],
 ['orders.set(buyer,{...day,discussed:new Set(bids.map(x=>x.p.id))});','huurEerst','bids[0].p.id'],
 ['desks20.push({buyer,choices});','lijst','choices.map(x=>x.p.id)']
];
const {world_career:C,world_market:M,world_deals:D,world_competitions:K,world_recruitment:R,world_licence:V}=await engine(undefined,undefined,s=>{
 for(const [needle,label,what='null',after,extended] of signatures){
  assert.equal(s.split(needle).length,2,needle);
  const guard=extended?'&&globalThis.verdiepAntwerp49(buyer)':'';
  const added='if(w.day<=17'+guard+')globalThis.regAntwerp49(buyer,"'+label+'",'+what+');';
  s=s.replace(needle,after==='na'?needle+added:added+needle);
 }
 const close='const src=locate(w,first.owner,id),p=src?.[1],win=p&&live28(w,p);';
 assert.equal(s.split(close).length,2);
 s=s.replace(close,close+'if(w.day<=26&&globalThis.mogelijkAntwerp49())globalThis.toewijzingAntwerp49(w,id,win);');
 return s;
});
const pool=roundPool(1,site);
assert.equal(pool.hash,rounds);
const fit=p=>p.contract>0&&!(p.injuredUntil>w.day||p.suspended20>w.day);
const nfit=t=>t.roster.filter(p=>fit(p)&&p.loan?.owner!==t.id).length;
const detail=new Set();
let dayRows,events,byTeam,totals,extra;
function cases(){
 detail.clear();
 for(const t of Object.values(w.teams)){
  if(w.day===0&&t.roster.length<6||['Antwerp','PSV','Boavista','Tubize','Bordeaux','Felgueiras','Oostende','Amarante',
      'FC Dordrecht','Helmond Sport','Knokke','PEC Zwolle','Oliveirense'].includes(t.name))detail.add(t.id);
 }
}
function roster(t){
 return t.roster.map(p=>[p.id,p.name,p.contract,euro(p.week17),+fit(p),p.loan?.owner,p.injuredUntil,p.suspended20]);
}
function info(t,more=false){
 const r={kas:euro(t.cash),loon:euro(t.playerDue11||0),trainer:euro(t.salaryDue22||0),niveau:t.division+1,
  spelers:t.roster.length,fit:nfit(t),toezicht:t.watch11?.level||0,verbod:V.banned(t,w.year),
  gebruiker:user()===t.id,uitgesloten:!!t.pending22};
 if(more)Object.assign(r,{selectie:roster(t),uitspraak:t.licence?.action,ontbreekt:t.absent9});
 return r;
}
function count(t,k,add=1){
 const q=totals[t.id]??={};
 q[k]=(q[k]||0)+add;
}
function track(t,k,x){
 count(t,k);
 if(detail.has(t.id))events.push([w.day,t.id,k,x]);
}
// The opening block of S3 has already been measured at the first level.
// Added diagnostics never become a reason to consider a player.
let extended;
globalThis.verdiepAntwerp49=t=>extended&&t.id==='c211';
globalThis.mogelijkAntwerp49=()=>extra;
globalThis.toewijzingAntwerp49=(w,id,win)=>{
 const terms=w.tenders28.filter(x=>x.id===id);
 if(!terms.some(x=>x.buyer==='c211'))return;
 const rows=terms.map(x=>[x.buyer,x.owner,x.due,euro(x.fee),euro(x.deal?.weekly),euro(x.deal?.fee),x.deal?.years]);
 events.push([w.day,'c211','uitslag',[id,win?.buyer?.id,win?.score,rows]]);
};
globalThis.regAntwerp49=(t,k,x)=>{
 if(!extra&&['herzie','door','vergelijk'].includes(k))return;
 if(k==='bekeken'){count(t,k);return}
 track(t,k,x);
 if(k==='besluit'&&x.some(Boolean))count(t,'actief');
 if(k==='huur'&&x)count(t,'huurOptie',x);
};
function wrap(module,key,f){
 const fn=module[key];assert.equal(typeof fn,'function',key);
 module[key]=function(...args){return f(args,()=>fn.apply(this,args))};
}
wrap(D,'aiDeal',(args,run)=>{
 const [,t,p,s,fee,,,guaranteed=fee,report]=args,review=args[9]??{};
 args[9]=review;
 const result=run();
 if(byTeam[t.id]){
  if(extra&&['c271','c211'].includes(t.id)){
   const r=byTeam[t.id].heelJaar??={reden:{},personen:new Set()};
   const code=result?'positief':review.rejection||'overig';
   r.reden[code]=(r.reden[code]||0)+1;
   r.personen.add(p.id);
   if(w.day<=17&&t.id==='c211'){
    events.push([w.day,t.id,'loon',[p.id,review.duration,euro(review.proposedWeekly),euro(review.proposedSigning),
     result?.role,euro(result?.minimum),!!result,review.rejection,report?.confidence]]);
   }
  }
  count(t,'jaarGesprek');
  if(result)count(t,'jaarPositief');
  if(w.day<=17){
   count(t,'gesprek');
   count(t,result?'positief':'af_'+(review.rejection||'overig'));
   if(detail.has(t.id))events.push([w.day,t.id,'persoon',[p.id,p.name,s?.id,!!result,review.rejection,review.reason,
    euro(t.cash),euro(fee),euro(guaranteed),euro(result?.weekly),euro(result?.fee),result?.years,result?.role]]);
  }
 }
 return result;
});
wrap(R,'strategy42',([,t,p,,sport,offer],run)=>{
 const grade=run();
 if(w.day<=17&&globalThis.verdiepAntwerp49(t)&&!offer.summer42)
  events.push([w.day,t.id,'beleid',[p.id,sport,grade.score,grade.penalty,grade.uncovered,
    grade.weeks,grade.cost,grade.exposed,grade.free,offer.held,offer.heldPay]]);
 if(w.day<=17&&byTeam[t.id]&&!offer.summer42)track(t,'strategie',detail.has(t.id)?[p.id,sport,grade.score,euro(offer.deal?.weekly)]:null);
 return grade;
});
wrap(M,'hold28',([,t,b],run)=>{
 const r=run();
 if(extra&&w.day<=17&&t.id==='c211'){
  const pending=w.tenders28?.find(x=>x.buyer===t.id&&x.id===b.p.id);
  events.push([w.day,t.id,'ingediend',[b.p.id,r,pending?.due,euro(t.cash),euro(b.fee),euro(b.deal.weekly),euro(b.deal.fee),
   b.deal.years,b.deal.role,b.sellOn,b.deal.options20?.split,euro(b.deal.options20?.extra)]]);
 }
 if(w.day<=17&&byTeam[t.id])track(t,'bod',[b.p.id,b.p.name,b.seller?.id,euro(b.fee),euro(b.deal.weekly),euro(b.deal.fee),b.deal.years,r]);
 return r;
});
wrap(D,'sign17',([p,t,,d],run)=>{
 const r=run();
 if(w.day<=17&&byTeam[t.id])track(t,'getekend',[p.id,p.name,euro(d.weekly),euro(d.fee??d.signing),d.years]);
 return r;
});
wrap(K,'registration22',(_,run)=>{
 const teams=Object.values(w.teams);
 for(const t of teams)byTeam[t.id].controle=info(t,detail.has(t.id)||nfit(t)<5);
 const r=run();
 for(const t of teams)byTeam[t.id].ingeschreven=!t.pending22;
 return r;
});
wrap(R,'recruitBetweenSeasons',(_,run)=>{
 if(w.day<=17){
  const selected={};
  for(const id of detail)selected[id]=info(w.teams[id]);
  dayRows.push([w.day,user(),selected]);
 }
 return run();
});
let stop=false;
process.on('SIGTERM',()=>{stop=true});
process.on('SIGINT',()=>{stop=true});
try{
 while((w.year<+end||w.year===+end&&w.day<+limit)&&!exists(join(folder,'stop'))&&!stop){
  const year=w.year,day=w.day,started=Date.now(),usage=process.cpuUsage(),start=cursor();
  extra=year>=4||pilot;
  extended=extra||day>0;
  cases();events=[];dayRows=[];
  totals={};byTeam={};
  for(const t of Object.values(w.teams)){
   const r=byTeam[t.id]={};
   if(day===0)Object.assign(r,{naam:t.name,opening:info(t,detail.has(t.id))});
  }
  const until=year===+end?Math.min(day+13,+limit-1):day+13;
  const advance=until=>C.advanceInBatches(w,{until,stop:false},batch=>pool.batch(batch));
  if(day<=26&&until>=26){await advance(26);assert.equal(w.day,27)}
  if(w.day<=until)await advance(until);
  assert.ok(w.finished||w.day>day);
  const card={year,day,through:w.day,finished:!!w.finished};
  const played=w.fixtures.filter(f=>f.sc);
  card.scores=sha(JSON.stringify(played.map(f=>[f.id,f.h,f.a,f.sc,f.winner])));
  Object.assign(card,{games:played.length,moves:w.moves,youth:w.youth,retired:w.retired});
  if(card.finished){
   for(const t of Object.values(w.teams)){
    const row=byTeam[t.id];
    row.slot=info(t,detail.has(t.id));
    row.duels=0;row.reglementair=0;
   }
   for(const f of played)if(f.type!=='intl'){
    for(const id of [f.h,f.a])if(byTeam[id])byTeam[id][f.forfeit14?'reglementair':'duels']++;
   }
   assert.equal(played.length,w.fixtures.length);
   assert.ok(C.newSeason(w));
   for(const t of Object.values(w.teams)){
    const r=byTeam[t.id];r.volgend=info(t,detail.has(t.id));
    if(detail.has(t.id)||t.licence?.action==='bankrupt'){
     r.rekening=t.ledger;
     const h=w.history.find(v=>v.year===year);
     r.klasse=h?.clubs?.[t.id]||null;
     r.zonderRang=h?.unrankedMoney22?.[t.id];
    }
   }
   card.boedels=(w.estates22||[]).filter(e=>e.year===year);
  }
  const tx=(w.globe20.transfers||[]).slice(0,cursor()-start).reverse();
  assert.ok(cursor()>=start);
  card.aantal=tx.length;
  for(const t of Object.values(byTeam))if(t.heelJaar)t.heelJaar.personen=[...t.heelJaar.personen];
  const out=zip(JSON.stringify({card,byTeam,totals,events,dayRows,tx}),{level:6});
  if(pilot){
   trace(join(folder,'controle-dag0.json.gz'),out);
   emit({pilot,slot:sha(JSON.stringify(w)),uitvoer:out.length});
   break;
  }
  const checkpoint=encode({build,rounds,node:process.versions.node,w},prior);
  // Keep the preceding complete state intact if the local budget is exhausted.
  if(prior+checkpoint.length>ceiling){
   throw new Error('Controleer beschikbare ruimte voor twee gelijktijdige hervatbestanden. Laatste volledige periode blijft bruikbaar.');
  }
  prior=checkpoint.length;
  trace(join(folder,'blok-'+year+'-'+day+'.json.gz'),out);
  trace(fileName,checkpoint);
  const cpu=process.cpuUsage(usage);
  emit({...card,boedels:card.boedels?.map(e=>[e.name,e.unpaid]),gebruik:user(),
   antwerp:info(w.teams.c211),psv:info(w.teams.c0),boavista:info(w.teams.c271),
   data:out.length,opslag:checkpoint.length,hash:sha(checkpoint),
   cpu:Math.round((cpu.system+cpu.user)/1e6),ms:Date.now()-started});
  if(year===3&&day===14){
   assert.equal(byTeam.c0.controle.gebruiker,true);
   assert.equal(byTeam.c0.controle.fit,2);
   assert.equal(byTeam.c0.ingeschreven,false);
  }
  if(year===4&&day===14){
   // Compare the second block with its day-zero counterpart.
   const first=JSON.parse(unpack(file(join(folder,'blok-4-0.json.gz'))));
   const b=first.totals.c271;
   assert.equal((totals.c271.gesprek||0)+(b.gesprek||0),243);
   assert.equal((totals.c271.positief||0)+(b.positief||0),0);
  }
  if(card.finished&&year===3){
   assert.equal(euro(w.teams.c0.cash),16562356);
   assert.equal(euro(w.teams.c271.cash),9027);
  }
  if(card.finished&&[4,5,6].includes(year)){
   const [name,amount]=({4:['Boavista',182431],5:['Oostende',57138],6:['Tubize',299308]})[year];
   assert.deepEqual(card.boedels.map(e=>[e.name,euro(e.unpaid)]),[[name,amount]]);
  }
 }
}finally{await pool.close()}
