import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine,observeFinance} from './bundle.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
globalThis.localStorage={getItem(){return null}};
const {world_career:C,world_deals:D,world_loans:L,world_market:M,world_finance:F,core_players:A,
  core_random:X}=await engine('world/game-worker.js',undefined,observeFinance('demand9'));
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const start=C.createWorld('c49',23901);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,JSON.stringify([a,b]));
const options={rights:0,goal:75,must28:true,security42:'full'};
const id='pwmeeum-8',song='pwnc13l-0';
const sign=w=>M.offer(w,'free',song,0,3,0,undefined,undefined,{today14:true});
const borrow=w=>L.borrow(w,'c218',id,.75,true,options);
const euro=n=>Math.round(1000*n);

test('Vrije speler en vier huren op één dag. Naam of beginrating wijzigt geen prijs, toestemming, registratie of betaling',()=>{
  function exercise(change){
    const w=structuredClone(start),t=w.teams.c49,parent=w.teams.c218;
    change?.(t,parent);
    const original=L.availablePlaces(w,t),cash=t.cash,before=t.roster.length;
    const free=w.free.map(p=>D.proposal(w,t,p,undefined,3));
    const loan=L.loanTerms(w,parent.id,id,.75,true,options);
    assert.ok(loan&&free.length&&sign(w));
    const bonus=w.offers.find(x=>x.id===song).signing;
    M.settleOffers(w);
    const worker=t.roster.find(p=>p.id===song);
    assert.ok(worker&&!w.free.includes(worker)&&worker.week17>0&&bonus>0);
    assert.ok(borrow(w));
    for(const [club,player] of [['c32','p1focov5-5'],['c30','p2vrs78-8'],['c230','p1sb3lhy-6']])
      assert.ok(L.borrow(w,club,player,1,false));
    const arrivals=t.roster.slice(before),rented=arrivals.filter(p=>p.loan);
    assert.equal(rented.length,4);
    assert.equal(L.availablePlaces(w,t),original-5);
    const due=bonus+rented.reduce((s,p)=>s+L.upfront42(p.loan),0);
    assert.equal(euro(cash-t.cash),euro(due));
    assert.ok(rented.some(p=>p.loan.fee===0&&p.loan.share*A.wage(p)>0));
    if(!change)assert.ok(S.validWorld(JSON.parse(JSON.stringify(w))));
    return {free,loan,cash:t.cash,due,moves:w.globe20.transfers,
      incoming:arrivals.map(p=>[p.id,p.week17,p.loan])};
  }
  const ordinary=exercise();
  for(const n of [54,55,69,70,84,85])assert.deepEqual(exercise((t,u)=>{t.rating=n;u.rating=139-n}),ordinary);
  assert.deepEqual(exercise((t,u)=>{t.name='VVV-Venlo';u.name='Real Madrid'}),ordinary);
  console.log({quotes:ordinary.free.length,cash:ordinary.cash,due:ordinary.due,
    arrivals:ordinary.incoming.map(([id,wage,l])=>[id,wage,l?.share,l?.fee,l?.purchase42?.deposit])});
});

test('Werkelijke beperkingen blijven gelden bij transferverbod, kalender en registratie',()=>{
  const w=structuredClone(start),t=w.teams.c49;
  t.watch11={level:6,ban:true};
  assert.ok(!sign(w)&&!borrow(w));
  assert.equal(w.offers.length,0);
  t.watch11=null;
  assert.ok(sign(w)&&borrow(w));
  assert.deepEqual([26,27,163,164].map(day=>M.windowOpen({day})),[true,false,false,true]);
  assert.ok([26,27,163,164].every(day=>M.windowOpen({day},'free')));
  assert.equal(M.windowOpen({day:170,finished:true},'free'),false);
  // Only test the slot counter. These lengths are not game states.
  for(const n of [5,7,10,20,98,99])assert.equal(L.availablePlaces(start,{...start.teams.c49,roster:Array(n)}),99-n);
});

test('Drie vrije spelers van 61 bij dezelfde wachtclub stellen eigen sportieve eisen',()=>{
  const w=structuredClone(start),t=w.teams.c32;
  assert.equal(t.division,4);
  const preference=['pu2o99f-0','p1ovmlty-0','pano6dl-0'].map(id=>{
    const p=w.free.find(x=>x.id===id);
    assert.equal(A.overall(p),61);
    const now=D.league41(w,t,p,null),later=D.league41(w,t,p,null,undefined,1);
    const q=D.proposal(w,t,p,undefined,3);
    return [p.name,now.preference,later.preference,q.willing,now.hard,later.hard];
  });
  assert.deepEqual(preference.map(r=>r.slice(3)),[[true,false,false],[false,true,false],[false,true,true]]);
  console.log(preference);
});

test('Competitiemarkt kan in beide richtingen bewegen en wisselen van volgorde. Mediabasis volgt de pakketten',()=>{
  const w=structuredClone(start),t=w.teams.c32,c=t.country,before=w.strength[c].slice();
  w.globe20.clubs={c0:{minutes42:90,quality42:90*32},c32:{minutes42:90,quality42:90*96}};
  const positions={c0:{division:0},c32:{division:4}};
  for(let i=0;i<10;i++)M.updateLeagues(w,positions);
  const result=w.strength[c];
  close(result[0],32+(before[0]-32)*.935**10);
  close(result[4],96+(before[4]-96)*.975**10);
  assert.deepEqual(result.slice(1,4),before.slice(1,4));
  assert.ok(result[0]<result[4]);
  const income=()=>result.map((_,d)=>F.marketIncome(w,t,d));
  const rights=income();
  assert.ok(rights.every((x,i)=>!i||x<rights[i-1]));
  result.reverse();
  assert.deepEqual(income(),rights);
  console.log({before,after:result.slice().reverse(),rights:rights.map(euro)});
});

test('Blijvende lokale vraag verschilt tussen ID’s. Alleen de naam veranderen doet niets',()=>{
  const t=start.teams.c32;
  const local=z=>.85+X.hash(z.country+'/'+(z.founded21?.place||z.id))%301/1000;
  const other={...t,id:'c0'};
  assert.notEqual(local(t),local(other));
  close(F.demand9(t),F.demand9({...t,name:'PSV',rating:99}));
  close(F.demand9(t)/F.demand9(other),local(t)/local(other));
  close(F.demand9({...t,division:0})/F.demand9(t),1.10/(1.10-.055*t.division));
  const values=Object.values(start.teams).map(local);
  console.log({min:Math.min(...values),max:Math.max(...values),c32:local(t),c0:local(other)});
});

test('Dezelfde speelbare school kan talent boven en onder de meetgroepen voortbrengen',()=>{
  const w=structuredClone(start);
  for(const t of [w.teams.c32,w.teams.c0,w.teams.c2,w.teams.c103]){
    // Stress only. Supply four identical quantiles in the youth draw.
    // These are not real frequencies or a way of obtaining a reroll.
    const scores=[1e-10,.01,.5,.99,1-1e-10].map(v=>
      A.overall(M.youth(w,t,0,()=>v,w.year,()=>{})));
    assert.ok(scores[0]<55&&scores.at(-1)>95);
    console.log(t.name,scores);
  }
});
