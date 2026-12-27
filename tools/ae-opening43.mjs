import {engine} from '../tests/bundle.mjs';
import {writeFileSync} from 'node:fs';
const {world_career:C,world_finance:F,world_licence:V,core_players:Q}=await engine();
const w=C.createWorld('c0',23901);
const clubs=Object.values(w.teams).map(t=>{
 const p=F.wagePlan10(w,t),b=F.budgetForecast(w,t),a=V.report11(w,t);
 return {id:t.id,club:t.name,country:t.country,division:t.division+1,quality:Q.quality(t),cash:t.cash,wages:b.payroll,capacity:p.capacity,closing:b.closing,net:a.recurring,debt:t.debt20||0,credit:a.credit,watch:a.level,players:t.roster.map(x=>[x.name,x.id,x.contract,Q.overall(x),Q.wage(x)])}
});
writeFileSync(process.argv[2]??'../Onderzoek-2.43/controles/AE-opening.json',JSON.stringify(clubs));
