// A final table contains ranked clubs and recorded withdrawals. A club
// without registration is visible in the books, never in the table.
import assert from 'node:assert/strict';

export function checkClubYear49(w,next,t){
 const id=t.id,h=next.history[0],entry=h.clubs[id],money=h.unrankedMoney22?.[id];
 const s=next.teams[id]||next.defunct22?.[id];
 const context='S'+w.year+' · '+t.name+' ('+id+')';
 assert.ok(s,context+' · identiteit ontbreekt');
 const exit=w.withdrawals22?.find(x=>x.year===w.year&&x.club===id);
 const field=w.pyramid[t.country].findIndex(tier=>tier.includes(id));
 const estate=next.estates22?.find(x=>x.year===w.year&&x.id===id);
 const ledger=s.ledger;
 let status='gerangschikt';
 if(exit){
  status=exit.unregistered49?'niet ingeschreven':'teruggetrokken';
  assert.equal(estate?.day,exit.day,context+' · dag van faillissement');
  if(exit.unregistered49)assert.ok(!w.fixtures.some(f=>['league','wait','playoff'].includes(f.type)&&f.sc&&[f.h,f.a].includes(id)),context+' · uitslag zonder inschrijving');
  assert.equal(t.withdrawn22,w.year,context);
  assert.equal(field,-1,context);
  assert.ok(entry,context+' · terugtrekking ontbreekt');
  assert.equal(entry.withdrawn11,exit.day,context);
  assert.equal(!!entry.unregistered49,!!exit.unregistered49,context+' · inschrijving');
  assert.equal(entry.place,null,context);
  assert.equal(entry.division,exit.division,context);
  assert.equal(entry.next,4,context);
 }else if(field===-1){
  status='niet ingeschreven';
  assert.ok(t.pending22&&t.withdrawn22!==w.year,context+' · onverklaard buiten de piramide');
  assert.equal(entry,undefined,context+' · onterechte klassering');
  assert.ok(Array.isArray(money),context+' · ontbrekend financieel jaar');
  assert.ok(!w.fixtures.some(f=>['league','wait','playoff'].includes(f.type)&&f.sc&&!f.withdrawn22&&[f.h,f.a].includes(id)),context+' · uitslag zonder inschrijving');
 }else{
  assert.ok(entry,context+' · eindstand ontbreekt');
  assert.ok(!entry.withdrawn11,context+' · terugtrekking zonder besluit');
  assert.equal(entry.division,field,context);
  assert.equal(entry.division,t.division,context);
  const tier=w.pyramid[t.country][field];
  assert.equal(entry.place,tier.indexOf(id)+1,context);
  assert.equal(entry.next,s.division,context);
  const alone=field===4&&tier.length===1;
  assert.equal(!!entry.uncontested22,alone,context+' · tegenstanders');
  if(alone)status='geen tegenstander';
 }
 if(entry)assert.equal(money,undefined,context+' · twee financiële archiefregels');
 const audit={};
 if(status!=='gerangschikt'||estate){
  assert.equal(ledger?.year,w.year,context+' · boekjaar');
  assert.deepEqual(entry?.money??money,[ledger.closing,ledger.payroll,ledger.europe,ledger.sales||0,ledger.signings||0,ledger.rescue||0,ledger.investor||0],context+' · jaarcijfers');
  if(!ledger.preEntry11&&Number.isFinite(ledger.balance9?.profit))assert.equal(h.profit44?.[id],ledger.balance9.profit,context+' · resultaat');
  const prestige=h.prestige36?.[id];
  assert.ok(prestige?.length===4&&prestige.every(Number.isFinite),context+' · clubprestige');
  Object.assign(audit,{prestige,closing:ledger.closing,profit:h.profit44?.[id]});
 }
 return {id,name:t.name,status,...audit,division:exit?.division??t.division,next:s.division,
  ...(estate?{bankrupt:estate.day,closed:estate.closed,restart:estate.restarted43}:{})};
}
