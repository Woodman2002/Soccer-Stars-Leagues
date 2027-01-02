// Posities zijn met de hand benaderd in de getoonde beelden (285 × 618).
// De afleesnauwkeurigheid volstaat niet voor het reproduceren van de partij.
import {engine} from '../tests/bundle.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const field='world/game-round.js',site=process.env.SSL_SITE||'dist/site';
assert.equal(createHash('sha256').update(readFileSync(site+'/'+field)).digest('hex'),
 '12300f6493807a2adfc4ce815659f1aaa4bdbb60febad40d6e3adf610ba15b06');
const {data_clubs:B,core_players:Q,world_career:C,world_competitions:T,world_stakes:W}=await engine();
const {core_clock:K,core_ai:A,core_match:M,core_chance:V,core_execution:E,
 core_players:P,core_physics:F,core_strategy:S}=await engine(field);
const scenes={
 // Eerst de vijf thuis, daarna vijf uit, ten slotte de bal.
 ruimen:[[131,470],[61,408],[219,419],[91,361],[108,337],[142,167],[107,173],[195,242],[47,306],[221,281],[106,138]],
 open:[[131,470],[61,408],[219,419],[81,375],[109,340],[170,228],[124,266],[198,245],[47,306],[221,281],[257.5,340.5]],
 fout:[[125,481],[61,408],[219,419],[91,361],[201,363],[156,156],[36,270],[251,270],[180,284],[239,324],[167,531]],
 hoek:[[131,467],[40,516],[81,524],[105,437],[31,214],[139,168],[48,162],[194,200],[47,475],[207,459],[61,530]],
 peeters:[[126,505],[56,364],[201,446],[155,300],[191,338],[109,184],[101,232],[164,252],[90,281],[215,271],[150.5,210]],
 barca:[[125,498],[38.5,429],[228.5,440],[96.5,353],[140,334],[142,146],[61.5,207],[115,246],[168,259],[225,266],[40,206]]
};
const team=(id,n)=>Q.teamFrom(B.clubs.find(t=>t.id===id),n);
const club=(h,a,n)=>[team(h,n),team(a,n+7)];
const zone=(d,side)=>Math.abs(d.y-F.H/2)<=F.GOAL&&(side?F.W-d.x:d.x)<=F.W/5;
const blocks=(m,s)=>m.board.slice(5*s,5*s+5).some(d=>zone(d,s));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function place(pair,seed,id,minute,score,s=1,shift=0){
 const m=M.createMatch(...pair,{seed,perHalf:20,first:s});
 M.setupCoaches(m,[0]);m.coaches17=[false,true];
 m.kick=false;m.half=minute<45?1:2;m.clock.elapsed=Math.round(minute*m.clock.regular/90);m.score=score.slice();
 for(const [j,d] of m.board.entries()){
  const [u,v]=scenes[id][j];
  d.x=F.W/2+(322-v)/.529;d.y=F.H/2+(u-142.5+(j===10?shift:0))/.529;
  assert.ok(d.x>=d.r&&d.x<=F.W-d.r&&d.y>=d.r&&d.y<=F.H-d.r&&F.fitsCorner(d.x,d.y,d.r),id+' grens '+j);
  for(let i=0;i<j;i++)assert.ok(dist(d,m.board[i])>=d.r+m.board[i].r,id+' overlap '+i+' '+j);
 }
 return m;
}
function prepare(m){
 const delay=K.preparation(m),old=m.clock.elapsed;
 M.advanceAim(m,delay);
 return m.clock.elapsed-old;
}
function act(m,a){
 assert.ok(M.shoot(m,a));
 while(m.phase==='rolling')M.tick(m);
 return m.actions20.at(-1);
}
function options(m,trace){
 let hits=0,highest=0;
 for(const t of trace.trials){
  const copy=F.cloneBoard(m.board),p=M.active(m,t.slot);
  F.launch(copy,{...t,angle:P.releaseAngle(p,t.angle)},P.powerLimit(p));
  if(F.settle(copy,m.turn).goal!==m.turn)continue;
  hits++;
  highest=Math.max(highest,V.estimateChance(m.board,m.turn,t,p,E.spread(p,E.pressure(m))).xg);
 }
 return {hits,highest};
}
const totals=new Map();
function add(label,r){
 const row=totals.get(label)||{};
 for(const [k,v] of Object.entries(r)){
  assert.ok(Number.isInteger(+v),k+' '+v);
  row[k]=(row[k]||0)+Number(v);
 }
 totals.set(label,row);
}
function test(label,m){
 const s=m.turn,plan=S.gamePlan(m,s),before=blocks(m,s),delay=prepare(m);
 const result={proeven:1,voorbereiding:delay,druk_duizendsten:Math.round(plan.pressure*1000),afsluiten:plan.mode==='Afsluiten',
  jagen:plan.mode==='Druk zetten',sterkte_eigen:Math.round(100*S.fieldStrength(m,s)),sterkte_andere:Math.round(100*S.fieldStrength(m,1-s)),
  gedekt_voor:before,beurt:0,zoekbudget:0,laag:0,dekking:0,terugzakken:0,via_band_schijf:0,mis_via_band_schijf:0,
  bal_geraakt:0,eerste_schijf_met_bal:0,aanval:0,xG:0,goal:0,tegengoal:0,
  doelpoging_geslaagd_zonder_afwijking:0,bal_geraakt_zonder_afwijking:0,net_gevonden_in_proef:0,
  optie_040:0,gekozen_040:0,hoogste_xG_bij_proeftreffer:0,
  veld_behouden:0,gedekt_na:0,dicht_bij_lijn:0,antwoord:0,antwoord_xG:0,antwoord_goal:0};
 if(m.phase!=='aim'){add(label,result);return}
 const trace={},a=A.computerShot(m,null,A.defaultWeights,trace);
 const {hits,highest}=options(m,trace),aim={...a.intent,type:a.type};
 const exact=act(structuredClone(m),aim);
 const row=act(m,a);
 const keep=row.goal<0&&m.phase==='aim'&&!m.kick;
 Object.assign(result,{beurt:1,zoekbudget:trace.budget,laag:aim.power<=.15,dekking:aim.type==='dekking',terugzakken:aim.type==='terugzakken',
  mis_via_band_schijf:aim.type==='schijf via band'&&row.miss,
  via_band_schijf:aim.type==='schijf via band',bal_geraakt:!row.miss,
  eerste_schijf_met_bal:!row.miss&&aim.slot===(s?5:0),aanval:row.attack,xG:row.xg,goal:row.goal===s,
  tegengoal:row.goal===1-s,doelpoging_geslaagd_zonder_afwijking:exact.goal===s,bal_geraakt_zonder_afwijking:!exact.miss,
  net_gevonden_in_proef:hits>0,hoogste_xG_bij_proeftreffer:highest, optie_040:highest>=400,gekozen_040:row.xg>=400,
  veld_behouden:keep,gedekt_na:keep&&blocks(m,s),dicht_bij_lijn:keep&&zone(m.board[aim.slot],s)&&
   (s?F.W-m.board[aim.slot].x:m.board[aim.slot].x)<=2*F.R});
 if(keep){
  prepare(m);
  if(m.phase==='aim'){
   const reply=act(m,A.computerShot(m));
   result.antwoord=1;result.antwoord_xG=reply.xg;result.antwoord_goal=reply.goal===1-s;
  }
 }
 add(label,result);
}
// Een schijf met circa 51% vrij bereik kan deze lijn net missen. Eén
// toegestane richtstap verder kan de bal wel geraakt worden. Deze afgeronde
// vaardigheidswaarden zijn illustratief, geen uitlezing van de speler.
{
 const m=place(club('c33','c237',23901),23901,'peeters',47.2,[0,0]),p=M.active(m,5);
 Object.assign(p,{power:37,aim:23,fit:96});
 assert.equal(Math.round(F.rollDistance(P.powerLimit(p))*100/F.W),51);
 assert.ok(Math.abs(P.angleIncrement(p)*180/Math.PI-3.75)<1e-8);
 for(const k of [0,1]){
  const copy=structuredClone(m);
  const row=act(copy,{slot:5,power:1,angle:-Math.PI/2-k*P.angleIncrement(p)});
  assert.equal(row.miss,k===0);
  assert.equal(row.xg,0);
  assert.equal(Math.round(dist(copy.board[10],m.board[10])),k?15:0);
 }
}
for(let n=23901;n<23933;n++){
 const psg=club('c23','c170',n),weak=club('c33','c237',n);
 for(const [id,m,score,teams,s] of [
  ['ruimen',10,[0,1],psg],['open',13.35,[0,1],psg,0],['fout',18.5,[1,1],psg],
  ['hoek',41,[1,2],psg],['peeters',47.2,[0,0],weak],['barca',3.3,[0,0],club('c23','c102',n)]
 ])test(id,place(teams,n,id,m,score,s));
 for(const shift of [-.5,.5])test('hoek'+shift,place(psg,n,'hoek',41,[1,2],1,shift));
 // Dezelfde huidige spelers en trainers. We wijzigen per test één deel
 // van de context van een partij, of de vier vaardigheden per veldspeler.
 const world=C.createWorld(null,n),f=T.fixture(world,0,'c102','c237','friendly','Proef');
 const career=C.matchFor(world,f),pair=career.teams;
 assert.deepEqual(career.context,W.matchContext(world,f));
 for(const kind of ['los','oefen','finale','gewisseld']){
  const teams=structuredClone(pair);
  if(kind==='gewisseld')for(let j=0;j<5;j++){
   const [x,y]=teams.map(t=>t.roster[j]);
   for(const k of ['power','aim','mass','stamina'])[x[k],y[k]]=[y[k],x[k]];
  }
  const m=place(teams,n,'peeters',60,[0,0]);
  if(kind==='finale'){m.ko=true;m.context=W.matchContext(world,{type:'cup',stage:5,ko:true})}
  if(kind==='oefen'||kind==='gewisseld')m.context=career.context;
  test('carriere_'+kind,m);
 }
 for(const [suffix,score,stake] of [
  ['achter',[1,0]],['gelijk',[0,0]],['voor',[0,1]],
  ['punt',[0,0],{draw:'enough'}],['winst',[0,0],{draw:'needWin'}],['twee',[0,1],{draw:'needWin',target19:2}]
 ]){
  for(const id of ['hoek','open','peeters']){
   const m=place(id==='peeters'?weak:psg,n,id,85,score);
   if(stake)m.stakes=[null,stake];
   test(id+'85_'+suffix,m);
  }
 }
}
const columns=Object.keys(totals.values().next().value);
console.log('bord,'+columns.join(','));
for(const [id,row] of totals){
 assert.deepEqual(Object.keys(row),columns);
 console.log([id,...Object.values(row)].join(','));
}
