import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_prices:P,world_deals:D,world_competitions:K,world_licence:V}=
 await engine(undefined,undefined,s=>{
  const k='return {fundMarket49,';
  assert.equal(s.split(k).length,2);
  return s.replace(k,'return {levelChoice41,reviewLevel41,fundMarket49,');
 });
const initial=C.createWorld(null,23901),room=D.relations21;
function season(rank=7,intent='yes'){
 const w=structuredClone(initial),country='Nederland';
 const tabs=[0,1,2,3,4].map(d=>K.division(w,country,d));
 const ids=tabs[2],t=w.teams[ids[rank-1]],p=t.roster[0],other=t.roster[1];
 assert.equal(t.division,2);
 assert.ok(room.can(w,t,p,'promotion'));
 assert.ok(room.answer(w,t,p,intent+'-promotion'));
 assert.equal(p.mood17.promise20.kind,'promotion');
 const games=K.rounds(ids).flatMap((a,i)=>a.map(([h,a])=>({
  h,a,id:h+'-'+a,type:'league',code:country+'/2',stage:i,day:K.leagueDays[i],
  sc:ids.indexOf(h)<ids.indexOf(a)?[1,0]:[0,1]})));
 assert.equal(games.length,56);
 w.day=153;w.registered42=w.year;w.fixtures=games;
 function draw(){
  w.day=157;w.pyramid[country]=tabs;
  const up={type:'playoff',code:country,stage:1,h:tabs[1][6],a:ids[1],day:161};
  const down={type:'playoff',code:country,stage:2,h:ids[6],a:tabs[3][1],day:161};
  w.fixtures.push(up,down);
  return {up,down};
 }
 return {w,t,p,other,draw};
}
function impact(w,t,p){
 const before=D.levelChoice41(w,t,p).pressure;
 const m=p.mood17,old=m.promise20;
 assert.equal(old.kind,'promotion');
 delete m.promise20;
 try{return D.levelChoice41(w,t,p).pressure-before}
 finally{m.promise20=old}
}
for(const intent of ['yes','try'])test('Geen korting op vertrekdruk bij vaststaande zevende plaats, ook vóór de trekking · '+intent,()=>{
 const {w,t,p}=season(7,intent);
 assert.equal(F.sportingRange49(w,t).best,7);
 assert.equal(P.promotionView42(w,t),0);
 assert.equal(impact(w,t,p),0);
});
test('Een resterende degradatie-play-off biedt de nummer zeven geen promotieroute',()=>{
 const {w,t,p,other,draw}=season();
 const {down}=draw();
 assert.equal(down.h,t.id);
 assert.equal(P.promotionView42(w,t),0);
 assert.equal(room.can(w,t,other,'promotion'),false);
 assert.equal(impact(w,t,p),0);
});
test('Ook na een besliste degradatie-play-off blijft alleen de afrekening open',()=>{
 const {w,t,p,draw}=season();
 const {down}=draw();w.day=164;down.winner=down.h;down.sc=[1,0];
 assert.equal(P.promotionView42(w,t),0);
 assert.equal(impact(w,t,p),0);
 assert.equal(p.mood17.promise20.kind,'promotion');
});
test('De nummer twee kan nog omhoog vóór de trekking en in zijn promotie-play-off',()=>{
 const {w,t,p,other,draw}=season(2);
 assert.equal(F.sportingRange49(w,t).best,2);
 assert.ok(impact(w,t,p)>0);
 const {up}=draw();
 assert.equal(up.a,t.id);
 assert.ok(room.can(w,t,other,'promotion'));
 assert.ok(impact(w,t,p)>0);
 up.winner=up.h;up.sc=[1,0];w.day=161;
 assert.equal(P.promotionView42(w,t),0);
 assert.equal(impact(w,t,p),0);
});
test('Een ingetrokken play-off telt niet mee als kans op promotie',()=>{
 const {w,t,p,draw}=season(2);
 const {up}=draw();up.withdrawn22=true;
 assert.equal(P.promotionView42(w,t),0);
 assert.equal(impact(w,t,p),0);
});
test('Een voorbarige eindstand vóór het laatste licentieberoep levert geen voortijdig oordeel op',()=>{
 const {w,t,p}=season();
 w.day=V.lastHearing45;
 assert.equal(F.sportingRange49(w,t),null);
 assert.ok(impact(w,t,p)>0);
});
test('Alleen de definitieve indeling rekent een promotiebelofte af, ook na opnieuw laden',()=>{
 for(const intent of ['try','yes'])for(const promoted of [false,true]){
  const {w,t,p,draw}=season(2,intent);
  const {up}=draw();w.day=164;up.winner=up.a;up.sc=[0,1];
  assert.equal(P.promotionView42(w,t),1);
  const before=p.life20.trust,words=t.boss20.words14||0,seen=p.life20.pacts34?.length||0;
  for(let n=0;n<3;n++){D.reviewLevel41(w,t,p);room.check(w,t,p,'review')}
  assert.equal(p.life20.trust,before);
  assert.equal(t.boss20.words14||0,words);
  assert.equal(p.life20.pacts34?.length||0,seen);
  assert.equal(p.mood17.promise20.kind,'promotion');
  const W=JSON.parse(JSON.stringify(w)),T=W.teams[t.id],Q=T.roster[0];
  W.day=172;W.finished=true;
  if(promoted)T.division--;
  D.movement11(W,T,{division:2});
  assert.equal(Q.mood17.promise20,undefined);
  assert.equal(Q.life20.pacts34.length,seen+1);
  assert.equal(Q.life20.pacts34[0].kept,promoted);
  assert.equal(Math.sign(Q.life20.trust-before),promoted?1:-1);
  const settled=JSON.stringify([Q.life20.trust,Q.life20.pacts34,T.boss20.words14,Q.rel21.failedPromotion41]);
  room.check(W,T,Q,'division',promoted,{from:2});
  D.reviewLevel41(W,T,Q,true);
  assert.equal(JSON.stringify([Q.life20.trust,Q.life20.pacts34,T.boss20.words14,Q.rel21.failedPromotion41]),settled);
 }
});

test('Een nulraming op de eerste dag sluit een mogelijke promotie niet uit',()=>{
 const w=structuredClone(initial),t=w.teams[K.division(w,'Nederland',2)[3]],p=t.roster[0];
 t.rep20={...t.rep20,sport:0};
 assert.equal(P.promotionView42(w,t),0);
 assert.equal(F.sportingRange49(w,t),null);
 assert.ok(room.can(w,t,p,'promotion'));
 assert.ok(room.answer(w,t,p,'yes-promotion'));
 assert.ok(impact(w,t,p)>0);
});
test('Een ploeg alleen in de wachtcompetitie kan niet meer promoveren',()=>{
 const {w}=season();
 const [x,y]=K.division(w,'Nederland',4),t=w.teams[x],p=t.roster[0];
 const leg={h:x,a:y,id:'w0',day:153,type:'wait',code:'Nederland',stage:0};
 const back={h:y,a:x,id:'w1',day:157,type:'wait',code:'Nederland',stage:1,leg:'w0'};
 w.fixtures.push(leg,back);
 assert.ok(room.answer(w,t,p,'yes-promotion'));
 assert.ok(impact(w,t,p)>0);
 w.teams[y].pending22=true;
 w.fixtures=[...w.fixtures];
 assert.equal(F.sportingRange49(w,t).alone,true);
 assert.equal(P.promotionView42(w,t),0);
 assert.equal(impact(w,t,p),0);
});
test('Verloren promotieduel raakt het vertrouwen pas één keer bij de indeling',()=>{
 const {w,t,p,draw}=season(2,'yes');
 const {up}=draw();up.winner=up.h;up.sc=[1,0];w.day=164;
 const trust=p.life20.trust,signature=p.mood17.promise20.start;
 for(let n=0;n<3;n++){D.reviewLevel41(w,t,p);room.check(w,t,p,'review')}
 assert.equal(p.life20.trust,trust);
 assert.equal(p.mood17.promise20.start,signature);
 const W=JSON.parse(JSON.stringify(w)),T=W.teams[t.id],Q=T.roster[0];
 W.day=172;W.finished=true;
 D.movement11(W,T,{division:2});
 assert.ok(Q.life20.trust<trust);
 const seen=()=>JSON.stringify([Q.life20.trust,Q.life20.pacts34,T.boss20.words14,Q.rel21.failedPromotion41]);
 const verdict=seen();
 assert.equal(Q.life20.pacts34.filter(x=>x.from===signature&&x.kind==='promotion').length,1);
 assert.equal(Q.rel21.failedPromotion41.weight,1);
 room.check(W,T,Q,'division',false,{from:2});
 D.reviewLevel41(W,T,Q,true);
 assert.equal(seen(),verdict);
});

test('De speler heroverweegt zijn verzoek zodra de club sportief is uitgeschakeld',()=>{
 const {w,t,p,draw}=season(2);
 const {up}=draw(),m=p.mood17;
 const a=m.promise20;
 m.sport41=true;m.request='Transfer';
 const d=m.departure42={status:'open',cause:'Competitieniveau',sporting:true,request:m.request,
  review:w.year,reviewDay:172,eligible:m.eligible,trust:50,division:t.division,share:0};
 D.reviewLevel41(w,t,p);
 assert.equal(d.status,'paused');
 assert.match(room.answer(w,t,p,'future42'),/promotie af/);
 assert.equal(m.request,undefined);
 up.winner=up.h;up.sc=[1,0];w.day=161;
 assert.doesNotMatch(room.answer(w,t,p,'future42'),/promotie af/);
 assert.equal(d.status,'open');
 assert.equal(m.request,'Transfer');
 assert.ok(d.noRenew);
 assert.equal(m.promise20,a);
 assert.match(room.summary(w,t,p).progress,/definitieve indeling/);
});

test('Als de eerste plaats vaststaat kan de trainer promotie niet als nieuwe toezegging inzetten',()=>{
 const {w,t,p,other}=season(1);
 const result=w.fixtures.filter(f=>f.h===t.id).at(-1);
 result.sc=undefined;w.fixtures=[...w.fixtures];
 assert.equal(F.sportingRange49(w,t).best,1);
 assert.equal(F.sportingRange49(w,t).worst,1);
 assert.equal(P.promotionView42(w,t),1);
 assert.equal(room.can(w,t,other,'promotion'),false);
 assert.ok(impact(w,t,p)>0);
});
