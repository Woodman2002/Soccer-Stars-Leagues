// Meet vanaf een bestaande ochtend. Wijzig geen voorwaarden, loting of besluit.
import {readFileSync as file} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
const [point,...clubs]=process.argv.slice(2);
assert.ok(point&&clubs.length,'Geef de ochtend en minstens één club op.');
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(file((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js'));
const bytes=file(point),{w,build:previous}=deserialize(unpack(bytes));
assert.ok(w.unemployed20&&w.day===0);
const calls=[];
const mark="const answer=proposal(w,buyer,p,t,2,undefined,'loan');";
globalThis.loanCheck49=(day,id,p,t,answer)=>{if(clubs.includes(id))calls.push([day,id,p.name,t.name,!!answer?.willing])};
const {world_career:C,world_competitions:K,world_licence:V,world_finance:F,talent29:Y}=await engine(undefined,undefined,s=>{
 assert.equal(s.split(mark).length,2);
 return s.replace(mark,mark+'globalThis.loanCheck49(w.day,buyer.id,p,t,answer);');
});
const asEuro=n=>Math.round(n*1000);
console.log(JSON.stringify({build,previous,source:hash(bytes),year:w.year,seed:w.seed,half:w.perHalf}));
for(let day=0;day<=19;day++){
 assert.equal(w.day,day);
 for(const id of clubs){
  const t=w.teams[id],q=V.report11(w,t),bank=F.agree11(w,t);
  const loans=V.permit11(w,t,'loan',0,0);
  const youth=Y.list(w,t).map(p=>[p.name,Y.blocked(w,t,t,p,Y.ask(w,t,t,p))||'']);
  console.log(JSON.stringify({day,id,name:t.name,cash:asEuro(t.cash),owed:asEuro((t.playerDue11||0)+(t.salaryDue22||0)),
   count:t.roster.length,short:K.registrationGap42(w,t),pending:!!t.pending22,closed:w.registered42===w.year,
   ban:V.banned(t,w.year),level:q.level,active:t.watch11?.level||0,loan:loans.reason,plan:bank.ok?'':bank.reason,youth,
   calls:calls.filter(x=>x[1]===id),trades:w.deals.filter(x=>x.year===w.year&&(x.from===id||x.to===id))}));
 }
 calls.length=0;
 if(day<19)C.advance(w,{until:day,stop:false});
}
console.log(JSON.stringify({end:hash(JSON.stringify(w))}));
