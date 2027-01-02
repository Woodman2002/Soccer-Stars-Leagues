// Controle op de werkelijke transacties tot na de inschrijving.
// De twee oude reeksen worden alleen ingelezen. Geen aangepaste worker.
import {readFileSync as read, writeFileSync as save} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync as unpack} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [archive,site,out]=process.argv.slice(2);
assert.ok(archive&&site&&out,'SIMULATIE SITE UIT');
const hash=x=>createHash('sha256').update(x).digest('hex');
const build=hash(read(site+'/world/game-worker.js'));
const round=hash(read(site+'/world/game-round.js'));
const money=x=>Math.round((x||0)*1000);
const checks=[];
function get(year,day){
 const path=archive+'/before-'+year+'-'+day+'.v8.gz';
 const raw=read(path);
 const data=deserialize(unpack(raw)),w=data.w;
 assert.deepEqual([data.build,data.roundBuild,w.day,w.year,w.exact,w.perHalf,w.seed],[build,round,day,year,true,20,23901]);
 checks.push({year,day,source:hash(raw)});
 return w;
}
const books=[],entries=[],roles=[];
for(const [year,id]of [[2,'c178'],[4,'c271']]){
 let initial;
 for(const day of [0,17,19]){
  const w=get(year,day);
  const t=w.teams[id];
  const roster=t.roster.map(x=>x.id);
  if(!day)initial=new Set(roster);
  const f=t.flows||{};
  books.push({year,id,club:t.name,day,roster:t.roster.length,cash:money(t.cash),owed:money((t.playerDue11||0)+(t.salaryDue22||0)),
   entered:day===19?Number(!t.pending22):null,watch:t.watch11?.level||0,sales:money(f.sales),paid:money(f.signings),
   intake:money(f.academyFee29),service:money(f.coach21),fixed:money(f.fixed11),licence:money(f.licence9),
   loan:money(f.loan20),credit:money(f.principal20),owner:money(f.investor),pay:money(f.playerPaid11),fee:money(f.fees)});
  if(day!==19)continue;
  const moves=w.globe20.transfers.filter(x=>x[0]===year&&x[1]<day&&(x[4]===id||x[5]===id));
  for(const [y,date,player,name,left,right,fee,type]of moves.reverse()){
   const from=w.teams[left],to=w.teams[right];
   entries.push({year,id,club:t.name,day:date,player,name,from:from?.name||left,to:to?.name||right,
    type,price:money(fee),direction:left===id?'uit':'in',before:date<17?1:0});
  }
  for(const p of t.roster){
   const kind=moves.find(x=>x[5]===id&&x[2]===p.id)?.[7];
   roles.push({year,id,club:t.name,player:p.id,name:p.name,from:initial.has(p.id)?'eigen opening':kind||'andere instroom',
    age:p.age,wage:money(p.week17),loan:!!p.loan,contract:p.contract,
    events:p.life20?.events?.filter(x=>x[0]===year&&x[1]<=18)});
  }
 }
}
save(out,JSON.stringify({seed:23901,build,round,books,entries,roles,checks},null,2)+'\n');
