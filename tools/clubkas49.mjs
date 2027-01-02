// Recalculate the original opening from a trusted local simulation only.
// Load the exact worker whose hash is in the checkpoint, never a later build.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [dir,out]=process.argv.slice(2);
assert.ok(dir&&out,'node tools/clubkas49.mjs dist/sim-23901-20 UITVOERMAP');
const worker=process.env.SSL_SITE||'dist/site';
const build=createHash('sha256').update(readFileSync(worker+'/world/game-worker.js')).digest('hex');
const {world_finance:F,world_licence:V,world_deals:D}=await engine();
// Identify the source's payment unit before opening any transfer
// records. Both rules exist in the archived workers. Do not select
// the closest match to the cash we are trying to check.
const probe=[0,5,61].map(n=>D.resaleProfit45(100,10,100+n));
const resaleUnit=probe[1]===1?1000:1;
assert.deepEqual(probe,resaleUnit===1000?[0,1,6]:[0,.5,6.1]);
const open=file=>{
 const raw=readFileSync(dir+'/'+file);
 const record=deserialize(file.endsWith('gz')?gunzipSync(raw):raw);
 assert.equal(record.build,build);
 return record.w;
};
const present=f=>existsSync(dir+'/'+f);
const write=(k,v)=>writeFileSync(out+'/'+k+'.json',JSON.stringify({build,...v}));
mkdirSync(out,{recursive:true});
for(let year=1;year<=21;year++){
 const input=['before-'+year+'-0.v8.gz','after-'+(year-1)+'.v8'].find(present);
 if(input){
  const w=open(input);
  assert.equal(w.year,year);assert.equal(w.day,0);
  const clubs={},rights={},appointments={};
  for(const [id,t] of Object.entries(w.teams)){
   const o=F.wagePlan10(w,t),q=V.report11(w,t),f=o.outlook,stock=t.flows||{};
   // The closing balance rolls forward before a new coach starts work.
   // A signing fee may already have left the bank on the first morning.
   const boss=t.boss20,c=boss?.deal21;
   const bills=(t.unpaid22||[]).filter(b=>b.appointment49&&b.year===year&&b.day===0);
   if(year>1&&(stock.coach||stock.coach21||bills.length||c?.sign&&c.start===year&&c.startDay34===0)){
    assert.ok(c?.started34&&c.startDay34===0&&c.start===year&&c.club===id&&c.sign>0,id+' S'+year);
    assert.ok(bills.every(b=>b.id===boss.id&&b.text==='Tekengeld'));
    const due=F.round9(bills.reduce((sum,b)=>sum+b.amount,0));
    const paid=F.round9(c.sign-due);
    // settleSalary22 also clears older salary and signing bills. Keep
    // these amounts distinct from this contract, even on the same day.
    const earlier=F.round9((stock.coach||0)-paid-(stock.coach21||0));
    assert.ok(paid>=0&&paid<=(stock.coach||0)&&earlier>=0&&(stock.coach21||0)<=0,id+' S'+year);
    // No payment leaves even the exact binary value of the previous
    // closing cash untouched. settleSalary22 posts whole euros and
    // normalises the account only when a payment actually takes place.
    const expected=paid||earlier?F.round9(t.opening-paid-earlier):t.opening;
    assert.equal(t.cash,expected,id+' S'+year);
    appointments[id]={coach:boss.id,name:boss.name,sign:c.sign,paid,due,earlier};
   }
   for(const p of t.roster)if(p.sellOn)rights[p.id]=p.sellOn;
   clubs[id]={name:t.name,cash:t.cash,debt:t.debt20||0,playerDue:t.playerDue11||0,coachDue:t.salaryDue22||0,credit:q.credit,available:q.available,arrears:q.arrears,reserve:q.reserve,due:q.due,
    forecast:f.current,gates:F.gatePlan41(w,t),merit:f.merit,sponsor:t.pending22?0:F.sponsor9(w,t),
    prizes:f.received+f.entry+(stock.cup||0)+f.expected,place:f.place,wages:52*o.weekly,fixed:o.operations,
    prudent:f.cautious,normal:f.normal,ambitious:f.ambitious};
  }
  write('opening-'+year,{year,seed:w.seed,clubs,rights,appointments,resaleUnit});
  console.log('Opening',year,clubs.c0?.forecast,clubs.c0?.wages);
 }
 if(year===21)break;
 const file='before-'+year+'-172-close.v8.gz';
 if(present(file)){
  const w=open(file),clubs={};
  assert.equal(w.year,year);assert.ok(w.finished);
  for(const [id,t] of Object.entries(w.teams)){
   clubs[id]={cash:t.cash,missions:t.flows?.missions29||0,playerDue:t.playerDue11||0,coachDue:t.salaryDue22||0,size:t.roster.length};
  }
  write('slotdag-'+year,{year,clubs});
 }
 const done=['after-'+year+'.v8','before-'+(year+1)+'-17.v8.gz','before-'+year+'-172-close.v8.gz'].find(present);
 if(!done)break;
 const w=open(done),returns=[],seen=new Set(),sales=[];
 // A summer acquisition can be sold again in winter. Its clause cannot
 // appear in the opening snapshot. Reconcile the gross amount from the
 // player's dossier with the independent net proceeds in the buyer's
 // career history and the actual seller of the previous acquisition.
 const tracks=new Map((w.history||[]).filter(h=>h.track32).map(h=>[h.year,h.track32]));
 if(w.track32)tracks.set(w.track32.y,w.track32);
 const ledger=tracks.get(year),netByBuy=new Map(),resales=[];
 for(const m of ledger?.moves||[])if(m.sale!=null)netByBuy.set([m.p,m.c,m.start].join('|'),m.sale);
 for(const [p,c,start,net]of ledger?.sales||[])netByBuy.set([p,c,start].join('|'),net);
 function inspect(id,l){
  if(seen.has(id))return;
  seen.add(id);
  const permanent=['Transfer','Koopoptie','Verkoop','Transfervrij'];
  let buy;
  for(const e of l?.events||[]){
   if(permanent.includes(e[2])){
    if(e[0]===year&&e[4]&&buy?.[3]===e[5]){
     const tr=tracks.get(buy[0]);
     if(tr){
      const stamp=Date.UTC(2025+buy[0],tr.aug?7:6,5)/86400000+buy[1];
      const net=netByBuy.get([id,e[5],stamp].join('|'));
      if(net!=null&&net!==e[4]){
       assert.ok(net>=0&&net<e[4]&&w.teams[buy[5]],'Controleer verkoop '+id);
       resales.push({id,day:e[1],seller:e[5],buyer:e[3],gross:e[4],net,prior:buy[5],start:buy.slice(0,2)});
      }
     }
    }
    buy=e;
   }
   if(e[0]!==year)continue;
   if(e[2]==='Terug na huur'&&e[6]?.length>=8)returns.push({id,day:e[1],parent:e[3],borrower:e[5],net:e[6][7],penalty:e[6][8]||0,side:e[6][4]});
   if(['Huur','Verhuur','Transfer','Koopoptie','Verkoop','Transfervrij'].includes(e[2]))sales.push([e[0],e[1],id,'',e[5],e[3],e[4],e[2]]);
  }
 }
 for(const t of Object.values(w.teams))for(const p of t.roster)inspect(p.id,p.life20);
 for(const p of w.free||[])inspect(p.id,p.life20);
 for(const n of Object.values(w.globe20?.nations||{}))for(const p of n.depth21||[])inspect(p.id,p.life20);
 for(const row of w.globe20?.retired||[])inspect(row[0],JSON.parse(row[9]));
 // Claims passed to the administrator no longer appear as club debt.
 // Keep the accepted claim apart from later payments by that estate.
 const estates={};
 for(const e of w.estates22||[])if(e.year===year){
  const creditors=e.creditors11||[];
  const sum=(field,kind)=>Math.round(1000*creditors.filter(r=>r.kind===kind).reduce((s,r)=>s+(r[field]||0),0))/1000;
  assert.equal(sum('amount','players'),e.unpaidPlayers11||0,e.id);
  assert.equal(sum('amount','salary'),e.unpaidCoach||0,e.id);
  assert.ok(!estates[e.id]);
  estates[e.id]={day:e.day,players:e.unpaidPlayers11||0,coach:e.unpaidCoach||0,
   paidPlayers:sum('paid','players'),paidCoach:sum('paid','salary'),refund:e.refund11||0};
 }
 write('returns-'+year,{year,seed:w.seed,returns,sales,resales,estates});
 console.log('Afgesloten',year,'huurafrekeningen',returns.length,'overgangen met spelersdossier',sales.length);
}
