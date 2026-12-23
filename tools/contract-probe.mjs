// Fixed decisions, not seasons. SSL_SITE selects the worker under test.
// SSL_REFERENCE can supply the original world to either worker.
import {engine} from '../tests/bundle.mjs';
const selected=await engine();
async function original(){
 if(!process.env.SSL_REFERENCE)return selected;
 const site=process.env.SSL_SITE;
 try{process.env.SSL_SITE=process.env.SSL_REFERENCE;return await engine()}
 finally{if(site===undefined)delete process.env.SSL_SITE;else process.env.SSL_SITE=site}
}
const {world_career:C}=await original();
const {core_players:P,talent29:T,world_market:M,world_deals:D,world_recruitment:R}=selected;
const seed=23901,w=C.createWorld('c0',seed);
w.day=1;C.academy14.open(w);
const data={seed,terms:[],route:[],requests:[]};
D.labourSurvey11(w);
for(const [a,b] of [['c17','c18'],['c175','c177'],['c34','c35'],['c98','c160']]){
 for(const [owner,destination] of [[a,b],[b,a]]){
  const t=w.teams[owner],other=w.teams[destination];
  // Hold the person, role and original agreement fixed within each pair.
  const p=t.roster[4],report=R.report9(w,other,p);
  const event={id:p.id,owner,plays:owner,club:t.name,alternative:other.name,destination,rating:P.overall(p),
   estimate:P.overall(report),current:p.week17,role:p.mood17.role,years:p.contract};
  const get=(club)=>{
   const q=D.proposal(w,club,p,t,4,5);
   const deal=D.negotiate20(w,club,p,q,{goal28:3,sign28:5,adjust:true,extend:true});
   return {weekly:q.weekly,fee:q.fee,role:q.role,accept:q.willing,reason:q.reason,
    alternativeWeekly:deal.weekly,alternativeFee:deal.fee,share:q.share42};
  };
  event.renew=get(t);event.transfer=get(other);
  const previous=p.market28;
  p.market28=[10,10,1];
  event.afterForm=get(t);
  if(previous)p.market28=previous;else delete p.market28;
  data.terms.push(event);
 }
}
const s=w.teams.c1;s.division=1;D.movement11(w,s,{division:0});
for(const p of s.roster.filter(a=>a.mood17.sport41)){
 for(let i=0;i<30;i++)D.track17(w,s,p,1,90,true);
 data.requests.push({id:p.id,owner:s.id,rating:P.overall(p),mood:p.mood17.state,request:p.mood17.request??null,
  history:p.mood17.departure42??null});
}
const t=w.teams.c0,p=T.list(w,t)[0],id=p.id;
const set=(a,r)=>Object.assign(a,{power:r,aim:r,mass:r,stamina:r,fit:100,contract:3});
const copy=structuredClone(w);
for(const r of [66,67,80]){
 t.roster.forEach((a,i)=>set(a,i<5?r:60));set(p,66);
 const q=T.ask(w,t,t,p,5);
 const old=1/(1+Math.exp((t.roster.filter(a=>P.overall(a)>66).length-5)*.81));
 data.route.push({id,owner:t.id,level:r,role:q.role,rating:P.overall(p),route:q.route??old,weekly:5,fee:q.fee});
}
const school=copy.teams.c0;
school.absent9=['academy'];M.intake12(copy,school,1);
data.closure={id,owner:school.id,free:copy.free.some(a=>a.id===id),archive:copy.globe20.retired.some(a=>a[0]===id),
 school:school.intake14?.players.some(a=>a.id===id)??false,senior:Object.values(copy.teams).some(c=>c.roster.some(a=>a.id===id))};
console.log(JSON.stringify(data,null,2));
