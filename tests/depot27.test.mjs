import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const worker=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const ui=await engine('ui/game.js','ui/month.js');
const {ui_desk:B,world_storage:S}=ui;
const start=worker.world_career.createWorld('c0',123);

for(const [part,api] of [['worker',worker],['browser',ui]]){
 test('Afgebroken overstap · '+part+' · één storting, één terugbetaling en één bericht met dezelfde speler',()=>{
  const {world_market:M,world_deals:D,world_prices:P}=api;
  const w=structuredClone(start),t=w.teams.c0,s=w.teams.c26,p=s.roster.find(a=>a.id==='p1uheia2-0');
  w.day=35;
  const fee=P.askingPrice(w,s,p,0,t);
  const x=D.aiDeal(w,t,p,s,fee);
  assert.ok(x);
  const before=t.cash;
  assert.ok(M.schedule14(w,t,s,p,fee,x,0));
  assert.equal(t.cash,before-fee-x.fee);
  M.cancelClub14(w,s);
  M.cancelClub14(w,s);
  assert.equal(t.cash,before);
  const notices=w.news.filter(n=>n.msg.includes('Het depot van '));
  assert.equal(notices.length,1);
  const [n]=notices;
  assert.deepEqual(n.depot49,[p.id,t.id]);
  assert.equal(B.category(n.msg),'Transfers');
  assert.match(B.letter(w,n),new RegExp('story20:'+p.id));
  assert.ok(!B.letter(w,n).includes('bid:free:'));
  assert.ok(w.news.every(x=>x===n||!x.depot49));
  // The actual insolvency is tested by tools/ado27.mjs. These are
  // alternative locations as the recipient reopens a saved message.
  s.roster.splice(s.roster.indexOf(p),1);
  w.free.push(p);
  assert.match(B.letter(w,n),new RegExp('bid:free:'+p.id));
  assert.match(B.mailbox(w,'Transfers'),/Het depot van /);
  assert.doesNotMatch(B.mailbox(w,'Selectie'),/Het depot van /);
  const older={...n};
  delete older.depot49;
  assert.equal(B.category(older.msg),'Transfers');
  assert.match(B.letter(w,older),/go15:Geld:Boekhouding/);
  assert.doesNotMatch(B.letter(w,older),/bid:free:|story20:/);
  const recipient=w.club;
  w.club='c1';
  assert.doesNotMatch(B.letter(w,n),/bid:free:/);
  w.club=recipient;
  assert.doesNotMatch(B.letter(w,{...n,year:w.year-1}),/bid:free:/);
  assert.doesNotMatch(B.letter(w,{...n,owner32:true}),/bid:free:/);
  w.free.pop();
  w.teams.c1.roster.push(p);
  w.free.push({...p,id:'ander'});
  assert.doesNotMatch(B.letter(w,n),/bid:free:/);
  assert.match(B.letter(w,n),new RegExp('story20:'+p.id));
 });
}

test('Bericht met oude tekst blijft leesbaar. Ongeldige koppelingen overleven de bestandscontrole niet',()=>{
 const w=structuredClone(start);
 const n={day:0,year:1,office32:'c0',msg:'De overstap van Test vervalt door faillissement. Het depot van € 500 is teruggestort bij PSV.'};
 w.news.unshift(n);
 assert.ok(S.validWorld(w));
 n.depot49=[w.free[0].id,'c0'];
 assert.ok(S.validWorld(w));
 for(const bad of [{},1,['p'],[null,'c0'],['','c0'],['p:0','c0']]){
  n.depot49=bad;
  assert.equal(S.validWorld(w),false);
 }
});
