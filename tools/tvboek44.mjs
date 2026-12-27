// node tools/tvboek44.mjs dist/sim-23901-20 ../Onderzoek-2.44/data
// Only our own trusted V8 checkpoints. Never advance the career, reconstruct a
// missing match, or use an end-of-year division for an earlier payment.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {engine} from '../tests/bundle.mjs';

const eur=x=>Math.round(x*1000)||0;
const sum=(list,fn)=>list.reduce((n,r)=>n+fn(r),0);
const amount=n=>(n<0?'−':'')+'€ '+Math.abs(n).toLocaleString('nl-NL');
const label=d=>d===4?'W':'D'+(d+1);
const same=(a,b,key)=>assert(Math.abs(a-b)<1e-10,key+' ('+a+' / '+b+')');
const market=r=>r.units/(20*Math.max(9,r.games));
const scale=r=>.62*2.95**((Math.round(r)-50)/10);
const q=x=>Math.round(x*1e9)/1e9||0;

// The tariff, independent of the worker. Use whole euros when assigning
// contracted shares. Domestic strength and prestige are inputs, not outcomes
// of this comparison. The no-Europe case removes only the TV adjustment.
export function price(w,t,factor){
 if(t.pending22)return {base:0,change:0,gross:0};
 assert(w.rights41From<=w.year&&w.finance30From<=w.year);
 const d=t.division,rating=t.prestige;
 const top=scale([...w.strength[t.country]].sort((a,b)=>b-a)[d]);
 const audience=scale(rating);
 const coverage=52*8.6*(d===4?.72:.985**d);
 const national=.41*top*coverage;
 const local=audience*Math.min(1,top/audience)**(.75*d/(1+d));
 const bid=(.41*top+.59*local)*coverage;
 const merit=d===4?0:national*.065*4.5;
 const ticket=Math.max(3,Math.round((4+.145*Math.max(0,rating-40))*(1.12-.065*d)));
 const gate=Math.min(.14*bid,3000*1.065**(rating-42)*ticket*(d===4?1:7)/1000);
 // A migrated legacy stadium tariff cannot occur in this new career.
 assert.notEqual(t.site37?.legacyYear,w.year);
 const base=1000*Math.round(bid-gate-merit),change=eur((national-merit)*factor);
 return {base,change,gross:base+change};
}

export function results(w){
 const scores=Object.fromEntries(Object.keys(w.strength).map(c=>[c,{year:w.year,games:0,wins:0,losses:0,units:0}]));
 const omitted={domestic:0,admin:0,retained:0};
 for(const f of w.fixtures){
  if(f.type!=='euro')continue;
  assert(f.sc&&f.sc.length===2);
  if(f.forfeit14){omitted.admin++;continue}
  const a=w.teams[f.h].country,b=w.teams[f.a].country;
  if(a===b){omitted.domestic++;continue}
  const weight=[20,12,7][f.code];
  assert(weight);
  if(f.withdrawn22)omitted.retained++;
  for(const [side,c] of [[0,a],[1,b]]){
   const r=scores[c],won=f.sc[side]>f.sc[1-side],lost=f.sc[side]<f.sc[1-side];
   r.games++;r.wins+=+won;r.losses+=+lost;r.units+=won?weight:lost?-weight:0;
  }
 }
 assert.equal(sum(Object.values(scores),r=>r.units),0);
 return {scores,omitted};
}

// The share and net receipt are rounded independently on a withdrawal day.
// The club receives the elapsed portion jointly with gross room income and
// the net cost of full field hours, so proration of gross alone is inexact.
export function charge(gross,pct,day,site,year){
 const fund=Math.round(gross*pct/100),net=gross-fund;
 if(!day)return {fund,net,gross};
 const pay=i=>Math.round(172*i/52);
 let n=0;
 while(n<51&&pay(n+1)<=day)n++;
 const elapsed=day-pay(n),span=pay(n+1)-pay(n),portion=(n+elapsed/span)/52;
 const part=x=>x?.year===year?Math.max(0,Math.min(x.end,portion)-x.start):0;
 const room=site?.letting42,field=site?.field44;
 const hire=(room?.rate||0)*part(room)+(field?Math.floor(field.hours*part(field)+1e-8)*(field.rate-field.cost)/1000:0);
 const proceeds=Math.round(fund*(n*span+elapsed)/(52*span));
 const cash=eur(net/1000*portion+hire)-eur(hire);
 return {gross:proceeds+cash,net:cash,fund:proceeds};
}

function csv(out,name,rows){
 const keys=Object.keys(rows[0]);
 const cell=x=>'"'+(typeof x==='number'?String(x).replace('.',','):String(x??'').replaceAll('"','""'))+'"';
 writeFileSync(join(out,name+'.csv'),'\uFEFF'+[keys.join(';'),...rows.map(r=>keys.map(k=>cell(r[k])).join(';'))].join('\r\n')+'\r\n');
}
async function run(){
 const [src='dist/sim-23901-20',out='../Onderzoek-2.44/data']=process.argv.slice(2);
 const {world_finance:F}=await engine();
 const build=createHash('sha256').update(readFileSync((process.env.SSL_SITE||'dist/site')+'/world/game-worker.js')).digest('hex');
 const read=(y,d)=>{
  const final=d==='na';
  const file=final?'after-'+y+'.v8':'before-'+y+'-'+d+'.v8.gz';
  const raw=readFileSync(join(src,file)),x=deserialize(final?raw:gunzipSync(raw));
  assert.equal(x.build,build,file);
  const w=x.w;
  assert(x.seed===23901&&w.seed===x.seed&&x.half===20&&w.perHalf===20&&w.exact&&w.unemployed20&&!w.owner21?.active&&!w.coach&&!w.long16);
  assert.equal(w.year,y+Number(final));assert.equal(w.day,final?0:parseInt(d));
  assert.equal(!!w.finished,d==='172-close');
  assert.equal(Object.keys(w.teams).length,272);
  return w;
 };
 let years=0;
 while(years<10&&existsSync(join(src,'after-'+(years+1)+'.v8')))years++;
 assert(years>0,'Wacht op de eerste volledige jaarovergang');
 const index=[],books=[],history=[],omissions=[],starts={};
 let w=read(1,0);
 const countries=Object.keys(w.strength);assert.equal(countries.length,8);
 for(let y=1;y<=years+1;y++){
  assert.equal(w.year,y);
  const view=F.tvTable44(w),factors={},top=[];
  for(const country of countries){
   const recent=history.slice(-5).map(s=>s[country]);
   const gone=history.at(-6)?.[country],latest=recent.at(-1);
   const prior=history.slice(-6,-1).map(s=>s[country]);
   const factor=.065*(sum(recent,market)/5);
   factors[country]=factor;
   if(y===1)assert.equal(w.tv44,undefined);
   else{
    assert.equal(w.tv44.year,y);
    const m=w.tv44.markets[country];
    assert.deepEqual(m.recent,recent,country+' S'+y+' afwijkende uitslagen');
    same(m.position,sum(recent,market)/5,'doorwerking '+country);
    same(m.before,sum(prior,market)/5,'lopend tarief '+country);
   }
   const active=Object.values(w.teams).filter(t=>t.country===country&&!t.division&&!t.pending22&&!t.insolvent22&&t.withdrawn22!==y);
   const quotes=active.map(t=>price(w,t,factor));
   const average=k=>active.length?sum(quotes,p=>p[k])/active.length:0;
   const averageGross=average('gross');
   const shown=view.find(r=>r.country===country);
   same(shown.amount,averageGross/1000,'D1 bruto '+country);
   same(shown.adjustment,factor,'schermcoëfficiënt');
   assert.equal(shown.clubs,active.length);
   for(const k of ['wins','losses','games'])assert.equal(shown[k],sum(recent,r=>r[k]));
   top.push({S:y,land:country,D1:active.length,laatste_jaar:latest?.year,duels:latest?.games,winst:latest?.wins,
    gelijk:latest?latest.games-latest.wins-latest.losses:null,verlies:latest?.losses,punten_tv:latest?.units,
    bijdrage_pct:latest?q(.065*100*market(latest)/5):null,vervallen_jaar:gone?.year,
    vervallen_pct:gone?q(.065*100*market(gone)/5):null,duels_venster:shown.games,opslag_pct:q(100*factor),
    D1_zonder:average('base'),D1_invloed:average('change'),D1_bruto:averageGross});
  }
  const mean=sum(top,r=>r.D1_bruto)/countries.length;
  for(const r of top){
   const shown=view.find(x=>x.country===r.land),i=mean?r.D1_bruto/mean:0;
   if(y===1)starts[r.land]=i;
   same(shown.index,i,'actuele index');same(shown.start,starts[r.land],'beginindex');
   index.push({...r,index:q(i),index_start:q(starts[r.land])});
  }
  if(y>years)break;
  const close=read(y,'172-close'),after=read(y,'na');
  const {scores,omitted}=results(close);
  history.push(scores);omissions.push(omitted);
  const exits=new Map((close.withdrawals22||[]).filter(r=>r.year===y).map(r=>[r.club,r.day]));
  const before=new Map();
  for(const day of new Set(exits.values())){
   const hearing=read(y,day);
   for(const [id,d] of exits)if(day===d)before.set(id,hearing.teams[id]);
  }
  for(const [id,t] of Object.entries(after.teams)){
   const original=w.teams[id],club=before.get(id)||close.teams[id],day=exits.get(id);
   const b=t.ledger;
   assert.equal(b.year,y);assert.equal(club.division,b.division);
   assert.equal(eur(b.wageAid42),0);
   const m=original.media44,pct=m?.status==='signed'?m.pct:0;
   if(pct)assert.equal(m.year,y-1);
   const p=price(close,club,factors[club.country]);
   const due=gross=>charge(gross,pct,day,club.site37,y);
   const real=due(p.gross),flat=due(p.base);
   const received={gross:eur(b.grossRights44),net:eur(b.rights),fund:eur(b.ceded44)};
   assert.deepEqual(received,real,club.name+' S'+y+' dag '+(day||172)+' jaarboek '+JSON.stringify(received)+' versus tarief '+JSON.stringify(real));
   books.push({S:y,id,club:club.name,land:club.country,niveau:label(b.division),ingeschreven:+!club.pending22,
    uitval_dag:day,tarief_zonder:p.base,tarief_aanpassing:p.change,tarief_bruto:p.gross,belegger_pct:pct,
    bruto:real.gross,netto:real.net,belegger:real.fund,bruto_zonder:flat.gross,netto_zonder:flat.net,belegger_zonder:flat.fund,
    invloed_bruto:real.gross-flat.gross,invloed_netto:real.net-flat.net,invloed_belegger:real.fund-flat.fund});
  }
  w=after;
 }
 const current=index.filter(r=>r.S===years+1);
 const positive=books.filter(r=>r.invloed_bruto>0),negative=books.filter(r=>r.invloed_bruto<0);
 const report=['## Europees resultaat en vaste tv-rechten','',
  'De Europese duels uit '+years+' afgesloten seizoenen zijn opnieuw geteld. De uitslagen gaven '+sum(index,r=>(r.duels??0))/2+' uitgezonden duels tussen landen. Buiten de telling vielen '+sum(omissions,r=>r.domestic)+' binnenlandse ontmoetingen en '+sum(omissions,r=>r.admin)+' reglementaire uitslagen. '+sum(omissions,r=>r.retained)+' al gespeelde duels met een later teruggetrokken club bleven meetellen.',
  '',
  'Winst geeft 20, 12 of 7 punten naargelang het toernooi. Verlies trekt hetzelfde aantal af. Een gelijkspel telt mee bij het aantal duels. De jaarscore is het puntensaldo gedeeld door twintig maal het aantal duels, met ten minste negen duels in de deler. Het gemiddelde van de laatste vijf jaarscores kan het vaste landelijke deel met maximaal 6,5% verhogen of verlagen. Ontbrekende jaren tellen voor nul. Alleen nieuwe tarieven veranderen. Een eerder afgesproken beleggerspercentage blijft hetzelfde.',
  '',
  'Opening S'+(years+1)+'. Het bedrag zonder Europees effect gebruikt dezelfde actuele club, achterban en competitie. De index vergelijkt de gemiddelde bruto tv-rechten van de actieve hoogste divisie met het ongewogen gemiddelde van de acht landen. Bedragen zijn afgerond op euro’s. Een andere clubbezetting of competitieprijs kan het Europese effect overtreffen.',
  '',
  '| Land | Laatste duels | W-G-V | Vijf jaar op landelijk deel | D1 zonder | Verschil | Bruto D1 | Index S1 | Index nu |',
  '|---|---:|---|---:|---:|---:|---:|---:|---:|',
  ...current.map(r=>'| '+[r.land,r.duels,[r.winst,r.gelijk,r.verlies].join('-'),r.opslag_pct.toFixed(3).replace('.',',')+'%',...[r.D1_zonder,r.D1_invloed,r.D1_bruto].map(x=>amount(Math.round(x))),...[r.index_start,r.index].map(x=>x.toFixed(3).replace('.',','))].join(' | ')+' |'),
  '',
  'Alle '+books.length+' jaarboeken sluiten in euro’s aan op de herberekende vaste rechten, met '+books.filter(r=>r.uitval_dag).length+' tussentijdse afrekeningen en '+books.filter(r=>r.belegger_pct).length+' eerder overeengekomen aandelen. De geïsoleerde invloed op bruto rechten is in '+positive.length+' clubjaren positief ('+amount(sum(positive,r=>r.invloed_bruto))+') en in '+negative.length+' negatief ('+amount(sum(negative,r=>r.invloed_bruto))+'). Netto blijft voor clubs samen '+amount(sum(books,r=>r.invloed_netto))+' verschil over. Voor beleggers is dat '+amount(sum(books,r=>r.invloed_belegger))+'. De vergelijking houdt alle overige beslissingen gelijk. Er is geen tweede loopbaan gespeeld.',
  '',
  'Zie [landelijke tarieven per opening](#tabel-tvboek44) en [afrekening per clubjaar](#tabel-tvafrekening44). Opening S'+(years+1)+' geeft een tarief, nog geen jaaropbrengst.',''];
 mkdirSync(out,{recursive:true});
 csv(out,'tvboek44',index);csv(out,'tvafrekening44',books);
 writeFileSync(join(out,'tvboek44.md'),report.join('\n'));
 console.log({build,years,openings:index.length,books:books.length});
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await run();
