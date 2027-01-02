// Externe waarnemer van het gewone aankoopkantoor. Het referentiespel
// gebruikt dezelfde bundel zonder meelezers. De eindstanden moeten kloppen.
import {engine} from '../tests/bundle.mjs';
import {createHash} from 'node:crypto';
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {join} from 'node:path';
const [out,mode='meting',limit='16',trainer='vrij']=process.argv.slice(2);
assert.ok(out&&['meting','basis'].includes(mode)&&+limit>=0&&+limit<=26);
mkdirSync(out,{recursive:true});
const hash=data=>createHash('sha256').update(data).digest('hex');
const build=hash(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const rows=[];
function inject(code){
 for(const [marker,kind,values]of [
  ['seen.add(p.id);a.looked++;','verkenning','seller?.id,room,current.wageRoom,roles,active,later'],
  ['a.bids++;','positief','seller?.id,fee,deal.weekly,deal.years,deal.role,deal.fee,proposalFit']
 ]){
  assert.equal(code.split(marker).length,2,marker);
  code=code.replace(marker,marker+'globalThis.zoek49("'+kind+'",w,buyer,p,'+values+');');
 }
 return code;
}
const {world_career:C,world_market:M,world_deals:D}=await engine(undefined,undefined,mode==='meting'?inject:undefined);
const w=C.createWorld(trainer==='vrij'?null:trainer,23901);
if(trainer==='vrij')w.exact=true;
w.perHalf=20;
const record=(type,g,t,p,...data)=>rows.push([g.day,t.id,p.id,type,...data]);
function wrap(module,key,method){
 const old=module[key];assert.equal(typeof old,'function');
 module[key]=function(...args){
  const before=method(...args);
  const x=old.apply(this,args);before(x);
  return x;
 };
}
if(mode==='meting'){
 globalThis.zoek49=record;
 wrap(D,'aiDeal',(g,t,p,s,now,relief,flags,fee,report,review,years)=>{
  const prior=[s?.id,now,fee,report?.profile,report?.confidence,years];
  return d=>record('gesprek',g,t,p,...prior,d?.weekly,d?.years,d?.role,d?.fee,review?.rejection,review?.proposedWeekly,review?.proposedSigning,review?.duration);
 });
 wrap(M,'hold28',(g,t,b)=>held=>record('bod',g,t,b.p,b.seller?.id,b.fee,b.deal.weekly,b.deal.years,b.deal.role,b.deal.fee,held));
 wrap(D,'sign17',(p,t,g,d)=>()=>{if(g===w)record('handtekening',g,t,p,d.weekly,d.years,d.role,d.fee)});
}
const clubs=Object.fromEntries(Object.values(w.teams).map(t=>[t.id,t.name]));
const days=[];
for(let day=0;day<=+limit;day++){
 assert.equal(w.day,day);
 const before=process.cpuUsage();
 C.advance(w,{until:day,stop:false});
 const time=process.cpuUsage(before);
 assert.equal(w.day,day+1);
 const info={day,hash:hash(JSON.stringify(w)),moves:w.moves,looked:w.globe20.activity.looked,positive:w.globe20.activity.bids};
 days.push(info);
 console.log(JSON.stringify({...info,ms:Math.round((time.user+time.system)/1000),rows:rows.length}));
}
const data={build,seed:w.seed,trainer,days,clubs};
if(mode==='meting'){
 assert.equal(rows.filter(x=>x[3]==='verkenning').length,days.at(-1).looked);
 assert.equal(rows.filter(x=>x[3]==='positief').length,days.at(-1).positive);
 const moves=w.globe20.transfers.filter(m=>m[0]===w.year).map(m=>m.slice(0,8));
 writeFileSync(join(out,'waarnemingen.json.gz'),gzipSync(JSON.stringify({rows,moves})));
}
writeFileSync(join(out,mode+'.json'),JSON.stringify(data,null,1)+'\n');
