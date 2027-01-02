// Read-only follow-up on a trusted decision run. Values in the output are
// whole euros unless the field names a date, an identifier, a year or a role.
import {readFileSync,createReadStream} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync,createGunzip} from 'node:zlib';
import {createInterface} from 'node:readline';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const [dir,start='1',...ids]=process.argv.slice(2);
assert.ok(dir&&ids.length,'node tools/divisiewissel49.mjs MAP_SIMULATIE SEIZOEN CLUBID ...');
const year=+start,worker=process.env.SSL_SITE||'dist/site';
const version=createHash('sha256').update(readFileSync(worker+'/world/game-worker.js')).digest('hex');
const eur=n=>n==null?null:Math.round(n*1000);
const {world_finance:F,core_players:P}=await engine();
const out=r=>console.log(JSON.stringify(r));
const first=new Map(),initial=new Map(),names=new Map(),latest=new Map();
for(const [season,day]of [[year,'172-close'],...[0,17,19,22,27].map(d=>[year+1,d])]){
 const save=deserialize(gunzipSync(readFileSync(dir+'/before-'+season+'-'+day+'.v8.gz')));
 assert.equal(save.build,version);
 const w=save.w;
 assert.equal(w.year,season);assert.equal(w.day,parseInt(day));assert.ok(w.unemployed20&&!w.coach&&!w.owner21?.active);
 for(const id of ids){
  const t=w.teams[id],o=F.wagePlan10(w,t),q=F.settlement(w,t),b=t.ledger;
  const roster=t.roster.map(p=>({id:p.id,naam:p.name,week:eur(P.wage(p)),jaren:p.contract,huur:p.loan?.owner,
    aanpassing:!!p.terms20?.adjust,promotie:eur(p.terms20?.promotion||0),degradatie:eur(p.terms20?.dropPrice42||0),afkoop:eur(p.exit20||0)}));
  for(const p of roster)names.set(p.id,p.naam);
  const old=first.get(id);
  if(season===year)first.set(id,roster);
  if(day===0){
   initial.set(id,roster);
   assert.equal(b.year,year);
   assert.equal(eur(b.closing),eur(t.cash),'Nieuwe opening '+id);
   for(const p of roster){
    const was=old.find(r=>r.id===p.id);
    // Expiring agreements, different terms, a new signing and a loan
    // are not evidence of an adjustment under a continued agreement.
    if(!was||p.huur||was.huur||was.jaren!==p.jaren+1||was.aanpassing!==p.aanpassing)continue;
    const change=!was.aanpassing?0:Math.sign(b.division-t.division);
    assert.equal(p.week,Math.round(was.week*(100+12*change)/100),t.name+' · '+p.naam);
    if(was.degradatie&&t.division>b.division)assert.equal(p.afkoop,was.degradatie);
   }
  }
  if(day===27)latest.set(id,roster);
  out({club:t.name,id,jaar:season,dag:w.day,klasse:t.division+1,kas:eur(t.cash),rechten:eur(q.rights),
   locatie:eur(q.venue42),exploitatie:eur(q.operating),onderhoud:eur(q.maintenance),kaartenraming:eur(F.gatePlan41(w,t)),
   kaartontvangst:t.commerce9?.year===season?eur(t.commerce9.money):0,sponsorcontract:t.sponsor42?.signed?.year,
   sponsorvast:eur(F.guaranteedSponsor11(w,t)),sponsorontvangen:eur(F.paidSponsor11(w,t)),loon:eur(52*o.weekly),
   ruimte:eur(o.capacity),wissel:day===0?eur(b.transition):undefined,eindstand:day===0?eur(b.merit):undefined,
   aankoop:eur(t.flows?.signings||0),verkoop:eur(t.flows?.sales||0),tekengeld:eur(t.flows?.fees||0),
   spelers:roster.length,contracten:day===0||day===27||season===year?roster:undefined});
 }
}
for(const id of ids){
 const old=first.get(id),open=initial.get(id),last=latest.get(id);
 const difference=(a,b)=>a.filter(x=>!b.some(y=>y.id===x.id)).map(x=>x.naam);
 out({id,jaar:year+1,vertrek_slot:difference(old,open),nieuw_open:difference(open,old),
      vertrek_daarna:difference(open,last),nieuw_daarna:difference(last,open)});
}
const decisions=['pre-arrival','retention','renewal','signed','transfer-proposal'];
const rows=createInterface({input:createReadStream(dir+'/season-'+(year+1)+'-events.jsonl.gz').pipe(createGunzip()),crlfDelay:Infinity});
let last=-1,seen=0;
for await(const line of rows){
 const r=JSON.parse(line);
 if(r.year!==year+1)continue;
 last=r.day;if(last>=27)break;
 if(!(ids.includes(r.club)||ids.includes(r.prior))||!decisions.includes(r.event))continue;
 seen++;
 out({id:r.club,jaar:r.year,dag:r.day,besluit:r.event,speler:r.player,naam:names.get(r.player),van:r.prior,kas:eur(r.cash),
  achterstand:eur(r.arrears),behouden:r.retain,vertrek:r.exit,aanvaard:r.accepted,ingeschreven:r.registered,
  voorcontract:r.signed,prijs:eur(r.fee),teken:eur(r.signing),oud:eur(r.previous),nieuw:eur(r.weekly),jaren:r.years,rol:r.role});
}
assert.ok(last>=26&&seen,'Controleer het besluitenbestand');
