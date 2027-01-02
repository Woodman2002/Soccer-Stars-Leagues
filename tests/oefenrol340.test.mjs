import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_loans:L,world_recruitment:R,world_deals:D}=await engine();

test('Eén oefendag naast zeven officiële duels. Een huurdoel weegt uitsluitend op die zeven dagen bij het advies',()=>{
 const w=C.createWorld('c0',123),{c0:t,c1:s,c2:r}=w.teams,p=s.roster[7];
 const old=t.roster.splice(4);
 p.contract=3;p.available20=w.year;
 assert.ok(L.borrow(w,s.id,p.id,.75,false,{goal:95,rights:0}));
 w.invitation={club:s.id,day:2,away:false,until:1};
 assert.ok(C.answerFriendly(w,true));
 w.day=2;
 t.roster.push(...old.slice(0,2));R.invalidate14(t);
 const others=t.roster.filter(x=>x!==p),last=others[0];
 function profile(n){return {fit:100,age:24,power:n,aim:n,stamina:n,mass:n,profile:'Allrounder'}}
 for(const x of t.roster){
  Object.assign(x,profile(x===last?48:70));
  delete x.injuredUntil;
  delete x.suspended20;
  delete x.health21;
  delete x.med12;
  x.life20.inj=0;
  if(x!==p)x.mood17.role=x===others.at(-1)?5:6;
 }
 const report={...R.report9(w,t,r.roster[7]),...profile(71),contract:1};
 const goal=L.halfLoanEnd42(w);
 const quote=()=>R.minutes42(w,t,report,undefined,'now',undefined,goal);
 const together=quote();
 // De minst sterke concurrent is voor de competitie volledig hersteld.
 // Door zijn huidige fitheid behandelt de raming de oefendag apart.
 last.fit=99;
 const apart=quote();
 const same=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' tegenover '+b);
 same(together.minutes,apart.minutes);
 same(together.official49.minutes,apart.official49.minutes);
 same(together.conflict49,apart.conflict49);
 assert.equal(D.fitRole(t,report,[...t.roster,report]),5);
 assert.equal(D.target17[p.mood17.role],.58);
 for(const q of [together,apart]){
  assert.equal(q.available,8);
  assert.equal(q.official49.available,7);
  assert.equal(q.overbooked,7);
  assert.ok(q.share>.88);
  same(q.otherClaims,5*.69+.58+.95);
 }
 // Het speelperspectief suggereert de hoogste rol. Zijn positie tussen
 // de anderen komt uit op rol 5. Met een aparte oefendag valt het
 // gewogen advies aan de hoge kant van de grens tussen 5 en 6.
 const room=x=>.79*5/(x+.79);
 const advice=friendly=>(.58+(room(friendly)+7*room(4.98))/8)/2;
 const threshold=(.58+.69)/2;
 assert.ok(advice(5*.69+2*.58)>threshold&&advice(4.98)<threshold);
 assert.equal(apart.role,6);
 assert.equal(together.role,6);
 // Zonder het oefenduel valt de grens daadwerkelijk anders.
 last.fit=100;
 w.fixtures=w.fixtures.filter(f=>f.type!=='friendly');
 assert.equal(quote().role,5);
});
