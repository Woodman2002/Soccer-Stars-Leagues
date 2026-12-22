// Fresh career friendlies with two CPU managers. Use SSL_SITE to compare
// another unpacked release with the same worker module order.
// node tools/career-balance.mjs [matches per pair] [first seed] [pairs such as c68-c33...]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';

const [count='32',start='23901',...only]=process.argv.slice(2);
const n=Number(count),firstSeed=Number(start);
const pairs=only.length?only.map(key=>key.split('-')):[['c68','c33'],['c230','c68'],['c23','c33'],['c23','c16'],['c23','c0']];
assert.ok(Number.isSafeInteger(n)&&n>0&&Number.isSafeInteger(firstSeed)&&firstSeed>0);
const {world_career:C,world_competitions:T,core_ai:A,data_clubs:{clubs}}=await engine();

function play(seed,ids,selection){
  // No employer for the user. Both clubs arrange their own starting five
  // and choose tactics. Each friendly has its own unmodified starting world.
  const w=C.createWorld(null,seed),day=6;
  assert.ok(!w.fixtures.some(f=>Math.abs(f.day-day)<3&&[f.h,f.a].some(id=>ids.includes(id))));
  const f=T.fixture(w,day,...ids,'friendly','Voorbereiding');
  w.day=f.day;
  const m=C.matchFor(w,f);
  const coaching=m.teams.map((team,s)=>{
    const t=w.teams[team.id];
    assert.ok(t.boss20?.id&&t.boss20.id!=='me');
    assert.equal(m.open18[s].coach,t.boss20.id);
    assert.equal(team.manager,t.manager);
    assert.deepEqual(team.staff20,t.boss20.craft32);
    const players=team.roster.slice(0,5).map(p=>p.id);
    assert.ok(players.every(id=>t.roster.some(p=>p.id===id)));
    return {id:team.id,level:team.manager,staff:team.staff20,coach:t.boss20.id,players};
  });
  selection.update(JSON.stringify(coaching));

  const full=A.simulate(m);
  const quick=C.projectLoad12(w,f,C.matchTeams(w,f));
  assert.equal(quick.quick13,true);
  for(const game of [full,quick]){
    assert.equal(game.phase,'done');
    assert.deepEqual(game.coaches17,[true,true]);
    assert.equal(game.goals.length,game.score[0]+game.score[1]);
  }
  for(const key of ['seed','count','score','stats','expected','goals','subs','on','board','actions20']){
    assert.deepEqual(full[key],quick[key],key+' bij seed '+seed);
  }
  return full;
}

for(const pair of pairs){
  assert.ok(pair.length===2&&pair[0]!==pair[1]&&pair.every(id=>clubs.some(c=>c.id===id)),'Ongeldig clubpaar');
  const selection=createHash('sha256');
  const teams=pair.map(id=>({name:clubs.find(c=>c.id===id).name,goals:0,attempts:0,onTarget:0,winsBy3Plus:0,cleanSheets:0}));
  let wins=0,draws=0,losses=0;
  for(let i=0;i<n;i++){
    const side=i%2;
    const m=play(firstSeed+i,side?pair.toReversed():pair,selection);
    const diff=m.score[side]-m.score[1-side];
    if(diff>0)wins++;
    else if(diff===0)draws++;
    else losses++;
    teams.forEach((team,j)=>{
      const s=j===0?side:1-side;
      team.goals+=m.score[s];
      team.attempts+=m.stats[s][2];
      team.onTarget+=m.stats[s][3];
      if(m.score[s]-m.score[1-s]>=3)team.winsBy3Plus++;
      if(m.score[1-s]===0)team.cleanSheets++;
    });
  }
  console.log(JSON.stringify({firstSeed,n,teams,wins,draws,losses,selection:selection.digest('hex')}));
}
