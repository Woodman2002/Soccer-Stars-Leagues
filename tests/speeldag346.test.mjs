import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';

globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem:()=>null};
const {world_storage:S}=await engine('ui/game.js','ui/career.js');
const {world_career:C,world_market:M,talent29:T}=await engine();
const K=M.clock346;
const opening=C.createWorld('c0',249037);
const world=()=>structuredClone(opening);
const reload=async w=>(await S.readBackupFile(await S.backupFile({format:'ssl-backup-1',w}))).w;
const go=(w,minute346)=>C.advance(w,{interactive346:true,single:true,until:w.day+1,arrive:w.day+1,minute346});

test('Vóór de klok opgeslagen carrières starten om 09:00. Wachten verandert geen speeldag, saldo of programma',async()=>{
 const w=oudeBeginstand(23901);
 assert.equal(K.now(w),540);
 const before=w.teams.c0.cash,day=w.day,fixtures=JSON.stringify(w.fixtures);
 const old=w.news[0];
 assert.equal(K.stamp(old),'');
 go(w,720);go(w,690);go(w,1440);
 assert.equal(K.show(K.now(w)),'12:00');
 assert.equal(w.teams.c0.cash,before);
 assert.equal(JSON.stringify(w.fixtures),fixtures);
 assert.equal(w.day,day);
 const loaded=await reload(w);
 assert.equal(loaded.minute346,720);
 assert.equal(K.stamp(loaded.news.at(-1)),'');
 go(loaded);
 assert.equal(loaded.day,day+1);
 assert.equal(K.now(loaded),540);
});

test('Twee gelijktijdige brieven geven één stop. Gewone post blijft direct zichtbaar en een volgende melding blijft gepland',async()=>{
 const w=world();
 K.report(w,'Eerste bericht',12);
 K.report(w,'Later bericht',16);
 K.report(w,'Tweede bericht',12);
 K.plan(w);
 assert.equal(w.post346.length,3);
 assert(!w.news.some(n=>/ bericht$/.test(n.msg)));
 const day=w.day;
 go(w,660);
 assert.equal(w.minute346,660);
 const loaded=await reload(w);
 go(loaded,1380);
 assert.equal(loaded.day,day);
 assert.equal(loaded.minute346,720);
 assert.deepEqual(loaded.news.slice(0,2).map(n=>n.msg),['Tweede bericht','Eerste bericht']);
 assert(loaded.news.slice(0,2).every(n=>K.stamp(n)===' · 12:00'));
 assert.equal(loaded.post346.length,1);
 go(loaded);
 assert.equal(loaded.minute346,960);
 assert.equal(loaded.news[0].msg,'Later bericht');
 assert.equal(K.next(loaded),undefined);
 assert.equal(loaded.post346,undefined);
 const again=await reload(loaded);
 go(again);
 assert.equal(again.news.filter(n=>/ bericht$/.test(n.msg)).length,3);
 assert.equal(again.day,day+1);
});

test('Echte zoekopdracht geeft één factuur en één middagbericht na opnieuw laden',async()=>{
 const w=oudeBeginstand(23901);
 w.day=1;
 w.teams.c0.facilities.scouting=0;
 C.academy14.open(w);
 assert(T.start(w,'Nederland','aim'));
 const due=w.scout.due,fee=w.scout.price29;
 C.advance(w,{until:due,arrive:due,stop:false,interactive346:true});
 assert.equal(w.reports15.length,1);
 assert.equal(w.teams.c0.flows.missions29,fee);
 assert.equal(K.next(w),720);
 go(w,660);
 const loaded=await reload(w);
 go(loaded);
 assert.equal(loaded.minute346,720);
 assert.equal(loaded.day,due);
 assert.equal(loaded.teams.c0.flows.missions29,fee);
 assert.equal(loaded.reports15.length,1);
 assert.equal(loaded.news.filter(n=>n.day===due&&n.msg.startsWith('Scoutingrapport')).length,1);
});

test('Intrekken van een oefenverzoek wist óók de klokstop, zonder extra oefenduel',async()=>{
 const w=world();
 w.invitation={club:'c1',day:12,until:7};
 go(w,720);
 assert(C.requestFriendly(w,'c1',10,true,true,true));
 assert.equal(K.next(w),780);
 assert(C.replyFriendly(w,'c1',false));
 assert.equal(K.next(w),undefined);
 const loaded=await reload(w);
 go(loaded);
 assert.equal(loaded.day,1);
 assert.equal(loaded.friendlyCount,0);
 assert.equal(loaded.fixtures.filter(f=>f.type==='friendly').length,0);
});

test('Deadline Day stopt eerst bij eerdere post en dan één keer om 22:00, ook na herladen',async()=>{
 const w=world();
 w.day=w.prepared=26;
 K.report(w,'Trainingsrapport',16);
 K.plan(w);
 go(w);
 assert.equal(w.minute346,960);
 const loaded=await reload(w);
 go(loaded,1380);
 assert.equal(loaded.minute346,1320);
 assert.equal(loaded.day,26);
 go(loaded,1380);
 assert.equal(loaded.minute346,1380);
 assert.equal(K.next(loaded),undefined);
});

test('Beschadigde klok, post in het verleden en ongeldige uren worden geweigerd',()=>{
 const w=JSON.parse(JSON.stringify(opening));
 assert(S.validWorld(w));
 for(const time of [539,1440,720.5,'12:00',null]){
  assert(!S.validWorld({...w,minute346:time}));
  assert(!S.validWorld({...w,news:[{...w.news[0],minute346:time},...w.news]}));
 }
 for(const at of [539,720,721,1440]){
  assert(!S.validWorld({...w,minute346:720,post346:[{at,msg:'Test',club:'c0'}]}));
 }
});
