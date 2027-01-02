import {engine} from './bundle.mjs';
import {signed,summer,bankruptcy} from './voorcontractpad.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const {world_market:M,world_licence:V,world_deals:D}=await engine();

function outcome(w,t,p,reason,prior){
 const [retired,...others]=w.globe20.retired.filter(a=>a[0]===p.id);
 assert.ok(retired&&!others.length&&!w.free.includes(p)&&!t.roster.includes(p));
 const events=JSON.parse(retired[9]).events.filter(a=>a[3]===t.id);
 assert.equal(events.filter(a=>a[2]==='Voorcontract').length,1);
 assert.equal(events.filter(a=>a[2]==='Voorcontract blijft geldig').length,Number(prior));
 assert.deepEqual(events.filter(a=>a[2]==='Voorcontract vervallen'),[[1,172,'Voorcontract vervallen',t.id,0,reason]]);
 assert.ok(!events.some(a=>a[2]==='Voorcontract uitgevoerd'||a[2]==='Transfervrij'));
 const reports=w.news.filter(a=>a.msg.includes(p.name)&&a.msg.includes('vervallen'));
 assert.equal(reports.length,1);
 const [report]=reports;
 assert.equal(report.office32,t.id);
 assert.ok(report.msg.includes(reason)&&report.msg.includes('tekengeld blijft'),report.msg);
 assert.ok(!w.news.some(a=>a.day===172&&a.msg.includes(p.name)&&a.msg.includes('blijft gelden')));
 assert.ok(!M.agreement14(w,p));
 assert.equal(M.summers42(w,t).weekly,0);
 assert.ok(!(w.globe20.transfers||[]).some(a=>a[2]===p.id&&a[5]===t.id));
 assert.ok(!w.estates22.some(e=>e.claims.some(c=>c.id===p.id)));
}

test('12-38 · Kalulu stopt vóór de licentiebeslissing over zijn nieuwe werkgever',()=>{
 const {w,s,t,p,x,cash}=signed(true);
 bankruptcy(w,s);
 assert.equal(t.cash,cash-x.signing);
 p.fit=18;w.day=172;
 assert.ok(D.stop12(w,null,p,0,true));
 t.cash=-1e7;
 summer(w);
 assert.deepEqual(w.estates22.filter(e=>e.id===s.id||e.id===t.id).map(e=>[e.id,e.day]),[[s.id,105],[t.id,172]]);
 M.arrivePre42(w);
 outcome(w,t,p,'Speler met pensioen',true);
});

for(const both of [true,false]){
 test('12-38 · Op de slotdag gaat '+(both?'ook de nieuwe werkgever failliet':'alleen de oude werkgever failliet en stopt de speler'),()=>{
  const {w,s,t,p,x,cash}=signed(true);
  w.finished=true;w.day=172;
  s.ledger={payroll:0};s.cash=-1e7;
  if(both){t.ledger={payroll:0};t.cash=-1e7}
  else p.fit=18;
  // De oude werkgever komt bij de afwikkeling als eerste aan bod.
  // Een geldige vervolgafspraak zou zijn pensioenbesluit veranderen.
  assert.ok(s.id.localeCompare(t.id)<0&&D.stop12(w,s,p,0,false));
  assert.equal(D.stop12(w,s,p,0,true),!both);
  V.licenceReview(w,{},()=>{});
  assert.ok(s.insolvent22);
  assert.equal(!!t.insolvent22,both);
  assert.ok(!M.agreement14(w,p));
  if(!both)assert.equal(t.cash,cash-x.signing);
  const amount=t.cash;
  w.finished=false;w.year++;w.day=0;
  M.arrivePre42(w);M.arrivePre42(w);
  assert.equal(t.cash,amount);
  outcome(w,t,p,both?'Faillissement nieuwe werkgever':'Speler met pensioen',false);
 });
}
