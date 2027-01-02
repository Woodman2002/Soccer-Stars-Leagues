import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_loans:L,world_finance:F,core_players:Q}=await engine();
const {ui_desk:B}=await engine('ui/game.js','ui/month.js');
test('Weekloon bij korte huur op de ochtend vóór en na het verstrijken van de huur',()=>{
 const w=C.createWorld('c0',123),{c0:t,c1:s}=w.teams,p=s.roster[7];
 p.available20=w.year;p.contract=1;
 t.cash=8766.396;t.roster.splice(4);
 assert.ok(L.borrow(w,s.id,p.id,.75,false,{goal:55,rights:3,refund42:'rest',penalty42:2}));
 assert.equal(p.loan.end42,86);
 const wage=Q.wage(p);
 const shown=(u,share,label)=>{
  // Workers return structured-cloned teams to the browser. The UI has its own loan index.
  const view=structuredClone(w);
  const table=B.reportHTML(view,view.teams[u.id]).split('<h2>Weekloon van de selectie</h2>')[1];
  const rows=new Map([...table.matchAll(/<tr><td>([^<]*)<\/td><td>([^<]*)<\/td><\/tr>/g)].map(([,name,value])=>[name,value]));
  const sum=F.playerCost11(w,u).weekly;
  assert.equal(rows.get('Totaal inclusief uitgeleende spelers'),F.cash(sum));
  assert.equal(rows.get(p.name+label),share?F.cash(share*wage):undefined);
  console.log(w.day,u.name,p.name,share,rows.get(p.name+label),F.cash(sum));
 };
 w.day=85;w.prepared=85;
 shown(t,.75,'');shown(s,.25,' · uitgeleend');
 C.advance(w,{until:86,arrive:86,single:true});
 assert.equal(w.day,86);assert.equal(w.prepared,86);
 assert.ok(!p.loan&&s.roster.includes(p)&&!t.roster.includes(p));
 shown(t,0,'');shown(s,1,'');
});
