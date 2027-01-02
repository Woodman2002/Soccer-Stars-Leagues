import {test} from 'node:test';
import {isDeepStrictEqual} from 'node:util';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_career:C,hall32}=await engine();

test('Verwachte inschrijving houdt rekening met onzeker herstel, tijdelijke invallers en opgeleverde voorzieningen',()=>{
 const w=oudeBeginstand(23901),t=w.teams.c0;
 w.day=16;
 t.roster.length=5;
 const check=()=>C.entryOutlook49(w,t);
 assert.equal(check().issues,false);
 const p=t.roster[4];
 p.injuredUntil=17;
 const q=check();
 assert.equal(q.low,4);assert.equal(q.high,5);assert.equal(q.issues,true);
 delete p.injuredUntil;
 p.coverSlot=0;
 assert.equal(check().high,4);
 delete p.coverSlot;
 p.suspended20=18;
 assert.equal(check().suspended,1);
 p.suspended20=17;
 assert.equal(check().issues,false);
 t.absent9=['stand','medical'];
 t.construction={kind:'stand',due:17};
 t.parallel37={kind:'medical',due:18};
 assert.deepEqual(check().missing,['medical']);
 t.parallel37.due=17;
 assert.equal(check().issues,false);
});

test('Doorgaan met een tekort stopt vóór de controle. Na hervatten is de wereld gelijk aan doorspelen zonder pauze',()=>{
 const w=oudeBeginstand(23901);
 w.teams.c0.roster.length=4;
 w.prepared=w.day=15;
 const original=structuredClone(w);
 C.advance(w,{until:18,pauseForEntry:true});
 assert.equal(w.day,16);assert.equal(w.prepared,16);assert.notEqual(w.registered42,w.year);
 C.advance(w,{until:18,pauseForEntry:true});
 C.advance(original,{until:18});
 assert.equal(w.registered42,w.year);
 assert.equal(w.teams.c0.pending22,true);
 // Calendar navigation must have no effect, even on the coach ledger.
 assert.equal(w.hall32.check,original.hall32.check);
 assert.ok(isDeepStrictEqual(w,original));
 hall32.sync(w);hall32.sync(original);
 assert.ok(isDeepStrictEqual(w,original));
});
