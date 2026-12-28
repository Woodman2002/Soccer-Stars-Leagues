import {oudeBeginstand} from './beginstand.mjs';
// De pensioenproef gaat over de leeftijd, de afweging en het contract van de oorspronkelijke veteraan.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_deals:D}=await engine();
const sample=oudeBeginstand(23901);
function veteran(){
 const w=structuredClone(sample),t=w.teams.c2,p=t.roster.find(x=>x.id==='p1omitp7-4');
 w.day=172;
 return {w,t,p};
}
test('Een speler die nu wil stoppen kan niet meteen een verlenging tekenen en de premie ontvangen',()=>{
 const {w,t,p}=veteran();
 const old=structuredClone([p.life20,p.development,p.contract,p.week17,t.cash]);
 const q=D.proposal(w,t,p,t,2);
 assert.match(q.reason,/stoppen/);
 assert.equal(q.willing,false);
 assert.equal(D.response42(w,t,p,q,q.weekly*3).agreed,undefined);
 assert.ok(D.stop12(w,t,p));
 assert.deepEqual([p.life20,p.development,p.contract,p.week17,t.cash],old);
 assert.equal(D.proposal(w,t,p,t,2).reason,q.reason);
});
test('Werkelijke inzet kan de pensioenafweging veranderen. Een latere terugval blijft mogelijk',()=>{
 const {w,t,p}=veteran();
 for(const kind of ['intl','outside42']){
  p.growth12={year:w.year,[kind]:980};
  assert.ok(D.proposal(w,t,p,t,2).willing);
  assert.equal(D.stop12(w,t,p),false);
 }
 delete p.growth12;
 p.life20.years.push([w.year,t.id,12,10,980]);
 assert.ok(D.proposal(w,t,p,t,2).willing);
 p.development=[{minutes:980,year:w.year}];
 assert.equal(D.stop12(w,t,p),false);
 p.fit=18;p.life20.inj=4;
 assert.ok(D.stop12(w,t,p));
});
test('Een tijdelijk contract tot de zomer vergt geen toezegging voor volgend jaar',()=>{
 const {w,t,p}=veteran();
 p.contract=1;
 w.day=26;
 const offer=D.proposal(w,t,p,t,1);
 assert.ok(offer.willing,offer.reason);
 assert.ok(!D.proposal(w,t,p,t,2).willing);
 w.day=164;
 assert.match(D.proposal(w,w.teams.c0,p,t,1).reason,/stoppen/);
});
