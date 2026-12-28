import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_competitions:K,world_career:C,world_finance:F,ui_competition_guide:G}=await engine('ui/game.js','world/lineups.js');

test('2026/27 → 2027/28 → 2028/29 · oude winnaars behouden hun plaatsen na een verschuiving',()=>{
 const w=C.createWorld('c0',23901);
 const order=Object.keys(K.initialCo);
 for(const country of order){
  w.pyramid[country]=Array.from({length:5},(_,i)=>K.division(w,country,i));
  w.winners[country]=w.pyramid[country][0][5];
 }
 // Isolated fixture with European games in 2026/27. Ordinary careers
 // have no such games until 2027/28. No new career season is simulated.
 const nl=w.pyramid.Nederland[0],en=w.pyramid.Engeland[0];
 w.co=Array.from({length:5},()=>Object.fromEntries(order.map((c,i)=>[c,(8-i)*.01])));
 w.euroGroups=[[[nl[0],en[0]]],[],[]];
 w.fixtures=[{h:nl[0],a:en[0],code:'0',type:'euro',stage:0,sc:[1,0]}];
 const count=(bids)=>bids.map(part=>part.filter(id=>w.teams[id].country==='Nederland').length);
 const earlier=K.qualifying28(w);
 assert.deepEqual(count(earlier),[2,1,1]);
 assert.equal(K.ranking(w)[5].country,'Nederland');
 const copy=structuredClone(w);
 const projected=G.coefficients(w);
 assert.match(projected,/2026\/27[\s\S]*2027\/28[\s\S]*2028\/29/);
 assert.equal(projected.split('class="split44"').length-1,8);
 assert.deepEqual(w,copy);
 K.updateEurope(w);
 assert.deepEqual(w.entries,earlier);
 w.year++;
 assert.equal(K.ranking(w)[0].country,'Nederland');
 const start=w.entries;
 const places=K.qualifying28(w);
 assert.deepEqual(count(places),[3,1,1]);
 assert.deepEqual(places.map(part=>part.filter(id=>nl.includes(id))),[nl.slice(0,3),[nl[5]],[nl[3]]]);
 const display=G.coefficients(w);
 assert.ok(!display.includes('De startlijst geldt'));
 assert.ok(display.includes('↑ &lt; 0,01')&&display.includes('↓ &lt; 0,01'));
 assert.match(display,/3 CL · 1 EL · 1 CC/);
 assert.match(display,/2026\/27[\s\S]*2027\/28[\s\S]*2028\/29/);
 w.fixtures=Array.from({length:3},(_,stage)=>({h:en[0],a:nl[0],code:'0',type:'euro',stage,sc:[2,0]}));
 assert.deepEqual(w.entries,start);
 assert.deepEqual(K.qualifying28(w),places);
 K.updateEurope(w);
 w.year++;
 assert.deepEqual(w.entries,places);
 assert.equal(K.ranking(w)[0].country,'Engeland');
});

test('De startlijst, eigen land, tv-markt en scorelegenda gebruiken de echte opening',()=>{
 const w=C.createWorld('c0',23901);
 const copy=structuredClone(w),html=G.coefficients(w);
 assert.equal(K.europeContribution(w),null);
 assert.equal((html.match(/<li class="tier44-/g)||[]).length,8);
 assert.match(html,/6e van 8/);
 assert.match(html,/16,00 punten/);
 assert.match(html,/Te verdienen in 2026\/27/);
 assert.match(html,/Startlijst/);
 assert.match(html,/2 CL · 1 EL · 1 CC/);
 assert.match(html,/Plek verdienen/);
 assert.match(html,/Opbouw per land en seizoen/);
 assert.match(html,/0,35/);
 assert.match(html,/Tv-markt per land/);
 for(const x of F.tvTable44(w))assert.ok(html.includes(x.index.toFixed(2).replace('.',',')));
 for(const {country} of K.ranking(w))assert.ok(html.includes(country));
 assert.deepEqual(w,copy);
});

test('Historie bewaart de eindlijst, inclusief de loting en de afgesproken jaargangen',()=>{
 const w=C.createWorld('c0',23901);
 for(const country in K.initialCo)w.pyramid[country]=Array.from({length:5},(_,i)=>K.division(w,country,i));
 w.co=Array.from({length:5},()=>Object.fromEntries(Object.keys(K.initialCo).map(c=>[c,1])));
 const h={year:1};
 w.history=[h];
 const qualified=K.qualifying28(w);
 K.updateEurope(w);
 assert.deepEqual(w.entries,qualified);
 const table=K.ranking({...w,year:2});
 assert.deepEqual(h.countries44.map(x=>x[0]),table.map(x=>x.country));
 assert.deepEqual(h.countries44.map(x=>x.slice(3)),K.slots);
 const one=G.finalRanks44(h,'Nederland');
 assert.match(one,/2026\/27.*2027\/28.*2028\/29/);
 assert.equal(G.finalRanks44({year:1}),'');
 w.co[4].Nederland=10;
 assert.equal(G.finalRanks44(JSON.parse(JSON.stringify(h)),'Nederland'),one);
});
test('Een ongeldige landenlijst kan geen latere trekking of scherm beschadigen',async()=>{
 const S=(await engine('ui/game.js','world/lineups.js')).world_storage;
 const w=C.createWorld('c0',23901);
 assert(S.validWorld(w));
 delete w.tvStart44;
 assert(S.validWorld(w));
 w.co[0].Nederland='4.4';
 assert(!S.validWorld(w));
 w.co[0].Nederland=0;
 w.euOrder11=Object.keys(K.initialCo);
 assert(S.validWorld(w));
 w.euOrder11[0]=w.euOrder11[1];
 assert(!S.validWorld(w));
});

test('De coëfficiënten volgen de trainersclub in de kop, ook bij buitenlands clubbezit',()=>{
 const w=C.createWorld('c0',23901);
 w.owner21={active:'c95'};
 const country=(focus)=>G.coefficients(w,focus).match(/class="summary44"><div><span>([^<]+)/)[1];
 assert.equal(w.teams.c0.country,'Nederland');
 assert.equal(w.teams.c95.country,'Duitsland');
 assert.equal(country(),'Nederland');
 assert.equal(country('België'),'België');
 w.unemployed20=true;
 assert.equal(country(),'Duitsland');
 w.owner21.active=null;
 assert.equal(country(),'Europese clubs');
});
