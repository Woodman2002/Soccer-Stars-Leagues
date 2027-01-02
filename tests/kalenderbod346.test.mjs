import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_abroad:B,world_market:M,world_deals:D}=await engine();
const sample=C.createWorld('c0',23901);
const copy=w=>JSON.parse(JSON.stringify(w));
const calendar=(w,target,stops346={transfers:true})=>C.advance(w,{interactive346:true,arrive:target,until:target,stops346});
const next=w=>C.advance(w,{interactive346:true,arrive:w.day+1,until:w.day+1,single:true});
// Isoleer de afsluiting van de voorbereide dag. De volledige kalenderproef
// hieronder loopt ook door de ochtend van de volgende dag heen.
const close=(w,stops346={transfers:true})=>C.advance(w,{interactive346:true,until:w.day,stops346});
function message(w,bid){
 const n=w.news.filter(n=>n.day===bid.due&&n.office32===bid.to&&n.msg.includes(bid.name));
 assert.equal(n.length,1,bid.name);
 return n[0];
}
function international(w,{buyer=w.teams.c0,loan=false}={}){
 const seller=B.employer42(w,'extBRA'),p=seller.roster[loan?1:0];
 buyer.cash=500000;
 const q=B.contract42(w,buyer,seller,p,3);
 const offer=loan?{loan:true,share:.75,fee:B.quote42(w,seller,p,buyer,true,.75).ask}:
  {fee:B.quote42(w,seller,p,buyer).ask,role:q.role,years:q.years,weekly:q.weekly,sign:q.fee};
 const result=B.submit42(w,buyer,seller,p,offer);
 assert.equal(result.reason,'');
 return {id:p.id,name:p.name,due:result.due,to:buyer.id};
}
function pre(w,raise,buyer=w.teams.c0){
 w.day=w.prepared=86;
 buyer.cash=500000;
 const seller=B.employer42(w,'extBRA'),p=seller.roster[0];
 assert.equal(p.contract,1);
 const q=B.contract42(w,buyer,null,p,3);
 const result=M.preBid42(w,buyer,seller,p,{role:q.role,years:q.years,weekly:q.weekly+raise,sign:q.fee});
 assert.equal(result.reason,'');
 return {id:p.id,name:p.name,due:result.due,to:buyer.id};
}

test('Kalender stopt op de werkelijke internationale koopuitslag. Verder en doorspoelen zonder filter boeken dezelfde transfer één keer',()=>{
 const w=structuredClone(sample),bid=international(w);
 w.day=w.prepared=bid.due-1;
 const target=bid.due+1,plain=copy(w),regular=copy(w);
 calendar(w,target);
 assert.equal(w.day,bid.due);
 assert.equal(w.prepared,w.day);
 assert.equal(message(w,bid),w.news[0]);
 assert.match(w.news[0].msg,/→ PSV/);
 assert.equal(w.news[0].minute346,M.clock346.now(w));
 assert.ok(w.teams.c0.roster.some(p=>p.id===bid.id));
 const resumed=copy(w);
 calendar(resumed,target);
 calendar(plain,target,{});
 next(regular);
 assert.equal(regular.day,bid.due);
 next(regular);
 for(const a of [resumed,plain,regular]){
  assert.equal(a.day,target);
  assert.equal(a.prepared,target);
  assert.equal(M.clock346.now(a),540);
  assert.deepEqual(message(a,bid),w.news[0]);
  assert.equal(a.foreignFlows42.filter(x=>x.id===bid.id).length,1);
  assert.equal(a.teams.c0.cash,plain.teams.c0.cash);
 }
});

test('Een verplichte deadline blijft vóór de kalenderstop bij de internationale afwikkeling staan',()=>{
 const w=structuredClone(sample);
 w.day=w.prepared=26;
 const bid=international(w,{loan:true});
 assert.equal(bid.due,w.day);
 calendar(w,27,{});
 assert.equal(w.day,26);
 assert.equal(M.clock346.now(w),22*60);
 assert.ok(w.crossBids42.some(b=>b.id===bid.id));
 assert.ok(!w.news.some(n=>n.msg.includes(bid.name)));
 calendar(w,27);
 assert.equal(w.day,26);
 assert.match(message(w,bid).msg,/→ PSV/);
 assert.equal(w.teams.c0.roster.find(p=>p.id===bid.id)?.loan?.owner,'extBRA');
 close(w);
 assert.equal(w.day,27);
 message(w,bid);
});

test('Huur en een afgewezen koop van de eigenaar leveren samen één pauze en twee berichten op',()=>{
 const w=structuredClone(sample),ajax=w.teams.c2;
 ajax.owner20='Consortium';
 const price=D.shareQuote22(w,ajax,51).ask;
 D.payPrivate21(w,price+100,'Loopbaan',w.club);
 D.tradeOwner21(w,ajax,51,price);
 assert.equal(w.owner21.active,ajax.id);
 const buy=international(w,{buyer:ajax});
 const rejection=copy(w);
 rejection.teams[ajax.id].cash=0;
 rejection.day=rejection.prepared=buy.due;
 close(rejection);
 assert.equal(rejection.day,buy.due);
 assert.match(message(rejection,buy).msg,/bod vervallen/);
 const rent=international(w,{loan:true});
 assert.equal(buy.due,rent.due);
 ajax.cash=0;
 w.day=w.prepared=rent.due;
 close(w);
 assert.equal(w.day,rent.due);
 assert.match(message(w,buy).msg,/bod vervallen/);
 assert.ok(message(w,buy).owner32);
 assert.match(message(w,rent).msg,/→ PSV/);
 assert.equal(w.teams.c0.roster.find(p=>p.id===rent.id)?.loan?.owner,'extBRA');
 assert.ok(B.employer42(w,'extBRA').roster.some(p=>p.id===buy.id));
 close(w);
 assert.equal(w.day,rent.due+1);
 assert.equal(w.foreignFlows42.filter(x=>x.id===rent.id).length,1);
 message(w,buy);message(w,rent);
});

test('Voorcontract stopt zowel bij ondertekening als bij verlenging elders, uitsluitend met het passende filter',()=>{
 for(const increase of [0,3]){
  const w=structuredClone(sample),bid=pre(w,increase);
  w.day=w.prepared=bid.due;
  const skip=copy(w);
  close(w);
  assert.equal(w.day,bid.due);
  assert.match(message(w,bid).msg,increase?/tekent voor PSV/:/tekent bij/);
  assert.equal(M.agreement14(w,bid.id)?.to,increase?'c0':undefined);
  close(w);
  close(skip,{reports:true});
  assert.equal(w.day,bid.due+1);
  assert.equal(skip.day,w.day);
  assert.equal(w.teams.c0.cash,skip.teams.c0.cash);
  assert.deepEqual(message(skip,bid),message(w,bid));
  assert.deepEqual(M.agreement14(w,bid.id),M.agreement14(skip,bid.id));
 }
});

test('AI-biedingen zonder gebruikerskantoor veroorzaken geen kalenderpauze of persoonlijk bericht',()=>{
 for(const kind of ['koop','huur','voorcontract']){
  const w=structuredClone(sample),buyer=w.teams.c2;
  const bid=kind==='voorcontract'?pre(w,3,buyer):international(w,{buyer,loan:kind==='huur'});
  w.day=w.prepared=bid.due;
  close(w);
  assert.equal(w.day,bid.due+1,kind);
  assert.ok(!w.news.some(n=>n.msg.includes(bid.name)));
  if(kind==='voorcontract')assert.ok(!w.preBids42.some(b=>b.id===bid.id));
  else assert.ok(buyer.roster.some(p=>p.id===bid.id));
 }
});
