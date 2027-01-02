// Continuing education belongs to a person. A club can sponsor a programme,
// never buy skill points. Supported prices are stored in the ledger's k€.
const modWorldEducation=(()=>{
 const {round9:round,cash}=modWorldFinance;
 const {random,hash,clamp}=modCoreRandom;
 const courses={
  tactics:{name:'Tactiek',skills:['attack','defence','management','adapt'],lessons:8,fee:.175,
   about:'Lees een tegenstander, kies een opstelling en oefen ingrepen bij rust.',
   use:'Pas plannen toe in wedstrijden. Bij zelf spelen krijg je uitleg bij waargenomen patronen van de tegenstander.'},
  youth:{name:'Talentontwikkeling',skills:['youth'],lessons:6,fee:.145,
   about:'Stem een trainingsblok en wedstrijdminuten af op een jonge speler.',
   use:'Begeleid spelers in trainingen en geef jongeren passende speeltijd.'},
  social:{name:'Leiderschap',skills:['social'],lessons:5,fee:.125,
   about:'Bespreek onvrede, onderhandel over een rol en volg afspraken op.',
   use:'Voer gesprekken en kom beloften na. Het effect hangt af van wat je in de groep doet.'},
  market:{name:'Scouting',skills:['market','finance'],lessons:7,fee:.15,
   about:'Vergelijk observaties, marktwaarde en de totale kosten van een contract.',
   use:'Beoordeel rapporten en versterk je selectie. Het diploma onthult geen verborgen spelerskenmerken.'}
 };
 const keys=Object.keys(courses),allowed=k=>Object.hasOwn(courses,k);
 const no=reason=>({ok:false,reason}),yes=(reason='')=>({ok:true,reason});
 const stamp=w=>[w.year,w.day];
 const slot=(w,id)=>Object.hasOwn(w.education49?.people||{},id)?w.education49.people[id]:null;
 const open=p=>['active','paused','resit'].includes(p.state);
 function record(w,id){
  const a=w.education49??={people:{}};
  if(!Object.hasOwn(a.people,id))Object.defineProperty(a.people,id,{enumerable:true,configurable:true,writable:true,value:{plans:[],spent:0}});
  return a.people[id];
 }
 function current(w,id='me'){return (slot(w,id)?.plans||[]).filter(open)}
 function diplomas(w,id='me'){return (slot(w,id)?.plans||[]).filter(p=>p.state==='passed').map(p=>p.key)}
 function available(w,id='me'){
  const taken=new Set([...current(w,id).map(p=>p.key),...diplomas(w,id),slot(w,id)?.future?.key]);
  return keys.filter(k=>!taken.has(k));
 }
 function history(w,id='me'){return slot(w,id)?.plans||[]}
 function funds(w,b){
  if(b.id==='me')return w.private21?.cash||0;
  // Actual paid wages follow the coach between clubs. No fictitious
  // starting savings or assumed future salary for an AI application.
  return Math.max(0,round((b.earned21||0)-(slot(w,b.id)?.spent||0)));
 }
 function context(w,id,live){
  const x=(live||hall32.live(w)).get(id);
  if(!x)return null;
  const {b,t}=x,c=id==='me'?w.private21?.contract:b.deal21;
  const national=id==='me'?w.coach:!t&&x.c;
  return {b,t,c,national};
 }
 function conflict(w,x,day){
  const id=x.t?.id,n=x.national;
  if(!id&&!n)return false;
  return w.fixtures.some(f=>!f.withdrawn22&&!f.forfeit14&&f.day===day&&
   (id&&(id===f.h||id===f.a)||n&&(n===f.h||n===f.a)));
 }
 const unit=(p)=>courses[p.key].fee;
 // Settle the cumulative share to whole euros. Rounding each day on
 // its own would overcharge a club by €4 for half of eight €175 lessons.
 const sponsorTotal=(p,n)=>Math.round(Math.round(unit(p)*1000)*n*p.share/100)/1000;
 const shareFee=p=>round(sponsorTotal(p,(p.done||0)+1)-sponsorTotal(p,p.done||0));
 const cost=(key)=>round(courses[key].lessons*courses[key].fee);
 const range=n=>clamp(n,0,1);
 function skill(b,key){
  const fields=courses[key].skills,stats=b.craft32||craft32.scores(b.id,b.rating);
  return fields.reduce((sum,k)=>sum+stats[k],0)/fields.length;
 }
 function notify(w,id,message){
  if(id==='me'){
   modWorldMarket.note(w,message,null);
   w.alert16=true;
  }
 }
// include education/board.js
// include education/schedule.js
// include education/inspection.js
 return {courses,cost,shareFee,current,history,diplomas,available,funds,offer,enrol,action,clause,agree,day,closeDay,valid,
  request,remind,proposal,detach,opening,dates,balance,assistant,summary,planAI,decline,repayment,leaving};
})();
