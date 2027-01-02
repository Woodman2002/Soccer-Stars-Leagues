// Vergelijk twee uitgepakte versies met dezelfde bundelvolgorde.
import {createHash} from 'node:crypto';
import {engine} from '../tests/bundle.mjs';
import {oudeBeginstand} from '../tests/beginstand.mjs';

const [, ,before,after='dist/site']=process.argv;
if(!before)throw Error('Gebruik node tools/aanleg49.mjs MAP_VOOR [MAP_NA]');
const load=async path=>{
 process.env.SSL_SITE=path;
 const {world_career:C,world_deals:D,world_recruitment:R,core_players:U,talent29:T}=await engine();
 const w=oudeBeginstand(23901);w.day=1;C.academy14.open(w);
 const variants=[];
 for(const a of [0,1]){
  const trial=await engine('world/game-worker.js',undefined,s=>{
   const mark='function ability12(p,key){';
   if(s.split(mark).length!==2)throw Error('Onbekende spelersmodule');
   return s.replace(mark,mark+'return '+a+';');
  });
  variants.push(trial.core_players);
 }
 const clubs=Object.values(w.teams);
 let seen=0,own=0,changed=0;
 const crossed=[];
 for(const buyer of clubs.slice(0,36)){
  const depth=R.view14(w,buyer),need=R.recruitmentNeed(buyer,depth);
  for(const school of clubs)for(const p of T.list(w,school)){
   if(!T.seen(w,buyer,school,p))continue;
   seen++;own+=+(school===buyer);
   const saved=p.potential;
   const [low,high]=variants.map(model=>{
    p.potential=model.estimate12(p,school);
    return T.wanted(w,buyer,school,p,depth,need);
   });
   p.potential=saved;
   changed+=+(low!==high);
   if(Math.sign(low)!==Math.sign(high))crossed.push([buyer.name,p.name,low,high]);
  }
 }
 console.log(JSON.stringify({path,seen,own,changed,crossed}));
 return {C,D,U};
};
const a=await load(before),b=await load(after);
const digest=w=>createHash('sha256').update(JSON.stringify(w)).digest('hex');
for(const seed of [23901,23903,123]){
 const w=a.C.createWorld('c0',seed),q=b.C.createWorld('c0',seed);
 const old=digest(w),now=digest(q);
 let count=0,changed=0,peaks=0,first=0,last=0;
 // Houd de selecties van de eerste versie vast bij de prijsvergelijking.
 for(const t of Object.values(w.teams))for(const p of t.roster){
  const u=a.U.value(p),v=b.U.value(p);
  count++;changed+=+(u!==v);first+=u;last+=v;
  peaks+=+(a.D.potential12(w,t,p).estimate!==b.D.potential12(w,t,p).estimate);
 }
 console.log(JSON.stringify({seed,old,now,same:old===now,count,changed,peaks,eurosBefore:first*1000,eurosAfter:last*1000}));
}
