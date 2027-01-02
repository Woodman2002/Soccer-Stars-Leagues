import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_market:M,world_deals:D,world_recruitment:R,
 world_finance:F,core_players:Q,talent29:Y}=await engine();
const sample=C.createWorld('c0',23901);
const round=F.round9;
function desk(day=86){
 const w=structuredClone(sample);w.day=day;
 const t=B.employer42(w,'extPOL'),s=B.employer42(w,'extPOR');
 return {w,t,s};
}
// Onafhankelijke kasopstelling in duizenden euro's. Alleen de middelen
// variëren. De oorspronkelijke spelers, contracten en lonen blijven staan.
// Reserve voor het seizoen van de school is los van tekengeld, eenmalig
// en identiek voor de lopende en de toekomstige loonperiode.
const operations=(t,after=0)=>round(Y.overhead(t).teaching+t.roster.reduce((sum,p)=>sum+(p.contract>after?52*Q.wage(p):0),0));
function budget(t,cash,closing){
 t.cash=round(cash);
 t.receipts42=round(operations(t)+closing-t.cash);
 assert.ok(t.receipts42>0);
}
function free(w,t,years,sign){
 const p=w.free.find(x=>x.id==='pwnc13l-0'); // Song Min-kyu
 const deal=B.contract42(w,t,null,p,years,undefined,sign);
 assert.ok(deal.willing);
 if(sign==null)assert.ok(deal.fee>0);
 else assert.equal(deal.fee,sign);
 const row={year:w.year,owner:'free',id:p.id,buyer:t.id,fee:0,sellOn:0,deal,due:w.day,until:172};
 return {p,deal,check:()=>B.freeOffer42(w,t,p,row),row};
}
function portugal(w,t,s){
 const p=s.roster.find(a=>a.id==='p420rcr-1'); // Rodrigo Martins
 const candidate=R.preCandidate42(w,t,s,p,R.report9(w,t,p),B.marketPlan42(w,t).need);
 const bid={...candidate.bid,weekly:round(candidate.bid.weekly*1.15)};
 assert.ok(bid.sign>0);
 return {p,bid};
}
test('Vrije speler halverwege het jaar kost tekengeld nu en nog 26 weken loon uit het lopende budget',()=>{
 const {w,t}=desk(),{p,deal,check,row}=free(w,t,1);
 assert.equal(D.portion11(w),.5);
 const cost=round(deal.fee+26*deal.weekly);
 budget(t,deal.fee-.001,cost);
 assert.ok(!check());
 assert.equal(B.signFree42(w,t,p,deal),false);
 budget(t,deal.fee,cost-.001);
 assert.ok(!check());
 assert.equal(B.signFree42(w,t,p,deal),false);
 assert.ok(w.free.includes(p)&&!t.roster.includes(p));
 budget(t,deal.fee,cost);
 assert.ok(check());
 assert.equal(t.cash,deal.fee);
 w.tenders28=[row];M.resolve28(w,true);
 assert.ok(t.roster.includes(p)&&!w.free.includes(p));
 assert.equal(t.cash,0);
 assert.equal(t.fees42,deal.fee);
 assert.equal(round(operations(t)+t.payAdjustment),t.receipts42);
});
test('Zonder tekenpremie kan een lege kas volstaan bij een gedekt loon. Er wordt geen omzet vooruitgeboekt',()=>{
 const {w,t}=desk(),{p,deal,check}=free(w,t,1,0);
 budget(t,0,26*deal.weekly);
 assert.ok(check());
 assert.ok(B.signFree42(w,t,p,deal));
 assert.equal(t.cash,0);
 assert.equal(round(operations(t)+t.payAdjustment),t.receipts42);
});
test('Buitenlandse koop betaalt transfersom en tekengeld direct, plus alleen de resterende loonweken dit jaar',()=>{
 const {w,s,t}=desk(26),p=s.roster.find(a=>a.id==='p55z64n-5'); // Nicolai Nielsen
 const q=B.contract42(w,t,s,p,2),fee=B.quote42(w,s,p,t).ask;
 const bid={fee,weekly:q.weekly,sign:q.fee,role:q.role,years:q.years};
 assert.ok(q.willing&&fee>0&&q.fee>0);
 assert.equal(52*D.portion11(w),8);
 const now=fee+q.fee,cost=round(now+44*q.weekly),before=s.cash;
 budget(t,now-.001,cost);
 assert.ok(B.submit42(w,t,s,p,bid).reason);
 budget(t,now,cost-.001);
 assert.ok(B.submit42(w,t,s,p,bid).reason);
 budget(t,now,cost);
 const reply=B.submit42(w,t,s,p,bid);
 assert.equal(reply.reason,'');
 assert.equal(reply.due,w.day);
 assert.equal(t.cash,now);
 B.settle42(w);
 assert.equal(s.cash,round(before+fee));assert.equal(t.cash,0);
 assert.ok(!s.roster.includes(p)&&t.roster.includes(p));
 assert.equal(round(operations(t)+t.payAdjustment),t.receipts42);
});
test('De eigen opleiding gebruikt dezelfde kas en kalender bij het voorstel en het eerste contract',()=>{
 const {w}=desk(),t=B.employer42(w,'extARG'),p=t.intake14.players.find(a=>a.id==='p1na85mx-0');
 const q=Y.ask(w,t,t,p,undefined,2),cost=round(q.fee+26*q.weekly);
 assert.ok(q.accept&&q.fee>0);
 budget(t,q.fee-.001,cost);
 assert.ok(Y.blocked(w,t,t,p,q));assert.equal(B.signYouth42(w,t,p,q),false);
 budget(t,q.fee,cost-.001);
 assert.ok(Y.blocked(w,t,t,p,q));assert.equal(B.signYouth42(w,t,p,q),false);
 budget(t,q.fee,cost);
 assert.equal(Y.offer(w,t,t,p,q.weekly,q.years,true),'');
 assert.equal(p.race29.due,w.day);
 Y.finishReplies42(w,t,p);
 assert.ok(!p.young42&&!t.intake14.players.includes(p));
 assert.equal(t.roster.filter(a=>a===p).length,1);
 assert.equal(p.week17,q.weekly);assert.equal(p.contract,q.years);
 assert.equal(t.cash,0);
 assert.equal(round(operations(t)+t.payAdjustment),t.receipts42);
});
test('Een voorwaardelijk aanbod betaalt niets vooruit, een voorcontract alleen de tekenpremie en geen huidig loon',()=>{
 const {w,s,t}=desk(),{p,bid}=portugal(w,t,s);
 const conditional={...bid,expiry:true,fee:0};
 budget(t,bid.sign-.001,bid.sign);
 assert.ok(B.submit42(w,t,s,p,conditional).reason);
 assert.ok(M.preBid42(w,t,s,p,bid).reason);
 // De kas kan nu de premie dragen, maar in het nieuwe loonjaar mist één euro.
 const future=round(operations(t,1)+52*bid.weekly-.001);
 budget(t,operations(t)+bid.sign-future,bid.sign);
 assert.ok(t.cash>=bid.sign);
 assert.ok(B.submit42(w,t,s,p,conditional).reason);
 assert.ok(M.preBid42(w,t,s,p,bid).reason);
 budget(t,bid.sign,bid.sign);
 const annual=round(t.receipts42-operations(t,1));
 assert.ok(annual>=52*bid.weekly);
 assert.ok(B.submit42(w,t,s,p,conditional).expiry);
 assert.equal(t.cash,bid.sign);
 assert.equal(M.summers42(w,t).incoming.length,0);
 const proposal=M.preBid42(w,t,s,p,bid);
 assert.ok(proposal.deal,proposal.reason);
 assert.equal(w.expiring42.length,0);
 assert.equal(t.cash,bid.sign);
 w.day=proposal.due;M.resolvePre42(w);
 assert.equal(M.agreement14(w,p)?.to,t.id);
 assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
 assert.equal(t.cash,0);assert.equal(operations(t),t.receipts42);
 assert.equal(B.preRoom42(w,t).annual,round(annual-52*bid.weekly));
});
test('Een al getekend voorcontract telt volgend jaar mee en de betaalde tekenpremie wordt niet nog eens gereserveerd',()=>{
 const {w,s,t}=desk(),{p:incoming,bid}=portugal(w,t,s);
 const offer=M.preBid42(w,t,s,incoming,bid);
 assert.ok(offer.deal);
 w.day=offer.due;M.resolvePre42(w);
 assert.equal(M.agreement14(w,incoming).to,t.id);
 const {p,deal,check}=free(w,t,2);
 const now=round(deal.fee+52*deal.weekly*(1-D.portion11(w)));
 // Dit jaar sluit op nul. Volgend jaar ontbreekt precies één euro
 // door de twee al bekende lonen naast de doorlopende contracten.
 t.receipts42=round(operations(t,1)+52*(bid.weekly+deal.weekly)-.001);
 t.cash=round(operations(t)+now-t.receipts42);
 assert.ok(t.cash>=deal.fee);
 assert.equal(B.preRoom42(w,t).annual,round(now+52*deal.weekly-.001));
 assert.ok(!check());
 assert.equal(B.signFree42(w,t,p,deal),false);
 t.cash=round(t.cash+.001);
 assert.ok(check());
 assert.ok(B.signFree42(w,t,p,deal));
 assert.ok(B.preRoom42(w,t).annual===0);
});
for(const day of [86,164])test('Ook zonder voorcontract telt de eerste volle loonperiode mee bij tekenen op dag '+day,()=>{
 const {w,t}=desk(day),{p,deal,check}=free(w,t,day===164?1:2);
 // Na de laatste heropening is het volgende jaar bij één jaar looptijd inbegrepen.
 const now=round(deal.fee+52*deal.weekly*(1-D.portion11(w)));
 t.receipts42=0;
 t.cash=round(operations(t)+operations(t,1)+now+52*deal.weekly-.001);
 assert.ok(t.cash>operations(t)+now);
 assert.ok(!check());
 assert.equal(B.signFree42(w,t,p,deal),false);
 t.cash=round(t.cash+.001);
 assert.ok(check());
 assert.ok(B.signFree42(w,t,p,deal));
 assert.equal(p.contract,2);
 assert.ok(B.preRoom42(w,t).annual===0);
});
