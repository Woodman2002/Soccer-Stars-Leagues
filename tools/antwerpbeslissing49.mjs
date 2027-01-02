// Meet de bestaande markt, zonder eigen kandidaten toe te voegen.
// Controleer elke geobserveerde dag tegen de ongewijzigde spelwereld.
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const site=process.env.SSL_SITE||'dist/site';
const sha=x=>createHash('sha256').update(x).digest('hex');
const hash=w=>sha(JSON.stringify(w));
const build=sha(file(site+'/world/game-worker.js'));
const seed=23901;
const euro=x=>x==null?null:Math.round(1000*x);
function addObservers(source){
 for(const [marker,action,before=false] of [
  ['if(!mandate14(w,buyer))return;', 'gestart', true],
  ['if(!mandate14(w,buyer))return;', 'mandaat'],
  ['const watch=mid&&watchCover42(w,buyer);','bevoegd'],
  ['if(!active&&!later&&!calls)return;', 'actief'],
  ['seen.add(p.id);a.looked++;', 'bekeken'],
  ['const bids=loans.shortlist(buyer,current,nowNeed,day,promotion);','huur'],
  ['orders.set(buyer,{...day,discussed:new Set(bids.map(x=>x.p.id))});','huurEerst'],
  ['a.bids++;', 'positief']
 ]){
  assert.equal(source.split(marker).length,2,marker);
  const extra=action==='huur'?',bids.length':action==='positief'?',1,p':"";
  const added='globalThis.observeClub49(buyer,"'+action+'"'+extra+');';
  source=source.replace(marker,before?added+marker:marker+added);
 }
 // Meet alleen met de oorspronkelijke woorden rond het besluit.
 const markers=[
  ['if(!searchNow&&!prepare&&!calls)return;', 'if(!searchNow&&!prepare&&!calls){globalThis.observeClub49(buyer,"nietGepland");return}'],
  ['if(!active&&!later&&!calls)return;', 'if(!active&&!later&&!calls){globalThis.observeClub49(buyer,"geenInitiatief");return}'],
  ['-pending-reserve<now){review.rejection=', '-pending-reserve<now){globalThis.observeClub49(buyer,seller?"teDuur":"vrijeKas");review.rejection='],
  ['const contribution=observed===report?fit0:', 'globalThis.observeClub49(buyer,"voorstelruimte");const contribution=observed===report?fit0:'],
  ['if(budget<deal.fee+weeks*deal.weekly){review.rejection=', 'if(budget<deal.fee+weeks*deal.weekly){globalThis.observeClub49(buyer,"loonruimte");review.rejection='],
  ['if(!(proposalFit>0)){', 'if(!(proposalFit>0)){globalThis.observeClub49(buyer,Number.isFinite(proposalFit)?"afweging":"dekking");']
 ];
 for(const [marker,added] of markers){
  assert.equal(source.split(marker).length,2,marker);
  source=source.replace(marker,added);
 }
 return source;
}
function watch(module,key,read){
 const execute=module[key];
 module[key]=function(...args){
  const value=execute.apply(this,args);
  read(args,value);
  return value;
 };
}
async function run(user,observe){
 const {world_career:C,world_market:M,world_deals:D,world_licence:V}=await engine(undefined,undefined,
  observe?addObservers:undefined);
 const w=C.createWorld(user,seed);
 w.perHalf=20;
 assert.equal(!w.unemployed20?w.club:null,user);
 const start=hash(w);
 const log={},register=[];
 for(const t of Object.values(w.teams)){
  log[t.id]={id:t.id,naam:t.name,rol:user===t.id?'gebruiker':'club',kas:euro(t.cash),spelers:t.roster.length,
   gestart:0,mandaat:0,bevoegd:0,actief:0,bekeken:0,gesprek:0,akkoord:0,positief:0,huur:0,huurEerst:0,bod:0};
 }
 if(observe){
  globalThis.observeClub49=(t,k,n=1,p)=>{
   log[t.id][k]=(log[t.id][k]||0)+n;
   if(k==='gestart')log[t.id].verbod=V.banned(t,w.year);
   if(p&&t.id==='c211')register.push([k,p.id,p.name]);
  };
  watch(D,'aiDeal',([,t,p,,,,,,,review],deal)=>{
   const record=log[t.id];
   if(!record)return;
   record.gesprek++;
   if(deal)record.akkoord++;
   if(t.id==='c211')register.push(['gesprek',p.id,p.name,!!deal,review?.rejection,euro(deal?.weekly)]);
  });
  watch(M,'hold28',([,t,b],held)=>{
   if(!log[t.id]){assert.match(t.id,/^ext/);return}
   log[t.id].bod++;
   if(t.id==='c211')register.push(['bod',b.p.id,b.p.name,held,euro(b.deal.weekly),euro(b.deal.fee)]);
  });
 }
 C.advance(w,{until:0,stop:false});
 assert.equal(w.day,1);
 const fingerprint={build,seed,user,start,slot:hash(w)};
 if(!observe)return fingerprint;
 const clubs=Object.values(log);
 assert.equal(clubs.length,272);
 assert.equal(clubs.reduce((s,x)=>s+x.bekeken,0),w.globe20.activity.looked);
 assert.equal(clubs.reduce((s,x)=>s+x.positief,0),w.globe20.activity.bids);
 const moves=w.globe20.transfers.filter(x=>x[0]===w.year&&x[1]===0);
 for(const x of clubs){
  x.aankomst=moves.filter(v=>v[5]===x.id).map(v=>[v[2],v[7]]);
  x.lopend=(w.tenders28||[]).filter(v=>v.buyer===x.id).map(v=>[v.id,v.due]);
 }
 return {fingerprint,clubs,register};
}
for(const user of [null,'c211']){
 const report=await run(user,true);
 const control=await run(user,false);
 assert.deepEqual(report.fingerprint,control);
 console.log(JSON.stringify(report));
}
