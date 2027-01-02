// Start with five actual contracts. Only time and the distributable
// earnings of a separate investor's club are controlled in this case.
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D,world_finance:F,world_market:M}=await engine();
export {D,F};

export function setup(){
 const w=C.createWorld('c0',23901);
 const cfg={name:'Olympia uit Leiden',place:'Leiden',short:'OLY',country:'Nederland',stadium:'Polderpark',capital:2700,
  colour:'#325695',trim:'#ffefac',away:'#efefdf',mark:'Kroon',vision:'Jeugd',shape:'Ruit',pattern:'Helften'};
 D.payPrivate21(w,4000,'Proeftegoed','c0');
 assert.match(D.foundOwner21(w,cfg),/opgericht/);
 const t=w.teams[w.owner21.active],d=D.office42(w,t);
 while(t.roster.length<5){
  assert.ok(w.day<17);
  const rows=w.free.map(p=>({p,q:D.negotiate20(d,t,p,D.proposal(d,t,p,null,3),{})}));
  const {p,q}=rows.filter(x=>x.q?.willing).sort((a,b)=>a.q.weekly-b.q.weekly)[0];
  const before=t.cash;
  assert.ok(M.offer(d,'free',p.id,0,q.years,0,q.role,q.weekly,{sign28:q.fee}));
  const due=d.offers[0].due;
  if(due===w.day)D.ownerDay22(w);
  while(w.day<due){
   ++w.day;
   M.settleOffers(w);D.ownerDay22(w);M.resolve28(w);M.resolve28(w,true);
  }
  assert.ok(t.roster.includes(p)&&!w.free.includes(p));
  assert.equal(F.round9(before-t.cash),q.fee);
 }
 assert.equal(D.takeover42(w,t),null);
 assert.ok(!t.pending22);
 const r=w.teams.c1;
 r.owner20='Lokale aandeelhouders';
 Object.assign(r.board20,{business:1,investment:.2,growth:.1,finance:.8});
 r.cash+=12000;r.ledger={year:1,balance9:{profit:10000}};
 w.year++;w.day=1;
 const old=r.cash;
 D.shareholderDay42(w,r);
 assert.ok(r.cash<old&&w.owner21.market42>0);
 w.day=2;
 const q=D.takeover42(w,t);
 assert.ok(q.sale>0);assert.equal(q.pct,100);
 console.log(t.id,t.name,t.roster.length,t.cash,w.owner21.market42,q);
 return {w,t,d,q};
}
