import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_finance:F,world_loans:L,world_prices:P,world_deals:D,world_market:M,world_storage:S,core_players:Q}=await engine('ui/game.js','ui/career.js');
const root=process.argv[2];
function save(w,tag){
 const fresh=JSON.parse(JSON.stringify(w));
 assert.ok(S.validWorld(fresh));
 writeFileSync(root+'/'+tag+'.json',JSON.stringify({format:'ssl-backup-1',w:fresh}));
}
{
 const w=C.createWorld('c0',123),t=w.teams.c0,s=w.teams.c1,p=s.roster[7];
 p.contract=3;p.available20=w.year;t.roster.splice(4);
 t.opening=t.cash=8766.396;
 const ok=L.borrow(w,s.id,p.id,.75,true,{rights:0,goal:0,must28:true,security42:'half',split42:true});
 assert.ok(ok);
 const l=p.loan,x=l.purchase42;
 const bill={speler:p.name,loon:F.cash(Q.wage(p)*.75),huur:l.fee,depot:x.deposit,termijn:x.later,prijs:l.option,overname:L.due42(l)-x.later,tekenen:l.agreed17.fee};
 assert.equal(F.round9(t.opening-t.cash),l.fee+x.deposit);
 assert.ok(bill.termijn&&bill.depot&&!bill.tekenen);
 save(w,'koop');
 w.day=w.prepared=L.optionDay14(w);L.reviewLoanOptions(w);
 assert.equal(t.flows.term20,x.later);assert.equal(t.flows.depot14,0);
 assert.equal(D.due20(w,t),x.later);
 assert.equal(F.round9(t.opening-t.cash),l.fee+l.option-x.later);
 save(w,'aangesloten');
 writeFileSync(root+'/borg.json',JSON.stringify(bill));
 console.log('Overname',JSON.stringify(bill));
}
{
 const w=C.createWorld('c8',123),t=w.teams.c8,s=w.teams.c0,p=s.roster[0];
 w.day=w.prepared=51;t.opening=t.cash=500000;
 const fee=P.askingPrice(w,s,p,0,t);
 const deal=D.aiDeal(w,t,p,s,fee,0,{extra:256},fee,p,{});
 assert.ok(deal&&M.schedule14(w,t,s,p,fee,deal));
 assert.equal(t.flows.depot14,-fee-deal.fee);
 const forward={speler:p.name,prijs:fee,tekenen:deal.fee,depot:fee+deal.fee};
 console.log('Vastgelegd',JSON.stringify(forward));
 save(w,'later');
 writeFileSync(root+'/latergeld.json',JSON.stringify(forward));
}
{
 const w=C.createWorld('c0',23901),t=w.teams.c0;
 const games=[
  [37,'euro',0,'c142',2,1,4850],[51,'euro',1,'c71',1,1,180],[62,'cup',1,'c19',2,0,120],
  [73,'euro',2,'c37',3,2,550],[88,'euro',3,'c34',0,1,5200],[99,'euro',4,'c34',0,2,0]];
 const cash=t.cash;
 let total=0;
 for(const [day,type,stage,opponent,h,a,prize]of games){
  const f={id:'prijs-'+type+stage,day,type,stage,code:type==='cup'?t.country:'0',h:t.id,a:opponent,sc:[h,a],winner:h===a?null:h>a?t.id:opponent};
  w.fixtures.push(f);
  w.day=w.prepared=day;
  F.creditPrize(t,f,0,w.fixtures);F.creditPrize(t,f,0,w.fixtures);
  total+=prize;assert.equal(t.prize,total);assert.equal(F.round9(t.cash-cash),total);
 }
 assert.equal(t.flows.cup,120);assert.equal(t.flows.entry,9500);assert.equal(t.flows.result,1280);
 assert.equal(t.flows.title||0,0);
 save(w,'premies');
 console.log('Halve finale zonder titel of finalegeld',total);
}
