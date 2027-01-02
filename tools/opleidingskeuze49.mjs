// Fixed-workplace study. Advance the training calendar and real coach payroll.
// Keep teams, fixtures, clients and budgets outside those entries unchanged.
import {engine} from '../tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const {world_career:C,world_education:E,hall32:H,world_deals:D}=await engine();
const euro=x=>Math.round(x*1000);
function study(seed){
 const w=C.createWorld('c0',seed);
 const live=H.live(w),clubCoaches=[...live].filter(([id,o])=>id!=='me'&&o.t);
 const first=new Map(clubCoaches.map(([id,x])=>[id,{cash:x.t.cash,skills:structuredClone(x.b.craft32),manager:x.t.manager}]));
 const days=new Map(Array.from({length:52},(_,i)=>[D.payDay11(w,i+1),i+1]));
 assert.equal(days.size,52);
 const returned=[];
 for(w.day=0;w.day<=172;w.day++){
  E.day(w);
  if(w.day===65||w.day===172){
   const copy=JSON.parse(JSON.stringify(w));
   assert.ok(E.valid(copy));
   E.day(copy);assert.deepEqual(copy.education49,w.education49);
   for(const [id,x] of clubCoaches)assert.equal(copy.teams[x.t.id].cash,x.t.cash);
   returned.push(w.day);
  }
  E.closeDay(w);
  if(days.has(w.day))D.payroll21(w,days.get(w.day)/52);
 }
 w.day=172;
 const summary={seed,coaches:clubCoaches.length,withoutCourse:0,withoutDiploma:0,bySubject:{},byStatus:{},
  courses:0,submitted:0,paidByClub:0,paidByCoach:0,lessons:0,failedAttempts:0,withoutMoney:0,privateOnly:0,
  sponsored:0,fullFunding:0,substitution:0,paused:0,returned};
 for(const [id,x] of clubCoaches){
  const before=first.get(id),plans=E.history(w,id);
  assert.deepEqual(x.b.craft32,before.skills);
  assert.equal(x.t.manager,before.manager);
  if(!plans.length)summary.withoutCourse++;
  if(!E.diplomas(w,id).length)summary.withoutDiploma++;
  let privateCost=0,clubCost=0;
  for(const p of plans){
   summary.courses++;summary.lessons+=p.done;
   const own=euro(p.selfPaid),club=euro(p.clubPaid);
   assert.equal(own+club,p.done*euro(E.courses[p.key].fee));
   privateCost+=own;clubCost+=club;
   summary.bySubject[p.key]=(summary.bySubject[p.key]||0)+1;
   summary.byStatus[p.state]=(summary.byStatus[p.state]||0)+1;
   summary.substitution+=p.lessons.filter(r=>r[4]).length;
   if(p.requested||p.requestLeave)summary.submitted++;
   if(!p.terms[0])summary.privateOnly++;
   else summary.sponsored++;
   if(p.terms[0]===100)summary.fullFunding++;
   if(p.state==='paused')summary.paused++;
   summary.failedAttempts+=p.attempts-Number(p.state==='passed');
  }
  if(!x.b.earned21)summary.withoutMoney++;
  assert.equal(euro(E.funds(w,x.b))+privateCost,euro(x.b.earned21||0));
  assert.equal(euro(x.t.cash)+clubCost+euro(x.b.earned21||0),euro(before.cash));
  summary.paidByClub+=clubCost;summary.paidByCoach+=privateCost;
 }
 assert.ok(E.valid(w));return summary;
}
const results=(process.argv.length>3?process.argv.slice(3).map(Number):[23901,12826,821]).map(study);
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(results,null,2)+'\n');
for(const row of results)console.log(JSON.stringify(row));
