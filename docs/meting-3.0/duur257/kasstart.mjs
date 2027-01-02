// Proef 257, seizoen 4. Lees uitsluitend de opgeslagen besluiten en kasboeken.
// Gebruik de rekenfuncties van diezelfde spelversie voor de openbare prognoses.
import {readFileSync,createReadStream} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {deserialize} from 'node:v8';
import {createGunzip,gunzipSync} from 'node:zlib';
import {createInterface} from 'node:readline';
import assert from 'node:assert/strict';
import {engine} from '../../../tests/bundle.mjs';

const root=resolve(process.argv[2]);
const site=process.env.SSL_SITE=resolve(process.env.SSL_SITE||resolve(root,'../site'));
const build='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
assert.equal(createHash('sha256').update(readFileSync(resolve(site,'world/game-worker.js'))).digest('hex'),build);
const {world_finance:F,world_licence:K,world_loans:L,core_players:Q}=await engine();
const read=path=>gunzipSync(readFileSync(resolve(root,path)));
const signed=[],academy=[],daily=[],recovery=[];
async function until18(file,collect){
 const source=createReadStream(resolve(root,file+'.jsonl.gz'));
 const zip=source.pipe(createGunzip()),lines=createInterface({input:zip});
 try{
  for await(const line of lines){
   const x=JSON.parse(line);
   if((x.year??x[0])<4)continue;
   if((x.day??x[1])>18)return;
   assert.equal(x.year??x[0],4);
   collect(x);
  }
  assert.fail('Ontbrekende dag na dag 18 in '+file);
 }finally{source.destroy();zip.destroy();}
}
await until18('continuity-4',x=>daily.push(x));
const begin=daily.filter(x=>x[2]==='opening');
assert.equal(begin.length,272);
const ids=begin.filter(x=>x[10]<5).map(x=>x[3]);
assert.deepEqual(ids,['c19','c125','c164','c181','c195','c271']);
await until18('herstel-4',x=>{if(ids.includes(x.id))recovery.push(x);});
await until18('season-4-events',x=>{
 if(!ids.includes(x.club))return;
 if(x.event==='signed')signed.push(x);
 if(x.event==='academy')academy.push(x);
});
const admitted=JSON.parse(read('wacht-4-18.json.gz'));
assert.equal(admitted.build,build);
assert.deepEqual([admitted.seed,admitted.year,admitted.day],[23901,4,18]);
assert.ok(admitted.registered);
const euro=x=>{assert.ok(Number.isFinite(x));return Math.round(x*1000);};
const sum=rows=>rows.reduce((s,n)=>s+n,0);
const sorted=items=>[...items].sort();
// De zes wederpartijen hebben ook eigen aankopen, verkopen en nieuwe
// contracten. Herleid hun vijfde factuur uit hun volledige bezetting op de
// ochtend van dag 17, inclusief de toen geboekte correctie voor loonwissels.
// Het werkelijke bedrag komt onafhankelijk uit de avond na betaling.
function counterparties(w,tx){
 const others=tx.filter(x=>x[7]==='Huur').flatMap(x=>[x[4],x[5]]).filter(id=>!ids.includes(id));
 assert.equal(new Set(others).size,6);
 for(const id of others){
  const t=w.teams[id],all=w.globe20.transfers.filter(x=>x[0]===4);
  const gross=index=>sum(all.filter(x=>x[index]===id).map(x=>euro(x[6])));
  assert.equal(gross(4),euro(t.flows.sales||0));
  assert.equal(gross(5),euro(t.flows.signings||0));
  let bill=(t.payAdjustment||0)*12000;
  for(const team of Object.values(w.teams)){
   for(const p of team.roster){
    const l=p.loan;
    if(team!==t&&l?.owner!==id)continue;
    const rented=l?Math.max(0,Math.min(60,twelfths(l.end42??172))-twelfths(l.start))*l.share:0;
    bill+=euro(Q.wage(p))*(team===t?(l?rented:60):60-rented);
   }
  }
  const x=daily.find(x=>x[3]===id&&x[1]===17&&x[2]==='registration');
  const opening=begin.find(x=>x[3]===id);
  const charge=Math.round(bill/12+1e-8);
  assert.equal(euro(x[28].wages),charge,id);
  assert.equal(euro(x[23]+x[5]-opening[5]),charge,id);
  assert.equal(euro(x[5]),0);
  console.log(t.name,'verkoop en aankoop',gross(4),gross(5),'loon verdiend en betaald',charge,euro(x[23]));
 }
}
function snapshot(day){
 const state=deserialize(read('before-4-'+day+'.v8.gz'));
 assert.equal(state.build,build);
 const w=state.w;
 assert.deepEqual([w.year,w.day,w.prepared,L.optionDay14(w)],[4,day,day-1,164]);
 const clubs={};
 for(const id of ids){
  const t=w.teams[id],b=F.budgetForecast(w,t),h=F.commitment42(w,t),p=F.wagePlan10(w,t);
  const player=x=>({id:x.id,name:x.name,weekly:euro(Q.wage(x)),loan:x.loan,injury:x.injuredUntil,ban:x.suspended20});
  const group=t.roster.filter(x=>x.contract>0&&x.coverSlot==null&&x.loan?.owner!==id);
  assert.equal(group.length,t.roster.length);
  clubs[id]={
   name:t.name,cash:euro(t.cash),players:euro(t.playerDue11||0),coach:euro(t.salaryDue22||0),
   debt:euro(t.debt20||0),trainer:euro(t.boss20.deal21.pay),roster:group.map(player),lent:L.onLoan22(w,t).map(player),
   bills:w.globe20.bills.filter(x=>x.to===id||x.from===id),gate:euro(t.gateIncome||0),season:t.commerce9,
   flows:Object.fromEntries(Object.entries(t.flows).map(([k,v])=>[k,euro(v)])),ban:K.banned(t,w.year),
   payroll:euro(b.payroll),forecast:euro(b.closing),credit:euro(K.report11(w,t).credit),
   reserved:euro(h.reserved),free:euro(h.free),capacity:euro(p.capacity),annual:euro(p.weekly*52),
  };
 }
 const sales=w.fixtures.filter(f=>f.sc&&[f.h,f.a].some(x=>ids.includes(x)))
   .map(f=>({day:f.day,home:f.h,away:f.a,kind:f.type,gate:f.sales9.net,prizes:f.prizes}));
 const tx=w.globe20.transfers.filter(x=>x[0]===4&&[x[4],x[5]].some(k=>ids.includes(k)));
 if(day===17)counterparties(w,tx);
 return {clubs,tx,sales};
}
const initial=snapshot(0),pre=snapshot(17),after=snapshot(19);
assert.deepEqual(initial.tx,[]);
assert.deepEqual(pre.tx,after.tx);
assert.deepEqual([signed.length,academy.length,after.tx.length],[29,4,21]);

// Een loonweek duurt drie of vier dagen. Reken tot de factuur in twaalfden
// van een week, ook als het contract pas halverwege de week getekend is.
function payday(n){return Math.round(172*n/52);}
function twelfths(day){
 let n=0;
 while(n<52&&payday(n+1)<=day)n++;
 return 12*n+12*(day-payday(n))/(payday(n+1)-payday(n));
}
function wageBook(id,a,z){
 const changes=signed.filter(x=>x.club===id),loans=[...z.roster,...z.lent].filter(p=>p.loan);
 const old=new Map(a.roster.map(p=>[p.id,p.weekly]));
 assert.equal(new Set(changes.map(x=>x.player)).size,changes.length);
 assert.equal(sum(changes.map(x=>euro(x.signing))),z.flows.fees||0);
 for(const x of changes){
  if(old.has(x.player))assert.equal(euro(x.previous),old.get(x.player));
  assert.equal(z.roster.find(p=>p.id===x.player).weekly,euro(x.weekly));
 }
 const sales=after.tx.filter(x=>x[4]===id),buys=after.tx.filter(x=>x[5]===id);
 const juniors=academy.filter(x=>x.club===id).flatMap(x=>x.arrive.map(row=>row[0]));
 assert.deepEqual(sorted(changes.filter(x=>!old.has(x.player)).map(x=>x.player)),
    sorted([...buys.filter(x=>x[7]!=='Huur').map(x=>x[2]),...juniors]));
 assert.deepEqual(sorted(z.roster.map(p=>p.id)),
    sorted([...a.roster.filter(p=>!sales.some(x=>x[2]===p.id)).map(p=>p.id),...buys.map(x=>x[2]),...juniors]));
 assert.equal(sum(buys.map(x=>euro(x[6]))),z.flows.signings||0);
 assert.equal(sum(sales.map(x=>euro(x[6]))),z.flows.sales||0);
 assert.equal(sum(z.bills.filter(x=>!x.conditional).map(x=>euro(x.amount))),z.flows.term20||0);
 for(const p of loans){
  const l=p.loan,x=after.tx.find(row=>row[2]===p.id);
  assert.deepEqual([x[1],x[3],x[4],x[6],x[7]],[l.start,p.name,l.owner,l.fee,'Huur']);
  assert.ok(l.owner===id||x[5]===id);
  console.log('huur',id,p.name,x[4],x[5],'van en tot dag',l.start,l.end42??172,
    'huursom',euro(l.fee),'weekloon huurder en verhuurder',p.weekly*l.share,p.weekly*(1-l.share));
 }
 return day=>{
  const now=twelfths(day);
  let cost=now*sum([...old.values()]);
  for(const x of changes)cost+=Math.max(0,now-twelfths(x.day))*(euro(x.weekly)-(old.get(x.player)||0));
  for(const p of loans){
   const l=p.loan,share=l.share*p.weekly;
   const duration=Math.max(0,Math.min(now,twelfths(l.end42??172))-twelfths(l.start));
   cost+=(l.owner===id?-1:1)*duration*share;
   if(l.must28){
    assert.notEqual(l.owner,id);
    cost+=Math.max(0,now-twelfths(164))*(euro(l.agreed17.weekly)-share);
   }
  }
  assert.ok(Number.isInteger(cost));
  return Math.round(cost/12);
 };
}

// Sommige velden zijn subtotalen of beschrijven hetzelfde geld nog eens.
const net=['licence9','fixed11','sales','liquidation','coach21','term20','clubEvents','bonus','cup','catering37','merch9','goods9','event9'];
const expenses=['fees','projects','signings','playerPaid11'];
const info=['missions29','serviceExit44','playerCost11','coachPaid11','academyFee29'];
function reconcile(a,t){
 const f=t.flows,total=keys=>sum(keys.map(k=>f[k]||0));
 assert.deepEqual(Object.keys(f).filter(k=>![...net,...expenses,...info].includes(k)),[]);
 assert.equal(t.cash,a.cash+t.gate+total(net)-total(expenses));
 assert.equal((f.coachPaid11||0)+(f.coach21||0),0);
 assert.equal(t.debt,0);
 const due=sum(t.bills.filter(x=>!x.conditional).map(x=>euro(x.amount)));
 const must=sum(t.roster.filter(p=>p.loan?.must28).map(p=>euro(p.loan.option)));
 assert.equal(t.reserved,due+must);
 assert.equal(t.free,t.cash-t.players-t.coach-t.reserved);
}
for(const id of ids){
 const a=initial.clubs[id],p=pre.clubs[id],z=after.clubs[id];
 for(const t of [a,p,z])reconcile(a,t);
 const dates=daily.filter(x=>x[3]===id);
 const first=dates.find(x=>x[2]==='opening'),registration=dates.find(x=>x[2]==='registration');
 const entry=recovery.find(x=>x.id===id&&x.event==='entry');
 const b=admitted.clubs.find(x=>x.id===id);
 const day=n=>dates.find(x=>x[1]===n&&x[2]==='day');
 const wages=wageBook(id,a,z);
 assert.ok(dates.every(x=>x[7]===0));
 assert.deepEqual(p.roster.map(x=>x.id),z.roster.map(x=>x.id));
 assert.equal(p.reserved,z.reserved);
 assert.deepEqual([a.cash,a.players,a.coach],first.slice(4,7).map(euro));
 assert.deepEqual([a.roster.length,a.payroll],[first[10],sum(a.roster.map(x=>52*x.weekly))]);
 assert.equal(z.payroll,wages(172));
 assert.equal(p.payroll,z.payroll);
 assert.equal(a.trainer,z.trainer);
 for(let n=1;n<=5;n++){
  const x=day(payday(n));
  assert.ok(x[28].pay);
  assert.equal(wages(x[1]),euro(x[28].wages));
  assert.equal(euro(x[5])+euro(x[23]),a.players+wages(x[1]));
  assert.equal(euro(x[6])+euro(x[28].coach),a.coach+Math.round(a.trainer*n/52));
 }
 assert.deepEqual([p.cash,p.players,p.coach],dates.filter(x=>x[2]==='day'&&x[1]<17).at(-1).slice(4,7).map(euro));
 assert.deepEqual([z.cash,z.players,z.coach],day(18).slice(4,7).map(euro));
 assert.equal(z.players+(z.flows.playerPaid11||0),a.players+wages(17));
 assert.equal(z.coach+(z.flows.coachPaid11||0),a.coach+Math.round(a.trainer*5/52));
 assert.deepEqual([registration[1],entry.day,b.pending,b.closed,b.withdrawn],[17,17,false,false,false]);
 assert.deepEqual([entry.cash,entry.players,entry.coach],registration.slice(4,7));
 assert.deepEqual(day(17).slice(4,7),registration.slice(4,7));
 assert.deepEqual([euro(b.cash),euro(b.arrears),euro(b.payroll),euro(b.forecast)],
   [euro(entry.cash),euro(entry.players+entry.coach),wages(172),euro(registration[15])]);
 const group=sorted(z.roster.map(x=>x.id));
 assert.deepEqual(group,sorted(entry.roster.map(x=>x[0])));
 assert.deepEqual(group,sorted(registration[21].map(x=>x[0])));
 assert.deepEqual(group,sorted(b.contracts.map(x=>x[0])));
 assert.deepEqual([group.length,group.length,group.length],[registration[10],day(17)[10],entry.roster.length]);
 const out=z.roster.filter(x=>x.injury>18||x.ban>18);
 assert.equal(group.length-out.length,day(18)[10]);
 const scenario=entry.entry.entered;
 assert.equal(euro(scenario.closing)-euro(scenario.gate),euro(b.forecast));
 assert.equal(euro(scenario.payroll),a.players+wages(172)-euro(registration[23]));
 const games=after.sales.filter(x=>x.home===id||x.away===id);
 assert.ok(games.every(x=>x.day===18&&x.kind==='cup'));
 const passes=z.season.members*z.season.pass;
 assert.equal(passes,euro(z.season.money));
 assert.equal(z.gate,passes+sum(games.filter(x=>x.home===id).map(x=>euro(x.gate))));
 assert.equal(z.flows.cup||0,sum(games.map(x=>euro(x.prizes[x.home===id?0:1]))));
 const enough=dates.find(x=>x[2]==='day'&&x[10]>=5);
 console.log(id,a.name,'inzetbaar',first[10],registration[10],day(18)[10],'vijf op dag',enough[1],
    'uitgevallen',out.map(x=>[x.name,x.injury,x.ban]),
    'verbod',a.ban,b.ban,z.ban,'seizoenkaarten',passes);
 console.log('kas',a.cash,euro(b.cash),z.cash,'na reserveringen en achterstand',a.free,
    euro(b.cash-b.arrears)-z.reserved,z.free,'loon en trainer',wages(17),Math.round(a.trainer*5/52));
 const f=z.flows;
 console.log('netto koop en huur',(f.sales||0)-(f.signings||0)+(f.term20||0),'tekengeld',f.fees||0,
    'betaald spelers en trainer',f.playerPaid11||0,f.coachPaid11||0);
 console.log('prognose',a.forecast,euro(b.forecast),z.forecast,'jaar',a.payroll,z.payroll,
    'ruimte jaarbasis',a.capacity-a.annual,z.capacity-z.annual,'krediet',a.credit,z.credit);
}
assert.deepEqual(pre.clubs.c125.bills,after.clubs.c125.bills);
assert.deepEqual(pre.clubs.c181.bills,after.clubs.c181.bills);
const bill=x=>[x.year,x.day,x.to,x.from,x.amount,!!x.conditional];
assert.deepEqual(after.clubs.c125.bills.map(bill),[[5,1,'c125','c94',246,false],[5,1,'c125','c132',143,false]]);
assert.deepEqual(after.clubs.c181.bills.map(bill),[[5,1,'c181','c265',10,true]]);
const loan=after.clubs.c181.roster.find(p=>p.loan?.must28).loan;
assert.deepEqual([loan.option,loan.purchase42.trigger,loan.agreed17.weekly],[1081,'date',3.05]);
const boavista=daily.filter(x=>x[3]==='c271'&&x[2]==='day'&&[1,3,7].includes(x[1]));
assert.deepEqual(boavista.map(x=>x.slice(4,7)),[[-1.817,0,0],[0,.699,.077],[.265,0,0]]);
const sold=recovery.find(x=>x.event==='sale'&&x.id==='c195');
assert.deepEqual([sold.day,sold.before.kind,sold.before.cash,sold.before.players,sold.before.coach,
 sold.receipt.price,sold.receipt.paid,sold.cash,sold.players,sold.coach],[7,'training',-48.227,10.292,.769,86,11.061,26.712,0,0]);
const exit=recovery.find(x=>x.event==='settled'&&x.id==='c125');
assert.equal(euro(exit.before.cash-exit.cash),-after.clubs.c125.flows.clubEvents);
assert.equal(euro(exit.before.site.maintenance-exit.after.maintenance),after.clubs.c125.flows.serviceExit44);
console.log('Zes clubs en zes huurpartners, 30 loonrondes, 29 ondertekeningen en 21 transfers of huurtransacties aangesloten.');
