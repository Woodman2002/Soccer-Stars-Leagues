import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_deals:D,world_jobs:J,world_coach_market:M,hall32:H}=await engine();
const start=C.createWorld('c23',123);
function owner(id){
 const w=structuredClone(start),t=w.teams[id];
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price,'Voorafgaand dienstverband','c1');
 D.tradeOwner21(w,t,51,price);
 assert.equal(w.owner21.active,t.id);
 w.day=40;return {w,t};
}

test('H-A07 · de trainer van Darmstadt beslist zelf bij een aanbod, zijn naam blijft vindbaar',()=>{
 const {w,t}=owner('c0'),s=w.teams.c93,b=s.boss20;
 assert.equal(b.name,'Leopold Reiter');
 assert.equal(M.retiring25(w,b,b.age+1),true);
 assert.equal(M.canApproach(w,s,true),true);
 const [o]=D.ownerCandidates21(w,t,s.id);
 assert.equal(o.id,b.id);
 const keep=()=>[t.cash,s.cash,t.boss20.id,s.boss20.id,s.boss20.deal21,w.globe20.coaches.length];
 const before=structuredClone(keep()),info={};
 assert.equal(M.acceptsMove(w,t,s,{pay:o.pay,freedom:o.freedom,years:2},info),false);
 assert.match(info.reason,/pensioen/);
 assert.match(D.offerOwner21(w,t,b.id,o.pay,o.freedom,2,{from:s.id,buyout:o.buyout}),/pensioen/);
 assert.deepEqual(keep(),before);
 assert.match(D.offerOwner21(w,t,b.id,o.pay,o.freedom,1,{from:s.id,buyout:o.buyout}),/Aangesteld/);
 assert.equal(t.boss20.id,b.id);
 assert.equal(t.boss20.deal21.until,w.year);
 assert.equal(s.boss20.caretaker21,true);
});

test('H-A07 · geen vacature door een onuitgesproken plan, daarna dezelfde openbare reden bij hervatten',()=>{
 const w=structuredClone(start),t=w.teams.c93;
 w.day=105;
 assert.equal(t.boss20.deal21.until,2);
 assert.equal(J.vacancy(w,t),undefined);
 assert.equal(J.openings15(w).some(x=>x.t.id===t.id),false);
 J.coachInterest(w);
 const reason=J.vacancy(w,t)?.reason;
 assert.match(reason,/pensioen/i);
 const copy=JSON.parse(JSON.stringify(w));
 assert.equal(J.vacancy(copy,copy.teams.c93)?.reason,reason);
 assert.equal(J.openings15(copy).filter(x=>x.t.id===t.id).length,1);
 J.cover(copy,copy.teams.c93);
 assert.equal(J.vacancy(copy,copy.teams.c93).reason,'Interim-trainer in functie');
});

test('H-A07 · ontslag door de eigenaar is geen vervroegd pensioen, hervatten en jaarafsluiting zijn afzonderlijk',()=>{
 const {w,t}=owner('c93'),b=t.boss20;
 assert.match(D.ownerDismiss21(w,t),/beëindigd/);
 assert.equal(w.globe20.coaches.filter(x=>x.id===b.id).length,1);
 const copy=JSON.parse(JSON.stringify(w));
 D.init20(copy);H.sync(copy);
 assert.equal(copy.globe20.coaches.filter(x=>x.id===b.id).length,1);
 const candidate=D.ownerCandidates21(copy,copy.teams.c93).find(x=>x.id===b.id);
 assert.equal(candidate,undefined,'Geen onmiddellijke heraanstelling bij de ontslaande club');
 copy.day=172;copy.finished=true;
 copy.history=[{year:copy.year,clubs:{},board:{trust:50}}];
 D.season20(copy,{});
 assert.equal(copy.globe20.coaches.some(x=>x.id===b.id),false);
 assert.equal(H.live(copy).has(b.id),false);
});
