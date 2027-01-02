// Exercise the released projections, not a reconstruction of their policy.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_owner:O,ui_desk:B,world_deals:D,world_incoming:I,world_market:M,world_recruitment:R}=await engine('ui/game.js','ui/career.js');

function submitted(){
 const w=oudeBeginstand(23901,'c23'),t=w.teams.c23,b=w.teams.c0;
 b.cash=500000;
 const p=t.roster.find(x=>x.id==='p13kc1bu-6');
 const deal=D.aiDeal(w,b,p,t,100,0,{},100,R.report9(w,b,p));
 I.submit28(w,b,{seller:t,p,fee:100,deal});
 const quote=M.saleQuote(w,p.id);
 assert.equal(quote.price,100);
 return {w,p,t,b,quote};
}

test('Bericht opent dezelfde speler na herschikking, ook met de oude verzameltekst',()=>{
 const {w,t,p,b}=submitted(),n=w.news[0],o=w.incoming;
 const other=t.roster.find(x=>x!==p&&!x.loan);
 w.incoming={...o,id:other.id,name:other.name};
 w.inbox28=[o];
 const see=()=>B.letter(w,n);
 const source='data-act="focus28:'+p.id+':'+b.id+'"';
 assert.ok(see().includes(source));
 const snapshot=structuredClone(w);
 assert.ok(B.mailbox(w,'Actie nodig').includes(p.name));
 assert.deepEqual(w,snapshot);
 delete n.bid49;
 assert.ok(see().includes(source));
 w.incoming.name=p.name;
 assert.ok(!see().includes(source),'Ambigue oude tekst mag niet stilzwijgend een speler kiezen');
 n.bid49=snapshot.news[0].bid49;
 assert.ok(see().includes(source));
 o.countered=true;o.price+=1;
 assert.ok(!see().includes(source),'Oude brief is niet opnieuw urgent na een tegenprijs');
 assert.ok(!B.mailbox(w,'Actie nodig').includes(p.name));
});

test('Geen kortere route naar verkoop via een verkeerde prijs, koper of verouderde bieding',()=>{
 const {w,t,p,b,quote}=submitted(),cash=t.cash,count=t.roster.length;
 for(const expected of [{...quote,price:quote.price+1},{...quote,buyer:'c1'}]){
  assert.equal(I.acceptInterest(w,0,expected),false);
  assert.equal(t.cash,cash);
  assert.equal(t.roster.length,count);
  assert.equal(w.incoming.id,p.id);
 }
 assert.equal(I.acceptInterest(w,0,quote),true);
 assert.equal(t.cash,cash+quote.price);
 assert.ok(b.roster.includes(p));
 assert.equal(I.acceptInterest(w,0,quote),false);
 assert.equal(t.cash,cash+quote.price);
});

test('Alleen de actieve eigenaar beslist, een verzonden voorstel en de volgende inschrijving zijn afzonderlijk herkenbaar',()=>{
 const {w,t,p}=submitted();
 const ui={name:id=>w.teams[id]?.name,dateLabel:String};
 assert.deepEqual(O.decisions(w,t,w,ui),[]);
 w.owner21={active:t.id,portfolio:{[t.id]:{pct:51}}};
 const club=w.teams.c95;
 w.owner21.portfolio[club.id]={pct:15};
 assert.deepEqual(O.decisions(w,club,w,ui),[]);
 w.offers=[{name:'Uitgaand',state:'open',due:w.day+1}];
 w.registered42=w.year;
 t.roster=[p];
 const rows=O.decisions(w,t,w,ui);
 const wait=rows.find(x=>x.title==='Bod op Uitgaand');
 assert.equal(wait.kind,'waiting');
 const risk=rows.find(x=>x.kind==='check');
 assert.equal(risk.day,17);
 assert.equal(risk.year,w.year+1);
 assert.equal(rows.find(x=>x.title==='Bod op '+p.name).kind,'answer');
 w.finished=true;
 assert.deepEqual(O.decisions(w,t,w,ui),[]);
});
