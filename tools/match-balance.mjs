// Compare played turns against the same controller from a prior release.
// Run from the repository root with Node 24 and matching worker module order:
// SSL_SITE=old/site node tools/match-balance.mjs old/site 64 23801
// node tools/match-balance.mjs old/site 64 23801
// node tools/match-balance.mjs old/site 6 23991 roda-league
// node tools/match-balance.mjs old/site 6 23991 roda-table
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [controlSite, count='64', start='23801',...only]=process.argv.slice(2);
const n=Number(count), firstSeed=Number(start);
assert.ok(controlSite && Number.isSafeInteger(n) && n>0 && Number.isSafeInteger(firstSeed),
  'Gebruik node tools/match-balance.mjs <vaste uitgepakte site> [aantal] [eerste seed]');
// SSL_EXACT=1 isolates the effect of the additional drag rounding.
const exact=process.env.SSL_EXACT==='1';
const site=process.env.SSL_SITE||'dist/site';
const {core_ai:opponent,core_match:M,core_players:U,core_clock:K,world_career:C,world_competitions:T,data_clubs:{clubs}}=await engine();
process.env.SSL_SITE=controlSite;
const {core_ai:controller,core_clock:controlClock}=await engine();
process.env.SSL_SITE=site;

// Model finite drag resolution only in the probe: whole degrees and
// two percentage points. This is not a measured human skill level.
function manualInput(m,coarse){
  const shot=controller.chooseShot(m,65);
  if(shot.skip21)return shot;
  if(exact&&!coarse)return {slot:shot.slot,angle:shot.angle,power:shot.power};
  if(coarse)return {
    slot:shot.slot,
    angle:Math.round(shot.angle*60/Math.PI)*Math.PI/60,
    power:Math.max(.05,Math.round(shot.power*20)/20)
  };
  return {
    slot:shot.slot,
    angle:Math.round(shot.angle*180/Math.PI)*Math.PI/180,
    power:Math.round(shot.power*50)/50
  };
}

function play(m,player,coarse=false){
  const cpu=1-player;
  m.coaches17=[cpu===0,cpu===1];
  while(m.phase!=='done'){
    assert.ok(m.count<500);
    if(m.phase==='break'){
      M.autoSub(m,cpu);
      M.resumeHalf(m);
      continue;
    }
    assert.equal(m.phase,'aim');
    const side=m.turn,clock=side===cpu?K:controlClock;
    M.advanceAim(m,Math.max(0,clock.preparation(m)-m.clock.aim));
    if(m.phase!=='aim'||m.turn!==side)continue;
    if(side===cpu)M.autoSub(m,side);
    assert.ok(M.shoot(m,side===cpu?opponent.chooseShot(m):manualInput(m,coarse)));
    while(m.phase==='rolling')M.tick(m);
  }
  assert.equal(m.goals.length,m.score[0]+m.score[1]);
  return m;
}

const club=id=>clubs.find(c=>c.id===id);
const bayern=club('c68'),roda=club('c23'),helmond=club('c33');
// Compare two levels of manual input resolution with identical opponents.
// Reset the starting world for each fixture. This isolates the decisions
// in the match and deliberately excludes transfers and season progression.
function compareTables(){
  assert.ok(!exact);
  for(let seed=firstSeed;seed<firstSeed+n;seed++){
    const {id,country,division}=roda;
    const w=C.createWorld(id,seed);
    const ids=T.division(w,country,division);
    const games=w.fixtures.filter(f=>f.type==='league'&&ids.includes(f.h)&&ids.includes(f.a));
    assert.equal(games.length,ids.length*(ids.length-1));
    const alternative=new Map();
    for(const f of games){
      const fresh=C.createWorld(id,seed);
      fresh.day=f.day;
      const m=C.matchFor(fresh,fresh.fixtures.find(x=>x.id===f.id));
      if(f.h===id||f.a===id){
        const player=Number(f.a===id);
        alternative.set(f.id,play(structuredClone(m),player,true).score);
        f.sc=play(m,player).score;
      }else f.sc=opponent.simulate(m).score;
    }
    const standing=()=>{
      const rows=T.standings(w,country,division);
      const i=rows.findIndex(x=>x.id===id);
      assert.equal(rows[i].gp,2*(ids.length-1));
      return {...rows[i],place:i+1};
    };
    const normal=standing();
    for(const f of games)if(alternative.has(f.id))f.sc=alternative.get(f.id);
    console.log(JSON.stringify({seed,normal,coarse:standing()}));
  }
}

function compareMatches(){
  const league=only.length===1&&only[0]==='roda-league';
  const duels=league?[[roda,null]]:[[bayern,helmond],[bayern,club('c102')],[roda,helmond],[roda,club('c16')],[roda,club('c0')]];
  if(!league)assert.ok(only.every(key=>duels.some(([h,a])=>h.id+'-'+a.id===key)));

  function* starts(home,away,seed){
    if(!league){
      // Identical to the default quick-match setup in ui/app.js.
      const m=M.createMatch(U.teamFrom(home,seed),U.teamFrom(away,seed+7),{seed,perHalf:20});
      M.setupCoaches(m,[0]);
      yield {m,player:0};
      return;
    }
    // Independent league fixtures at starting strength. Do not advance
    // the season or carry results and player development between games.
    const id=home.id,w=C.createWorld(id,seed);
    const fixtures=w.fixtures.filter(f=>f.type==='league'&&[f.h,f.a].includes(id));
    const rivals=T.division(w,home.country,home.division).filter(t=>t!==id);
    assert.equal(fixtures.length,2*rivals.length);
    for(const rival of rivals){
      assert.ok(fixtures.some(f=>f.h===rival&&f.a===id));
      assert.ok(fixtures.some(f=>f.h===id&&f.a===rival));
    }
    for(const fixture of fixtures){
      const fresh=C.createWorld(id,seed);
      fresh.day=fixture.day;
      const m=C.matchFor(fresh,fresh.fixtures.find(f=>f.id===fixture.id));
      const player=Number(fixture.a===id);
      assert.equal(m.teams[player].boss20.id,'me');
      assert.equal(m.open18[1-player].coach,m.teams[1-player].boss20.id);
      yield {m,player};
    }
  }

  for(const [home,away] of duels){
    if(!league&&only.length&&!only.includes(home.id+'-'+away.id))continue;
    const totals=[0,1].map(()=>({goals:0,xg:0,turns:0,attempts:0,onTarget:0,winsBy3Plus:0,cleanSheets:0}));
    let wins=0,draws=0,losses=0;
    for(let seed=firstSeed;seed<firstSeed+n;seed++)for(const {m,player} of starts(home,away,seed)){
      play(m,player);
      const gf=m.score[player],ga=m.score[1-player];
      if(gf>ga)wins++;
      else if(gf===ga)draws++;
      else losses++;
      totals.forEach((v,i)=>{
        const s=i===0?player:1-player;
        v.goals+=m.score[s];
        v.xg+=m.expected[s][1];
        v.turns+=m.stats[s][0];
        v.attempts+=m.stats[s][2];
        v.onTarget+=m.stats[s][3];
        if(m.score[s]-m.score[1-s]>=3)v.winsBy3Plus++;
        if(m.score[1-s]===0)v.cleanSheets++;
      });
    }
    for(const t of totals)t.xg/=1000;
    const group=league?{player:home.name,worlds:n,league:home.country+'/'+home.division}:{home:home.name,away:away.name};
    console.log(JSON.stringify({site,controlSite,exact,firstSeed,n:wins+draws+losses,...group,wins,draws,losses,totals}));
  }
}

if(only.length===1&&only[0]==='roda-table')compareTables();
else compareMatches();
