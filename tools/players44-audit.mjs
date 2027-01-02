// External observer. Never request a second valuation or a second choice.
// Capture the actual offer before conclude() removes the losing alternatives.
import {appendFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {join} from 'node:path';
export function observePlayers44({international:I,youth:Y,deals:D,abroad:B,players:P},w,dir){
 const rows=[];
 let season=w.year;
 const push=(tag,...info)=>rows.push([w.year,w.day,tag,...info]);
 function flush(){
  if(!rows.length)return;
  appendFileSync(join(dir,'spelers44-'+season+'.jsonl.gz'),gzipSync(rows.map(r=>JSON.stringify(r)).join('\n')+'\n',{level:1}));
  rows.length=0;
 }
 function wrap(obj,name,before,after){
  const inner=obj[name];
  if(typeof inner!=='function')throw Error('Missing observer target '+name);
  obj[name]=function(...args){
   const state=before?.(...args);
   const answer=inner.apply(this,args);
   after?.(answer,state,...args);
   return answer;
  };
 }
 const drawn=new Set();
 function camp(admission,placed){
  const register=I.registered42(w),groups={};
  const source=new Map();
  for(const t of Object.values(w.teams)){
   for(const p of t.roster)source.set(p.id,'club');
   for(const p of t.intake14?.players||[])source.set(p.id,'jeugd');
  }
  for(const p of w.free)source.set(p.id,'vrij');
  for(const n of Object.values(w.globe20.nations))for(const p of n.depth21||[])source.set(p.id,p.young42?'jeugd extern':'extern');
  for(const [id,p] of register){
   const code=I.nation49?.(p)??p.nat;
   const player=[id,source.get(id),I.available42(w,p)?'':p.injuredUntil>w.day?'letsel':'schorsing'];
   if(p.dual49)player.push(p.nat,p.dual49.also);
   (groups['n'+code]??=[]).push(player);
  }
  const games=placed||w.fixtures.filter(f=>f.type==='intl'&&(admission||f.day===w.day));
  const ids=placed?new Set(placed.flatMap(f=>[f.h,f.a])):admission?Object.keys(w.globe20.nations):Object.keys(w.nationalCamp.squads);
  for(const id of ids){
   const opposing=games.filter(f=>f.a===id||f.h===id).map(f=>[f.id,f.day,f.h===id?f.a:f.h,f.code,f.group,f.stage]);
   // Qualification follows the match. The group call-ups (possibly
   // including a newly injured player) are not a call for a future round.
   push(placed?'plaatsing':admission?'opening':'kamp',id,groups[id]||[],placed?[]:w.nationalCamp?.squads[id]?.slice()||[],opposing);
  }
 }
 if(!w.day)camp(true);
 wrap(B,'settle42',null,()=>{if(w.nationalCamp)camp(false)});
 wrap(D,'record20',(_,t,p,f,match,side,i,minutes)=>{
  if(f.type==='intl')push('interland',f.id,t.id,p.id,i,minutes,p.injuredUntil,p.suspended20);
  else if(f.type!=='friendly'&&p.school29&&minutes>0&&!p.life20?.firstGame26)push('debuut',t.id,p.id,p.age,P.overall(p),minutes);
 });
 wrap(B,'day42',null,()=>{
  for(const f of w.fixtures)if(f.type==='intl'&&f.day===w.day&&f.sc)push('score',f.id,f.h,f.a,f.sc,f.winner,f.outcome,f.code,f.group,f.stage,f.forfeit14);
  if(w.day>=97){
   const placed=w.fixtures.filter(f=>f.type==='intl'&&(f.tie21||f.ko)&&f.day>w.day&&!drawn.has(f.id));
   for(const f of placed)drawn.add(f.id);
   if(placed.length)camp(false,placed);
  }
  if(w.day%7===0||w.day>=164)flush();
 });
 wrap(Y,'entry42',null,(raw,state,_,id,cohort,education)=>push('instroom',id,cohort,education,raw));
 wrap(Y,'review',()=>{
  if(![0,1,26,164,172].includes(w.day))return;
  const employers=Object.values(w.teams).concat(Object.values(w.globe20.nations).map(n=>n.employer42).filter(Boolean));
  for(const school of employers){
   const pool=school.outside42?w.globe20.nations['n'+school.code].depth21.filter(p=>p.young42):school.intake14?.players||[];
   for(const p of pool){
    const known=p.school29?.[2]>=70?employers.filter(t=>Y.seen(w,t,school,p)).map(t=>t.id):null;
    push('leerling',p.id,school.id,p.school29?.[1],p.name,p.nat,p.age,P.overall(p),p.power,p.aim,p.mass,p.stamina,known);
   }
  }
 });
 wrap(Y,'enquiry44',null,(ok,s,_,p,origin)=>{if(ok)push('agent',p.id,origin.id)});
 wrap(Y,'wanted',null,(score,s,_,t,origin,p,d)=>{
  if(p.school29?.[2]>=70||score>0)push('belang',p.id,t.id,score,d.available,d.wageRoom);
 });
 let deciding=false;
 wrap(Y,'blocked',null,(reason,s,_,t,origin,p,q)=>{
  if(deciding||p.school29?.[2]>=70||p.refusals44?.[t.id+'/'+q.years])push(deciding?'keuze':'toets',p.id,t.id,q.years,q.weekly,q.fee,q.role,q.minutes,reason,deciding?q.accept:null,deciding?q.score:null,deciding?q.minimum:null,q.indication);
 });
 wrap(Y,'offer',null,(reason,s,_,t,origin,p,weekly,years)=>push('bod',p.id,t.id,origin.id,weekly,years,p.race29?.due,reason,p.race29?.offers.find(o=>o.club===t.id)?.fee));
 wrap(Y,'conclude',()=>{deciding=true},(ok,s,_,origin,p)=>{
  deciding=false;push('antwoord',p.id,origin.id,ok?p.school29?.[4]:null);
 });
 wrap(Y,'route42',(_,t,p)=>p.contact45,(status,contact,_,t,p,year,open,progress)=>{
  push('route',p.id,t.id,p.age,open,status,progress.before,progress.after);
  // Keep the observed enquiry separate from a bid or a new contract.
  // Copy the IDs because a later licence decision may narrow the list.
  if(contact)push('terugbellen',p.id,t.id,contact.clubs.slice(),contact.after||null,
   p.contact45?.clubs.slice()||[],p.contact45?.after||null,status);
 });
 wrap(Y,'graduate',(_,t,p)=>{
  if(p.school29&&!p.school29[4]&&p.free20!=null)push('vrij contract',p.id,t.id,P.overall(p));
 });
 wrap(D,'develop12',(_,t,p)=>{
  if(p.development?.at(-1)?.year===w.year)return;
  const c=p.growth12;
  return [c?.base,[p.power,p.aim,p.mass,p.stamina],c?.extra,c?.work42,p.life20?.challenge42,c?.test42,c?.measured42];
 },(row,base,_,t,p)=>{
  if(base&&row)push('groei',p.id,p.age,t?.id,...base,row.attrs,row.delta,p.profile,row.minutes,row.intl,row.outside42);
 });
 wrap(D,'sign17',(p,t,_,deal)=>{
  if(p.free20!=null&&(t.outside42||p.prior20?.club?.startsWith('ext')))
   push('vrij extern',p.id,p.prior20?.club,t.id,p.free20,deal.weekly,deal.years,deal.fee,!!deal.summer42,p.nat,p.school29?.[0]);
  if(t.outside42)push('tekent',p.id,t.id,!!deal.renew,p.nat,deal.weekly,deal.years,deal.fee,p.free20,p.school29?.[0]);
 });
 wrap(D,'stop12',null,(stop,s,world,t,p,freeYears)=>{
  if(stop&&world.year===w.year)push('einde',p.id,t?.id,p.name,p.age,p.life20?.outside||false,p.life20?.inj,freeYears,p.school29);
 });
 wrap(Y,'schoolUse44',null,(_,s,t,p,minutes)=>{
  if(p.school29?.[0]===t.id&&p.school29[4]===t.id)push('kans extern',t.id,p.id,minutes,p.schoolUse44);
 });
 wrap(B,'close42',()=>{
  if(w.abroadClosed42===w.year)return false;
  for(const n of Object.values(w.globe20.nations)){
   const t=n.employer42;if(t)push('afloop',t.id,t.cash,t.receipts42,t.reach42,t.education42,n.depth21.map(p=>[p.id,p.contract,p.young42,p.week17,p.nat]));
  }
  return true;
 },(_,changed)=>{
  if(!changed)return;
  for(const n of Object.values(w.globe20.nations)){
   const t=n.employer42,b=t?.years42?.at(-1),a=t?.alumni29;
   if(b?.year===w.year)push('opleiding extern',t.id,b.opening,b.closing,b.receipts,b.payroll,b.fees,b.scouts,b.proceeds,
    t.reach42,t.education42,a?.promoted||0,a?.estimatedUse44||0,a?.trialContracts||0,a?.lost||0,b.teaching??0);
  }
 });
 wrap(D,'startCareer21',()=>{flush();season=w.year;drawn.clear();camp(true);flush()});
 return {flush};
}
