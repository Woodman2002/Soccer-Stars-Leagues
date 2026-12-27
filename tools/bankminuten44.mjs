// One quote per actual bid in the interrupted first year. A quote cannot
// reproduce the other events between the start of the day and acceptance.
import {readFileSync as file} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {deserialize} from 'node:v8';
import assert from 'node:assert/strict';
import {engine} from '../tests/bundle.mjs';

const {world_recruitment:R,core_players:Q}=await engine();
const root=process.argv[2]||'../Onderzoek-2.44/poging3/sim-23901-20';
const worker=createHash('sha256').update(file(join(process.env.SSL_SITE||'dist/site','world/game-worker.js'))).digest('hex');
const original='4883fa33b2cca8df5ff458acffb5e568b1d5f3156cfe4fc52a135ebe8fe81412';
function load(day){
 const z=deserialize(gunzipSync(file(join(root,'before-1-'+day+'.v8.gz'))));
 assert.equal(z.build,original);
 const w=z.w;
 assert.equal(w.seed,23901);assert.equal(w.day,day);assert.equal(w.year,1);
 assert(w.exact&&w.unemployed20&&!w.coach&&!w.owner21?.active&&w.perHalf===20);
 return w;
}
const end=load(84);
const registry=new Map();
for(const t of Object.values(end.teams))for(const p of t.roster)registry.set(p.id,{p,club:t.id});
for(const n of Object.values(end.globe20.nations))for(const p of n.depth21||[])registry.set(p.id,{p,club:n.employer42?.id});
const transfers=end.globe20.transfers.filter(m=>m[1]<=26&&m[7]==='Transfer');
const records=gunzipSync(file(join(root,'season-1-events.jsonl.gz'))).toString().trim().split('\n')
 .filter(line=>line.includes('"event":"transfer-proposal"')).map(line=>JSON.parse(line)).filter(e=>e.year===1&&e.day<=26);
const cases=['p3s7s1e-5','pjk3x48-6','ppc0s4f-7','p1p9y2qp-6','p181qttd-6'];
const rows=[],missing=[];
const round=x=>Number.isFinite(x)?+x.toFixed(4):null;
const sum=(list,f)=>list.reduce((s,p)=>s+f(p),0);
for(const day of new Set(records.map(e=>e.day))){
 const w=load(day);
 for(const [,signed,id,name,s,t,fee] of transfers){
  const deal=records.filter(e=>e.player===id&&e.club===t&&e.prior===s&&e.day<=signed).at(-1);
  if(deal?.day!==day)continue;
  const T=w.teams[t],p=w.teams[s]?.roster.find(a=>a.id===id);
  if(!T||!p)continue;
  const snapshot=JSON.stringify([T,p]);
  const d=R.view14(w,T),n=R.recruitmentNeed(T,d),report=R.report9(w,T,p);
  const x=R.marginal42(T,report,n),sport=R.recruitScore(T,report,0,n);
  const {years,weekly,signing,role,split,sellOn}=deal;
  // Same price, wage, term and signing premium in both bundle versions.
  // Omit subsequent calls, other pending offers and discretionary weights.
  const offer={deal:{willing:true,years,weekly,fee:signing,role},fee,now:split?Math.ceil(fee/2):fee,sellOn};
  const grade=R.strategy42(w,T,report,n,sport,offer);
  const minutes=R.minutes42(w,T,report,role,'now');
  const {p:player,club}=registry.get(id);
  const eligible=club===t?player.mood17?.eligible:player.loan?.owner===t?player.loan.paused17?.eligible:null;
  const minutesAt=x=>sum((player.life20?.years||[]).filter(r=>r[0]===1&&r[1]===x),r=>r[4]);
  const actual=minutesAt(t);
  const row={id,koper:t,verkoper:s,club:T.name,klasse:T.division+1,speler:name,leeftijd:deal.age,dag:day,tekent:signed,
   koopsom:fee*1000,bod:deal.fee*1000,weekloon:Math.round(weekly*1000),premie:signing*1000,duur:years,rol:role,
   beschikbaar:d.ready42,groepsdoel:round(d.target),nu:round(n.coverPlan?.immediate||0),later:round(n.coverPlan?.future||0),
   inschrijving:n.coverPlan?.registration||0,plaats:x.rank+1,scout:Q.overall(report),vijfde:n.q,
   verwachte_duels:minutes.games,verwachte_minuten:round(minutes.minutes),verwachte_bankwinst:round(x.bench),
   sport:round(sport),offerte:round(grade.score),contractraming_eur:Number.isFinite(grade.cost)?Math.round(1000*grade.cost):null,inzetbaar_oud:eligible??null,minuten_oud:round(actual)};
  if(club!==t){
   // Track a resale or loan without attributing minutes at the new
   // employer to the original buyer. External workload is an estimate.
   const move=end.globe20.transfers.find(m=>m[2]===id&&m[4]===t&&m[1]>=signed&&m[5]===club);
   assert.ok(move);
   row.vervolg={dag:move[1],soort:move[7],club:end.teams[club]?.name||club,bedrag_eur:move[6]*1000};
   if(end.teams[club])row.vervolg.minuten=round(minutesAt(club));
   else row.vervolg.geschatte_minuten_extern=round(player.growth12?.outside42);
  }
  if(cases.includes(id)){
   assert.equal(deal.fee,fee);assert.ok(Number.isFinite(grade.score));
   const sorted=T.roster.slice().sort((a,b)=>Q.overall(b)-Q.overall(a));
   row.minuten_bij_uitval=[1,2].map(k=>round(R.minutes42(w,{...T,roster:sorted.slice(k)},report,role,'now').minutes));
   row.selectie=sorted.map(a=>[Q.overall(a),a.age,a.contract,a.fit]);
   row.volgende_samenstelling=n.nextRank.map(x=>Q.overall(x.p));
  }
  assert.equal(JSON.stringify([T,p]),snapshot);
  rows.push(row);
 }
}
for(const [,day,id,name,s,t,fee] of transfers)if(!rows.some(r=>r.id===id&&r.tekent===day))missing.push({id,name,s,t,bedrag_eur:fee*1000,day});
assert.equal(rows.length+missing.length,transfers.length);
assert.equal(rows.filter(r=>cases.includes(r.id)).length,cases.length);
console.log(JSON.stringify({bron:original,spel:worker,markt:'S1 dag 0 t/m 26',inzet:'Oude proef t/m dag 83',
 interpretatie:'Een onafhankelijke offerte op het begin van de bieddag. Geen nieuwe clubkeuze, onderhandeling, transfer of carrière. Geraamde minuten slaan op het resterende speelprogramma. Bij uitval ontbreekt de eerste, daarna ook de tweede speler op rating.',eenheid:'Geld in hele euro’s, tijd in minuten. Geschatte externe belasting telt niet als gespeeld duel.',transfers:transfers.length,zonder_koppelbare_binnenlandse_offerte:missing}));
for(const r of rows)console.log(JSON.stringify(r));
