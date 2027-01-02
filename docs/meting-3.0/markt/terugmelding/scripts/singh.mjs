import {open} from './opening.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const digest=s=>createHash('sha256').update(JSON.stringify(s)).digest('hex');
for(const rev of process.argv.length>2?process.argv.slice(2):['6ec28b8','a654648']){
 const {D,M,R,X,P,w:original,C}=await open(rev);
 const recent=rev.startsWith('controle');
 const source=recent?(await import('./'+rev+'/free-fixture42.mjs')).freeWorld(C,23901):original;
 for(const isolated of recent?[false,true]:[false]){
 for(const situation of ['live','expired','underpaid','unfunded','none']){
  // Gebaseerd op a654648:tests/free-agent42.test.mjs, met controle van de daadwerkelijke heroverweging.
  const w=structuredClone(source);w.day=51;
  const me=w.teams.c0,t=w.teams.c1,p=w.free.find(x=>x.id==='ppjdhza-4');
  assert.equal(p.name,'Finn Singh');
  const terms=D.proposal(w,me,p,null,3);
  P.follow28(w,t,p,R.plans14(w,t),2);
  if(isolated)for(const x of t.roster)x.contract=3;
  if(situation!=='none')assert.ok(M.offer(w,'free',p.id,0,3,0,terms.role,D.euros17(terms.weekly*1.1)));
  if(situation==='expired')w.follow28[p.id][t.id]=w.day-1;
  if(situation==='unfunded')me.cash=-1;
  if(situation==='underpaid')w.offers[0].week17=.001;
  const offers=w.offers||[];
  const valid=!!(offers.length&&M.standing14(w,me,offers[0],p));
  const contact=w.follow28[p.id][t.id]>=w.day;
  const planned=R.attention14(w,t,'markt');
  const callback=R.responses42?!!R.responses42(w)?.get(t.id)?.includes(p):null;
  const watch={rev,...(recent?{isolated}:{}),situation,player:p.name,from:me.name,to:t.name,valid,contact,planned,callback,lookup:0,terms:0,eligible:0,proposal:0};
  const restore=[];
  for(const [desk,key,index,name]of [[P,'follow28',2,'lookup'],[D,'aiDeal',2,'terms'],[M,'hold28',2,'proposal']]){
   const f=desk[key];restore.push(()=>desk[key]=f);
   desk[key]=function(...args){
    const value=f.apply(this,args);
    if((args[index]===p||args[index]?.p===p)&&args[1]===t){watch[name]++;if(name==='terms'&&value)watch.eligible++}
    return value;
   };
  }
  const go=v=>R.recruitBetweenSeasons(v,X.random(X.hash([w.seed,w.year,w.day,'transfers'].join('/'))),true);
  const control=structuredClone(w);go(w);for(const back of restore)back();go(control);
  assert.equal(digest(w),digest(control));
  console.log(JSON.stringify({...watch,hash:digest(w)}));
 }
}
}
