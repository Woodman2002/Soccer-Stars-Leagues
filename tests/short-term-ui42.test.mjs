import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_transfer_terms:T,ui_shared:S,world_finance:F,world_career:C,world_deals:D}=await engine('ui/game.js','ui/month.js');

test('Bod toont lopende lasten met de betaaldatum van de biedende club en zonder nieuw loon',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c0,p=w.free[0];
 w.day=2;
 t.playerDue11=10.12;t.salaryDue22=.321;
 delete t.licenceYear9;
 const q=F.shortTerm42(w,t),html=T.shortTerm42(w,t);
 assert.ok(q.day>w.day&&q.weeks>0&&q.weeks<1);
 assert.ok(q.players>0&&q.licence>0&&q.arrears===10.441);
 assert.ok(html.includes('Volgende betaaldag '+C.dateLabel(w,q.day)));
 for(const n of [q.total,q.licence,q.players,q.coach,q.arrears])assert.ok(html.includes(S.cash(n)));
 assert.ok(html.includes(q.weeks.toLocaleString('nl-NL',{style:'percent',maximumFractionDigits:1})));
 assert.match(html,/Exclusief dit bod/);
 assert.equal(T.terms17(w,p,'free').split(html).length,2);
 assert.equal(T.terms17(w,w.teams.c1.roster[0],'c1').split(html).length,2);
 assert.doesNotMatch(html,/undefined|NaN|Infinity/);
});

test('Een aparte eigenaar ziet zijn eigen verplichtingen, ook zonder volgende betaaldag',()=>{
 const w=C.createWorld('c0',23901),t=w.teams.c1;
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:60}}};
 t.playerDue11=24.321;
 const desk=D.office42(w,t);
 const html=T.shortTerm42(desk,t);
 assert.ok(T.terms17(desk,w.free[0],'free').includes(html));
 assert.ok(html.includes(S.cash(24.321)));
 assert.ok(!T.shortTerm42(w,w.teams.c0).includes(S.cash(24.321)));
 w.finished=true;
 t.licenceYear9=w.year;
 const closed=T.shortTerm42(w,t);
 assert.ok(closed.includes(S.cash(24.321)));
 assert.doesNotMatch(closed,/betaaldag|weekloon|undefined|NaN/);
 t.playerDue11=0;
 assert.equal(T.shortTerm42(w,t),'');
});
