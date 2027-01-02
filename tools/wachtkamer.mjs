// Meet het echte kalenderverloop. Bewaar waarnemingen uitsluitend buiten de site.
import {writeFileSync,renameSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
export function waitingReport(w,audit,dir,build){
 const F=audit.finance, P=audit.players, T=audit.competitions;
 const clubs=[];
 const before=Object.values(w.teams).filter(t=>t.division>=3||t.pending22||t.withdrawn22===w.year||t.insolvent22);
 const counts=new Map(),turns=new Map();
 for(const f of w.fixtures){
  if(f.type==='intl'||f.type==='friendly')continue;
  if(!f.withdrawn22&&!f.sc){
   for(const id of [f.h,f.a]){
    const booked=turns.get(id)||new Set();
    if(booked.has(f.day))throw new Error('Dubbel geboekt op dag '+f.day+' bij '+id);
    booked.add(f.day);
    turns.set(id,booked);
   }
  }
  for(const id of [f.h,f.a]){
   const c=counts.get(id)||{scheduled:0,played:0,wait:0,retracted:0,forfeit:0,ownDefault:0,leaguePlan:0};
   c.scheduled++;
   if(f.type==='wait'||f.type==='league')c.leaguePlan++;
   if(f.withdrawn22)c.retracted++;
   else if(f.forfeit14){c.forfeit++;if(f.forfeit14.absent[+(f.a===id)])c.ownDefault++}
   else if(f.sc){c.played++;if(f.type==='wait')c.wait++}
   counts.set(id,c);
  }
 }
 for(const t of before){
  const gap=T.registrationGap42(w,t);
  const a=F.settlement(w,t);
  const plan=F.budgetForecast(w,t);
  const contracts=t.roster.filter(p=>p.contract>0&&p.coverSlot==null&&p.loan?.owner!==t.id);
  clubs.push({id:t.id,country:t.country,name:t.name,d:t.division,pending:!!t.pending22,
   applied:t.applicant11?.year,founded:!!t.founded21,restarted:t.licence?.restarted43===w.year,
   closed:!!t.insolvent22,withdrawn:t.withdrawn22===w.year,ban:audit.licence.banned(t,w.year),
   cash:t.cash,arrears:F.round9((t.playerDue11||0)+(t.salaryDue22||0)),due:F.dueNow42(w,t),
   contractValue:F.round9(52*contracts.reduce((sum,p)=>sum+P.wage(p),0)),
   payroll:plan?.payroll??null,forecast:plan?.closing??null,debt:t.debt20||0,income:a.income,operating:a.operating,
   maintenance:a.maintenance,services:a.relief42,care:a.groundCare46||0,gap:Number.isFinite(gap)?gap:'facilities',
   coach:t.boss20?.id,watch:t.watch11?.level,contracts:contracts.map(p=>[p.id,p.contract,p.loan?.owner,
    p.injuredUntil>w.day||p.suspended20>w.day,audit.duty.awayOnDuty(w,p),P.wage(p)]),...counts.get(t.id)});
 }
 const defaults=w.fixtures.filter(f=>f.forfeit14).map(({id,h,a,day,type,forfeit14})=>({id,h,a,day,type,...forfeit14}));
 const out=dir+'/wacht-'+w.year+'-'+w.day+(w.finished?'-slot':'')+'.json.gz';
 const tmp=out+'.'+process.pid;
 writeFileSync(tmp,gzipSync(JSON.stringify({seed:w.seed,year:w.year,day:w.day,registered:w.registered42===w.year,
   build,clubs,defaults})));
 renameSync(tmp,out);
}
