import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {voorLoonstap49} from './startloon49.mjs';
import {oudeBeginstand} from './beginstand.mjs';
const {world_career:C,world_emergency:E,core_players:P,world_deals:D,world_market:M}=await engine();
const sample=C.createWorld(null,23901);
const fields=Object.keys(P.attributes);
const imprint=p=>[p.id,p.age,p.contract,p.week17,p.name,p.nat,p.profile,p.terms20,p.mood17?.role,p.potential,
 fields.map(k=>[p[k],P.ability12(p,k)])];
const players=w=>[...Object.values(w.teams).flatMap(t=>t.roster),...w.free].map(imprint);

test('Nieuw begin is herhaalbaar en elke werkgever kan spelen met eigen contracten',()=>{
 assert.equal(JSON.stringify(sample),JSON.stringify(C.createWorld(null,23901)));
 const people=players(sample),clubs=Object.values(sample.teams);
 assert.equal(new Set(people.map(p=>p[0])).size,people.length);
 assert.ok(new Set(clubs.map(t=>t.roster.length)).size>1);
 for(const t of clubs){
  assert.ok(t.roster.length>=7&&t.roster.every(p=>E.registered(t,p)&&E.playable(sample,t,p)));
  for(const p of t.roster){
   assert.ok(p.age>=17&&p.contract>=1&&p.week17>0&&Number.isFinite(p.week17));
   assert.ok(fields.every(k=>p[k]>=1&&p[k]<=99&&P.ability12(p,k)>=0&&P.ability12(p,k)<=1));
   assert.ok(new Set(fields.map(k=>P.ability12(p,k))).size>1);
  }
  assert.ok(t.objective45&&Number.isFinite(t.cash));
 }
 const gaps=clubs.map(t=>P.quality(t)-t.rating);
 assert.ok(Math.max(...gaps)>0&&Math.min(...gaps)<0);
 assert.ok(clubs.some(t=>t.roster.slice(5).every(p=>p.age>=23)));
 assert.ok(clubs.some(t=>t.roster.slice(0,5).some(p=>p.age<21)));
 assert.ok(clubs.some(t=>P.overall(t.roster[0])-P.overall(t.roster[1])>=7));
 assert.ok(clubs.some(t=>P.overall(t.roster[0])-P.overall(t.roster[4])<=3));
 const next=C.createWorld(null,4711);
 assert.notDeepEqual(next.teams.c0.roster.slice(0,5).map(P.overall),sample.teams.c0.roster.slice(0,5).map(P.overall));
});

test('Vorige baan levert een loonschaal, geen tweede sterpremie en geen harde ratinggrens',()=>{
 for(const t of Object.values(sample.teams))for(const grade of [25,75,90,98]){
  assert.ok(Math.abs(M.openingGrade(t,P.scale11(grade))-grade)<1e-8);
 }
 const w=C.createWorld(null,7909),t=w.teams.c48;
 // In an earlier prototype a historic contract paid almost the entire
 // Leeds wage envelope to one player after adding a second star premium.
 for(const p of w.free.filter(p=>p.prior20.club===t.id)){
  assert.ok(P.overall(p)<=Math.ceil(M.openingGrade(t,Math.max(...t.roster.map(P.wage)))));
 }
 assert.ok(w.free.some(p=>P.overall(p)>P.quality(w.teams[p.prior20.club])));
});

test('Vrije spelers uit het topsegment wegen rol, werkgever en werkelijk vorig loon afzonderlijk',()=>{
 const old=topOffers(voorLoonstap49()),current=topOffers(structuredClone(sample));
 assert.ok(old.some(([yes])=>yes)&&old.some(([yes])=>!yes));
 // Bij de nieuwe start behoren Moore en Sørensen tot de vrije spelers. Zij
 // wachten allebei op een club die beter bij hun sportieve ambitie past.
 for(const id of ['p3zikg6-0','p1nw7jgf-0'])
  assert.deepEqual(current.find(([,,,player])=>player===id),[false,true,false,id]);
});
function topOffers(w){
 const t=w.teams.c0,domestic=w.teams.c31,elite=w.teams.c170;
 const top=w.free.filter(p=>P.overall(p)>=90);
 assert.ok(top.length>=2);
 const proposals=top.map(p=>{
  const prior=p.prior20;
  assert.ok(w.teams[prior.club]&&prior.wage>0&&prior.openingRole42>=0&&prior.openingRole42<=1);
  assert.notEqual(prior.exit42,'terms');
  assert.equal(p.life20?.min||0,0);
  assert.equal(prior.share42,undefined);
  const a=D.proposal(w,t,p,null,3),b=D.proposal(w,elite,p,null,3),c=D.proposal(w,domestic,p,null,3);
  assert.ok(a&&b&&c);
  assert.notEqual(a.role,b.role);
  assert.notEqual(a.fee,b.fee);
  assert.notEqual(a.weekly,b.weekly);
  const other=structuredClone(p);
  other.prior20.wage/=2;
  assert.ok(D.proposal(w,t,other,null,3).weekly<a.weekly);
  return [a.willing,b.willing,c.willing,p.id];
 });
 assert.ok(proposals.some(([,high,low])=>high&&!low));
 return proposals;
}

test('De twee echte oude beginsaves behouden de volledige personeelslijst bij importcontrole',async()=>{
 globalThis.window={addEventListener(){}};
 globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
 globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
 globalThis.location=new URL('https://localhost/');
 globalThis.indexedDB={open(){throw Error('Opslag bereikt')}};
 const {world_storage:S}=await engine('ui/game.js','ui/month.js');
 for(const seed of [123,23901]){
  const w=oudeBeginstand(seed),before=players(w);
  assert.ok(S.validWorld(w));
  assert.deepEqual(w.teams.c0.roster.slice(0,5).map(P.overall),[80,79,78,77,76]);
  await assert.rejects(async()=>S.importBackup({format:'ssl-backup-1',w},'ssl-archief-'+seed),/Opslag bereikt/);
  D.init17(w);D.init20(w);
  assert.deepEqual(players(w),before);
 }
});
