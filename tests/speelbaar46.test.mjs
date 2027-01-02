import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_finance:F,world_facilities:G,world_deals:D,world_competitions:T}=await engine();
const sample=C.createWorld(null,23901);
function case46(){
 const w=structuredClone(sample),t=w.teams.c25,buyer=w.teams.c0;
 w.day=22;w.registered42=w.year;
 t.roster.splice(5);
 const p=t.roster[0];
 delete p.exit20;delete p.terms20;
 p.available20=w.year;
 t.cash=-25.29;t.playerDue11=61;t.watch11={level:6,ban:true};
 Object.assign(t.board20,{risk:.6,finance:.85,ambition:.7,patience:.7});
 w.fixtures=Array.from({length:15},(_,i)=>T.fixture(w,27+7*i,t.id,'c24','league','Test'));
 const accept=(fee,split=false)=>D.combinedSale42(w,t,p,new Map([[p.id,{buyer,best:{p,fee,deal:{options20:{split}}}}]]));
 return {w,t,p,accept};
}
test('Na inschrijving telt hoeveel duels wegvallen en of de opbrengst ruimte voor een vervanger maakt',()=>{
 const {w,t,p,accept}=case46();
 assert.equal(accept(11),false);
 const risk=D.fixtureRisk46(w,t,p);
 assert.equal(risk.games,15);assert.equal(risk.first,27);
 w.fixtures[0].withdrawn22=true;w.fixtures[1].sc=[1,0];
 assert.equal(D.fixtureRisk46(w,t,p).games,13);
 assert.equal(D.fixtureRisk46(w,t,p).first,41);
 p.exit20=11;
 assert.equal(accept(11),true);
 delete p.exit20;
 t.roster.push({...t.roster[1],id:'reserve',suspended20:45});
 assert.equal(D.fixtureRisk46(w,t,p).games,1);
 t.roster[5].suspended20=40;
 assert.equal(D.fixtureRisk46(w,t,p).games,0);
});
test('Geen absolute blokkade bij vijf. Verkoop mag bij een werkelijk dekkend bod of een vrije keuze van de bestuurder',()=>{
 const {w,t,p,accept}=case46();
 delete t.watch11;
 assert.ok(accept(600));
 w.club=t.id;w.unemployed20=false;
 assert.ok(D.controls42(w,t));assert.ok(accept(1));
});
function register(){
 const w=structuredClone(sample),t=w.teams.c32;
 w.day=17;
 for(const a of Object.values(w.teams))a.flows={licence9:-F.licenceCost42};
 F.groundYear42(w,true);
 return {w,t};
}
test('Wachtclub kan alleen werkelijk standonderhoud delen, binnen de resterende diensten en vanaf inschrijving',()=>{
 const {w,t}=register(),before=t.cash;
 const a=F.settlement(w,t),d=t.site37.desk42;
 assert.ok(a.groundCare46>0);
 const old=structuredClone(t);delete old.site37.desk42.care46;
 const b=F.settlement(w,old);
 assert.equal(F.round9(b.maintenance-a.maintenance),a.groundCare46);
 assert.equal(b.income,a.income);assert.equal(b.relief42,a.relief42);
 assert.equal(F.settlement(w,t,null,D.portion11(w)).groundCare46,0);
 assert.equal(F.settlement(w,t,null,1,true).groundCare46,0);
 assert.equal(F.settlement(w,{...t,pending22:true}).groundCare46,0);
 assert.equal(F.settlement(w,w.teams.c25).groundCare46,0);
 assert.ok(a.groundCare46<=G.expense(t,'stand',-1));
 w.day=75;F.groundYear42(w,true);
 assert.equal(t.site37.desk42,d);assert.equal(before,t.cash);
 assert.equal(F.settlement(w,t).groundCare46,a.groundCare46);
 t.cash=-1;
 const portion=D.portion11(w),part=F.settlement(w,t,null,portion);
 const quote=G.saleTerms11(w,t,'stand');
 assert.ok(quote.careLoss46>0);
 assert.equal(quote.careLoss46,F.round9(a.groundCare46-part.groundCare46));
 assert.ok(G.emergencySale(w,t,'stand'));
 assert.equal(F.settlement(w,t).groundCare46,part.groundCare46);
 const copy=JSON.parse(JSON.stringify(w));
 assert.equal(F.settlement(copy,copy.teams[t.id]).groundCare46,part.groundCare46);
});
