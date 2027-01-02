import {engine} from '../tests/bundle.mjs';
const {world_career:C,world_recruitment:R}=await engine();
for(const seed of [23901,717,64113,4123]){
 const w=C.createWorld('c0',seed),teams=Object.values(w.teams);
 const stats={seed,min:100,minNext:100,below:0,belowNext:0,gap:0,press:0,thin:0,margin:0};
 for(const t of teams){
  const d=R.depth12(w,t),n=R.opening14(w,t,d);
  stats.min=Math.min(stats.min,d.target);stats.minNext=Math.min(stats.minNext,n.target);
  stats.below+=d.target<7;stats.belowNext+=n.target<7;
  stats.gap+=n.gap+1e-9<7-n.expected;
  const temp={...t,roster:t.roster.slice(0,6)};
  const six=R.depth12(w,temp);
  stats.press+=six.pressure<1;
  stats.thin+=six.thin;
  stats.margin+=six.target>7;
 }
 console.log(stats);
}
