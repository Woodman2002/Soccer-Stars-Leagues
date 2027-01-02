import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';

// Only observe which players are reviewed and which choices are compared.
// Do not change their order, add alternative contacts or repeat a rejection.
let log;
globalThis.meetGroepen49={
  lead:(t,p,s)=>log.leads.push([t.id,p.id,s?.id??'free']),
  talk:(t,p,s)=>log.loans.push([t.id,p.id,s.id]),
  options:(t,bids,choices)=>log.desks.push([t.id,
    bids.map(x=>[x.p.id,x.score,x.fee,x.share,x.pact.goal]),
    choices.map(x=>[x.p.id,x.seller?.id??'free',x.fit,x.fee,x.deal.weekly])])
};
const {world_career:C}=await engine('world/game-worker.js',undefined,code=>{
  // A new dossier field must not disable observation of a real conversation.
  const calls=code.match(/function discuss\(buyer,depth,need,\{p,t,prospect(?:,\w+)*\},options,promotion\)\{/g);
  assert.equal(calls?.length,1);
  for(const [marker,after] of [
    ['seen.add(p.id);a.looked++;','lead(buyer,p,seller)'],
    [calls[0],'talk(buyer,p,t)'],
    ['const bids=loans.shortlist(buyer,current,nowNeed,day,promotion);','options(buyer,bids,choices)']
  ]){
    assert.equal(code.split(marker).length,2,marker);
    code=code.replace(marker,marker+'globalThis.meetGroepen49.'+after+';');
  }
  return code;
});
const group=n=>Number(n>=55)+Number(n>=70)+Number(n>=85);
const run=(start,alter)=>{
  const w=structuredClone(start);
  log={leads:[],loans:[],desks:[]};
  const teams=Object.values(w.teams);
  if(alter)for(const t of teams){
    const was=group(t.rating);
    t.rating=[85,70,69,54][was];
    assert.notEqual(group(t.rating),was);
  }
  C.advance(w,{until:0,stop:false});
  assert.equal(w.day,1);
  // No grouping labels in the comparison. Include every club, even the
  // ones without proposals or new players, plus the free and foreign pool.
  const snapshot=t=>[t.cash,t.roster.map(p=>[p.id,p.contract,p.week17,p.loan])];
  return {...log,signed:w.globe20.transfers,clubs:teams.map(snapshot),
    foreign:Object.values(w.globe20.nations).map(n=>n.depth21?.map(p=>[p.id,p.contract,p.week17])),
    free:w.free.map(p=>p.id),pending:[w.offers,w.otherBids14?.offers,w.crossBids42,w.rentRequests49]};
};
test('Andere beginratings na het aanmaken van de carrière. Eén echte AI-marktdag houdt dezelfde gesprekken en afspraken',()=>{
  const start=C.createWorld(null,23901);
  const a=run(start,false),b=run(start,true);
  const free=a.leads.filter(x=>x[2]==='free'),loans=a.signed.filter(x=>x[7]==='Huur'),signings=a.signed.filter(x=>x[4]==='free');
  const groupCounts=[0,0,0,0];
  for(const t of Object.values(start.teams))groupCounts[group(t.rating)]++;
  assert.ok(groupCounts.every(n=>n>0));
  assert.ok(a.loans.length&&free.length&&loans.length&&signings.length);
  for(const key of Object.keys(a))assert.deepEqual(a[key],b[key],key);
  console.log({groupCounts,clubs:a.clubs.length,leads:a.leads.length,free:free.length,
    talks:a.loans.length,desks:a.desks.length,loans:loans.length,freeMoves:signings.length,
    competing:a.desks.filter(([,bids,choices])=>bids.length&&choices.length).length,
    both:a.desks.filter(([,bids,choices])=>bids.length&&choices.some(x=>x[1]==='free')).length});
  const alternatives=a.desks.filter(([,bids,choices])=>bids.length&&choices.some(x=>x[1]==='free'));
  assert.ok(alternatives.length>0);
  const roster=[...Object.values(start.teams).flatMap(t=>t.roster),...start.free];
  const name=id=>roster.find(p=>p.id===id)?.name;
  console.log(JSON.stringify(alternatives.map(([id,[b],[c]])=>[id,start.teams[id].name,
    name(b[0]),b[1],name(c[0]),c[1],c[2],a.signed.find(x=>x[5]===id)?.[3]])));
  console.log(JSON.stringify(a.signed));
});
