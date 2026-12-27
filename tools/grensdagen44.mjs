import {engine} from '../tests/bundle.mjs';
const {core_random:X,world_career:C,world_market:M,world_deals:D,world_prices:P,world_recruitment:R,world_abroad:B,world_finance:F,world_competitions:K,world_loans:L,core_players:Y}=await engine();
const w=C.createWorld('c0',23901),t=w.teams.c0,s=w.teams.c1,b=B.employer42(w,'extBRA');


import assert from 'node:assert/strict';
w.day=17; K.registration22(w);w.registered42=w.year;
for(const d of [18,21,26,27,85,86,163,164,171,172]){
 const v=structuredClone(w);v.day=d;v.club=null;v.unemployed20=true;
 for(let i=0;i<16;i++){
  const h=v.teams['c'+i];
  h.cash=[-200,0,3,20000][i%4];
  h.roster.splice(4+(Math.floor(i/4)%4));
  v.globe20.bills.push({year:v.year,day:d+1,to:'c31',from:h.id,amount:3000});
 }
 v.teams.c31.cash=200000;
 const r=X.random(X.hash([v.seed,v.year,d,'transfers'].join('/')));
 const start=performance.now();
 B.migrate42(v);B.activate42(v);B.buyers42(v);
 D.planWindow20(v);
 const choices=R.recruitBetweenSeasons(v,r,true);
 M.settleOffers(v);D.ownerDay22(v);M.resolve28(v);
 B.settle42(v);M.resolve28(v,true);
 const rosters=Object.values(v.teams).flatMap(h=>h.roster.map(p=>p.id));
 assert.equal(rosters.length,new Set(rosters).size);
 assert(Object.values(v.teams).every(h=>Number.isFinite(h.cash)));
 function unique(items){const keys=(items||[]).map(o=>[o.buyer??o.to,o.id].join('/'));assert.equal(keys.length,new Set(keys).size);}
 unique(v.crossBids42);unique(v.preBids42);unique(v.tenders28);
 console.log(JSON.stringify({d,ms:Math.round(performance.now()-start),looked:v.globe20.activity.looked,choices:choices?.size,pre:v.preBids42?.length||0,cross:v.crossBids42?.length||0,tender:v.tenders28?.length||0,ids:rosters.length}));
}
