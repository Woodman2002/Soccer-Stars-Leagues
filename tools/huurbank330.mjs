// Meet voorstellen met een onderhandelingswaarde vóór een ondertekening.
// Per voorstel wordt alleen het kwaliteitsverlies van de bezette bank gevarieerd.
// De tegenproef legt geen bod op tafel en wijzigt geen speltoestand.
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';
import {readFileSync as file} from 'node:fs';
import {createHash} from 'node:crypto';
const site=process.env.SSL_SITE||'dist/site';
const seed=Number(process.argv[2]||23901);
const build=createHash('sha256').update(file(site+'/world/game-worker.js')).digest('hex');
const {world_career:C,world_loans:L,world_deals:D,core_players:Q}=await engine();
const w=C.createWorld(null,seed),original=L.offer27,records=new Map(),interests=new Set();
w.exact=true;w.perHalf=20;
L.offer27=function(world,t,b,p,share,option,custom,side,review){
 const agreed=original(...arguments);
 if(!review?.pathway||side||world!==w)return agreed;
 const key=[w.day,t.id,b.id,p.id].join('/');
 interests.add(key);
 const a=review.pathway;
 if(!a.benchQuality49||!Number.isFinite(agreed.ownerValue))return agreed;
 const scrutiny=D.recoverySale11(w,t)?1-review.a.risk:1;
 const without={...a,needNow:a.needNow-a.benchQuality49*scrutiny};
 const other=original(w,t,b,p,share,option,custom,side,{...review,pathway:without});
 assert.equal(agreed.preference,other.preference);
 assert.equal(agreed.tenantValue,other.tenantValue);
 assert(agreed.ownerValue<=other.ownerValue&&(!agreed.ok||other.ok));
 const changes=agreed.ok!==other.ok;
 const row=records.get(key);
 if(!row||changes&&!row.changes){
  records.set(key,{key,owner:t.name,buyer:b.name,player:p.name,rating:Q.overall(p),
   otherPlayers:t.roster.filter(x=>x!==p).map(Q.overall).sort((a,b)=>b-a),
   duration:p.contract===1?L.halfLoanEnd42(w):null,share,option,goal:agreed.goal,rights:agreed.rights,
   risk:a.benchQuality49,shortage:a.shortage,bench:a.benchRisk,with:agreed.ownerValue,
   without:other.ownerValue,changes,reason:changes?agreed.reason:undefined});
 }
 return agreed;
};
for(const until of [0,6,16,17,26]){
 C.advance(w,{until,stop:false});
 assert.equal(w.day,until+1);
}
const teams=Object.values(w.teams);
const active=teams.flatMap(t=>t.roster.filter(p=>p.loan).map(p=>[p.loan.start,p.loan.owner,t.id,p.id].join('/')));
const rows=Array.from(records.values());
const summary={seed,build,discussions:interests.size,affected:rows.length,different:rows.filter(x=>x.changes).length,
  changedButSigned:rows.filter(x=>x.changes&&active.includes(x.key)).length,active:active.length,
  four:teams.filter(t=>t.roster.filter(p=>p.loan).length>=4).map(t=>t.name),
  thin:teams.filter(t=>t.roster.filter(p=>p.contract>0&&p.coverSlot==null).length<7).map(t=>t.name)};
console.log(JSON.stringify({summary,rows,active}));
