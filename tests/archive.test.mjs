import {oudeBeginstand} from './beginstand.mjs';
// Bij het tweede faillissement zijn de personeels- en betalingsverplichtingen van Telstar bepalend.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
const {world_career:C,world_competitions:T,world_season_record:S,world_deals:D,world_finance:F}=await engine();
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {ui_accounts:A}=await engine('ui/game.js','ui/tournament-panels.js');

// Synthetic tables exercise the real closing routine without league matches.
function close(w){
  w.finished=true;w.day=172;
  w.pyramid=Object.fromEntries(Object.keys(w.strength).map(country=>[
    country,w.strength[country].map((_,d)=>Object.values(w.teams)
      .filter(c=>c.country===country&&c.division===d&&!c.pending22).map(c=>c.id))
  ]));
  assert.ok(C.newSeason(w));
}

test('Club zonder inschrijving sluit de boeken zonder sportieve eindstand',()=>{
  const w=C.createWorld('c0',123),t=w.teams.c236,failed=w.teams.c270;
  for(const club of [t,failed]){
    club.pending22=true;
    club.roster=club.roster.slice(0,3);
  }
  failed.opening=failed.cash=-1000000;
  close(w);
  const h=w.history[0];
  assert.ok(t.ledger.payroll>0);
  assert.equal(Object.keys(h.clubs).length,270);
  for(const c of [t,failed]){
    assert.equal(h.clubs[c.id],undefined);
    assert.deepEqual(S.archiveLines(h,c.id),[]);
    assert.deepEqual(h.unrankedMoney22[c.id],[c.ledger.closing,c.ledger.payroll,0,0,0,0,0]);
    assert.match(A.financesOf(w,c),/Seizoen 1 · geen inschrijving/);
  }
  assert.equal(w.estates22.length,1);
  assert.equal(w.estates22[0].id,failed.id);
  assert.match(A.worldAccounts(w),/faillissementen 1\./);
  assert.equal(failed.debt20,w.estates22[0].loan);
  assert.equal(failed.cash,failed.debt20);
  assert.equal(failed.ledger.other,0);
  assert.deepEqual(JSON.parse(JSON.stringify(h)).unrankedMoney22,h.unrankedMoney22);
  delete h.unrankedMoney22;
  assert.doesNotMatch(A.financesOf(w,t),/geen inschrijving/);
  assert.match(A.worldAccounts(w),/faillissementen 1\./);
});

test('Boedels tellen één keer per club en seizoen, ook in gemengde oude archieven',()=>{
  const history=Array.from({length:11},(_,i)=>({year:11-i,clubs:{}}));
  const w={history,estates22:[{year:1,id:'c1'},{year:4,id:'c1'},{year:9,id:'c1'},{year:9,id:'c2'},{year:12,id:'c2'}]};
  const decision=year=>({licence:{action:'bankrupt',year}});
  history[2].clubs.c1=decision(10);
  history[1].clubs.c1=decision(10);
  history[3].clubs.c4={licence:{action:'drop'}};
  history[6].clubs.c3=decision(6);
  assert.match(A.licenceHistory11(w),/gedwongen degradaties 1 · faillissementen 4\./);
  delete w.estates22;
  assert.match(A.licenceHistory11(w),/faillissementen 2\./);
  assert.equal(A.licenceHistory11({history:[]}), '');
});

test('Een herstart die pas na de inschrijfdatum vijf spelers kan opstellen bewaart het verlopen boekjaar',()=>{
  const w=oudeBeginstand(123),t=w.teams.c236;
  t.pending22=true;
  t.roster=t.roster.slice(0,3);
  t.opening=t.cash=-1000000;
  close(w);
  assert.equal(t.roster.length,7);
  assert.ok(!t.pending22&&t.licence.bankruptcies===1);
  // Three unavailable players leave only four on registration day.
  w.day=T.cupDays[0]-1;
  for(const p of t.roster.slice(0,3))p.injuredUntil=w.day+1;
  assert.equal(T.registrationGap42(w,t),1);
  T.registration22(w);
  assert.ok(t.pending22&&t.licence.bankruptcies===1);
  // Only test the timing of the closing, using six late contracts.
  w.day=164;
  assert.equal(T.registrationGap42(w,t),0);
  assert.equal(T.enrol22(w,t),false);
  for(const p of w.free.splice(0,6)){
    F.splitPastWages(w,null,0,t,.05);
    D.sign17(p,t,w,{years:3,weekly:.05,fee:0,role:2});
    t.roster.push(p);
  }
  assert.ok(t.pending22&&t.roster.length>=5);
  close(w);
  assert.ok(!t.pending22&&t.roster.length>=5);
  assert.equal(t.licence.bankruptcies,1);
  const h=w.history[0];
  assert.equal(h.clubs[t.id],undefined);
  assert.equal(h.unrankedMoney22?.[t.id]?.[0],t.ledger.closing);
  assert.equal(h.unrankedMoney22?.[t.id]?.[1],t.ledger.payroll);
  // The actual registration hearing also excludes Telstar, with only
  // three contracts. Without any match receipts it fails in year two.
  assert.deepEqual(w.estates22.map(e=>[e.id,e.year]),[[t.id,1],['c18',2]]);
  assert.match(A.licenceHistory11({...w,estates22:w.estates22.slice(0,1)}),/faillissementen 1\./);
  assert.match(A.licenceHistory11(w),/faillissementen 2\./);
});
