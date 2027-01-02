import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};

const {world_career:C,world_loans:L,world_market:M,world_prices:P,world_deals:D}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const B=M.partners49;
const euros=x=>Math.round(x*1000);

// Isolate the same clubs over three season numbers. Advance the clock and
// supply the minutes only. No fixtures, ageing or year-end books simulated.
// Retain the actual squads, wages, cash, fees, payroll adjustments and history.
const cases=[
 ['c218','c5','prisvfl-5','Sem Hoekstra',86,0],
 ['c13','c97','p17wo1ru-7','Luca Weber',49,38],
 ['c0','c105','peztn2y-5','Martin Diallo',47,81]
];
for(const [tenant,parent,id,name,goal,initial] of cases){
 test(name+' · vertrouwen herstellen na opzegging, een gemiste speelbelofte en een huur zonder meetmoment',async()=>{
  let w=C.createWorld(tenant,23901);
  assert.ok(B.act(w,parent,'propose').ok);
  w.day=1;B.day(w);
  assert.ok(B.view(w,parent).active);
  const initialWage=w.teams[parent].roster.find(a=>a.id===id).week17;
  assert.ok(initialWage>0);
  for(const [year,minutes,available] of [[1,0,900],[2,0,0],[3,900,900]]){
   if(year>1){w.year=year;w.day=0}
   const t=w.teams[tenant],s=w.teams[parent],p=s.roster.find(a=>a.id===id);
   assert.equal(p.name,name);
   assert.equal(p.week17,initialWage);
   assert.equal(B.view(w,parent).active,year===1);
   const before=L.memory27(w,s,t),prior=P.bond28(w,s,t);
   assert.equal(before.n,year===1?0:1);
   if(year>1)assert.ok(before.trust<0&&prior<0);
   // Follow the borrowing desk. Use the actual suggested terms, with 100%
   // wage share, no option and no user-supplied fee or purchase price.
   const draft={...L.offer27(w,s,t,p,1,false,null,2).proposed,must28:false};
   const quote=L.loanTerms(w,parent,id,1,false,draft);
   assert.ok(quote&&L.loanPermit11(w,t,p,quote).ok);
   assert.equal(draft.goal,goal);
   if(year===1)assert.equal(quote.fee,initial);
   const cash=[s.cash,t.cash],adjust=t.payAdjustment||0;
   const change=()=>[euros(s.cash-cash[0]),euros(t.cash-cash[1])];
   assert.ok(L.borrow(w,parent,id,1,false,draft));
   assert.ok(t.roster.includes(p)&&!s.roster.includes(p));
   assert.deepEqual([p.loan.share,p.loan.fee,p.loan.pact27.goal],[1,quote.fee,goal]);
   assert.deepEqual(change(),[euros(quote.fee),euros(0-quote.fee)]);
   if(year===1)assert.ok(B.act(w,parent,'end').ok);
   assert.ok(!B.view(w,parent).active);
   assert.equal(p.loan.pact27.goal,goal);
   assert.deepEqual(L.memory27(w,s,t),before);

   const start=w.day;
   let net=0;
   if(!available){
    // No eligible match yet. The borrower invokes the actual return clause.
    w.day=21;
    assert.equal(L.eligible27(w,t,p,2),'');
    assert.equal(L.progress27(w,t,p).share,null);
    net=L.settlement42(w,p.loan,2).net;
    assert.ok(L.end27(w,t,p,2));
   }else{
    w.day=w.long16?320:172;
    const usage=p.usage14??={rows:[],recent:[]};
    const starts=minutes/90,unused=10-starts;
    usage.rows.push([year,tenant,'*',starts,0,0,starts,minutes,available,10,starts,0,0,unused,0,starts,unused,0,0]);
    assert.equal(L.progress27(w,t,p).share,minutes/available);
    L.returnLoans(w);
   }
   assert.ok(!p.loan&&s.roster.includes(p)&&!t.roster.includes(p));
   assert.deepEqual(change(),[euros(quote.fee-net),euros(net-quote.fee)]);
   const duration=D.portion11(w)-D.portion11(w,start);
   assert.equal(euros(t.payAdjustment-adjust),euros(initialWage*52*duration));
   assert.deepEqual(p.life20.events.at(-1)[6].slice(0,5),[goal,minutes,available,0,available?'normal':'return']);
   const after=L.memory27(w,s,t),bond=P.bond28(w,s,t);
   if(year===1){
    assert.ok(after.n===1&&after.trust<0&&bond<prior);
   }else if(year===2){
    assert.deepEqual(after,before);
    assert.equal(bond,prior);
   }else{
    assert.ok(after.n===2&&after.trust>0&&bond>0);
   }
   assert.ok(S.validWorld(w));
   w=(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
   assert.ok(S.validWorld(w));
   L.returnLoans(w);
   assert.ok(!B.view(w,parent).active);
   assert.deepEqual(L.memory27(w,w.teams[parent],w.teams[tenant]),after);
   assert.equal(P.bond28(w,w.teams[parent],w.teams[tenant]),bond);
  }
 });
}
