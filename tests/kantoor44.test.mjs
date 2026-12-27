import {test} from 'node:test';
import assert from 'node:assert/strict';
import {engine} from './bundle.mjs';
import {openingO42} from './openingO42.mjs';
globalThis.window={addEventListener(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.document={addEventListener(){},documentElement:{classList:{toggle(){}}}};
globalThis.location=new URL('https://localhost/');
const {world_storage:S}=await engine('ui/game.js','ui/month.js');
const {world_career:C,world_deals:D,world_finance:F,world_recruitment:R,talent29:T}=await engine();
const sample=C.createWorld('c0',23901);

test('Vervanging van de gemachtigde op de antwoorddag, ander kantoor en herladen van het concept',()=>{
 const w=structuredClone(sample),t=w.teams.c95,id='p1gmrbub-1';
 t.owner20='Consortium';
 const price=D.shareQuote22(w,t,51).ask;
 D.payPrivate21(w,price+6500,'Loopbaan','c1');
 D.tradeOwner21(w,t,51,price);
 w.day=1;C.academy14.open(w);
 t.cash=2479;
 const p=T.list(w,t).find(x=>x.id===id);
 assert.ok(T.delegate42(w,t,true));
 assert.equal(T.offer(w,t,t,p,5.75,2,true),'');
 w.day=p.race29.due;
 const prior=t.boss20.id;
 const selected=D.ownerCandidates21(w,t).find(x=>!x.reason&&x.id!==prior);
 assert.ok(selected);
 const result=D.offerOwner21(w,t,selected.id,selected.pay,selected.freedom);
 assert.match(result,/Aangesteld/);
 assert.equal(t.boss20.id,selected.id);
 assert.ok(!T.delegated42(w,t));
 assert.equal(w.club,'c0');
 const report=p.race29?.offers?.[0];
 assert.ok(report&&T.approval42(w,t,report));
 assert.ok(T.delegate42(w,t,true));
 assert.ok(T.pending42(w,t,p));
 const locked=JSON.stringify(w);
 for(const sign of [false,true]){
  const v=JSON.parse(locked),team=v.teams.c95,y=T.list(v,team).find(x=>x.id===id);
  const a=v.teams.c0.cash,opening=team.cash;
  assert.ok(S.validWorld(v));
  assert.ok(T.approval42(v,team,y.race29.offers[0]));
  if(sign)assert.equal(T.offer(D.office42(v,team),team,team,y,report.weekly,report.years),'');
  else T.finishReplies42(v);
  assert.equal(team.roster.includes(y),sign);
  assert.equal(opening>team.cash,sign);
  assert.equal(v.teams.c0.cash,a);
  assert.ok(S.validWorld(v));
  console.log({day:v.day,employer:v.teams.c0.name,owner:team.name,prior,now:team.boss20.id,player:y.name,sign,opening,after:team.cash});
 }
});

test('Verschillende besturen met dezelfde twee echte onderhandelingen. Wachten, verplichting en betaaldag apart',()=>{
 const w=structuredClone(sample),t=w.teams.c23;
 t.cash=235.599;
 const people=openingO42(w,'pulvodp-0','p1xgjdmm-0');
 const options=people.map(p=>{
  const report=R.report9(w,t,p),deal=D.aiDeal(w,t,p,null,0,0,null,0,report);
  assert.ok(deal.willing);
  return {p,report,deal};
 });
 const opening=t.cash,views=[];
 for(const [finance,risk,immediate] of [[.05,.95,.9],[.95,.05,.1],[.5,.5,.1]]){
  Object.assign(t.board20,{finance,risk,immediate});
  for(const arrears of [0,opening]){
   t.playerDue11=arrears;
   const need=R.recruitmentNeed(t,R.view14(w,t));
   const score=options.map(({p,report,deal})=>{
    const sport=R.recruitScore(t,report,0,need);
    const v=R.strategy42(w,t,report,need,sport,{deal,fee:0});
    const budget=F.commitment42(w,t,p,deal);
    return {player:p.name,score:v.score,weekly:deal.weekly,signing:deal.fee,hard:!!budget.hard,permitted:budget.ok};
   });
   const preferred=score.filter(x=>x.score>0&&x.permitted).sort((a,b)=>b.score-a.score)[0]?.player||'wachten';
   console.log(JSON.stringify({finance,risk,immediate,arrears,score,preferred}));
   if(arrears)assert.ok(score.every(x=>x.hard||!x.permitted));
   else views.push(preferred);
   assert.equal(t.cash,opening);
  }
 }
 assert.ok(new Set(views).size>=2);
});
