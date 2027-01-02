import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_recruitment:R,world_deals:D}=await engine();
const sample=C.createWorld('c41',717);
assert.ok(L.borrow(sample,'c36','pbfl10e-8',1,false));
function open(){
 const w=structuredClone(sample),t=w.teams.c41,s=w.teams.c34;
 const x=t.roster.find(y=>y.id==='pbfl10e-8'),p=s.roster.find(y=>y.id==='p3q66wq-6');
 const report=R.report9(w,t,p),end=L.halfLoanEnd42(w);
 const probe=(until=end,from=w.day,player=report)=>R.minutes42(w,t,player,undefined,'now',undefined,until,79,{warnings49:true,from});
 return {w,t,s,p,x,report,end,probe};
}
test('Na een eerdere huur toont alleen de eigen geopende aanvraag de afname, zonder te beslissen',()=>{
 const {w,t,s,p,x,report,end,probe}=open();
 assert.equal(x.loan.pact27.goal,80);
 const before=L.review42(w,s,t,p,report);
 const plain=R.minutes42(w,t,report,undefined,'now',undefined,end,79);
 assert(!('warnings49' in plain));
 const {warnings49,...kept}=probe();
 assert.deepEqual(plain,kept);
 assert.equal(warnings49.length,1);
 const r=warnings49[0];
 assert.equal(r.name,'Moussa Traoré');
 assert.deepEqual([r.goal,Math.round(r.prior),Math.round(r.after),r.total],[80,970,799,1260]);
 assert.equal(plain.available,7);
 // The new arrival leaves at mid-season. The earlier tenant's own
 // fourteen matches, including the seven later ones, determine the risk.
 assert.equal(r.total,2*90*plain.available);
 assert.equal(r.prior,R.minutes42(w,t,x,undefined,'now').minutes);
 assert.deepEqual(L.review42(w,s,t,p,report),before);
 assert(!p.loan&&s.roster.includes(p)&&!t.roster.includes(p));
 assert.ok(L.borrow(w,s.id,p.id,1,false));
 assert.equal(x.loan.pact27.goal,80);
 assert.equal(p.loan.end42,end);
});
test('Alleen verslechtering onder de afspraak, inclusief een eerder haalbare grens en reeds verdiende minuten',()=>{
 const {x,probe}=open(),a=x.loan.pact27;
 a.goal=70;
 const [r]=probe().warnings49;
 assert.ok(r.prior>r.total*.7&&r.after<r.total*.7);
 assert.ok(Math.abs(r.loss-(r.total*.7-r.after))<1e-8);
 a.goal=55;
 assert.deepEqual(probe().warnings49,[]);
 a.goal=80;
 x.usage14={rows:[[1,'c41','*',0,0,0,0,1800,1800]]};
 assert.deepEqual(probe().warnings49,[]);
 a.pledge=[1800,1800,80];
 const [extra]=probe().warnings49;
 assert.deepEqual([extra.kind,extra.total,extra.goal],['follow',1260,80]);
 a.pledge=[0,0,0];a.goal=0;
 assert.deepEqual(probe().warnings49,[]);
});
test('Alleen dezelfde officiële wedstrijden tellen, ook bij later aansluiten en terugkeer',()=>{
 const {w,x,t,report,end,probe}=open();
 assert.deepEqual(probe(17).warnings49,[]);
 assert.deepEqual(probe(end,end).warnings49,[]);
 x.suspended20=end;
 assert.deepEqual(probe().warnings49,[]);
 x.suspended20=0;
 x.loan.end42=end;
 assert.deepEqual(probe(150,end).warnings49,[]);
 const earlier=probe().warnings49[0];
 assert.equal(earlier.total,630);
 w.fixtures.filter(f=>f.h===t.id||f.a===t.id).forEach(f=>f.type='friendly');
 assert.deepEqual(probe().warnings49,[]);
 assert(!R.minutes42(w,t,report,undefined,'next',undefined,undefined,0,{warnings49:true}).warnings49);
});
test('Een concrete minutenbelofte heeft een eigen looptijd en telt één keer per persoon',()=>{
 const {w,t,x,probe}=open();
 const own=t.roster.find(p=>p.name==='Ross Duncan');
 own.mood17.promise20={kind:'minutes',goal:240,left:3,total:0};
 x.mood17.promise20={kind:'minutes',goal:230,left:3,total:0};
 const both=probe().warnings49;
 assert.equal(both.length,2);
 assert.equal(new Set(both.map(r=>r.id)).size,2);
 const r=both.find(q=>q.id===own.id);
 assert.equal(r.kind,'minutes');
 assert.equal(r.total,270);
 assert.ok(r.prior>240&&r.after<240);
 const dates=R.fixtures14(w,t).filter(f=>!f.sc&&(f.h===t.id||f.a===t.id)).map(f=>f.day).sort((a,b)=>a-b);
 assert.ok(!probe(86,dates[3]).warnings49.some(r=>r.id===own.id));
 own.mood17.promise20.total=240;
 assert.ok(!probe().warnings49.some(r=>r.id===own.id));
});
test('Geen informatie uit een ander kantoor of verborgen techniek en geen fictieve tweede plaats bij verlenging',()=>{
 const {w,t,p,x,probe}=open();
 const prior=probe().warnings49;
 p.power=1;p.mass=1;p.aim=1;p.stamina=1;p.potential=99;
 assert.deepEqual(probe().warnings49,prior);
 assert(!probe(undefined,undefined,x).warnings49);
 w.club='c34';
 assert(!probe().warnings49);
 w.owner21={active:t.id};
 const desk=D.office42(w,t);
 const view=()=>R.minutes42(desk,t,p,undefined,'now',undefined,86,79,{warnings49:true});
 assert(Array.isArray(view().warnings49));
 delete w.owner21;
 assert(!view().warnings49);
});
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem:()=>null};
globalThis.location=new URL('https://localhost/');
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
const {ui_transfer_terms:T,world_deals:UIdeals}=await engine('ui/game.js','ui/month.js');
const S=T.squadOutlook;

test('Een tegenbod helpt beide kantoren, een latere overstap of verlenging toont geen vals alarm',()=>{
 const {w,t,s,p}=open();
 const o={id:p.id,owner:s.id,bid:100,ask:125,week17:20,years:2,signing:0,role17:6,state:'counter',flags:{}};
 const verify=desk=>{
  const rendered=T.counterPlan42(desk,t,o);
  assert.match(rendered,/Moussa Traoré/);
  assert.match(rendered,/Huurdoel 80%/);
  assert.match(rendered,/77% → 50%/);
  assert.equal((rendered.match(/priorMinutes49/g)||[]).length,1);
 };
 verify(w);
 assert.equal(T.counterPlan42(w,t,{...o,state:'open'}),'');
 assert(!S.forecast(w,t,p,6,'next').includes('priorMinutes49'));
 assert(!S.earlier49(w,t,t.roster[0],w.day,true));
 w.club=s.id;w.owner21={active:t.id};
 assert(!S.earlier49(w,t,p));
 const office=UIdeals.office42(w,t);
 verify(office);
 delete w.owner21;
 assert(!S.earlier49(office,t,p));
});

test('Meerdere bedreigde afspraken klappen samen in, namen worden als tekst getoond',()=>{
 const {w,t,p,x,end}=open(),own=t.roster.find(y=>y.name==='Ross Duncan');
 own.mood17.promise20={kind:'minutes',goal:240,left:3,total:0};
 x.name='<b>Moussa</b>';
 const html=S.forecast(w,t,p,undefined,'now',end,79);
 assert.match(html,/Speeltijd in gevaar voor 2 spelers/);
 assert.equal((html.match(/<p class="warning17 priorMinutes49">/g)||[]).length,2);
 assert.match(html,/&lt;b&gt;Moussa&lt;\/b&gt;/);
 assert.match(html,/Ross Duncan/);
 assert.match(html,/240 minuten beloofd in 3 duels/);
 assert.match(html,/Huurdoel 80%/);
 assert(!html.includes('<b>Moussa</b>'));
 assert.equal(S.earlier49(w,t,p,164),'');
});

test('Eigen jeugd en transfervrije spelers kunnen bij een eerste contract een oudere afspraak treffen',()=>{
 const {w,t,report}=open();
 const pupil={...report,age:18,contract:0};
 // An own pupil is evaluated with the known attributes, unknown
 // candidates with the scout's report only.
 assert.match(S.earlier49(w,t,pupil,w.day,true),/Moussa Traoré/);
 const free={...w.free[0],power:98,aim:98,mass:98,stamina:98,contract:0};
 w.free[0]=free;
 assert.match(S.earlier49(w,t,free),/Moussa Traoré/);
 assert.match(S.forecast(w,t,free,4,'now',undefined,undefined,w.day+1),/Moussa Traoré/);
});
