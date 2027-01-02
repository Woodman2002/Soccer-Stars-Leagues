import assert from 'node:assert/strict';
import {test} from 'node:test';
import {engine} from './bundle.mjs';
import {oudeBeginstand} from './beginstand.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_career:C,world_deals:D,world_finance:F,core_players:Q}=await engine();
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
function inputs(w){
 // Use the original world’s IDs and starting ratings, including clubs
 // replaced in later editions. The current manager may already differ.
 assert.equal(Object.keys(w.teams).length,272);
 return new Map(Object.entries(w.teams).map(([id,t])=>{
  assert.equal(t.id,id);
  assert.ok(Number.isFinite(t.rating));
  return [t,F.openingBasis42(w,t,Q.teamFrom(t,w.seed,0,false).manager)];
 }));
}
test('De eerste loonraming gebruikt de vaststaande duur, ook als het weekloon op meerdere ingangsdata gelijk is',()=>{
 const init=D.init17;
 for(const seed of [23901,23904]){
  const ages=new Map();
  D.init17=function(w,legacy,history){
   if(history)for(const t of Object.values(w.teams))for(const p of t.roster)ages.set(p.id,history.get(p));
   return init.apply(this,arguments);
  };
  let w;
  try{w=C.createWorld(null,seed)}finally{D.init17=init}
  const saved=JSON.parse(JSON.stringify(w));
  assert.ok(S.validWorld(saved));
  const budgets=inputs(saved),result=F.openingAccounts42(saved,budgets);
  let ambiguous=0;
  for(const [t,a]of result){
   assert.equal(t.cash,a.cash);
   for(const p of t.roster){
    assert.equal(p.openingElapsed49,ages.get(p.id));
    assert.ok(p.openingElapsed49+p.contract<=4&&p.age-p.openingElapsed49>=17);
    const options=[];
    for(let i=0;i<=Math.min(p.age-17,4-p.contract);i++)
     if(D.initialWage12(t,p,p.mood17.role,i)===p.week17)options.push(i);
    assert.ok(options.includes(p.openingElapsed49));
    if(options.length>1)ambiguous++;
   }
  }
  assert.ok(ambiguous>0);
  // An independent calculation leaves only the date that was used
  // when generating each salary. No other candidate may change money.
  const formula=D.initialWage12;
  D.initialWage12=(t,p,role,y)=>ages.get(p.id)===y?formula(t,p,role,y):NaN;
  try{
   const independent=F.openingAccounts42(saved,budgets);
   for(const [t,a]of independent)assert.deepEqual(a,result.get(t));
  }finally{D.initialWage12=formula}
 }
});
test('Een bestaande start kan zonder looptijd laden. Een naslagberekening past geen eerder opgeslagen saldo of contract aan',()=>{
 const old=oudeBeginstand(23901);
 assert.ok(S.validWorld(old));
 for(const t of Object.values(old.teams))for(const p of t.roster)assert.equal(p.openingElapsed49,undefined);
 const snapshot=JSON.stringify(old);
 const a=F.openingAccounts42(old,inputs(old));
 assert.equal(a.size,272);
 assert.equal(JSON.stringify(old),snapshot);
 const p=old.teams.c0.roster[0];
 for(const invalid of [-1,.5,4,'1']){
  p.openingElapsed49=invalid;
  assert.equal(S.validWorld(old),false);
 }
 delete p.openingElapsed49;
 assert.ok(S.validWorld(old));
});
