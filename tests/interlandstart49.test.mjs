import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

const {world_career:C,world_international:I,world_market:M,core_players:A,core_strategy:G}=await engine();
const w=C.createWorld('c32',23901);
// Prepare the day 40 pairings with the day 0 pool. No progression, line-up
// forecast or result. Both managers see the same country-level estimate.
const fixtures=w.fixtures.filter(f=>f.type==='intl'&&f.day===40);
const pool=I.callups(w);
const values=t=>t.roster.map(p=>M.guess20({seed:w.seed,club:'international'},p,'rating',0)[2]);
const top=a=>a.toSorted((x,y)=>y-x).slice(0,5).reduce((a,b)=>a+b,0)/5;
const estimate=t=>top(values(t));
const view=(f,teams,world=C)=>world.matchFor(w,f,pool,undefined,teams);
const variants=(sides,ratings)=>sides.map((t,i)=>({...t,rating:ratings[i]}));
const starts=m=>m.active21.map(x=>x.points);
const names=m=>m.active21.map(x=>x.name);
const details=m=>[m.public41,m.on,m.board,m.active21,m.open18,m.teams.map((_,s)=>G.gamePlan(m,s,true))];
const pair=f=>C.matchTeams(w,f,pool);

test('Interland gebruikt vijf hoogste openbare indrukken van de oproep, zonder eigen rapport, keuzevolgorde of historische score',()=>{
  let notExact=0,notFirst=0,withMinutes=0,used=0;
  for(const f of fixtures)for(const t of pair(f)){
    const a=estimate(t);
    if(t.roster.length<5)continue;
    used++;
    notExact+=Number(a!==A.quality(t));
    notFirst+=Number(a!==top(values(t).slice(0,5)));
    // The opening roster has no public match minutes. Supply ten full
    // games in a separate copy to distinguish observing before or after
    // matchFor strips the player's biography from the pitch object.
    const seasoned={...t,roster:t.roster.map(p=>({...p,life20:{...p.life20,min:900}}))};
    const observed=estimate(seasoned);
    if(a!==observed){
      withMinutes++;
      assert.equal(I.publicSquad49(w,seasoned),observed);
      const side=Number(t.id===f.a),sides=pair(f);
      sides[side]=seasoned;
      assert.equal(view(f,sides).public41[side],observed);
    }
    const reverse=t.roster.toReversed();
    const altered={...w,club:'c0',coach:t.id,observer14:'andere waarnemer',teams:{c0:{roster:reverse,scouting:99}}};
    assert.equal(I.publicSquad49(w,t),a);
    assert.equal(I.publicSquad49(altered,{...t,rating:1,roster:reverse}),a);
    assert.equal(I.publicSquad49(w,{...t,roster:reverse.slice(0,4)}),null);
  }
  console.log({used,notExact,notFirst,withMinutes});
  assert.ok(used>0&&notExact>0&&notFirst>0&&withMinutes>0);
});
test('Voorbereiding van interlands reageert op de opgeroepenen, historische cijfers laten plan en aftrap ongewijzigd',()=>{
  let played=0,changed=0;
  for(const f of fixtures){
    const teams=pair(f);
    if(teams.some(t=>t.roster.length<5))continue;
    const a=view(f,teams);
    assert.deepEqual(a.public41,teams.map(estimate));
    for(const ratings of [[32,96],[96,32]]){
      const b=view(f,variants(teams,ratings));
      assert.deepEqual(details(a),details(b),f.id);
    }
    played++;
    // Isolate the information channel. Leave players, line-up and fitness
    // fixed and vary only the public assessment for the strategy comparison.
    const hypothetical={...a,public41:[32,96]};
    if(G.gamePlan(hypothetical,0,true).pressure!==G.gamePlan(a,0,true).pressure)changed++;
  }
  assert.ok(played>0&&changed>0);
  // Replace only the first team's squad in the prepared fixture.
  const f=fixtures.find(x=>x.h==='nJAM'&&x.a==='nPAN');
  assert.ok(f);
  const a=pair(f),b=[{...a[0],roster:pool.nENG.roster},a[1]];
  const one=view(f,a),two=view(f,b);
  assert.notEqual(one.public41[0],two.public41[0]);
  assert.equal(one.public41[1],two.public41[1]);
  assert.notEqual(G.gamePlan(one,1,true).pressure,G.gamePlan(two,1,true).pressure);
  console.log({played,changed,oldSquad:one.public41,otherSquad:two.public41});
});
test('Clubduel gebruikt nog steeds de actuele vijf uit het openbare clubprofiel',()=>{
  const f=w.fixtures.find(x=>x.type==='league');
  const teams=pair(f),m=view(f,teams);
  assert.deepEqual(m.public41,[w.teams[f.h],w.teams[f.a]].map(A.quality));
  assert.deepEqual(details(view(f,variants(teams,[1,99]))),details(m));
});
if(process.env.SSL_LAND_BEFORE)test('Zelfde opgeroepenen en aftrap tegen de vorige werkversie',async()=>{
  const site=process.env.SSL_SITE;
  process.env.SSL_SITE=process.env.SSL_LAND_BEFORE;
  let before;
  try{before=(await engine()).world_career}
  finally{if(site)process.env.SSL_SITE=site;else delete process.env.SSL_SITE}
  const out={fixtures:0,corrected:0,exact:0,labelsExact:0,reversed:0,labels:[]};
  const diff=(a,b)=>JSON.stringify(a)!==JSON.stringify(b);
  for(const f of fixtures){
    const teams=pair(f);
    if(teams.some(t=>t.roster.length<5))continue;
    const a=view(f,teams,before),b=view(f,teams);
    const alt=view(f,variants(teams,teams.map(estimate)),before);
    const exact=view(f,variants(teams,teams.map(A.quality)),before);
    assert.deepEqual(a.public41,teams.map(t=>t.rating));
    assert.deepEqual(details(b),details(alt));
    assert.deepEqual(a.on,b.on);
    out.fixtures++;
    out.corrected+=Number(diff(starts(a),starts(b)));
    out.exact+=Number(diff(starts(a),starts(exact)));
    out.labelsExact+=Number(diff(names(a),names(exact)));
    out.reversed+=Number((a.public41[0]-a.public41[1])*(b.public41[0]-b.public41[1])<0);
    if(diff(names(a),names(b)))out.labels.push([f.id,f.h,f.a,a.public41,b.public41,names(a),names(b)]);
  }
  assert.ok(out.fixtures>0&&out.corrected>0&&out.labels.length>0);
  console.log(JSON.stringify(out));
});
