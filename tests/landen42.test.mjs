import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_abroad:B,world_international:I,world_international_duty:N,world_market:M,
 world_recruitment:R,world_birthdays:Birth,world_training:H,core_players:Q,data_nations:A,talent29:Y}=await engine();
const sample=C.createWorld('c0',23901);
const world=()=>structuredClone(sample);
const playable=new Set(Object.values(A.LEAGUE));
const outside=A.nations.filter(n=>!playable.has(n.c));
const professionals=t=>t.roster.filter(p=>!p.young42);
const direct=w=>[...Object.values(w.teams).flatMap(t=>t.roster.concat(t.intake14?.players||[])),
 ...w.free,...Object.values(w.globe20.nations).flatMap(n=>n.depth21)];
const range=a=>[Math.min(...a),Math.max(...a)];

test('Werkland en nationaliteit blijven afzonderlijk. Alle externe profs zijn te vinden',()=>{
 const w=world(),foreign=B.schools42(w),seen=new Set(),pro=foreign.flatMap(professionals);
 const all=direct(w),pool=I.pool42(w);
 for(const p of all){
  assert.ok(A.byCode[p.nat]);assert.ok(!seen.has(p.id));seen.add(p.id);
  const represented=p.dual49?.rep??p.nat;
  assert.ok([p.nat,p.dual49?.also].includes(represented));
  assert.ok(pool[represented].includes(p));
 }
 assert.equal(seen.size,Object.values(pool).flat().length);
 const rows=Y.filter(w,w.teams.c0,{}),byId=new Map(rows.map(x=>[x.p.id,x]));
 assert.equal(rows.length,byId.size);
 for(const n of outside){
  const t=B.employer42(w,'ext'+n.c);
  assert.equal(t.country,n.n);assert.ok(Y.scope42(t.country));
  for(const p of professionals(t)){
   assert.equal(byId.get(p.id)?.p,p);assert.equal(byId.get(p.id)?.club,t);
   assert.equal(Y.sourceOf(w,p.id).p,p);
   assert.equal(p.origin42.employer,t.id);assert.ok(p.origin42.initial&&p.contract>0);
  }
  for(const p of t.intake14.players){
   assert.equal(Y.locate(w,p.id).p,p);assert.ok(!byId.has(p.id));
   assert.ok(p.young42&&!p.contract&&!p.origin42.initial);
  }
 }
 const immigrant=pro.find(p=>p.nat!==p.origin42.code&&!p.dual49),employer=byId.get(immigrant.id).club;
 const match=Y.filter(w,w.teams.c0,{country:employer.country,nat:immigrant.nat});
 assert.equal(match.find(x=>x.p.id===immigrant.id)?.club,employer);
 assert.ok(!I.eligibleNationals(w,'n'+employer.code).includes(immigrant));
 assert.ok(I.eligibleNationals(w,'n'+immigrant.nat).includes(immigrant));
 console.log('Werklanden',JSON.stringify({seed:w.seed,nonPlayable:outside.length,pro:pro.length,
   workers:range(foreign.map(t=>professionals(t).length)),ages:range(pro.map(p=>p.age)),migrants:pro.filter(p=>p.nat!==p.origin42.code).length}));
});

test('Geen aanvulling bij leegloop of na laden. Een generatie kan ook leeg zijn',()=>{
 const w=world(),code='BRA',n=w.globe20.nations['n'+code],spec=I.nationalSpec(A.byCode[code]);
 n.depth21.length=0;
 I.depth21(w);assert.deepEqual(n.depth21,[]);
 const old=JSON.parse(JSON.stringify(w));
 delete old.globe20.nations.nBRA.depth21;
 delete old.globe20.nations.nBRA.employer42;
 old.year++;I.depth21(old);
 assert.ok(old.globe20.nations.nBRA.depth21.every(p=>p.young42&&!p.origin42.initial));
 const base=structuredClone(n),compare=world().globe20.nations.nBRA;
 const draws=[];
 for(let year=2;year<=11;year++){
  // Independent intake calls at equal resources. No calendar or match is advanced.
  const roll=(initial,elo)=>{
   const nation=structuredClone(initial),scope={...w,year,elo:{nBRA:elo},globe20:{nations:{nBRA:nation}}};
   const ids=Birth.playerRegistry(scope);
   B.class42(scope,nation,spec,ids,false);
   const length=nation.depth21.length;
   B.class42(scope,nation,spec,ids,false);assert.equal(nation.depth21.length,length);
   return nation.depth21.filter(p=>p.origin42.year===year).map(p=>[p.id,p.age,Q.overall(p),p.power,p.aim,p.mass,p.stamina]);
  };
  const intake=roll(base,900);assert.deepEqual(intake,roll(compare,3200));draws.push(intake.length);
 }
 assert.ok(new Set(draws).size>1);
 console.log('Onafhankelijke lichtingen bij gelijke middelen',draws.join(' '));
});

test('Klein land kiest ook een leerling en een vrije speler, herstelt schorsingen en kan onderbezet blijven',()=>{
 const w=world();w.day=1;
 for(const t of Object.values(w.teams))M.intake12(w,t,0);
 const pupil=Object.values(w.teams).flatMap(t=>t.intake14?.players||[]).find(p=>!playable.has(p.nat));
 const club=w.teams[pupil.school29[0]],code=pupil.nat,id=w.coach='n'+code;
 const choices=I.eligibleNationals(w,id);assert.ok(choices.includes(pupil));
 const source=B.schools42(w).find(t=>professionals(t).some(p=>p.nat===code));
 const free=professionals(source).find(p=>p.nat===code);
 source.roster.splice(source.roster.indexOf(free),1);free.contract=0;w.free.push(free);
 const [one,two,three,spare,...unavailable]=choices.filter(p=>p!==pupil&&p!==free);
 for(const p of unavailable)p.injuredUntil=90;
 spare.suspended20=40;
 w.day=39;w.fixtures=[{id:'duty42',type:'intl',h:id,a:'nNED',day:40}];
 assert.deepEqual(new Set(I.eligibleNationals(w,id)),new Set([one,two,three,free,pupil]));
 assert.ok(I.chooseNationals(w,id,[pupil,free,one,two,three].map(p=>p.id)));
 const count=I.registered42(w).size;
 N.prepareDuty(w);assert.equal(I.callups(w)[id].roster[0],pupil);
 assert.equal(N.awayOnDuty(w,pupil),true);assert.equal(N.awayOnDuty(w,free),true);
 one.suspended20=45;N.prepareDuty(w);
 assert.equal(N.awayOnDuty(w,one),false);assert.equal(I.callups(w)[id].roster.length,4);
 assert.ok(C.shortage14(w,w.fixtures[0]));
 pupil.fit=63;const expected=pupil.fit+H.health21.recovery(club,pupil,39,40,w);
 w.day=40;N.prepareDuty(w);N.prepareDuty(w);
 assert.equal(pupil.fit,expected);assert.equal(I.callups(w)[id].roster.length,5);
 assert.equal(N.awayOnDuty(w,spare),true);assert.ok(!C.shortage14(w,w.fixtures[0]));
 pupil.injuredUntil=65;N.prepareDuty(w);
 assert.equal(N.awayOnDuty(w,pupil),false);assert.ok(C.shortage14(w,w.fixtures[0]));
 assert.equal(I.registered42(w).size,count);
});

test('Wisseling van werkgever tijdens oproep houdt dezelfde persoon in één nationale selectie',()=>{
 const w=world(),employer=B.schools42(w).find(t=>professionals(t).some(p=>p.nat!==t.code));
 const p=professionals(employer).find(x=>x.nat!==employer.code),id=w.coach='n'+p.nat;
 const chosen=[p,...I.eligibleNationals(w,id).filter(q=>q!==p)].slice(0,9);
 assert.ok(I.chooseNationals(w,id,chosen.map(q=>q.id)));
 w.day=39;w.fixtures=[{type:'intl',day:40,h:id,a:'n'+employer.code}];N.prepareDuty(w);
 const count=direct(w).length;
 // Reproduce a changed registration. The real transfer and cash path have
 // their own integration test in international42.test.mjs.
 employer.roster.splice(employer.roster.indexOf(p),1);w.teams.c0.roster.push(p);
 const saved=JSON.parse(JSON.stringify(w));N.prepareDuty(saved);
 const after=saved.teams.c0.roster.find(a=>a.id===p.id),pool=I.callups(saved);
 assert.equal(pool[id].roster[0],after);assert.equal(N.awayOnDuty(saved,after),true);
 assert.equal(Object.values(pool).flatMap(t=>t.roster).filter(a=>a.id===p.id).length,1);
 assert.equal(direct(saved).length,count);
});

test('Een externe leerling bezet vóór ondertekening geen basisplaats of profielspecialisme',()=>{
 const w=world(),foreign=B.schools42(w);
 const source=foreign.find(t=>professionals(t).length>=5&&t.intake14.players.length);
 const p=source.intake14.players[0],pro=professionals(source);
 // Same academy, same offer. An unsigned pupil is stronger than every
 // professional and the only one with this profile, in both storage layouts.
 for(const x of pro)x.profile='Regisseur';
 Object.assign(p,{profile:'Afmaker',power:99,aim:92,mass:90,stamina:88});
 const apart={...source,roster:pro};
 const d={...R.view14(w,source),wageRoom:B.room42(w,source)/52};
 const together=R.recruitmentNeed(source,d),separate=R.recruitmentNeed(apart,d);
 assert.equal(together.players.length,pro.length);
 assert.deepEqual(together.ranked.map(r=>r.p.id),separate.ranked.map(r=>r.p.id));
 assert.equal(together.attr,separate.attr);
 assert.ok(!together.players.some(x=>x.profile===p.profile));
 const score=Y.wanted(w,source,source,p,d,together);
 assert.ok(Number.isFinite(score));
 assert.equal(score,Y.wanted(w,apart,apart,p,d,separate));
 // A real signature must include the same ID exactly once, also after loading.
 assert.ok(B.signYouth42(w,source,p,{years:3,weekly:.5,fee:0,role:5}));
 const saved=structuredClone(w),after=B.employer42(saved,source.id);
 const signed=R.recruitmentNeed(after);
 assert.equal(signed.players.filter(x=>x.id===p.id).length,1);
 assert.ok(signed.ranked.slice(0,5).some(x=>x.p.id===p.id));
});
