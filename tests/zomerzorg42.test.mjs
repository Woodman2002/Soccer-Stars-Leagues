import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_abroad:B,world_international:I,world_training:{health21:H}}=await engine();
const sample=C.createWorld('c0',23901);

function summer(route){
 const w=structuredClone(sample),pupil=route==='school';
 const t=B.employer42(w,pupil?'extBRA':'extARG');
 const n='n'+t.code;
 w.globe20.nations={[n]:w.globe20.nations[n]};
 w.day=172;w.finished=true;
 I.return21(w);
 const p=t.roster.find(q=>pupil?q.young42:!q.young42&&q.age<25&&q.contract>1);
 assert.ok(p);
 // Let the desk decide on one expiring worker. Keep the others under
 // contract so that simultaneous renewals cannot exhaust this budget.
 for(const x of t.roster)if(!x.young42)x.contract=3;
 if(route==='renew'||route==='free')p.contract=1;
 if(route==='renew')t.cash=100000;
 if(route==='free')t.cash=-t.receipts42;
 p.fit=48;
 H.injury(w,p,{days:225,kind:'Peesletsel'},t,'Interland');
 I.finishDepth12(w);
 const kept=structuredClone(p),free=structuredClone(p);
 H.summer(w,kept,t);H.summer(w,free,null);
 assert.ok(kept.fit>free.fit);
 B.close42(w);
 const released=route==='free';
 assert.equal(w.free.includes(p),released);
 assert.equal(t.roster.includes(p),!released);
 if(pupil)assert.ok(t.intake14.players.includes(p));
 else assert.equal(p.contract>0,!released);
 assert.equal(p.fit,released?free.fit:kept.fit);
 const after=p.fit;
 B.close42(w);
 assert.equal(p.fit,after);
 // 5 July 2026 to 5 July 2027. Better fitness never waives clearance.
 assert.equal(p.injuredUntil,172+225-365);
 assert.equal(p.med12.clear,p.injuredUntil);
 assert.equal(p.med12.injuries.length,1);
 const next={year:w.year+1,day:p.injuredUntil-1};
 assert.equal(I.available42(next,p),false);
 next.day++;
 assert.equal(I.available42(next,p),true);
 assert.equal(H.read(next,p).rebound,1);
}

test('De buitenlandse werkgever begeleidt zomerherstel onder een doorlopend contract',()=>summer('kept'));
test('Na een echte verlenging blijft de medische staf van de werkgever betrokken',()=>summer('renew'));
test('Na vrijgave herstelt een prof zonder de voorzieningen van zijn oude club',()=>summer('free'));
test('Een leerling die op de buitenlandse school blijft, krijgt de zorg van de opleiding',()=>summer('school'));
