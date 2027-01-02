import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_recruitment:R,world_finance:F,world_deals:D,core_players:Q}=await engine();
const sample=C.createWorld(null,23901);
function roster(size=6,id='c170'){
 const w=structuredClone(sample),t=w.teams[id];
 w.day=19;t.cash=52000;
 w.fixtures=Array.from({length:15},(_,i)=>({day:27+7*i,h:t.id,a:'c35',type:'league'}));
 const profile=(p,r,age,years=3)=>Object.assign(p,{power:r,aim:r,mass:r,stamina:r,fit:100,age,contract:years,
  profile:'Anker',potential:r,confidence:87,week17:Q.scale11(r),injuredUntil:0,suspended20:0});
 t.roster=t.roster.slice(0,size).map((p,i)=>profile(p,[96,95,93,92,91,89,87][i],23+i));
 const talent=profile({id:'opleiding'},76,21);
 talent.potential=81;
 const need=()=>R.recruitmentNeed(t,R.view14(w,t));
 const grade=(p,fee,choice={})=>{
  const n=need(),options20=choice.options20||{};
  const deal={willing:true,years:3,weekly:Q.wage(p),fee:15,role:0,options20,...choice};
  const sport=6;
  return R.strategy42(w,t,p,n,sport,{deal,fee,now:options20.split?Math.ceil(fee/2):fee});
 };
 return {w,t,talent,grade,need,profile};
}
test('De zevende plek kan de koop van een nauwelijks inzetbare speler niet vanzelf rechtvaardigen',()=>{
 const {w,t,talent,grade,need,profile}=roster();
 assert.equal(need().depth.ready42,6);
 assert.ok(R.minutes42(w,t,talent,0,'now').minutes<1);
 const old=structuredClone(w);
 const reserve=grade(talent,10076),first=grade(profile({id:'basis'},94,23),10076,{role:6});
 const inexpensive=grade(talent,80);
 assert.ok(Number.isFinite(reserve.score)&&reserve.score<0);
 assert.ok(first.score>0&&inexpensive.score>0);
 assert.deepEqual(w,old);
});
test('Minder betalen, een echt tekort en de mogelijkheid van verhuur verdienen afzonderlijk gewicht',()=>{
 const {w,t,talent,grade}=roster(),other=w.teams.c35;
 const a=grade(talent,10076),b=grade(talent,8000),c=grade(talent,10076,{weekly:12});
 const partial=grade(talent,10076,{options20:{split:true}});
 assert.equal(a.cost,partial.cost);
 assert.equal(partial.instalment,5038);
 assert.ok(b.score>a.score&&c.score<=a.score);
 t.loanLinks27={[other.id]:[w.year,3,3,3]};
 const partner=grade(talent,10076);
 assert.ok(partner.placement>0&&partner.score>a.score);
 other.watch11={ban:true,level:6,action:'ban'};
 assert.equal(grade(talent,10076).score,a.score);
 t.roster.splice(4);
 const five=grade(talent,10076);
 assert.ok(five.score>a.score);
});
test('De waardering van de speelkansen volgt de rechten na de zomer',()=>{
 const {t,talent,grade}=roster();
 const before=grade(talent,10076);
 t.roster[0].contract=1;t.roster[1].contract=1;
 const long=grade(talent,10076),brief=grade(talent,10076,{years:1});
 assert.ok(long.score>before.score&&long.score>brief.score);
});
test('Ook latere salarissen van nog niet gevonden opvolgers leggen beslag op dezelfde kas',()=>{
 const {w,t,talent,need,grade}=roster(7,'c165');
 for(const p of t.roster)p.contract=1;
 const {plan}=need().depth;
 const terms={willing:true,years:4,weekly:Q.wage(talent),fee:515,role:0,options20:{},instalment:0,start:w.day};
 const snapshot=structuredClone(w);
 const budget=F.commitment42(w,t,talent,terms);
 assert.ok(budget.ok);
 const years=budget.rows.filter(r=>!r.remaining).slice(0,3);
 assert.equal(years.length,3);
 const free=r=>r.cash-plan.finance*(1-plan.risk)*(Math.max(0,r.cash-r.downside)+r.conditional);
 const reserved=r=>plan.insight*(r.cover.starters+r.cover.rotation*plan.rotation+r.cover.upgrade*plan.ambition);
 for(const r of years){
  assert.ok(reserved(r)>0&&reserved(r)<free(r));
 }
 const short=grade(talent,500,{years:2});
 assert.equal(short.exposed,0);
 const long=grade(talent,500,{years:4});
 assert.ok(years.reduce((sum,r)=>sum+reserved(r),0)>free(years[2])+long.cost);
 assert.ok(long.cost>0&&Math.abs(long.exposed-long.cost)<.001);
 assert.deepEqual(F.commitment42(w,t,talent,terms),budget);
 assert.deepEqual(w,snapshot);
 t.cash+=years.reduce((sum,r)=>sum+reserved(r),0);
 assert.equal(grade(talent,500,{years:4}).exposed,0);
});
test('De geschatte inzet volgt de concurrentie en de contracttermijn, ongeacht de aangeboden rol',()=>{
 const {w,t,talent,grade,profile}=roster();
 const candidate=profile({id:'wissel'},90,23);
 const reserve=R.minutes42(w,t,candidate,2,'now');
 assert.ok(reserve.share>D.target17[2]&&reserve.share<D.target17[7]);
 assert.equal(reserve.minutes,R.minutes42(w,t,candidate,7,'now').minutes);
 const realistic=grade(candidate,10076,{role:2});
 assert.ok(realistic.score>0);
 assert.equal(grade(candidate,10076,{role:0}).score,realistic.score);
 assert.ok(grade(candidate,10076,{role:7}).score<realistic.score);
 const outlook=grade(talent,10076);
 talent.potential=talent.power;
 assert.ok(grade(talent,10076).score<outlook.score);
 talent.potential=81;
 assert.equal(grade(talent,10076).score,outlook.score);
});
test('De uitleenkans is alleen de winst boven eigen speeltijd',()=>{
 const {w,t,profile,grade}=roster();
 const other=w.teams.c35,p=profile({id:'opleiding'},89,21);
 p.potential=93;
 const here=R.minutes42(w,t,p,0,'now').share;
 const next=R.minutes42(w,t,p,0,'next').share;
 const basis=grade(p,3000),signing=grade(p,0,{fee:3015});
 assert.equal(basis.cost,signing.cost);
 assert.ok(here<D.target17[2]&&next<D.target17[2]&&basis.score<signing.score);
 t.loanLinks27={[other.id]:[w.year,3,3,3]};
 const partner=grade(p,3000),equivalent=grade(p,0,{fee:3015});
 assert.ok(partner.placement<D.target17[2]&&partner.placement+here>D.target17[2]);
 assert.equal(partner.cost,equivalent.cost);
 // Once the combined outlook reaches the reserve role there is no
 // additional idle charge on the fee. Neither payment has vanished.
 assert.equal(partner.score,equivalent.score);
 assert.ok(partner.upfront>=3015);
 assert.equal(partner.upfront,equivalent.upfront);
 assert.equal(grade(p,3000,{years:1}).placement,0);
});
test('Gelijktijdige voorstellen voor dezelfde plek wegen alleen mee als ze op tijd kunnen ingaan',()=>{
 const {w,t,talent,profile,need}=roster();
 const other=w.teams.c35,p=other.roster[0];
 const due=need().depth.coverDay42;
 assert.ok(due>w.day);
 const deal={willing:true,years:3,weekly:Q.wage(talent),fee:15,role:0,options20:{}};
 const prior={year:w.year,owner:other.id,buyer:t.id,id:p.id,fee:90,deal:{...deal,weekly:3},due,until:due};
 const quote=(offers={},candidate=talent)=>{
  const snapshot=structuredClone(w);
  const review=R.strategy42(w,t,candidate,need(),6,{deal,fee:300,held:105,heldPay:3,...offers});
  assert.deepEqual(w,snapshot);
  return review;
 };
 const budget=quote();
 const first=profile({id:'starter'},94,23);
 const regular=quote({},first);
 w.tenders28=[prior];
 const pending=quote();
 assert.ok(Number.isFinite(pending.score)&&pending.score>0&&pending.score<budget.score);
 assert.equal(pending.cost,budget.cost);
 assert.equal(pending.sport,budget.sport);
 assert.equal(quote({},first).score,regular.score);
 p.suspended20=due+1;
 assert.equal(quote().score,budget.score);
 p.suspended20=due;
 assert.equal(quote().score,pending.score);
 p.suspended20=0;
 p.injuredUntil=w.day+60;
 assert.ok(R.report9(w,t,p).injuredUntil>due);
 assert.equal(quote().score,budget.score);
 p.injuredUntil=w.day+1;
 assert.ok(R.report9(w,t,p).injuredUntil<=due);
 assert.equal(quote().score,pending.score);
 p.injuredUntil=0;
 w.nationalCamp={end:due,members:{[p.id]:true}};
 assert.equal(quote().score,budget.score);
 w.nationalCamp.end=due-1;
 assert.equal(quote().score,pending.score);
 delete w.nationalCamp;
 w.tenders28.push({...prior});
 assert.equal(quote().score,pending.score);
 w.tenders28=[prior];
 prior.due++;
 assert.equal(quote().score,budget.score);
 prior.due--;
 prior.year--;
 assert.equal(quote().score,budget.score);
 prior.year++;
 prior.buyer=other.id;
 assert.equal(quote().score,budget.score);
 prior.buyer=t.id;
 prior.id=talent.id;
 assert.equal(quote().score,budget.score);
 w.tenders28=[];
 const abroad=w.globe20.nations.nPOR.depth21.find(x=>!x.young42&&!x.loan&&x.contract>1);
 w.crossBids42=[{year:w.year,id:abroad.id,from:'extPOR',to:t.id,loan:true,due,weekly:3,fee:105}];
 assert.equal(quote().score,pending.score);
 w.crossBids42=[];
 const school={day:due,fee:105,weekly:3};
 const later=quote({school:[{...school,day:due+1}]});
 const now=quote({school:[school]});
 const earlier=quote({school:[{...school,day:due-1}]});
 assert.ok(now.score<later.score&&earlier.score<=now.score);
 const places=Math.ceil(need().coverPlan.immediate);
 const split=n=>quote({school:Array.from({length:n},()=>({day:due,fee:105/n,weekly:3/n}))});
 assert.ok(Math.abs(split(places).score-split(places+2).score)<1e-10);
 // A manager's former club is just a navigation anchor. Only a
 // current employer or the separately authorised office can answer.
 w.club=other.id;
 w.incoming={...prior,id:p.id};
 w.unemployed20=true;
 assert.equal(quote().score,budget.score);
 w.unemployed20=false;
 assert.equal(quote().score,pending.score);
 w.unemployed20=true;
 w.owner21={active:other.id,portfolio:{[other.id]:{pct:51}}};
 other.desk42={incoming:w.incoming};
 assert.equal(quote().score,pending.score);
 other.desk42.incoming.until=w.day-1;
 assert.equal(quote().score,budget.score);
 // School and professional reservations reduce the wage and cash room
 // independently. The final selection still includes only signed rights.
 assert.equal(need().depth.ready42,6);
 assert.equal(t.roster.length,6);
});
test('Alternatieven voor één plek blijven alternatieven tot er een bod ligt',()=>{
 const {w,t,need,talent,profile}=roster();
 const needNow=need();
 const reserve=profile({id:'optie'},89,21);
 reserve.potential=94;
 const quote=(p,fee,options20={},sellOn=0)=>{
  const deal={willing:true,years:3,weekly:Q.wage(p),fee:15,role:0,options20};
  return R.strategy42(w,t,p,needNow,6,{deal,fee,sellOn});
 };
 const snapshot=structuredClone(w);
 const first=quote(talent,500),alternative=quote(reserve,3000);
 assert.ok(first.score>0&&alternative.score>0&&alternative.marketable>0);
 assert.deepEqual(quote(talent,500),first);
 assert.deepEqual(quote(reserve,3000),alternative);
 const release=quote(reserve,3000,{buyout:2000});
 const share=quote(reserve,3000,{},20);
 for(const grade of [release,share]){
  assert.equal(grade.cost,alternative.cost);
  assert.equal(grade.sport,alternative.sport);
  assert.ok(grade.marketable<alternative.marketable&&grade.score<alternative.score);
 }
 assert.equal(quote(reserve,3000,{buyout:2000},20).score,release.score);
 assert.deepEqual(w,snapshot);
});
