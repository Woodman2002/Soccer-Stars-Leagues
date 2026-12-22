// Compare the same playable positions across releases. Use SSL_SITE for a
// previously unpacked build with the same worker module order. No target rates.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const {core_ai:A,core_match:M,core_physics:P,core_clock:K,world_career:C,core_random:{random}}=await engine();
const {teams}=C.createWorld('c0',123,['c0','c1','c2','c3']);
const presets={
  vrij: [[624,240],[699,240],[761,123]],
  gedekt: [[561,240],[652,240],[776,240]],
  ver: [[204,240],[348,240],[769,112]],
  'ver+dekking': [[204,240],[348,240],[769,240]],
  diagonaal: [[197,137],[326,177],[774,231]],
  lijn: [[85,241],[14,207],[303,245]]
};

function position(seed,quality,kind){
  const first=seed%2,rng=random(seed);
  const clubs=structuredClone([teams.c0,teams.c1]);
  for(const team of clubs){
    team.manager=quality;
    for(const p of team.roster)Object.assign(p,{aim:quality,mass:quality,power:quality,stamina:quality,fit:100});
  }
  const m=M.createMatch(...clubs,{seed,first,durationSeconds:240});
  m.kick=false;m.count=6;m.clock.elapsed=36*P.HZ;
  const [shooter,ball,marker]=presets[kind];
  const points=[shooter,[105,90],[131,392],[437,411],[430,72],marker,[621,76],[695,408],[282,64],[522,363],ball];
  points.forEach(([x,y],i)=>{
    const radius=i===10&&kind==='lijn'?8:i===5&&kind==='vrij'?9:12;
    const px=x+(rng()-.5)*radius*2,py=y+(rng()-.5)*radius*2;
    const j=first&&i<10?(i+5)%10:i;
    Object.assign(m.board[j],first?{x:P.W-px,y:P.H-py}:{x:px,y:py});
  });
  for(const [i,d] of m.board.entries())for(const w of m.board.slice(i+1)){
    assert.ok(Math.hypot(d.x-w.x,d.y-w.y)>=d.r+w.r,JSON.stringify({seed,kind,i,d,w}));
  }
  return m;
}

for(const [group,ratings] of Object.entries({niveau:[40,65,92],kwaliteit:[48,72,92]})){
  for(const rating of ratings)for(const kind in presets){
    const start=11101,n=64,quality=group==='niveau'?72:rating;
    let goal=0,own=0,cleared=0,ticks=0,skips=0;
    for(let seed=start;seed<start+n;seed++){
      const m=position(seed,quality,kind),side=m.turn,time=K.preparation(m);
      ticks+=time;
      M.advanceAim(m,time);
      assert.equal(m.turn,side);
      assert.equal(m.phase,'aim');
      const action=group==='niveau'?A.chooseShot(m,rating):A.direct13(m);
      if(action.skip21){skips++;continue}
      assert.ok(M.shoot(m,action));
      while(m.phase==='rolling')M.tick(m);
      goal+=m.score[side];
      own+=m.score[1-side];
      const depth=side?P.W-m.board[10].x:m.board[10].x;
      if(m.score[side]||(!m.score[1-side]&&depth>120))cleared++;
    }
    const time=+(ticks/(P.HZ*n)).toFixed(2);
    console.log(JSON.stringify({group,rating,kind,start,n,goal,own,cleared,skips,time}));
  }
}
