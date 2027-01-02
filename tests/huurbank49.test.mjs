import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L}=await engine();
const sample=C.createWorld(null,23901);
function coach(...bench){
 const w=structuredClone(sample),{c0:t,c1:s}=w.teams,p=s.roster[5];
 const rates=[94,94,93,92,91,85,...bench];
 if(s.roster.length<rates.length)s.roster.push(w.teams.c3.roster.pop());
 s.roster.length=rates.length;
 s.roster.forEach((v,i)=>Object.assign(v,{power:rates[i],mass:rates[i],aim:rates[i],stamina:rates[i],contract:3,fit:100,injuredUntil:0,suspended20:0}));
 const view=()=>L.review42(w,s,t,p);
 const terms=(review=view())=>L.offer27(w,s,t,p,.5,false,{goal:0,rights:0},0,review);
 return {w,s,t,p,view,terms};
}
test('Acht contracten en dezelfde basisvijf. De verhuurder weegt ook de kwaliteit van de wissel die overblijft',()=>{
 const full=coach(85,85),fair=coach(77,77),thin=coach(69,69);
 const values=[full,fair,thin].map(x=>x.view().pathway);
 for(const v of values)assert.deepEqual([v.shortage,v.benchRisk,v.scarcity],[0,0,0]);
 assert.equal(values[0].needNow,0);
 assert.ok(values[1].needNow>values[0].needNow);
 assert.ok(values[2].needNow>values[1].needNow);
 assert.ok(thin.terms().ownerValue<fair.terms().ownerValue);
 // Compare the same player and expected minutes. Only the employer's
 // valuation of cover changes. The player still makes his own choice.
 const review=thin.view(),withCover=thin.terms(review);
 const without=thin.terms({...review,pathway:{...review.pathway,needNow:0}});
 assert.equal(withCover.preference,without.preference);
 assert.equal(withCover.tenantValue,without.tenantValue);
 assert.ok(withCover.ownerValue<without.ownerValue);
});
test('Geen verlies voor een derde wissel achter twee gelijkwaardige spelers of bij een volledige schorsing',()=>{
 const {w,s,p,view}=coach(89,86,67);
 assert.equal(view().pathway.benchQuality49,0);
 s.roster[6].suspended20=s.roster[7].suspended20=180;
 assert.ok(view().pathway.benchQuality49>0);
 p.suspended20=180;
 assert.equal(view().pathway.benchQuality49,0);
});
test('Een terugkerende reserve kan pas vanaf de afgesproken datum dekking bieden. Bij korte uitleen komt dat te laat',()=>{
 const {w,s,t,p,view}=coach(85,69,85);
 w.day=20;
 w.fixtures=[29,41,98,107].map(day=>({day,type:'league',h:s.id,a:t.id}));
 const back=s.roster.pop(),end42=L.halfLoanEnd42(w);
 const loss=()=>view().pathway.benchQuality49;
 const all=loss();
 assert.ok(all>0);
 back.loan={owner:s.id,year:w.year,start:0,end42,share:.5};
 w.teams.c2.roster.push(back);
 L.loanChange22(w);
 assert.equal(loss(),all/2);
 p.contract=1;
 assert.equal(loss(),all);
 p.contract=2;
 back.suspended20=108;
 assert.equal(loss(),all);
});
test('Een lege plek en een kwaliteitsverschil zijn afzonderlijke risico’s. Ruilen van de spelersvolgorde verandert ze niet',()=>{
 const {s,view}=coach(69);
 const x=view().pathway;
 assert.ok(x.benchRisk>0&&x.benchQuality49>0&&x.shortage===0);
 s.roster.reverse();
 const y=view().pathway;
 assert.equal(y.benchQuality49,x.benchQuality49);
 const same=coach(85).view().pathway;
 assert.equal(same.benchRisk,x.benchRisk);
 assert.equal(same.benchQuality49,0);
});
test('Een koopbod op de verhuurkandidaat maakt geen tweede gat. Een bod op een teamgenoot blijft meetellen',()=>{
 const {w,s,t,p,view}=coach(69);
 w.club=s.id;w.unemployed20=false;
 const before=view().pathway.needNow;
 w.incoming={owner:s.id,buyer:t.id,id:p.id,until:7,fee:245};
 const same=view().pathway.needNow;
 w.incoming.id=s.roster[0].id;
 const other=view().pathway.needNow;
 assert.ok(other>before);
 assert.equal(same,before);
});
