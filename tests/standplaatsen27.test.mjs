import {test} from 'node:test';
import assert from 'node:assert/strict';
import {C,D,F,V,id,regular,register,champion,close,games,eur} from './oostende27.mjs';
// Read the actual mid-season recovery estimate without drawing credit.
// A one-euro gap and exact coverage straddle the statutory test.
function limit(w,t){
 t.cash=-1;
 const q=V.report11(w,t);
 t.cash=F.round9(q.credit-q.current44.total);
 const a=V.report11(w,t);
 assert.equal(a.credit,0);
 assert.equal(a.current44.total,a.shortfall);
 return a.shortfall;
}
function first(w,t,origin){
 const open={origin,club:t.name,klasse:t.division+1,kas:eur(t.cash),schuld:eur(t.debt20),zonder_toelating:!!t.pending22,
  bezetting:t.roster.length,rechten:eur(F.settlement(w,t).rights),loon:eur(F.playerCost11(w,t).payroll),
  termijn:eur(F.debt10(w,t).due),rente:eur(F.debt10(w,t).interest),
  exploitatie:eur(F.settlement(w,t).operating),onderhoud:eur(F.settlement(w,t).maintenance)};
 const copy=structuredClone(w),a=copy.teams[t.id];
 for(let d=1;d<=D.payDay11(copy,1);d++)regular(copy,d);
 const paid=eur(a.flows.playerPaid11),owed=eur(a.playerDue11);
 assert.equal(owed+paid,eur(a.flows.playerCost11));
 const row={...open,eerste_dag:copy.day,licentie:eur(-a.flows.licence9),speler:paid,open:owed,
  trainer:eur(a.flows.coachPaid11),na_betaling:eur(a.cash)};
 console.log(JSON.stringify(row));
 return row;
}
test('27-29 · bestaande wachtclub, degradatie, oprichting, doorstart en gezonde vierdeklasser',()=>{
 const original=C.createWorld(id,23901);
 const waiting=first(original,original.teams[id],'wachtclub');
 assert.equal(waiting.klasse,5);assert.ok(waiting.bezetting>=5&&waiting.speler>0);
 const old=champion(),down=old.teams.c235,care=old.teams.c234;
 const wages=new Map(down.roster.filter(p=>p.contract>1).map(p=>[p.id,eur(p.week17)]));
 const originalRights=eur(F.settlement(old,down).rights);
 assert.ok(originalRights>0&&wages.size>0);
 console.log('Voor de overgang',down.name,down.division,originalRights,eur(down.debt20),wages.size);
 close(old);
 const relegated=first(old,down,'degradant');
 const unchanged=first(old,care,'vierde');
 assert.equal(relegated.klasse,5);assert.ok(relegated.rechten<originalRights);
 assert.equal(relegated.bezetting,wages.size);
 assert.deepEqual(new Map(down.roster.map(p=>[p.id,eur(p.week17)])),wages);
 assert.equal(unchanged.klasse,4);assert.ok(unchanged.rechten>relegated.rechten);
 assert.equal(old.teams[id].division,3);
 for(let d=1;d<=20;d++){
  regular(old,d);if(d===17)register(old);
 }
 assert.equal(old.teams[id].division,4);
 for(const c of [care,down,old.teams[id]]){
  const out=c===old.teams[id];
  assert.equal(!!c.pending22,out);
  assert.equal(F.settlement(old,c).rights<=0,out);
  assert.equal(games(old,c).length===0,out);
  assert.equal(eur(c.flows.playerPaid11),eur(c.flows.playerCost11));
  console.log(c.name,old.day,'duels',games(old,c).length,'loon',eur(c.flows.playerPaid11),'kas',eur(c.cash));
 }
 const previous=[care,down,old.teams[id]].map(c=>[c.cash,c.flows.playerPaid11,c.flows.coachPaid11]);
 F.month11(old,6/52);D.payroll21(old,6/52);
 assert.deepEqual([care,down,old.teams[id]].map(c=>[c.cash,c.flows.playerPaid11,c.flows.coachPaid11]),previous);
 const startup=C.createWorld('c0',24211);
 const cfg={name:'Olympia uit Leiden',place:'Leiden',short:'OLY',country:'Nederland',stadium:'Polderpark',capital:2700,
  colour:'#325695',trim:'#ffefac',away:'#efefdf',mark:'Kroon',vision:'Jeugd',shape:'Ruit',pattern:'Helften',wait42:true};
 const basis=D.openingOwner21(startup,cfg.country);
 assert.ok(D.payPrivate21(startup,4000,'Proeftegoed',startup.club));
 assert.match(D.foundOwner21(startup,cfg),/opgericht/);
 const born=first(startup,startup.teams[startup.owner21.active],'opgericht');
 assert.equal(born.kas,eur(cfg.capital-basis.cost));
 assert.equal(born.loon+born.schuld+born.bezetting+born.rechten,0);assert.ok(born.zonder_toelating);
 assert.ok(born.trainer>0);assert.equal(born.licentie,eur(basis.fees.bondslicentie));
 assert.equal(born.na_betaling,born.kas-born.trainer);
 const restart=structuredClone(original),t=restart.teams.c233;
 restart.day=21;t.cash=F.round9(-limit(restart,t)-.001);V.distress22(restart);restart.day=35;V.distress22(restart);
 const e=restart.estates22.find(x=>x.id===t.id);
 close(restart);
 const reopened=first(restart,t,'doorstart');
 assert.ok(reopened.termijn>0&&reopened.rente>0);
 assert.equal(reopened.bezetting,7);assert.equal(reopened.schuld,eur(e.loan));
 assert.equal(reopened.kas,reopened.schuld);assert.ok(e.unpaid11>0);
});
for(const key of ['c0',id])test('27-21 · dezelfde dekking, vervaldag en termijn bij '+key,()=>{
 const base=C.createWorld(key,23901);
 for(let d=1;d<=20;d++){
  regular(base,d);
  if(d===1)C.academy14.open(base);
  if(d===17)register(base);
 }
 const clean=structuredClone(base),t=clean.teams[key];
 clean.day=21;t.cash=-1;
 const unbacked=V.report11(clean,t).liquidity44;
 const amount=1+Math.ceil(Math.max(0,unbacked.shortage,-unbacked.bankEnd44));
 const debtor=Object.values(clean.teams).filter(x=>x.id!==key).sort((a,b)=>b.cash-a.cash)[0];
 assert.equal(unbacked.backed,false);assert.ok(debtor.cash>=amount);
 clean.globe20.bills.push({year:1,day:22,from:key,to:debtor.id,amount});
 const short=V.report11(clean,t);
 assert.equal(short.liquidity44.backed,true);assert.equal(short.shortfall,1);
 assert.equal(short.near,amount);assert.equal(short.liquidity44.claims,amount);
 console.log(t.name,'tijdelijk',short.shortfall,'gedekt door termijn',amount,'van',debtor.name);
 V.distress22(clean);clean.day=22;D.day20(clean);
 assert.equal(t.cash,amount-1);assert.equal(t.deadline22?.day??0,0);
 const late=structuredClone(base),a=late.teams[key];
 late.day=D.payDay11(late,7);a.cash=0;
 F.accruePlayers11(late,a,7/52);F.settlePlayers11(late,a);
 const due=a.playerDue11;
 assert.ok(due>0);
 const missed=V.report11(late,a);
 assert.equal(missed.shortfall,due);assert.equal(missed.liquidity44.backed,false);
 assert.equal(missed.credit,0);assert.equal(missed.deadline,0);
 console.log(t.name,'achterstand',late.day,due,'inbaar',missed.current44.total);
 const noBill=structuredClone(late),n=noBill.teams[key];
 noBill.day++;D.day20(noBill);
 late.globe20.bills.push({year:1,day:late.day+1,from:key,to:'c1',amount:due});
 late.day++;D.day20(late);
 const borrowed=eur(a.flows.principal20)-eur(base.teams[key].flows.principal20);
 assert.equal(eur(a.flows.term20)-eur(base.teams[key].flows.term20),eur(due));
 assert.equal(eur(a.cash),borrowed);
 assert.equal(eur(a.cash)-eur(n.cash)+eur(n.playerDue11),eur(due));
 assert.equal(eur(a.debt20)-eur(base.teams[key].debt20),borrowed);
 console.log('Zonder termijn',eur(n.cash),eur(n.playerDue11),'Met termijn',eur(a.cash),eur(a.playerDue11),'bank',borrowed);
 assert.equal(a.playerDue11,0);
 assert.equal(eur(a.flows.playerPaid11),eur(a.flows.playerCost11));
 const failed=structuredClone(base),b=failed.teams[key];
 failed.day=21;
 const cover=limit(failed,b),equal=structuredClone(failed),same=equal.teams[key];
 V.distress22(equal);assert.ok(!same.deadline22&&!same.insolvent22);
 b.cash=F.round9(-cover-.001);V.distress22(failed);
 assert.deepEqual(b.deadline22,{day:35,year:1});
 assert.ok(V.banned(b,failed.year));
 failed.day=34;V.distress22(failed);assert.ok(!b.insolvent22);
 console.log('Dekking',cover,'onvoldoende',V.report11(failed,b).shortfall);
 assert.ok(V.report11(failed,b).shortfall>V.report11(failed,b).current44.total);
 failed.day=35;V.distress22(failed);assert.ok(b.insolvent22);
});
