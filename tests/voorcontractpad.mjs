// Gecontroleerde kopieën van een werkelijke handtekening voor Node en de browser.
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
import assert from 'node:assert/strict';
const {world_career:C,world_abroad:B,world_market:M,world_licence:V,
 world_competitions:K,world_loans:L,world_finance:F}=await engine();
export function signed(veteran=false,club=veteran?'c35':'c0'){
 const w=oudeBeginstand(23901,club);w.day=86;
 const s=w.teams[veteran?'c244':'c0'],t=w.teams.c35,p=s.roster.find(a=>a.id===(veteran?'pm5v126-7':'p11iec7e-1'));
 const years=veteran?2:3,q=B.contract42(w,t,null,p,years);
 assert.ok(q.willing&&p.contract===1);
 const bid={role:q.role,years,weekly:q.weekly,sign:q.fee};
 const cash=t.cash,fees=t.flows?.fees||0,places=L.availablePlaces(w,t),move=M.preBid42(w,t,s,p,bid);
 assert.equal(move.reason,'');
 assert.equal(t.cash,cash);
 assert.equal(L.availablePlaces(w,t),places);
 w.day=move.due;M.resolvePre42(w);M.resolvePre42(w);
 const x=M.agreement14(w,p);
 assert.equal(x?.to,t.id);
 assert.equal(x.start,173);
 assert.equal(x.signing,bid.sign);
 assert.equal(t.cash,F.round9(cash-bid.sign));
 assert.equal(t.flows.fees-fees,bid.sign);
 assert.equal(M.summers42(w,t).weekly,bid.weekly);
 assert.equal(L.availablePlaces(w,t),places-1);
 assert.ok(s.roster.includes(p)&&!t.roster.includes(p));
 return {w,s,t,p,x,cash,fees,places};
}
export function bankruptcy(w,t){
 t.cash=-1e7;
 for(w.day=91;w.day<=105;w.day+=7)V.distress22(w);
 w.day=105;
 assert.ok(t.insolvent22);
 assert.equal(w.estates22.filter(x=>x.id===t.id).length,1);
}
export function summer(w){
 w.day=172;w.finished=true;w.fixtures=[];
 // Only provide final standings. The game decides registrations, retirement
 // and the new contracts. Nothing here measures actual match performance.
 for(const c of Object.keys(K.initialCo)){
  w.pyramid[c]=[0,1,2,3,4].map(d=>K.division(w,c,d));
  w.winners[c]=w.pyramid[c][0][0];
 }
 assert.ok(C.newSeason(w));
 assert.equal(w.day,0);assert.equal(w.year,2);
}
