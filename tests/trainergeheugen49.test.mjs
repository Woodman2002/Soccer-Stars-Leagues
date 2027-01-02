import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';

const {world_player_dialogue:A,world_deals:D,world_career:C}=await engine();
const sample=C.createWorld('c0',123);

// Hold the player, job, contract and other coaches fixed. Change only
// the identity of the first manager, not the terms or the evaluation.
function history(first,minutes){
 const w=structuredClone(sample),t=w.teams.c0,p=t.roster[0];
 w.day=5;
 t.boss20.id=first;
 p.rel21.boss=first;
 const q=D.proposal(w,t,p,t,3,D.fitRole(t,p));
 const deal=D.negotiate20(w,t,p,q,{pact49:'minutes'});
 assert.ok(deal.willing);
 D.sign17(p,t,w,deal);
 for(let i=0;i<3;i++){
  w.day++;
  D.relations21.check(w,t,p,'match',minutes/90,{minutes,available:90,started:!!minutes});
 }
 assert.equal(p.life20.pacts34[0].kept,!!minutes);
 const earned=p.life20.trust;
 assert.ok(minutes?earned>50:earned<50);
 const former={...t,boss20:{...t.boss20}};
 const snapshots=[];
 const ids=[];
 for(let i=2;i<=7;i++){
  w.year=i;
  ids.unshift(t.boss20.id);
  t.boss20={...w.teams['c'+i].boss20};
  A.handover(w,t);
  const old=JSON.parse(JSON.stringify(p));
  assert.deepEqual(old.life20.coach21.map(a=>a[0]),ids.slice(0,5));
  const trust=D.relations21.bond(former,old);
  assert.equal(trust,i<=6?earned:50);
  snapshots.push([trust,A.judge49(former,old,deal,'minutes').credibility]);
 }
 t.boss20=former.boss20;
 A.handover(w,t);
 assert.equal(p.life20.trust,50);
 // The promise itself is a distinct, longer-lived fact about the club.
 assert.equal(p.life20.pacts34.length,1);
 assert.equal(p.life20.pacts34[0].coach,first);
 return snapshots;
}
for(const minutes of [0,90]){
 test('Na '+3*minutes+' van 270 minuten bewaart een speler vijf recente trainers, ook bij terugkeer van de gebruiker',()=>{
  assert.deepEqual(history('me',minutes),history(sample.teams.c1.boss20.id,minutes));
 });
}

test('Een oude voorkeur in het archief vervalt bij de volgende wissel. Binnen een seizoen telt de laatste ontmoeting',()=>{
 const w=structuredClone(sample),t=w.teams.c1,p=t.roster[0];
 const initial=t.boss20.id;
 w.year=6;
 p.life20.coach21=[['me',32,1,'c0'],['b',42,5,'c4'],['c',41,5,'c5'],['d',40,4,'c6'],['e',58,3,'c7']];
 t.boss20={...t.boss20,id:'f'};
 A.handover(w,t);
 const ids=()=>p.life20.coach21.map(a=>a[0]);
 assert.deepEqual(ids(),[initial,'b','c','d','e']);
 assert.equal(D.relations21.bond(w.teams.c0,p),50);
 t.boss20.id=initial;
 A.handover(w,t);
 assert.deepEqual(ids(),['f',initial,'b','c','d']);
 p.life20.trust=64;
 t.boss20.id='g';
 A.handover(w,t);
 assert.deepEqual(ids(),[initial,'f','b','c','d']);
 assert.deepEqual(p.life20.coach21[0],[initial,64,6,t.id]);
});
