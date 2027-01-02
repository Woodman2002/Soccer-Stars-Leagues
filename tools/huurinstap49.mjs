// VID-12-04. Tien losse ochtenden en één aparte hervatting door de normale worker.
import {readFileSync as file,mkdirSync,writeFileSync} from 'node:fs';
import {deserialize} from 'node:v8';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {engine,observeFinance} from '../tests/bundle.mjs';

const [dir,mode='ochtend',out='docs/meting-3.0/duur257/huurinstap']=process.argv.slice(2);
assert(dir,'Geef de map sim-23901-20 van proef 257 op.');
assert(['ochtend','dag'].includes(mode));
const hash=x=>createHash('sha256').update(x).digest('hex');
const build='b361f12fd3ab67985e66120a8720c578faecb1ccdea608eed26a3ec52989cf0f';
const worker=hash(file(join(process.env.SSL_SITE||'dist/site','world/game-worker.js')));
// Observe the IDs already selected for discussion without changing their order or terms.
const calls49=[],looked49=[],rank49=[];
globalThis.observeFirst49=(buyer,p)=>calls49.push([buyer.id,p.id]);
globalThis.observeLeads49=(buyer,p)=>{if(buyer.id==='c11')looked49.push(p.id)};
globalThis.observeRank49=(buyer,list)=>{if(buyer.id==='c11')rank49.push(list.map(x=>x.p.id))};
const {world_recruitment:R,world_deals:D,world_loans:L,world_competitions:T,world_licence:V,
 world_market:M,world_emergency:E,core_players:Q,world_career:C,world_finance:F}=await engine('world/game-worker.js',undefined,src=>{
 const marker='function discuss(buyer,depth,need,{p,t,prospect},options,promotion){';
 assert.equal(src.split(marker).length,2);
 if(mode==='dag'){
  const found='seen.add(p.id);a.looked++;',rank='for(const dossier of dossiers.slice(0,reach)){';
  assert.equal(src.split(found).length,2);
  assert.equal(src.split(rank).length,2);
  src=observeFinance('entryCase42')(src)
   .replace(found,found+'globalThis.observeLeads49(buyer,p);')
   .replace(rank,'globalThis.observeRank49(buyer,dossiers);'+rank);
 }
 return src.replace(marker,marker+'globalThis.observeFirst49(buyer,p);');
});
const rows=[],people=[],byShare=[],sources=[],paths=[];
const eur=n=>Math.round(n*100000)/100;
const minutes=n=>Math.round(n*100)/100;
const shares=[0,.5,.75,1];
const signed=w=>hash(JSON.stringify([w.day,w.registered42,w.globe20.transfers,w.offers,w.watchlist,w.scout,
 Object.values(w.teams).map(t=>[t.cash,t.debt20,t.watch11,t.offers22,t.desk42,t.roster.map(p=>[p.id,p.contract,p.loan])])]));
const tags=new Set(['p171de7o-6','pusmcls-0','poih543-0']);

function examine(w,buyer,market,end,real){
 const year=w.year,gap=T.registrationGap42(w,buyer);
 const usable=buyer.roster.filter(p=>E.registered(buyer,p)&&!(p.injuredUntil>w.day||p.suspended20>w.day)).length;
 assert.equal(5-usable,gap);
 const options=market.offers.filter(({t})=>t!==buyer&&!D.linked21(w,t.id,buyer.id));
 const licence=V.permit11(w,buyer,'loan',0,0),banned=V.banned(buyer,w.year);
 assert.equal(licence.ok,!banned);
 assert(M.windowOpen(w)&&L.availablePlaces(w,buyer)>0&&L.hasLoanFixtures14(w,buyer));
 const id={jaar:year,club:buyer.id,naam:buyer.name,land:buyer.country};
 const summary={...id,spelers:buyer.roster.length,inzetbaar:usable,tekort:gap,
  kas_euro:eur(buyer.cash),toezicht:buyer.watch11?.level||0,verbod:+banned,toezicht_inschrijving:end?.[8],fit_inschrijving:end?.[10],
  nul:+licence.ok,duizend:+V.permit11(w,buyer,'loan',1,0).ok,loon_euro:+V.permit11(w,buyer,'loan',0,.001).ok,
  wettelijke_grond:licence.reason,lijst:options.length,bruikbaar:0,bekend:0,nul_minuten:0,met_minuten:0,
  wil_bestemming:0,wil_deal:0,werkgever:0,huurder:0,alle_drie:0,geen_huursom:0,geen_kosten_akkoord:0,
  goedkoopst_euro:Infinity,hoger_door_doel:0,extra_ja:0,verliest_ja:0,bekend_passend:0,besproken:0,voorstellen:0};
 const groups=new Map(['nul','positief'].map(k=>[k,{...id,minuten:k,spelers:0,bereid:0,
  bereid_werkgever:0,bereid_huurder:0,samen:0,vraagprijs_nul:0,akkoord_kosteloos:0}]));
 const tests=shares.map(share=>({...id,aandeel:share,beoordeeld:0,laagste_euro:Infinity,
  laagste_weekloon:Infinity,vraagprijs_nul:0,speler:0,werkgever_na_speler:0,ook_huurder:0,
  licentie_en_budget:0,haalbaar:0,positieve_waardering:0,eerste_blokkade:''}));
 // Keep the existing known candidates and normal scouting reach untouched.
 const depth=R.bidDepth44(w,buyer,R.view14(w,buyer)),need=R.recruitmentNeed(buyer,depth);
 calls49.length=0;
 const calls=real?real.bids:market.shortlist(buyer,depth,need);
 assert(calls49.every(([id])=>id===buyer.id));
 const discussed=new Set(real?real.discussed:calls49.map(a=>a[1]));
 summary.besproken=discussed.size;
 summary.voorstellen=calls.length;
 if(banned)assert.equal(calls.length,0);
 const examples=new Map();
 for(const {p,t} of options){
  if(!E.registered(buyer,p)||p.injuredUntil>w.day||p.suspended20>w.day)continue;
  const r=L.review42(w,t,buyer,p),answer=D.proposal(w,buyer,p,t,2,undefined,'loan');
  const willing=!!answer?.willing,known=R.known42(w,buyer,p,t);
  const {minutesHome,minutesAway}=r.pathway;
  const fee=L.loanFee12(w,p,0,false,t,buyer,r);
  const trial=(goal,share=0,fee28=0,side=0)=>L.offer27(w,t,buyer,p,share,false,{rights:1,goal,fee28},side,r);
  const plain=trial(0),promise=trial(83);
  const player=willing&&plain.preference>=0;
  const parent=plain.ownerValue>=0,tenant=plain.tenantValue>=-.05-r.b.patience*.2;
  const together=player&&parent&&tenant;
  assert.equal(together,willing&&plain.ok);
  const noCost=together&&fee===0;
  const timing=groups.get(minutesAway>0?'positief':'nul');
  const end=p.contract===1?{end42:L.halfLoanEnd42(w)}:{};
  const permission=noCost?L.loanPermit11(w,buyer,p,{fee,share:0,...end}):null;
  summary.bruikbaar++;
  summary.bekend+=+known;
  summary.nul_minuten+=+(minutesAway===0);
  summary.met_minuten+=+(minutesAway>0);
  summary.wil_bestemming+=+willing;
  summary.wil_deal+=+player;
  summary.werkgever+=+parent;
  summary.huurder+=+tenant;
  summary.alle_drie+=+together;
  summary.geen_huursom+=+(fee===0);
  summary.geen_kosten_akkoord+=+(noCost&&permission.ok);
  summary.bekend_passend+=+(noCost&&permission.ok&&known);
  summary.goedkoopst_euro=Math.min(summary.goedkoopst_euro,eur(fee));
  summary.hoger_door_doel+=+(promise.preference>plain.preference||promise.ownerValue>plain.ownerValue);
  summary.extra_ja+=+(willing&&!plain.ok&&promise.ok);
  summary.verliest_ja+=+(willing&&plain.ok&&!promise.ok);
  timing.spelers++;timing.bereid+=+player;timing.bereid_werkgever+=+parent;timing.bereid_huurder+=+tenant;
  timing.samen+=+together;timing.vraagprijs_nul+=+(fee===0);timing.akkoord_kosteloos+=+(noCost&&permission.ok);
  // An actual ban rejects even the most favourable terms. Do not spend
  // CPU on fictitious funding plans or override it to simulate a deal.
  if(banned)continue;
  for(const entry of tests){
   const share=entry.aandeel;
   const ask=share===0?fee:L.loanFee12(w,p,share,false,t,buyer,r);
   const deal=trial(0,share,ask);
   const wage=Q.wage(p)*share;
   const terms=L.priced28(w,buyer,p,{owner:t.id,share,fee:ask,year,start:w.day,option:null},
    {goal:0,rights:1,fee28:ask},2,r);
   assert(terms&&terms.fee===ask);
   assert.equal(terms.end42,end.end42);
   const permitted=L.loanPermit11(w,buyer,p,terms);
   const interested=willing&&deal.preference>=0;
   const owner=interested&&trial(0,share,ask,2).ok;
   const joint=willing&&deal.ok;
   assert(!joint||owner);
   const feasible=joint&&permitted.ok;
   const value=feasible?L.tenant42(w,buyer,p,deal,terms,{...r,depth,need}).score:null;
   entry.beoordeeld++;
   entry.laagste_euro=Math.min(entry.laagste_euro,eur(ask));
   entry.laagste_weekloon=Math.min(entry.laagste_weekloon,eur(wage));
   entry.vraagprijs_nul+=+(ask===0);
   entry.speler+=+interested;
   entry.werkgever_na_speler+=+owner;
   entry.ook_huurder+=+joint;
   entry.licentie_en_budget+=+permitted.ok;
   entry.haalbaar+=+feasible;
   entry.positieve_waardering+=+(feasible&&value>0);
   if(!permitted.ok&&!entry.eerste_blokkade)entry.eerste_blokkade=permitted.reason;
   const row={...id,id:p.id,speler:p.name,werkgever:t.name,contract:p.contract,bekend:+known,besproken:+discussed.has(p.id),
    thuis:minutes(minutesHome),uit:minutes(minutesAway),aandeel:share,huursom:eur(ask),weekloon:eur(wage),
    wil_bestemming:+willing,speler_ja:+interested,ook_verhuurder:+owner,alle_drie:+joint,toegestaan:+permitted.ok,
    positieve_waardering:+(feasible&&value>0),vrije_deal_speler:+player,vrije_deal_werkgever:+parent,
    belofte_83:+(willing&&promise.ok),financieel:permitted.reason||'',
    reden:(!willing?answer?.reason:deal.reason)||''};
   if(year===5&&tags.has(p.id))examples.set(p.id+'-'+share,row);
   if(feasible&&value>0)examples.set('positief-'+p.id+'-'+share,row);
   if(!examples.has('minimum-'+share)||row.huursom<examples.get('minimum-'+share).huursom)examples.set('minimum-'+share,row);
   if(!examples.has('weigert-'+share)&&!interested)examples.set('weigert-'+share,row);
   if(discussed.has(p.id))examples.set('besproken-'+p.id+'-'+share,row);
   if(real&&(real.seen.has(p.id)||feasible||!ask&&!share)){
    const budget=L.budget42(terms);
    const entry=F.entryCase42(w,buyer,p,budget);
    const check=F.commitment42(w,buyer,p,budget),plan=check.rows[0];
    real.names.push({...row,gezien:+real.seen.has(p.id),nieuw_bekeken:+looked49.includes(p.id),
     rang:rank49[0]?.indexOf(p.id)+1||0,volgorde:real.discussed.indexOf(p.id)+1,
     bod:+calls.includes(p.id),vijfde:+!!entry?.completes,misgelopen_euro:entry?eur(entry.loss):'',
     jaareinde_euro:eur(plan.cash),gunstig_euro:eur(plan.upside),oordeel_jaar:+check.ok,reden_jaar:check.reason});
   }
  }
 }
 assert.equal(summary.nul_minuten+summary.met_minuten,summary.bruikbaar);
 rows.push(summary);
 paths.push(...[...groups.values()].filter(g=>g.spelers));
 if(!banned)byShare.push(...tests);
 for(const [sample,result] of examples)people.push({selectie:sample,...result});
}

function season(y){
 const raw=file(join(dir,'before-'+y+'-17.v8.gz'));
 const data=deserialize(gunzipSync(raw)),{w}=data;
 assert.deepEqual([data.build,data.seed,data.half,w.seed,w.day,w.year],[build,23901,20,23901,17,y]);
 const clubs=Object.values(w.teams),targets=clubs.filter(t=>T.registrationGap42(w,t)>0);
 assert.equal(clubs.length,272);
 const results=file(join(dir,'continuity-'+y+'.jsonl.gz'));
 const registration=new Map();
 for(const line of gunzipSync(results).toString('utf8').split('\n')){
  if(!line)continue;
  const row=JSON.parse(line);
  if(row[1]>17)break;
  if(row[0]===y&&row[2]==='registration')registration.set(row[3],row);
 }
 assert.equal(registration.size,272);
 assert.deepEqual(targets.map(t=>t.id).sort(),[...registration.values()].filter(r=>r[10]<5).map(r=>r[3]).sort());
 const before=signed(w),count=rows.length;
 if(targets.length)R.withViews14(w,()=>{
  const desk=D.loanSearch42(w);
  for(const team of targets)examine(w,team,desk,registration.get(team.id));
 });
 assert.equal(signed(w),before);
 sources.push({jaar:y,clubs:clubs.length,tekorten:targets.length,verboden:rows.slice(count).filter(t=>t.verbod).length,
  bron:hash(raw),inschrijving:hash(results),historisch:build,beoordeling:worker});
 console.log(y,targets.length,rows.slice(count).filter(t=>!t.verbod).map(t=>[t.naam,t.met_minuten,t.geen_kosten_akkoord]));
}
// Observe one uninterrupted worker day. Financial comparisons run afterwards on
// the state at the actual shortlist, never in the middle of the live search.
function fortuna(){
 const raw=file(join(dir,'before-8-17.v8.gz'));
 assert.equal(hash(raw),'87588ca1bbfd654dc6905c9cfb3e618d2882f22648dc6522d1ee348297315a00');
 const {w}=deserialize(gunzipSync(raw));
 assert.deepEqual([w.seed,w.year,w.day,w.prepared,w.perHalf],[23901,8,17,16,20]);
 assert(w.exact&&w.unemployed20&&!w.owner21?.active&&!w.finished&&!w.custom);
 const t=w.teams.c11,desk=D.loanSearch42,search=R.recruitBetweenSeasons,register=T.registration22;
 const real={seen:new Set(),pledged:new Set(),discussed:[],bids:[],names:[]};
 const states=[];
 let snap,order=false,alternatives=0,liveOffers;
 function state(fase){
  states.push({fase,jaar:w.year,dag:w.day,club:t.id,naam:t.name,spelers:t.roster.length,
   huur:t.roster.filter(p=>p.loan).length,tekort:T.registrationGap42(w,t),kas_euro:eur(t.cash),
   toezicht:t.watch11?.level||0,verbod:+V.banned(t,w.year),alleen_steun:+L.supportedOnly49(w,t),
   wacht:+!!t.pending22,divisie:t.division});
 }
 state('ochtend');
 R.recruitBetweenSeasons=function(world,...args){
  state('voor zoekronde');
  snap=structuredClone(world);
  const result=search.call(this,world,...args);
  order=result.has(t);
  state('na zoekronde');
  return result;
 };
 D.loanSearch42=function(world){
  const market=desk.call(this,world),original=market.shortlist;
  market.shortlist=function(buyer,depth,need,options,...rest){
   if(buyer!==t||liveOffers)return original.call(this,buyer,depth,need,options,...rest);
   state('beoordeling');
   snap=structuredClone(world);
   liveOffers=market.offers.map(x=>x.p.id);
   real.seen=new Set(options?.seen);real.pledged=new Set(options?.pledged);
   alternatives=options?.choices?.length||0;
   const from=calls49.length;
   const bids=original.call(this,buyer,depth,need,options,...rest);
   real.discussed=calls49.slice(from).map(x=>x[1]);
   real.bids=bids.map(x=>x.p.id);
   return bids;
  };
  return market;
 };
 T.registration22=function(...args){
  state('voor inschrijving');
  const news=register.apply(this,args);
  state('na inschrijving');
  return news;
 };
 try{C.advance(w,{until:17,stop:false})}
 finally{R.recruitBetweenSeasons=search;D.loanSearch42=desk;T.registration22=register}
 assert.equal(w.day,18);
 state('volgende ochtend');
 const buyer=snap.teams.c11;
 const before=signed(snap);
 calls49.length=0;
 R.withViews14(snap,()=>{
  const market=D.loanSearch42(snap);
  if(liveOffers)assert.deepEqual(market.offers.map(x=>x.p.id),liveOffers);
  examine(snap,buyer,market,null,real);
 });
 assert.equal(signed(snap),before);
 const players=real.names.filter(r=>!r.aandeel);
 const summary={...rows[0],bron:hash(raw),beoordeling:worker,zoekronde:+!!liveOffers,
  totaal_gezien:real.seen.size,eerder_vastgelegd:real.pledged.size,nieuw_bekeken:looked49.length,
  gezien_op_lijst:players.filter(r=>r.gezien).length,bekend_en_gezien:players.filter(r=>r.gezien&&r.bekend).length,
  gerangschikt:rank49[0]?.length||0,koopalternatieven:alternatives,huur_ingediend:+order,
  gezien_en_haalbaar:real.names.filter(r=>r.gezien&&r.alle_drie&&r.toegestaan).length,
  huur_getekend:t.roster.filter(p=>p.loan?.start===17&&p.loan.year===8).length};
 delete summary.toezicht_inschrijving;
 delete summary.fit_inschrijving;
 console.log(summary,states.at(-1));
 return {dag:[summary],fasen:states,dagbedragen:byShare,dagspelers:real.names};
}
function mornings(){
 for(let year=1;year<=10;year++)season(year);
 assert.equal(rows.length,28);
 return {clubs:rows,minuten:paths,bedragen:byShare,voorbeelden:people,bronnen:sources};
}
const tables=mode==='dag'?fortuna():mornings();
mkdirSync(out,{recursive:true});
for(const [name,table] of Object.entries(tables)){
 if(!table.length)continue;
 const csv=s=>/[",\n]/.test(String(s))?'"'+String(s).replaceAll('"','""')+'"':String(s);
 const header=Object.keys(table[0]);
 writeFileSync(join(out,name+'.csv'),[header.join(','),...table.map(d=>header.map(k=>csv(d[k])).join(','))].join('\n')+'\n');
}
